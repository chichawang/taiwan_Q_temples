import { createDeityMarkerHTML } from './deities.js';

const GRID_STEP = 0.05;
const CAP_Z12 = 150;
const CAP_Z14 = 260;

let map = null;
let markerLayer = null;
let callbacks = {
  onSelect: null,
  onDeselect: null,
  onStatusChange: null,
};

const store = {
  featured: [],
  featuredById: new Map(),
  ancestral: [],
  allTemples: [],
  templesById: new Map(),
  grid: new Map(),
  festivalsByMonth: {},
  festivalsByTempleId: {},
  allLoaded: false,
};

const filters = {
  showTemples: true,
  showAncestral: false,
  showFestivals: false,
  lunarMonth: 0,
  county: '',
  deityCat: '',
  selectedId: null,
  pinnedItem: null,
};

function getCellKey(lat, lng) {
  return `${Math.floor(lat / GRID_STEP)}_${Math.floor(lng / GRID_STEP)}`;
}

export function getZoomTierInfo(zoom) {
  const z = Math.round(zoom ?? 8);
  if (z <= 9) {
    return {
      tier: 1,
      zoom: z,
      progress: 25,
      label: '全台代表大廟',
      desc: 'Zoom 7–9：全台 22 縣市旗艦代表廟宇（放大可看更多）',
    };
  }
  if (z <= 11) {
    return {
      tier: 2,
      zoom: z,
      progress: 50,
      label: '縣市知名寺廟',
      desc: 'Zoom 10–11：涵蓋指標大廟、地方名廟與啟用中之宗祠',
    };
  }
  if (z <= 13) {
    return {
      tier: 3,
      zoom: z,
      progress: 75,
      label: '地方廟會與信仰中心',
      desc: 'Zoom 12–13：解鎖全臺廟會慶典廟宇（視野上限 150 座）',
    };
  }
  return {
    tier: 4,
    zoom: z,
    progress: 100,
    label: '巷弄與全部寺廟 (11,900+)',
    desc: 'Zoom 14+：顯示巷弄間全部登記寺廟與宗祠（視野上限 260 座）',
  };
}

