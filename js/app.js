import { DEITY_CONFIG, renderDeitySVG } from './deities.js';
import {
  initMap,
  setFeaturedData,
  setAncestralData,
  setAllTemplesData,
  setFestivalsData,
  updateFilters,
  flyToCounty,
  flyToTarget,
  clearSelection,
  setSelectedId,
  getZoomTierInfo,
  invalidateMapSize,
} from './map.js';
import {
  initPanel,
  openPanel,
  closePanel,
  refreshPanelMode,
  isPanelOpen,
} from './panel.js';
import { initPassport, openPassport, updateBadge } from './passport.js';

const CANONICAL_DEITIES = [
  'mazu', 'tudigong', 'guandi', 'guanyin', 'buddha', 'xuantian',
  'nezha', 'baosheng', 'wangye', 'chenghuang', 'yuelao', 'wenchang',
  'qingshui', 'pioneer', 'shennong', 'yuhuang', 'folk', 'ancestral',
];

const COUNTY_ALIASES = {
  '台北': '臺北市',
  '台中': '臺中市',
  '台南': '臺南市',
  '台東': '臺東縣',
  '馬祖': '連江縣',
  '澎湖': '澎湖縣',
  '金門': '金門縣',
};

const appState = {
  isAdultMode: false,
  reduceMotion: false,
  isStdMap: false,
  county: '',
  deityCat: '',
  showTemples: true,
  showAncestral: false,
  showFestivals: false,
  lunarMonth: 0,
  stats: null,
  loreMap: {},
  featured: [],
  featuredById: new Map(),
  ancestral: [],
  allTemples: [],
  festivalsByTempleId: {},
  festivalsByMonth: {},
};

const dom = {};

function escapeHtml(text) {
  return String(text ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function showToast(msg, durationMs = 2800) {
  if (!dom.toastBanner) return;
  dom.toastBanner.textContent = msg;
  dom.toastBanner.hidden = false;
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    dom.toastBanner.hidden = true;
  }, durationMs);
}

function cacheDom() {
  dom.toggleFilterBtn = document.getElementById('toggle-filter-btn');
  dom.closeFilterBtn = document.getElementById('close-filter-btn');
  dom.reopenFilterBtn = document.getElementById('reopen-filter-btn');
  dom.filterDrawer = document.getElementById('filter-drawer');
  dom.drawerBackdrop = document.getElementById('drawer-backdrop');
  dom.resetFiltersBtn = document.getElementById('reset-filters-btn');

  dom.searchInput = document.getElementById('search-input');
  dom.searchClearBtn = document.getElementById('search-clear-btn');
  dom.searchResults = document.getElementById('search-results');

  dom.modeToggleBtn = document.getElementById('mode-toggle-btn');
  dom.motionToggleBtn = document.getElementById('motion-toggle-btn');
  dom.mapStyleBtn = document.getElementById('map-style-btn');
  dom.passportBtn = document.getElementById('passport-btn');
  dom.passportBadge = document.getElementById('passport-badge');
  dom.passportDialog = document.getElementById('passport-dialog');
  dom.passportBody = document.getElementById('passport-body');

  dom.zoomLevelBadge = document.getElementById('zoom-level-badge');
  dom.zoomTierLabel = document.getElementById('zoom-tier-label');
  dom.zoomTierDesc = document.getElementById('zoom-tier-desc');
  dom.zoomProgressFill = document.getElementById('zoom-progress-fill');

  dom.layerTemples = document.getElementById('layer-temples');
  dom.layerAncestral = document.getElementById('layer-ancestral');
  dom.layerFestivals = document.getElementById('layer-festivals');
  dom.countTemplesBadge = document.getElementById('count-temples-badge');
  dom.countAncestralBadge = document.getElementById('count-ancestral-badge');
  dom.countFestivalsBadge = document.getElementById('count-festivals-badge');
  dom.lunarMonthSelect = document.getElementById('lunar-month-select');
  dom.festivalMonthSummary = document.getElementById('festival-month-summary');

  dom.countyGrid = document.getElementById('county-grid');
  dom.activeCountyLabel = document.getElementById('active-county-label');
  dom.deityChipGrid = document.getElementById('deity-chip-grid');
  dom.activeDeityLabel = document.getElementById('active-deity-label');
  dom.datasetSummary = document.getElementById('dataset-summary');

  dom.mapCanvas = document.getElementById('map');
  dom.mapPillHint = document.getElementById('map-pill-hint');
  dom.toastBanner = document.getElementById('toast-banner');

  dom.infoPanel = document.getElementById('info-panel');
  dom.panelKindBadge = document.getElementById('panel-kind-badge');
  dom.panelCloseBtn = document.getElementById('panel-close-btn');
  dom.panelFlyBtn = document.getElementById('panel-fly-btn');
  dom.panelExpandBtn = document.getElementById('panel-expand-btn');
  dom.panelBody = document.getElementById('panel-body');
}

