import { DEITY_CONFIG, renderDeitySVG } from './deities.js';
import { awardStamp, hasTempleStamp } from './passport.js';

let refs = {
  panel: null,
  body: null,
  kindBadge: null,
  closeBtn: null,
  flyBtn: null,
  expandBtn: null,
  onFlyTo: null,
  onClose: null,
  onStampAwarded: null,
  onOpenPassport: null,
};

let currentItem = null;
let currentContext = {
  loreMap: {},
  festivalsByTemple: {},
  isAdultMode: false,
};

function escapeHtml(text) {
  return String(text ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function sanitizeUrl(url) {
  if (!url) return '';
  try {
    const parsed = new URL(url, window.location.href);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href;
    }
  } catch {
    return '';
  }
  return '';
}

function buildFriendlyStory(item, lore) {
  if (item.isAncestral || item.cat === 'ancestral') {
    const surnameText = item.surname ? `「${item.surname}」氏家族` : '宗親家族';
    return `這座位於${item.county || '台灣'}的「${item.name}」是凝聚${surnameText}血脈記憶的重要宗祠。人們會在歲時節慶與祭祖日齊聚一堂，緬懷先人渡海開墾的故事、傳承家風與家族歷史！`;
  }
  const deityName = item.deity || lore?.title || '地方守護神明';
  const festNote = item.festCount > 0
    ? `這裡也是地方廟會的熱鬧據點，每年共有 ${item.festCount} 筆重要宗教慶典紀錄！`
    : '平常是附近居民散步、祈福與交流生活大小事的溫暖據點。';
  return `「${item.name}」坐落於${item.county || '台灣'}，主祀「${deityName}」。${lore?.kidIntro ? lore.kidIntro : ''} ${festNote}`.trim();
}

function buildAutoQuiz(item, lore, cat) {
  if (item.quiz && item.quiz.question && Array.isArray(item.quiz.options)) {
    return item.quiz;
  }
  const cfg = DEITY_CONFIG[cat] || DEITY_CONFIG.folk;
  if (cat === 'ancestral' || item.isAncestral) {
    return {
      question: `走進「${item.name}」這類台灣傳統宗祠，屋頂常見的「燕尾翹脊」與神龕主要代表什麼意義？`,
      options: [
        '敬奉祖先、凝聚宗親與傳承家族歷史',
        '專門用來停放漁船的倉庫',
        '現代高速鐵路的候車站',
      ],
      answer: 0,
      explain: '宗祠是慎終追遠、祭祀歷代祖先與聯繫宗親感情的重要文化場所喔！',
    };
  }
  const propsText = lore?.props?.length ? lore.props.slice(0, 2).join('、') : '傳統法器與祝福';
  const prayText = lore?.prayFor?.length ? lore.prayFor.slice(0, 2).join('、') : '平安與順利';
  return {
    question: `來到主祀「${cfg?.name || item.deity || '守護神'}」的廟宇參拜時，大家最常祈求什麼呢？`,
    options: [
      `${prayText}（常見法寶：${propsText}）`,
      '幫手機免費升級硬體容量',
      '舉辦奧運游泳決賽',
    ],
    answer: 0,
    explain: `${cfg?.name || '神明'}以「${prayText}」著稱，下次到廟裡可以找找看有沒有「${propsText}」喔！`,
  };
}

function getTierBadgeLabel(item) {
  if (item.isAncestral || item.cat === 'ancestral') return '🏛️ 家族宗祠';
  if (item.tier === 1) return '⭐ 全台代表大廟';
  if (item.tier === 2) return '🌟 縣市知名寺廟';
  if (item.tier === 3) return '🏮 廟會信仰中心';
  return '🏯 地方生活寺廟';
}

function renderPanel() {
  if (!refs.body || !currentItem) return;
  const item = currentItem;
  const cat = DEITY_CONFIG[item.cat] ? item.cat : (item.isAncestral ? 'ancestral' : 'folk');
  const cfg = DEITY_CONFIG[cat] || { name: '民間信仰', shortName: '民間信仰' };
  const lore = currentContext.loreMap?.[cat] || null;
  const isAdult = Boolean(currentContext.isAdultMode);
  const isAncestral = Boolean(item.isAncestral || cat === 'ancestral');

  if (refs.kindBadge) {
    refs.kindBadge.textContent = isAncestral ? '🏛️ 宗祠探險卡' : '🏯 寺廟探險卡';
  }

  const displayName = item.displayName || item.name || '未命名地點';
  const currentYear = new Date().getFullYear();
  const foundedYear = Number.isFinite(Number(item.foundedYear)) && Number(item.foundedYear) > 0
    ? Number(item.foundedYear)
    : null;
  const ageYears = foundedYear ? currentYear - foundedYear : null;
  const foundedText = item.foundedLabel || (foundedYear ? `西元 ${foundedYear} 年` : '待考 / 依地方文史');

  const festivals = Array.isArray(item.festivals) && item.festivals.length
    ? item.festivals
    : (currentContext.festivalsByTemple?.[String(item.id)] || []);

  const alreadyStamped = hasTempleStamp(item.id);
  const storyText = item.kidStory || buildFriendlyStory(item, lore);
  const quizData = buildAutoQuiz(item, lore, cat);

  const safeOfficial = sanitizeUrl(item.officialUrl);
  const safeWiki = sanitizeUrl(item.wikiUrl);
  const lat = Number(item.lat);
  const lng = Number(item.lng);
  const hasCoords = Number.isFinite(lat) && Number.isFinite(lng);
  const gmapsUrl = hasCoords
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${displayName} ${item.addr || ''}`.trim())}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(displayName)}`;
  const streetViewUrl = hasCoords
    ? `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${lat},${lng}`
    : gmapsUrl;
  const moiSearchUrl = `https://religion.moi.gov.tw/`;

  const phoneClean = item.phone && item.phone !== '-' && item.phone !== '00-0000000'
    ? item.phone
    : '';

  const prayChips = lore?.prayFor?.length
    ? lore.prayFor.map((p) => `<span class="lore-chip">🙏 ${escapeHtml(p)}</span>`).join('')
    : '';
  const propChips = lore?.props?.length
    ? lore.props.map((p) => `<span class="lore-chip">🪄 ${escapeHtml(p)}</span>`).join('')
    : '';

  const festivalsHtml = festivals.length
    ? `
      <section class="panel-card panel-card--festival" aria-labelledby="panel-fest-heading">
        <h3 id="panel-fest-heading" class="panel-card-title">🏮 廟會慶典行事曆（${festivals.length} 筆）</h3>
        <ul class="festival-list">
          ${festivals.slice(0, 12).map((f) => `
            <li class="festival-item">
              <div class="festival-item-top">
                <span>${escapeHtml(f.name || '宗教慶典')}</span>
                <span class="festival-date">農曆 ${escapeHtml(f.date || `${f.month || '?'}月`)}</span>
              </div>
              ${f.desc ? `<p class="festival-desc">${escapeHtml(f.desc)}</p>` : ''}
            </li>
          `).join('')}
        </ul>
      </section>
    `
    : '';

  const loreSectionHtml = lore
    ? `
      <section class="panel-card" aria-labelledby="panel-lore-heading">
        <h3 id="panel-lore-heading" class="panel-card-title">✨ 神明小檔案：${escapeHtml(lore.title || cfg.name)}</h3>
        ${lore.nickname ? `<p class="story-text"><strong>親切暱稱：</strong>${escapeHtml(lore.nickname)}</p>` : ''}
        ${lore.kidIntro ? `<p class="story-text">${escapeHtml(lore.kidIntro)}</p>` : ''}
        ${(prayChips || propChips) ? `<div class="lore-chips">${prayChips}${propChips}</div>` : ''}
        ${lore.birthday ? `<p class="story-text"><strong>🎂 神明聖誕：</strong>${escapeHtml(lore.birthday)}</p>` : ''}
      </section>
    `
    : '';

  const youthStorySection = `
    <section class="panel-card panel-card--story" aria-labelledby="panel-story-heading">
      <h3 id="panel-story-heading" class="panel-card-title">📖 寺廟小故事</h3>
      <p class="story-text">${escapeHtml(storyText)}</p>
      ${item.funFact ? `<div class="fun-fact-box"><strong>💡 趣味小知識：</strong>${escapeHtml(item.funFact)}</div>` : ''}
    </section>
  `;

  const quizSection = `
    <section class="panel-card panel-card--quiz" aria-labelledby="panel-quiz-heading">
      <h3 id="panel-quiz-heading" class="panel-card-title">🎯 小試身手（答對獲得護照印章！）</h3>
      <p class="quiz-question">${escapeHtml(quizData.question)}</p>
      <div class="quiz-options" id="panel-quiz-options">
        ${quizData.options.map((opt, idx) => `
          <button type="button" class="quiz-option-btn" data-opt-idx="${idx}">
            ${String.fromCharCode(65 + idx)}. ${escapeHtml(opt)}
          </button>
        `).join('')}
      </div>
      <p id="panel-quiz-feedback" class="quiz-feedback" hidden></p>
    </section>
  `;

  const adultHistoryText = item.adultHistory || lore?.adultNote || '本筆紀錄源自內政部全國宗教資訊系統開放資料，建議可結合地方志書與廟方沿革碑記深入考證。';
  const adultDetailsSection = `
    <details class="panel-details" ${isAdult ? 'open' : ''}>
      <summary class="panel-details-summary">🎓 文史沿革與官方 OpenData 檔案</summary>
      <div class="panel-details-content">
        <p class="story-text"><strong>歷史沿革：</strong>${escapeHtml(adultHistoryText)}</p>
        ${item.heritageLevel ? `<p class="story-text"><strong>文化資產／地位：</strong>${escapeHtml(item.heritageLevel)}</p>` : ''}
        <dl class="info-dl">
          ${item.displayName && item.name && item.displayName !== item.name ? `<dt>登記名稱</dt><dd>${escapeHtml(item.name)}</dd>` : ''}
          <dt>登記別</dt>
          <dd>${escapeHtml(item.regType || (isAncestral ? '宗祠登記' : '未註記'))}</dd>
          <dt>負責人</dt>
          <dd>${escapeHtml(item.leader || '未公開')}</dd>
          <dt>統一編號</dt>
          <dd>${escapeHtml(item.taxId || '無')}</dd>
          <dt>資料編號</dt>
          <dd>${escapeHtml(item.id || '—')}</dd>
          <dt>WGS84 座標</dt>
          <dd>${hasCoords ? `${lat.toFixed(6)}, ${lng.toFixed(6)}` : '無'}</dd>
        </dl>
      </div>
    </details>
  `;

  refs.body.innerHTML = `
    <div class="panel-hero">
      <div class="panel-hero-svg q-anim-${escapeHtml(cat)}" aria-hidden="true">
        ${renderDeitySVG(cat, 76)}
      </div>
      <div class="panel-hero-meta">
        <h2 class="panel-temple-name">${escapeHtml(displayName)}</h2>
        <div class="panel-badges">
          ${item.county ? `<span class="info-tag">📍 ${escapeHtml(item.county)}</span>` : ''}
          <span class="info-tag info-tag--tier">${escapeHtml(getTierBadgeLabel(item))}</span>
          ${item.heritageLevel ? `<span class="info-tag info-tag--heritage">🏛️ ${escapeHtml(item.heritageLevel)}</span>` : ''}
        </div>
      </div>
    </div>

    <div class="stamp-cta-bar">
      <span class="stamp-cta-text" id="panel-stamp-status">
        ${alreadyStamped ? '🎉 已蓋上此處的探險印章！' : '🏅 來到這裡探險了嗎？蓋章記錄足跡！'}
      </span>
      <button type="button" id="panel-stamp-btn" class="btn-stamp ${alreadyStamped ? 'is-collected' : ''}">
        ${alreadyStamped ? '查看神明護照' : '📍 打卡集章'}
      </button>
    </div>

    <section class="panel-card" aria-labelledby="panel-basic-heading">
      <h3 id="panel-basic-heading" class="panel-card-title">📋 基本資訊</h3>
      <dl class="info-dl">
        <dt>${isAncestral ? '家族姓氏' : '主祀神祇'}</dt>
        <dd>${escapeHtml(isAncestral ? `${item.surname || '宗親'}姓宗祠` : (item.deity || cfg.name))}</dd>
        <dt>建立年份</dt>
        <dd>
          ${escapeHtml(foundedText)}
          ${ageYears !== null && ageYears > 0 ? `<span class="age-pill">已經 ${ageYears} 歲囉！</span>` : ''}
        </dd>
        <dt>地址</dt>
        <dd>
          <div>${escapeHtml(item.addr || '地址未詳')}</div>
          ${item.addr ? `
            <div class="inline-action-row">
              <button type="button" id="panel-copy-addr-btn" class="btn-mini-link">📋 複製地址</button>
              <a href="${escapeHtml(gmapsUrl)}" target="_blank" rel="noopener noreferrer" class="btn-mini-link">🗺️ Google 地圖</a>
            </div>
          ` : ''}
        </dd>
        <dt>電話</dt>
        <dd>${phoneClean ? `<a href="tel:${escapeHtml(phoneClean)}">${escapeHtml(phoneClean)}</a>` : '未登記'}</dd>
        <dt>宗教別</dt>
        <dd>${escapeHtml(item.religion || (isAncestral ? '宗祠／祖先崇拜' : '民間信仰'))}</dd>
      </dl>
    </section>

    ${isAdult ? adultDetailsSection : ''}
    ${youthStorySection}
    ${loreSectionHtml}
    ${quizSection}
    ${festivalsHtml}
    ${!isAdult ? adultDetailsSection : ''}

    <section class="panel-card" aria-labelledby="panel-links-heading">
      <h3 id="panel-links-heading" class="panel-card-title">🔗 延伸閱讀與地圖導航</h3>
      <div class="external-links-grid">
        ${safeOfficial ? `<a href="${escapeHtml(safeOfficial)}" target="_blank" rel="noopener noreferrer" class="ext-link-btn">🏮 廟方官方網站</a>` : ''}
        ${safeWiki ? `<a href="${escapeHtml(safeWiki)}" target="_blank" rel="noopener noreferrer" class="ext-link-btn">📚 維基百科條目</a>` : ''}
        <a href="${escapeHtml(moiSearchUrl)}" target="_blank" rel="noopener noreferrer" class="ext-link-btn">🏛️ 全國宗教資訊網</a>
        <a href="${escapeHtml(gmapsUrl)}" target="_blank" rel="noopener noreferrer" class="ext-link-btn">🗺️ Google 地圖導航</a>
        <a href="${escapeHtml(streetViewUrl)}" target="_blank" rel="noopener noreferrer" class="ext-link-btn">🚶 Google 街景實境</a>
      </div>
    </section>
  `;

  // Bind Copy Address
  const copyBtn = refs.body.querySelector('#panel-copy-addr-btn');
  if (copyBtn && item.addr) {
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(item.addr);
        copyBtn.textContent = '✅ 已複製';
        setTimeout(() => { copyBtn.textContent = '📋 複製地址'; }, 1800);
      } catch {
        copyBtn.textContent = '📋 請手動複製';
      }
    });
  }

  // Bind Stamp CTA
  const stampBtn = refs.body.querySelector('#panel-stamp-btn');
  const stampStatus = refs.body.querySelector('#panel-stamp-status');
  if (stampBtn) {
    stampBtn.addEventListener('click', () => {
      if (hasTempleStamp(item.id)) {
        refs.onOpenPassport?.();
        return;
      }
      const res = awardStamp({
        id: item.id,
        name: displayName,
        county: item.county,
        cat,
      });
      stampBtn.classList.add('is-collected');
      stampBtn.textContent = '查看神明護照';
      if (stampStatus) {
        stampStatus.textContent = res.isNewDeity
          ? `🎊 獲得新神明印章「${cfg.shortName || cfg.name}」！`
          : '🎉 已蓋上此處的探險印章！';
      }
      refs.onStampAwarded?.(res, displayName);
    });
  }

  // Bind Interactive Quiz
  const quizOpts = refs.body.querySelectorAll('.quiz-option-btn');
  const quizFeedback = refs.body.querySelector('#panel-quiz-feedback');
  quizOpts.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-opt-idx'));
      const correct = idx === Number(quizData.answer);
      quizOpts.forEach((b) => {
        const bIdx = Number(b.getAttribute('data-opt-idx'));
        b.disabled = true;
        if (bIdx === Number(quizData.answer)) {
          b.classList.add('is-correct');
        } else if (bIdx === idx && !correct) {
          b.classList.add('is-wrong');
        }
      });

      if (quizFeedback) {
        quizFeedback.hidden = false;
        if (correct) {
          const res = awardStamp({
            id: item.id,
            name: displayName,
            county: item.county,
            cat,
          });
          if (stampBtn && stampStatus) {
            stampBtn.classList.add('is-collected');
            stampBtn.textContent = '查看神明護照';
            stampStatus.textContent = '🎉 答對題目並已蓋章收集！';
          }
          refs.onStampAwarded?.(res, displayName);
          quizFeedback.textContent = `🎉 答對了！已為你的「台灣神明護照」蓋上印章！${quizData.explain || ''}`;
        } else {
          quizFeedback.textContent = `💡 再想想看囉！正確答案是 ${String.fromCharCode(65 + Number(quizData.answer))}。${quizData.explain || ''}`;
        }
      }
    });
  });
}