function buildDivIcon(item, isSelected) {
  const tier = item.isAncestral ? 2 : (item.tier || 4);
  const html = createDeityMarkerHTML({
    cat: item.cat || (item.isAncestral ? 'ancestral' : 'folk'),
    name: item.displayName || item.name || '',
    county: item.county || '',
    tier,
    festCount: item.festCount || (item.festivals ? item.festivals.length : 0),
    isSelected,
    isFeatured: tier <= 2,
  });

  return L.divIcon({
    className: 'leaflet-div-icon q-leaflet-divicon',
    html,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
}

function matchesFilters(item) {
  if (filters.county && item.county !== filters.county) return false;
  if (filters.deityCat && item.cat !== filters.deityCat) return false;
  return true;
}

function queryGridInBounds(bounds) {
  const south = bounds.getSouth();
  const north = bounds.getNorth();
  const west = bounds.getWest();
  const east = bounds.getEast();

  const minRow = Math.floor(south / GRID_STEP);
  const maxRow = Math.floor(north / GRID_STEP);
  const minCol = Math.floor(west / GRID_STEP);
  const maxCol = Math.floor(east / GRID_STEP);

  const hits = [];
  for (let r = minRow; r <= maxRow; r++) {
    for (let c = minCol; c <= maxCol; c++) {
      const cell = store.grid.get(`${r}_${c}`);
      if (!cell) continue;
      for (let i = 0; i < cell.length; i++) {
        const t = cell[i];
        if (t.lat >= south && t.lat <= north && t.lng >= west && t.lng <= east) {
          hits.push(t);
        }
      }
    }
  }
  return hits;
}

export function initMap(containerEl, cbs = {}) {
  callbacks = { ...callbacks, ...cbs };

  map = L.map(containerEl, {
    center: [23.75, 120.95],
    zoom: 8,
    minZoom: 7,
    maxZoom: 18,
    zoomControl: true,
    preferCanvas: false,
  });

  const osmLayer = L.tileLayer(
    'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> 貢獻者 | 內政部宗教開放資料',
      maxZoom: 19,
    }
  );
  osmLayer.addTo(map);

  markerLayer = L.layerGroup().addTo(map);

  let moveTimer = null;
  const scheduleRender = () => {
    if (moveTimer) clearTimeout(moveTimer);
    moveTimer = setTimeout(() => {
      renderVisibleMarkers();
    }, 60);
  };

  map.on('zoomend moveend', scheduleRender);
  map.on('click', () => {
    if (filters.selectedId !== null || filters.pinnedItem !== null) {
      clearSelection();
      callbacks.onDeselect?.();
    }
  });
  return map;
}

export function setFeaturedData(featuredArray) {
  store.featured = Array.isArray(featuredArray) ? featuredArray : [];
  store.featuredById.clear();
  for (const item of store.featured) {
    if (item && item.id) {
      store.featuredById.set(String(item.id), item);
    }
  }
  renderVisibleMarkers();
}

export function setAncestralData(ancestralArray) {
  store.ancestral = (Array.isArray(ancestralArray) ? ancestralArray : []).map((a) => ({
    ...a,
    cat: 'ancestral',
    isAncestral: true,
    tier: 2,
    festCount: 0,
  }));
  renderVisibleMarkers();
}

export function setAllTemplesData(templesAllJson) {
  if (!templesAllJson || !Array.isArray(templesAllJson.fields) || !Array.isArray(templesAllJson.rows)) {
    return;
  }
  const fields = templesAllJson.fields;
  const idxMap = Object.fromEntries(fields.map((f, idx) => [f, idx]));

  const parsed = [];
  store.grid.clear();
  store.templesById.clear();

  for (const row of templesAllJson.rows) {
    const id = String(row[idxMap.id] ?? '');
    const lng = Number(row[idxMap.lng]);
    const lat = Number(row[idxMap.lat]);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;

    const featuredMatch = store.featuredById.get(id);
    const obj = featuredMatch
      ? { ...featuredMatch }
      : {
          id,
          name: row[idxMap.name] || '',
          deity: row[idxMap.deity] || '',
          cat: row[idxMap.cat] || 'folk',
          county: row[idxMap.county] || '',
          addr: row[idxMap.addr] || '',
          religion: row[idxMap.religion] || '',
          regType: row[idxMap.regType] || '',
          phone: row[idxMap.phone] || '',
          leader: row[idxMap.leader] || '',
          taxId: row[idxMap.taxId] || '',
          lng,
          lat,
          tier: Number(row[idxMap.tier] || 4),
          festCount: Number(row[idxMap.festCount] || 0),
        };

    parsed.push(obj);
    store.templesById.set(id, obj);

    const key = getCellKey(obj.lat, obj.lng);
    let bucket = store.grid.get(key);
    if (!bucket) {
      bucket = [];
      store.grid.set(key, bucket);
    }
    bucket.push(obj);
  }

  store.allTemples = parsed;
  store.allLoaded = true;
  renderVisibleMarkers();
}

export function setFestivalsData(festivalsJson) {
  if (!festivalsJson) return;
  store.festivalsByTempleId = festivalsJson.byTempleId || {};
  store.festivalsByMonth = festivalsJson.byMonth || {};
  renderVisibleMarkers();
}

export function updateFilters(partialFilters) {
  Object.assign(filters, partialFilters);
  renderVisibleMarkers();
}

export function clearSelection() {
  const hadSelection = filters.selectedId !== null || filters.pinnedItem !== null;
  filters.selectedId = null;
  filters.pinnedItem = null;
  if (hadSelection) {
    renderVisibleMarkers();
  }
}

export function setSelectedId(id) {
  filters.selectedId = id ? String(id) : null;
  if (!filters.selectedId) {
    filters.pinnedItem = null;
  }
  renderVisibleMarkers();
}

export function flyToCounty(countyMeta) {
  if (!map || !countyMeta) return;
  const center = Array.isArray(countyMeta.center) ? countyMeta.center : [23.75, 120.95];
  const zoom = Number(countyMeta.zoom) || 11;
  map.flyTo(center, zoom, { duration: 0.7 });
}

export function flyToTarget(item, { open = true } = {}) {
  if (!map || !item) return;
  const lat = Number(item.lat);
  const lng = Number(item.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;

  filters.pinnedItem = item;
  filters.selectedId = String(item.id ?? '');

  if (item.isAncestral || item.cat === 'ancestral') {
    filters.showAncestral = true;
  }

  const targetZoom = Math.max(map.getZoom(), item.tier === 1 ? 11 : 14);
  map.flyTo([lat, lng], targetZoom, { duration: 0.75 });
  renderVisibleMarkers();

  if (open) {
    callbacks.onSelect?.(item);
  }
}

export function invalidateMapSize() {
  if (map) {
    map.invalidateSize({ animate: false });
  }
}

export function renderVisibleMarkers() {
  if (!map || !markerLayer) return;

  const zoom = map.getZoom();
  const tierInfo = getZoomTierInfo(zoom);
  const bounds = map.getBounds().pad(0.12);

  const candidateMap = new Map();
  let wasCapped = false;
  let capLimit = Infinity;

  const addCandidate = (item) => {
    if (!item || !Number.isFinite(Number(item.lat)) || !Number.isFinite(Number(item.lng))) return;
    const key = `${item.isAncestral ? 'anc_' : 't_'}${item.id}`;
    if (!candidateMap.has(key)) {
      candidateMap.set(key, item);
    }
  };

  // 1. Temple layer
  if (filters.showTemples) {
    if (filters.lunarMonth > 0) {
      // Festival Month Filter Mode: pull temples celebrating in that lunar month
      const monthRows = store.festivalsByMonth[String(filters.lunarMonth)] || [];
      const seenMonthTemples = new Set();
      const matched = [];
      for (const entry of monthRows) {
        const tId = String(entry[0]);
        if (seenMonthTemples.has(tId)) continue;
        seenMonthTemples.add(tId);
        const fullItem = store.featuredById.get(tId) || store.templesById.get(tId) || {
          id: tId,
          name: entry[1],
          county: entry[4],
          lng: Number(entry[5]),
          lat: Number(entry[6]),
          cat: entry[7] || 'folk',
          tier: 3,
          festCount: 1,
        };
        if (!matchesFilters(fullItem)) continue;
        if (zoom >= 11 && !bounds.contains([fullItem.lat, fullItem.lng])) continue;
        matched.push(fullItem);
      }
      matched.sort((a, b) => (a.tier || 4) - (b.tier || 4));
      const monthCap = zoom <= 9 ? 90 : (zoom <= 12 ? 150 : 240);
      if (matched.length > monthCap) {
        wasCapped = true;
        capLimit = monthCap;
      }
      for (const item of matched.slice(0, monthCap)) {
        addCandidate(item);
      }
    } else if (zoom <= 11) {
      // Zoom 7-9: Tier 1; Zoom 10-11: Tier 1 + Tier 2
      const maxTier = zoom <= 9 ? 1 : 2;
      const featuredSource = store.featured.length ? store.featured : [];
      for (const item of featuredSource) {
        if ((item.tier || 2) <= maxTier && matchesFilters(item)) {
          addCandidate(item);
        }
      }

      // If filtering by specific deity/county and featured has few matches, backfill from allTemples
      if ((filters.deityCat || filters.county) && store.allLoaded && candidateMap.size < 25) {
        const extra = [];
        for (const item of store.allTemples) {
          if (matchesFilters(item)) {
            if (zoom <= 9 || bounds.contains([item.lat, item.lng])) {
              extra.push(item);
            }
          }
        }
        extra.sort((a, b) => (a.tier || 4) - (b.tier || 4) || (b.festCount || 0) - (a.festCount || 0));
        for (const item of extra.slice(0, 60 - candidateMap.size)) {
          addCandidate(item);
        }
      }
    } else {
      // Zoom 12-13 (Tier 1-3, cap 150) or Zoom 14+ (All Tiers 1-4, cap 260)
      const isZ12 = zoom <= 13;
      const maxTier = isZ12 ? 3 : 4;
      capLimit = isZ12 ? CAP_Z12 : CAP_Z14;

      const sourcePool = store.allLoaded ? queryGridInBounds(bounds) : store.featured;
      const filtered = [];
      for (const item of sourcePool) {
        if ((item.tier || 4) > maxTier) continue;
        if (!matchesFilters(item)) continue;
        if (filters.showFestivals && (item.festCount || 0) === 0 && (item.tier || 4) > 2) continue;
        filtered.push(item);
      }

      filtered.sort(
        (a, b) => (a.tier || 4) - (b.tier || 4) || (b.festCount || 0) - (a.festCount || 0)
      );

      if (filtered.length > capLimit) {
        wasCapped = true;
      }
      for (const item of filtered.slice(0, capLimit)) {
        addCandidate(item);
      }
    }
  }

  // 2. Ancestral layer (when enabled, visible from Zoom 10+ or when filtered/zoomed)
  if (filters.showAncestral && (zoom >= 10 || filters.deityCat === 'ancestral' || filters.county)) {
    if (!filters.deityCat || filters.deityCat === 'ancestral') {
      for (const anc of store.ancestral) {
        if (filters.county && anc.county !== filters.county) continue;
        if (zoom >= 12 && !bounds.contains([anc.lat, anc.lng])) continue;
        addCandidate(anc);
      }
    }
  }

  // 3. Include pinned search/selected target only while actively selected
  if (
    filters.pinnedItem &&
    filters.selectedId !== null &&
    String(filters.pinnedItem.id ?? '') === String(filters.selectedId)
  ) {
    addCandidate(filters.pinnedItem);
  }

  // Render Leaflet markers
  markerLayer.clearLayers();
  const items = Array.from(candidateMap.values());
  for (const item of items) {
    const isSelected = filters.selectedId !== null && String(item.id) === String(filters.selectedId);
    const marker = L.marker([item.lat, item.lng], {
      icon: buildDivIcon(item, isSelected),
      zIndexOffset: isSelected ? 1000 : (item.tier === 1 ? 300 : (item.tier === 2 ? 150 : 0)),
      keyboard: true,
      title: item.displayName || item.name || '',
    });

    marker.on('click', (e) => {
      if (e?.originalEvent) {
        L.DomEvent.stopPropagation(e.originalEvent);
      }
      const clickedId = String(item.id ?? '');
      if (filters.selectedId !== null && clickedId === String(filters.selectedId)) {
        clearSelection();
        callbacks.onDeselect?.();
        return;
      }
      filters.selectedId = clickedId;
      filters.pinnedItem = item;
      renderVisibleMarkers();
      callbacks.onSelect?.(item);
    });

    markerLayer.addLayer(marker);
  }

  callbacks.onStatusChange?.({
    tierInfo,
    visibleCount: items.length,
    wasCapped,
    capLimit,
    allLoaded: store.allLoaded,
    lunarMonth: filters.lunarMonth,
  });
}
