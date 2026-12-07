import { DEITY_CONFIG, renderDeitySVG } from './deities.js';

const STORAGE_KEY = 'tw_temple_q_passport_v1';

const ALL_COUNTIES = [
  '臺北市', '新北市', '基隆市', '桃園市', '新竹市', '新竹縣',
  '苗栗縣', '臺中市', '彰化縣', '南投縣', '雲林縣', '嘉義市',
  '嘉義縣', '臺南市', '高雄市', '屏東縣', '宜蘭縣', '花蓮縣',
  '臺東縣', '澎湖縣', '金門縣', '連江縣',
];

const ALL_DEITY_CATS = [
  'mazu', 'tudigong', 'guandi', 'guanyin', 'buddha', 'xuantian',
  'nezha', 'baosheng', 'wangye', 'chenghuang', 'yuelao', 'wenchang',
  'qingshui', 'pioneer', 'shennong', 'yuhuang', 'folk', 'ancestral',
];

let state = loadState();
let refs = {
  dialog: null,
  body: null,
  badge: null,
  onJumpCounty: null,
  counties: ALL_COUNTIES,
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { counties: [], deities: [], temples: [] };
    }
    const parsed = JSON.parse(raw);
    return {
      counties: Array.isArray(parsed.counties) ? parsed.counties : [],
      deities: Array.isArray(parsed.deities) ? parsed.deities : [],
      temples: Array.isArray(parsed.temples) ? parsed.temples : [],
    };
  } catch {
    return { counties: [], deities: [], temples: [] };
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota / private mode errors gracefully
  }
}

function escapeHtml(text) {
  return String(text ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function installClosedByFallback(dialog) {
  if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;
  const outside = (e) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  let pressedOutside = false;
  dialog.addEventListener('pointerdown', (e) => {
    pressedOutside = outside(e);
  });
  dialog.addEventListener('pointerup', (e) => {
    if (pressedOutside && outside(e) && dialog.open) {
      dialog.close();
    }
  });
}

export function initPassport({ dialogEl, bodyEl, badgeEl, onJumpCounty }) {
  refs.dialog = dialogEl;
  refs.body = bodyEl;
  refs.badge = badgeEl;
  refs.onJumpCounty = onJumpCounty;

  installClosedByFallback(dialogEl);

  if (dialogEl) {
    dialogEl.addEventListener('close', () => {
      dialogEl.returnValue = '';
    });
  }

  updateBadge();
}

export function updateBadge() {
  if (!refs.badge) return;
  refs.badge.textContent = String(state.deities.length);
  refs.badge.title = `已收集 ${state.deities.length}/18 位神明印章、${state.counties.length}/22 縣市`;
}

export function hasTempleStamp(templeId) {
  if (!templeId) return false;
  return state.temples.some((t) => String(t.id) === String(templeId));
}

export function awardStamp({ id, name, county, cat }) {
  const safeCat = DEITY_CONFIG[cat] ? cat : 'folk';
  let isNewCounty = false;
  let isNewDeity = false;
  let isNewTemple = false;

  if (county && ALL_COUNTIES.includes(county) && !state.counties.includes(county)) {
    state.counties.push(county);
    isNewCounty = true;
  }

  if (!state.deities.includes(safeCat)) {
    state.deities.push(safeCat);
    isNewDeity = true;
  }

  const strId = String(id ?? name ?? '');
  if (strId && !state.temples.some((t) => String(t.id) === strId)) {
    state.temples.unshift({
      id: strId,
      name: name || '未知寺廟',
      county: county || '',
      cat: safeCat,
      ts: Date.now(),
    });
    if (state.temples.length > 200) {
      state.temples.length = 200;
    }
    isNewTemple = true;
  }

  saveState();
  updateBadge();

  return {
    isNewCounty,
    isNewDeity,
    isNewTemple,
    deityCount: state.deities.length,
    countyCount: state.counties.length,
    templeCount: state.temples.length,
  };
}

export function getPassportStats() {
  return {
    counties: [...state.counties],
    deities: [...state.deities],
    temples: [...state.temples],
  };
}

export function renderPassportBody(countiesMeta) {
  if (!refs.body) return;
  const countyNames = Array.isArray(countiesMeta) && countiesMeta.length
    ? countiesMeta.map((c) => c.name)
    : ALL_COUNTIES;
  refs.counties = countyNames;

  const deityCardsHtml = ALL_DEITY_CATS.map((cat) => {
    const cfg = DEITY_CONFIG[cat] || { name: cat, shortName: cat };
    const earned = state.deities.includes(cat);
    return `
      <div class="stamp-card ${earned ? 'is-earned' : ''}">
        <div class="${earned ? `q-anim-${escapeHtml(cat)}` : ''}" aria-hidden="true">
          ${renderDeitySVG(cat, 44)}
        </div>
        <div class="stamp-card-name">${escapeHtml(cfg.shortName || cfg.name)}</div>
        <div class="stamp-card-status">${earned ? '✅ 已集章' : '待探索'}</div>
      </div>
    `;
  }).join('');

  const countyButtonsHtml = countyNames.map((county) => {
    const earned = state.counties.includes(county);
    return `
      <button
        type="button"
        class="passport-county-btn ${earned ? 'is-earned' : ''}"
        data-county="${escapeHtml(county)}"
      >
        <span>${escapeHtml(county)}</span>
        <span aria-hidden="true">${earned ? '✅' : '🧭'}</span>
      </button>
    `;
  }).join('');

  refs.body.innerHTML = `
    <div class="passport-stats-row">
      <div class="passport-stat-box">
        <div class="passport-stat-num">${state.deities.length} / 18</div>
        <div class="passport-stat-label">Q 版神明印章</div>
      </div>
      <div class="passport-stat-box">
        <div class="passport-stat-num">${state.counties.length} / ${countyNames.length}</div>
        <div class="passport-stat-label">已踏足台灣縣市</div>
      </div>
      <div class="passport-stat-box">
        <div class="passport-stat-num">${state.temples.length}</div>
        <div class="passport-stat-label">累計打卡寺廟／宗祠</div>
      </div>
    </div>

    <section aria-labelledby="passport-deity-heading">
      <h2 id="passport-deity-heading" class="passport-section-title">✨ 18 位 Q 版神明集章冊</h2>
      <div class="passport-deity-grid">${deityCardsHtml}</div>
    </section>

    <section aria-labelledby="passport-county-heading">
      <h2 id="passport-county-heading" class="passport-section-title">🗺️ 全台 22 縣市探險足跡（點擊立即飛往該縣市）</h2>
      <div class="passport-county-grid">${countyButtonsHtml}</div>
    </section>

    <div class="passport-footer-actions">
      <button type="button" id="passport-reset-btn" class="btn-reset-passport">清除護照紀錄</button>
    </div>
  `;

  refs.body.querySelectorAll('.passport-county-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const county = btn.getAttribute('data-county');
      if (refs.dialog?.open) {
        refs.dialog.close();
      }
      if (county && typeof refs.onJumpCounty === 'function') {
        refs.onJumpCounty(county);
      }
    });
  });

  const resetBtn = refs.body.querySelector('#passport-reset-btn');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      state = { counties: [], deities: [], temples: [] };
      saveState();
      updateBadge();
      renderPassportBody(countiesMeta);
    });
  }
}

export function openPassport(countiesMeta) {
  if (!refs.dialog) return;
  renderPassportBody(countiesMeta);
  if (!refs.dialog.open) {
    refs.dialog.showModal();
  }
}