/* ==========================================================================
   Filter Drawer Open / Collapse
   ========================================================================== */

function isMobileViewport() {
  return window.matchMedia('(max-width: 900px)').matches;
}

function setDrawerOpen(open) {
  if (!dom.filterDrawer) return;
  dom.filterDrawer.classList.toggle('is-collapsed', !open);
  dom.toggleFilterBtn?.setAttribute('aria-expanded', String(open));
  dom.reopenFilterBtn?.setAttribute('aria-expanded', String(open));
  if (dom.reopenFilterBtn) {
    dom.reopenFilterBtn.hidden = open;
  }
  if (dom.drawerBackdrop) {
    dom.drawerBackdrop.hidden = !(open && isMobileViewport());
  }
  setTimeout(invalidateMapSize, 260);
}

/* ==========================================================================
   Counties & 18 Deity Filter Renderers
   ========================================================================== */

function renderCountyButtons() {
  if (!dom.countyGrid || !appState.stats?.counties) return;
  const counties = appState.stats.counties;
  const totalMappable = appState.stats.mappableTemples || 0;

  const allBtn = `
    <button type="button" class="county-btn is-all ${appState.county === '' ? 'is-active' : ''}" data-county="">
      <span>🌏 全台灣 22 縣市</span>
      <span class="county-btn-count">${totalMappable.toLocaleString()} 座</span>
    </button>
  `;

  const itemsHtml = counties.map((c) => `
    <button
      type="button"
      class="county-btn ${appState.county === c.name ? 'is-active' : ''}"
      data-county="${escapeHtml(c.name)}"
    >
      <span>${escapeHtml(c.name)}</span>
      <span class="county-btn-count">${Number(c.count || 0).toLocaleString()}</span>
    </button>
  `).join('');

  dom.countyGrid.innerHTML = allBtn + itemsHtml;

  dom.countyGrid.querySelectorAll('.county-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const county = btn.getAttribute('data-county') || '';
      selectCounty(county, true);
      if (isMobileViewport()) setDrawerOpen(false);
    });
  });
}

function clearActiveSelection() {
  closePanel({ notify: false });
  clearSelection();
}

function selectCounty(county, shouldFly = true) {
  clearActiveSelection();
  appState.county = county;
  if (dom.activeCountyLabel) {
    dom.activeCountyLabel.textContent = county || '全台灣';
  }
  dom.countyGrid?.querySelectorAll('.county-btn').forEach((btn) => {
    btn.classList.toggle('is-active', (btn.getAttribute('data-county') || '') === county);
  });

  updateFilters({ county });

  if (shouldFly) {
    if (!county) {
      flyToCounty({ center: [23.75, 120.95], zoom: 8 });
    } else {
      const meta = appState.stats?.counties?.find((c) => c.name === county);
      if (meta) {
        flyToCounty(meta);
      }
    }
  }
}