function setPanelExpanded(expanded) {
  if (!refs.panel) return;
  refs.panel.classList.toggle('is-expanded', expanded);
  if (refs.expandBtn) {
    refs.expandBtn.setAttribute('aria-expanded', String(expanded));
    refs.expandBtn.setAttribute('aria-label', expanded ? '收合詳細資訊面板高度' : '展開詳細資訊面板高度');
    refs.expandBtn.textContent = expanded ? '⬇ 收合' : '⬆ 展開';
  }
}

export function initPanel({
  panelEl,
  bodyEl,
  kindBadgeEl,
  closeBtnEl,
  flyBtnEl,
  expandBtnEl,
  onFlyTo,
  onClose,
  onStampAwarded,
  onOpenPassport,
}) {
  refs.panel = panelEl;
  refs.body = bodyEl;
  refs.kindBadge = kindBadgeEl;
  refs.closeBtn = closeBtnEl;
  refs.flyBtn = flyBtnEl;
  refs.expandBtn = expandBtnEl;
  refs.onFlyTo = onFlyTo;
  refs.onClose = onClose;
  refs.onStampAwarded = onStampAwarded;
  refs.onOpenPassport = onOpenPassport;

  closeBtnEl?.addEventListener('click', () => closePanel());
  flyBtnEl?.addEventListener('click', () => {
    if (currentItem) {
      refs.onFlyTo?.(currentItem);
    }
  });
  expandBtnEl?.addEventListener('click', () => {
    const next = !refs.panel?.classList.contains('is-expanded');
    setPanelExpanded(next);
  });
}