function renderDeityChips() {
  if (!dom.deityChipGrid) return;
  const counts = appState.stats?.deityCounts || {};

  const allChip = `
    <button type="button" class="deity-chip is-all ${appState.deityCat === '' ? 'is-active' : ''}" data-deity="">
      <span>✨ 顯示全部 18 位神明與宗祠</span>
    </button>
  `;

  const chipsHtml = CANONICAL_DEITIES.map((cat) => {
    const cfg = DEITY_CONFIG[cat] || { shortName: cat, name: cat };
    const cnt = counts[cat] ?? 0;
    return `
      <button
        type="button"
        class="deity-chip ${appState.deityCat === cat ? 'is-active' : ''}"
        data-deity="${escapeHtml(cat)}"
        title="${escapeHtml(cfg.name)}"
      >
        <span class="deity-chip-icon" aria-hidden="true">${renderDeitySVG(cat, 22)}</span>
        <span class="deity-chip-text">${escapeHtml(cfg.shortName || cfg.name)}</span>
        <span class="deity-chip-count">${cnt}</span>
      </button>
    `;
  }).join('');

  dom.deityChipGrid.innerHTML = allChip + chipsHtml;

  dom.deityChipGrid.querySelectorAll('.deity-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.getAttribute('data-deity') || '';
      selectDeity(cat);
      if (isMobileViewport()) setDrawerOpen(false);
    });
  });
}

function selectDeity(cat) {
  clearActiveSelection();
  appState.deityCat = cat;
  if (cat === 'ancestral' && !appState.showAncestral) {
    appState.showAncestral = true;
    if (dom.layerAncestral) dom.layerAncestral.checked = true;
  }
  if (dom.activeDeityLabel) {
    dom.activeDeityLabel.textContent = cat ? (DEITY_CONFIG[cat]?.shortName || cat) : '全部神明';
  }
  dom.deityChipGrid?.querySelectorAll('.deity-chip').forEach((btn) => {
    btn.classList.toggle('is-active', (btn.getAttribute('data-deity') || '') === cat);
  });
  updateFilters({
    deityCat: cat,
    showAncestral: appState.showAncestral,
  });
}

/* ==========================================================================
   Unified Instant Search
   ========================================================================== */

let activeSearchIdx = -1;
let currentSearchHits = [];

function normalizeQuery(q) {
  return String(q || '').trim().replaceAll('台', '臺');
}

function buildSearchHits(rawQuery) {
  const q = rawQuery.trim();
  if (!q) return [];
  const qNorm = normalizeQuery(q).toLowerCase();
  const qRawLower = q.toLowerCase();
  const hits = [];

  // 1. Counties (including 台/臺 and 馬祖 alias)
  const aliasedCounty = COUNTY_ALIASES[q] || COUNTY_ALIASES[q.replaceAll('臺', '台')];
  if (appState.stats?.counties) {
    for (const c of appState.stats.counties) {
      if (
        c.name.toLowerCase().includes(qNorm) ||
        c.name.replaceAll('臺', '台').toLowerCase().includes(qRawLower) ||
        (aliasedCounty && c.name === aliasedCounty)
      ) {
        hits.push({
          type: 'county',
          title: c.name,
          sub: `快速飛往 ${c.name}（共 ${Number(c.count).toLocaleString()} 座寺廟）`,
          tag: '縣市',
          iconHtml: '🗺️',
          payload: c,
        });
      }
    }
  }

  // 2. 18 Deities
  for (const cat of CANONICAL_DEITIES) {
    const cfg = DEITY_CONFIG[cat];
    const lore = appState.loreMap?.[cat];
    const haystack = `${cfg?.name || ''} ${cfg?.shortName || ''} ${lore?.nickname || ''}`.toLowerCase();
    if (haystack.includes(qRawLower) || haystack.includes(qNorm)) {
      hits.push({
        type: 'deity',
        title: cfg?.name || cat,
        sub: lore?.nickname ? `暱稱：${lore.nickname}` : '篩選此神明主祀寺廟',
        tag: '神明',
        iconHtml: renderDeitySVG(cat, 24),
        payload: cat,
      });
    }
  }

  // 3. Featured temples (highest priority)
  const seenTempleIds = new Set();
  for (const item of appState.featured) {
    const name = item.displayName || item.name || '';
    const hay = `${name} ${item.name || ''} ${item.deity || ''} ${item.county || ''} ${item.addr || ''}`.toLowerCase();
    if (hay.includes(qRawLower) || hay.includes(qNorm)) {
      seenTempleIds.add(String(item.id));
      hits.push({
        type: 'temple',
        title: name,
        sub: `${item.county || ''} · ${item.deity || ''} ${item.heritageLevel ? `· ${item.heritageLevel}` : ''}`,
        tag: item.tier === 1 ? '代表大廟' : '知名寺廟',
        iconHtml: renderDeitySVG(item.cat || 'folk', 24),
        payload: item,
      });
    }
    if (hits.length >= 16) break;
  }

  // 4. Ancestral halls
  for (const anc of appState.ancestral) {
    const hay = `${anc.name} ${anc.surname || ''} ${anc.county || ''} ${anc.addr || ''}`.toLowerCase();
    if (hay.includes(qRawLower) || hay.includes(qNorm)) {
      hits.push({
        type: 'ancestral',
        title: anc.name,
        sub: `${anc.county || ''} · ${anc.surname || ''}氏宗祠`,
        tag: '宗祠',
        iconHtml: renderDeitySVG('ancestral', 24),
        payload: anc,
      });
    }
    if (hits.length >= 20) break;
  }

  // 5. All temples (11,900+)
  if (hits.length < 20 && appState.allTemples.length) {
    for (const t of appState.allTemples) {
      if (seenTempleIds.has(String(t.id))) continue;
      const hay = `${t.name} ${t.deity} ${t.county} ${t.addr}`.toLowerCase();
      if (hay.includes(qRawLower) || hay.includes(qNorm)) {
        seenTempleIds.add(String(t.id));
        hits.push({
          type: 'temple',
          title: t.name,
          sub: `${t.county} · 主祀 ${t.deity || '神明'} · ${t.addr}`,
          tag: t.festCount > 0 ? '廟會寺廟' : '寺廟',
          iconHtml: renderDeitySVG(t.cat || 'folk', 24),
          payload: t,
        });
      }
      if (hits.length >= 20) break;
    }
  }

  return hits.slice(0, 18);
}

function renderSearchDropdown(hits) {
  if (!dom.searchResults) return;
  currentSearchHits = hits;
  activeSearchIdx = -1;

  const hasQuery = Boolean(dom.searchInput?.value.trim());
  if (!hasQuery) {
    dom.searchResults.hidden = true;
    dom.searchInput?.setAttribute('aria-expanded', 'false');
    return;
  }

  if (!hits.length) {
    dom.searchResults.innerHTML = `<li class="search-empty">找不到符合的寺廟、宗祠、神明或縣市</li>`;
    dom.searchResults.hidden = false;
    dom.searchInput?.setAttribute('aria-expanded', 'true');
    return;
  }

  dom.searchResults.innerHTML = hits.map((h, i) => `
    <li class="search-item" role="option" id="search-opt-${i}" data-idx="${i}" aria-selected="false">
      <span class="search-item-icon" aria-hidden="true">${h.iconHtml}</span>
      <span class="search-item-main">
        <div class="search-item-title">${escapeHtml(h.title)}</div>
        <div class="search-item-sub">${escapeHtml(h.sub)}</div>
      </span>
      <span class="search-item-tag">${escapeHtml(h.tag)}</span>
    </li>
  `).join('');

  dom.searchResults.hidden = false;
  dom.searchInput?.setAttribute('aria-expanded', 'true');

  dom.searchResults.querySelectorAll('.search-item').forEach((li) => {
    li.addEventListener('click', () => {
      const idx = Number(li.getAttribute('data-idx'));
      if (currentSearchHits[idx]) {
        applySearchHit(currentSearchHits[idx]);
      }
    });
  });
}