export function openPanel(item, context = {}) {
  if (!refs.panel || !item) return;
  currentItem = item;
  currentContext = {
    loreMap: context.loreMap || currentContext.loreMap,
    festivalsByTemple: context.festivalsByTemple || currentContext.festivalsByTemple,
    isAdultMode: typeof context.isAdultMode === 'boolean'
      ? context.isAdultMode
      : currentContext.isAdultMode,
  };
  setPanelExpanded(false);
  renderPanel();
  refs.panel.hidden = false;
  refs.panel.scrollTop = 0;
  if (refs.body) refs.body.scrollTop = 0;
}

export function closePanel({ notify = true } = {}) {
  if (!refs.panel) return;
  const wasOpen = !refs.panel.hidden || currentItem !== null;
  setPanelExpanded(false);
  refs.panel.hidden = true;
  currentItem = null;
  if (notify && wasOpen) {
    refs.onClose?.();
  }
}

export function refreshPanelMode(isAdultMode) {
  currentContext.isAdultMode = Boolean(isAdultMode);
  if (currentItem && refs.panel && !refs.panel.hidden) {
    renderPanel();
  }
}

export function isPanelOpen() {
  return Boolean(refs.panel && !refs.panel.hidden);
}

export function getCurrentPanelItem() {
  return currentItem;
}