function applySearchHit(hit) {
  if (!hit) return;
  dom.searchResults.hidden = true;
  dom.searchInput?.setAttribute('aria-expanded', 'false');

  if (hit.type === 'county') {
    selectCounty(hit.payload.name, true);
    showToast(`🗺️ 已飛往 ${hit.payload.name}`);
  } else if (hit.type === 'deity') {
    selectDeity(hit.payload);
    showToast(`✨ 已篩選主祀「${hit.title}」的寺廟`);
  } else {
    const item = hit.payload;
    if (hit.type === 'ancestral' && !appState.showAncestral) {
      appState.showAncestral = true;
      if (dom.layerAncestral) dom.layerAncestral.checked = true;
      updateFilters({ showAncestral: true });
    } else if (hit.type === 'temple' && !appState.showTemples) {
      appState.showTemples = true;
      if (dom.layerTemples) dom.layerTemples.checked = true;
      updateFilters({ showTemples: true });
    }
    flyToTarget(item, { open: true });
  }
}

/* ==========================================================================
   Map Status & Panel Callbacks
   ========================================================================== */

function handleMapStatus({ tierInfo, visibleCount, wasCapped, capLimit, allLoaded, lunarMonth }) {
  if (dom.zoomLevelBadge) dom.zoomLevelBadge.textContent = `Z${tierInfo.zoom}`;
  if (dom.zoomTierLabel) dom.zoomTierLabel.textContent = tierInfo.label;
  if (dom.zoomTierDesc) dom.zoomTierDesc.textContent = tierInfo.desc;
  if (dom.zoomProgressFill) dom.zoomProgressFill.style.width = `${tierInfo.progress}%`;

  if (dom.mapPillHint) {
    const parts = [`${tierInfo.label} · 顯示 ${visibleCount} 處`];
    if (lunarMonth > 0) {
      parts.push(`農曆 ${lunarMonth} 月廟會`);
    }
    if (wasCapped) {
      parts.push(`此區密度高已精選前 ${capLimit} 座，繼續放大可看巷弄全廟`);
    } else if (!allLoaded) {
      parts.push('背景載入全臺 11,900+ 寺廟索引中…');
    }
    dom.mapPillHint.textContent = parts.join(' ｜ ');
  }
}

function handleSelectMarker(item) {
  if (isMobileViewport() && !dom.filterDrawer?.classList.contains('is-collapsed')) {
    setDrawerOpen(false);
  }
  const enriched = appState.featuredById.get(String(item.id)) || item;
  openPanel(enriched, {
    loreMap: appState.loreMap,
    festivalsByTemple: appState.festivalsByTempleId,
    isAdultMode: appState.isAdultMode,
  });
}

/* ==========================================================================
   Event Wiring
   ========================================================================== */

function wireEvents() {
  // Initial drawer state based on viewport
  if (isMobileViewport()) {
    setDrawerOpen(false);
  }

  const mobileMq = window.matchMedia('(max-width: 900px)');
  mobileMq.addEventListener('change', (e) => {
    setDrawerOpen(!e.matches);
  });

  dom.toggleFilterBtn?.addEventListener('click', () => {
    const currentlyCollapsed = dom.filterDrawer?.classList.contains('is-collapsed');
    setDrawerOpen(Boolean(currentlyCollapsed));
  });
  dom.closeFilterBtn?.addEventListener('click', () => setDrawerOpen(false));
  dom.reopenFilterBtn?.addEventListener('click', () => setDrawerOpen(true));
  dom.drawerBackdrop?.addEventListener('click', () => setDrawerOpen(false));

  // Reset filters
  dom.resetFiltersBtn?.addEventListener('click', () => {
    clearActiveSelection();
    appState.county = '';
    appState.deityCat = '';
    appState.showTemples = true;
    appState.showAncestral = false;
    appState.showFestivals = false;
    appState.lunarMonth = 0;

    if (dom.layerTemples) dom.layerTemples.checked = true;
    if (dom.layerAncestral) dom.layerAncestral.checked = false;
    if (dom.layerFestivals) dom.layerFestivals.checked = false;
    if (dom.lunarMonthSelect) dom.lunarMonthSelect.value = '0';
    if (dom.festivalMonthSummary) dom.festivalMonthSummary.hidden = true;

    selectCounty('', false);
    selectDeity('');
    updateFilters({
      showTemples: true,
      showAncestral: false,
      showFestivals: false,
      lunarMonth: 0,
      selectedId: null,
      pinnedItem: null,
    });
    flyToCounty({ center: [23.75, 120.95], zoom: 8 });
    if (isMobileViewport()) {
      setDrawerOpen(false);
    }
    showToast('🔄 已重設全部篩選條件');
  });

  // Layer checkboxes
  dom.layerTemples?.addEventListener('change', () => {
    clearActiveSelection();
    appState.showTemples = dom.layerTemples.checked;
    updateFilters({ showTemples: appState.showTemples });
  });

  dom.layerAncestral?.addEventListener('change', () => {
    clearActiveSelection();
    appState.showAncestral = dom.layerAncestral.checked;
    updateFilters({ showAncestral: appState.showAncestral });
    if (appState.showAncestral) {
      showToast('🏛️ 已開啟宗祠圖層（縮放 Z10+ 或點選縣市即可查看）');
    }
  });

  dom.layerFestivals?.addEventListener('change', () => {
    clearActiveSelection();
    appState.showFestivals = dom.layerFestivals.checked;
    updateFilters({ showFestivals: appState.showFestivals });
  });

  dom.lunarMonthSelect?.addEventListener('change', () => {
    clearActiveSelection();
    const month = Number(dom.lunarMonthSelect.value || 0);
    appState.lunarMonth = month;
    if (month > 0) {
      appState.showTemples = true;
      appState.showFestivals = true;
      if (dom.layerTemples) dom.layerTemples.checked = true;
      if (dom.layerFestivals) dom.layerFestivals.checked = true;

      const list = appState.festivalsByMonth[String(month)] || [];
      if (dom.festivalMonthSummary) {
        dom.festivalMonthSummary.hidden = false;
        dom.festivalMonthSummary.textContent = `農曆 ${month} 月共有 ${list.length} 筆慶典活動！已標出對應寺廟。`;
      }
    } else if (dom.festivalMonthSummary) {
      dom.festivalMonthSummary.hidden = true;
    }

    updateFilters({
      lunarMonth: month,
      showTemples: appState.showTemples,
      showFestivals: appState.showFestivals,
    });
  });

  // Top Bar Mode / Motion / Map Style / Passport
  dom.modeToggleBtn?.addEventListener('click', () => {
    appState.isAdultMode = !appState.isAdultMode;
    document.body.classList.toggle('mode-adult', appState.isAdultMode);
    document.body.classList.toggle('mode-youth', !appState.isAdultMode);
    dom.modeToggleBtn.setAttribute('aria-pressed', String(appState.isAdultMode));
    dom.modeToggleBtn.setAttribute(
      'aria-label',
      appState.isAdultMode
        ? '目前：成人文史模式，點擊切換國小國中探險模式'
        : '目前：國小國中探險模式，點擊切換成人文史模式'
    );
    dom.modeToggleBtn.innerHTML = appState.isAdultMode
      ? '<span aria-hidden="true">🎓</span><span class="btn-label">成人文史</span>'
      : '<span aria-hidden="true">👦</span><span class="btn-label">國小國中探險</span>';
    refreshPanelMode(appState.isAdultMode);
  });

  dom.motionToggleBtn?.addEventListener('click', () => {
    appState.reduceMotion = !appState.reduceMotion;
    document.body.classList.toggle('reduce-motion', appState.reduceMotion);
    dom.motionToggleBtn.setAttribute('aria-pressed', String(appState.reduceMotion));
    dom.motionToggleBtn.setAttribute(
      'aria-label',
      appState.reduceMotion
        ? '目前：靜態神像，點擊切換動態神像'
        : '動態神像效果，點擊切換靜態'
    );
    dom.motionToggleBtn.innerHTML = appState.reduceMotion
      ? '<span aria-hidden="true">⏸️</span><span class="btn-label">靜態</span>'
      : '<span aria-hidden="true">✨</span><span class="btn-label">動態神像</span>';
  });

  dom.mapStyleBtn?.addEventListener('click', () => {
    appState.isStdMap = !appState.isStdMap;
    document.body.classList.toggle('map-style-std', appState.isStdMap);
    document.body.classList.toggle('map-style-q', !appState.isStdMap);
    dom.mapStyleBtn.setAttribute('aria-pressed', String(appState.isStdMap));
    dom.mapStyleBtn.setAttribute(
      'aria-label',
      appState.isStdMap
        ? '目前：標準地圖，點擊切換 Q 版地圖'
        : '目前：Q版地圖，點擊切換標準地圖'
    );
    dom.mapStyleBtn.innerHTML = appState.isStdMap
      ? '<span aria-hidden="true">🗺️</span><span class="btn-label">標準地圖</span>'
      : '<span aria-hidden="true">🎨</span><span class="btn-label">Q版地圖</span>';
  });

  dom.passportBtn?.addEventListener('click', () => {
    openPassport(appState.stats?.counties);
  });

  // Search input & keyboard nav
  dom.searchInput?.addEventListener('input', () => {
    const val = dom.searchInput.value;
    if (dom.searchClearBtn) dom.searchClearBtn.hidden = !val;
    renderSearchDropdown(buildSearchHits(val));
  });

  dom.searchInput?.addEventListener('focus', () => {
    if (dom.searchInput.value.trim()) {
      renderSearchDropdown(buildSearchHits(dom.searchInput.value));
    }
  });

  dom.searchClearBtn?.addEventListener('click', () => {
    dom.searchInput.value = '';
    dom.searchClearBtn.hidden = true;
    dom.searchResults.hidden = true;
    dom.searchInput.setAttribute('aria-expanded', 'false');
    dom.searchInput.focus();
  });

  dom.searchInput?.addEventListener('keydown', (e) => {
    if (dom.searchResults.hidden || !currentSearchHits.length) return;
    const items = dom.searchResults.querySelectorAll('.search-item');
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      activeSearchIdx = (activeSearchIdx + 1) % items.length;
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      activeSearchIdx = (activeSearchIdx - 1 + items.length) % items.length;
    } else if (e.key === 'Enter' && activeSearchIdx >= 0) {
      e.preventDefault();
      applySearchHit(currentSearchHits[activeSearchIdx]);
      return;
    } else if (e.key === 'Escape') {
      dom.searchResults.hidden = true;
      dom.searchInput.setAttribute('aria-expanded', 'false');
      return;
    } else {
      return;
    }
    items.forEach((el, idx) => {
      el.classList.toggle('is-active', idx === activeSearchIdx);
      el.setAttribute('aria-selected', String(idx === activeSearchIdx));
      if (idx === activeSearchIdx) {
        el.scrollIntoView({ block: 'nearest' });
      }
    });
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.search-box')) {
      dom.searchResults.hidden = true;
      dom.searchInput?.setAttribute('aria-expanded', 'false');
    }
  });

  // Escape closes non-modal complementary info panel (native <dialog> handles its own Escape!)
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (dom.passportDialog?.open) return;
    if (!dom.searchResults?.hidden) {
      dom.searchResults.hidden = true;
      dom.searchInput?.setAttribute('aria-expanded', 'false');
      return;
    }
    if (isPanelOpen()) {
      clearActiveSelection();
      return;
    }
    if (isMobileViewport() && !dom.filterDrawer?.classList.contains('is-collapsed')) {
      setDrawerOpen(false);
    }
  });
}

/* ==========================================================================
   Progressive Boot
   ========================================================================== */

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} loading ${url}`);
  }
  return res.json();
}

async function boot() {
  window.__TEMPLE_APP_BOOTED__ = true;
  cacheDom();

  try {
    initMap(dom.mapCanvas, {
      onSelect: handleSelectMarker,
      onDeselect: () => closePanel({ notify: false }),
      onStatusChange: handleMapStatus,
    });

    initPanel({
      panelEl: dom.infoPanel,
      bodyEl: dom.panelBody,
      kindBadgeEl: dom.panelKindBadge,
      closeBtnEl: dom.panelCloseBtn,
      flyBtnEl: dom.panelFlyBtn,
      expandBtnEl: dom.panelExpandBtn,
      onFlyTo: (item) => flyToTarget(item, { open: false }),
      onClose: () => clearSelection(),
      onStampAwarded: (res, name) => {
        updateBadge();
        showToast(`🏅 已收集「${name}」印章！（神明 ${res.deityCount}/18 · 縣市 ${res.countyCount}/22）`);
      },
      onOpenPassport: () => openPassport(appState.stats?.counties),
    });

    initPassport({
      dialogEl: dom.passportDialog,
      bodyEl: dom.passportBody,
      badgeEl: dom.passportBadge,
      onJumpCounty: (county) => {
        selectCounty(county, true);
        showToast(`🗺️ 已飛往 ${county}，快找找看附近寺廟！`);
      },
    });

    wireEvents();
  } catch (err) {
    console.error('Failed to initialize map UI:', err);
    if (dom.mapPillHint) {
      dom.mapPillHint.textContent = `⚠️ 地圖初始化失敗：${err?.message || err}`;
    }
    return;
  }

  // Phase 1: Critical curated + summary + lore + ancestral data (renders immediately)
  try {
    const [featured, loreMap, stats, ancestral] = await Promise.all([
      fetchJson('./data/featured.json'),
      fetchJson('./data/deity_lore.json'),
      fetchJson('./data/stats.json'),
      fetchJson('./data/ancestral.json'),
    ]);

    appState.featured = Array.isArray(featured) ? featured : [];
    appState.featuredById = new Map(appState.featured.map((item) => [String(item.id), item]));
    appState.loreMap = loreMap || {};
    appState.stats = stats || {};
    appState.ancestral = Array.isArray(ancestral) ? ancestral : [];

    if (dom.countTemplesBadge && stats?.mappableTemples) {
      dom.countTemplesBadge.textContent = stats.mappableTemples.toLocaleString();
    }
    if (dom.countAncestralBadge && stats?.totalAncestral != null) {
      dom.countAncestralBadge.textContent = String(stats.totalAncestral);
    }
    if (dom.countFestivalsBadge && stats?.totalFestivals) {
      dom.countFestivalsBadge.textContent = stats.totalFestivals.toLocaleString();
    }
    if (dom.datasetSummary && stats) {
      dom.datasetSummary.textContent = `資料來源：內政部宗教開放資料（${Number(stats.mappableTemples || 0).toLocaleString()} 座寺廟、${stats.totalAncestral || 0} 座宗祠、${Number(stats.totalFestivals || 0).toLocaleString()} 筆慶典）`;
    }

    renderCountyButtons();
    renderDeityChips();
    setFeaturedData(appState.featured);
    setAncestralData(appState.ancestral);
  } catch (err) {
    console.error('Failed to load initial datasets:', err);
    if (dom.mapPillHint) {
      dom.mapPillHint.textContent = '⚠️ 載入初期地圖資料失敗，請重新整理頁面。';
    }
  }

  // Phase 2: Full dataset + festivals asynchronously in background
  try {
    const [templesAll, festivals] = await Promise.all([
      fetchJson('./data/temples_all.json'),
      fetchJson('./data/festivals.json'),
    ]);

    if (festivals) {
      appState.festivalsByTempleId = festivals.byTempleId || {};
      appState.festivalsByMonth = festivals.byMonth || {};
      setFestivalsData(festivals);
    }

    if (templesAll && Array.isArray(templesAll.fields) && Array.isArray(templesAll.rows)) {
      const idxMap = Object.fromEntries(templesAll.fields.map((f, i) => [f, i]));
      appState.allTemples = templesAll.rows.map((row) => ({
        id: String(row[idxMap.id] ?? ''),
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
        lng: Number(row[idxMap.lng]),
        lat: Number(row[idxMap.lat]),
        tier: Number(row[idxMap.tier] || 4),
        festCount: Number(row[idxMap.festCount] || 0),
      }));
      setAllTemplesData(templesAll);
    }
  } catch (err) {
    console.error('Background dataset load failed:', err);
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
