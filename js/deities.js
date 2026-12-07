/**
 * Taiwan Q-Version Temple GIS Map — 18 Canonical Deities, SVGs & Map Markers
 * All SVGs avoid duplicate <defs> IDs so hundreds of markers render safely on Leaflet.
 */

export const DEITY_CONFIG = {
  mazu: {
    id: 'mazu',
    name: '天上聖母（媽祖）',
    shortName: '媽祖',
    color: '#D93848',
    bgColor: '#FDE8EC',
    accentColor: '#F4B942',
    animClass: 'q-anim-mazu',
    emoji: '🌊',
  },
  tudigong: {
    id: 'tudigong',
    name: '福德正神（土地公）',
    shortName: '土地公',
    color: '#C7850A',
    bgColor: '#FEF4D4',
    accentColor: '#E5A922',
    animClass: 'q-anim-tudigong',
    emoji: '🪙',
  },
  guandi: {
    id: 'guandi',
    name: '關聖帝君（關公）',
    shortName: '關聖帝君',
    color: '#B82820',
    bgColor: '#FCE8E6',
    accentColor: '#1E7A50',
    animClass: 'q-anim-guandi',
    emoji: '🗡️',
  },
  guanyin: {
    id: 'guanyin',
    name: '觀世音菩薩（觀音佛祖）',
    shortName: '觀音佛祖',
    color: '#197D63',
    bgColor: '#E4F7F1',
    accentColor: '#F3C759',
    animClass: 'q-anim-guanyin',
    emoji: '🪷',
  },
  buddha: {
    id: 'buddha',
    name: '釋迦牟尼佛（佛祖）',
    shortName: '釋迦佛祖',
    color: '#C27D0E',
    bgColor: '#FFF3D1',
    accentColor: '#F7C948',
    animClass: 'q-anim-buddha',
    emoji: '☸️',
  },
  xuantian: {
    id: 'xuantian',
    name: '北極玄天上帝',
    shortName: '玄天上帝',
    color: '#22447A',
    bgColor: '#E7EEF9',
    accentColor: '#E6AF2E',
    animClass: 'q-anim-xuantian',
    emoji: '⚔️',
  },
  nezha: {
    id: 'nezha',
    name: '中壇元帥（三太子）',
    shortName: '三太子',
    color: '#E04428',
    bgColor: '#FFECE6',
    accentColor: '#FFAA2B',
    animClass: 'q-anim-nezha',
    emoji: '🔥',
  },
  baosheng: {
    id: 'baosheng',
    name: '保生大帝（大道公）',
    shortName: '保生大帝',
    color: '#1D746D',
    bgColor: '#E3F5F3',
    accentColor: '#D67C29',
    animClass: 'q-anim-baosheng',
    emoji: '🌿',
  },
  wangye: {
    id: 'wangye',
    name: '王爺千歲（代天巡狩）',
    shortName: '王爺千歲',
    color: '#A8263C',
    bgColor: '#FBE6EB',
    accentColor: '#E6A825',
    animClass: 'q-anim-wangye',
    emoji: '👑',
  },
  chenghuang: {
    id: 'chenghuang',
    name: '城隍尊神（城隍爺）',
    shortName: '城隍爺',
    color: '#34496E',
    bgColor: '#EAEFF7',
    accentColor: '#D49B2A',
    animClass: 'q-anim-chenghuang',
    emoji: '⚖️',
  },
  yuelao: {
    id: 'yuelao',
    name: '月下老人（月老）',
    shortName: '月老',
    color: '#D6456B',
    bgColor: '#FFEAF0',
    accentColor: '#F26B8A',
    animClass: 'q-anim-yuelao',
    emoji: '❤️',
  },
  wenchang: {
    id: 'wenchang',
    name: '文昌帝君（文昌公）',
    shortName: '文昌帝君',
    color: '#25638B',
    bgColor: '#E5F2FA',
    accentColor: '#D99B26',
    animClass: 'q-anim-wenchang',
    emoji: '🖌️',
  },
  qingshui: {
    id: 'qingshui',
    name: '清水祖師（祖師公）',
    shortName: '清水祖師',
    color: '#7A5230',
    bgColor: '#F5EDE4',
    accentColor: '#C98A3C',
    animClass: 'q-anim-qingshui',
    emoji: '📿',
  },
  pioneer: {
    id: 'pioneer',
    name: '開山先賢（三山國王／開漳聖王）',
    shortName: '開山先賢',
    color: '#246B5C',
    bgColor: '#E4F3EF',
    accentColor: '#D6972A',
    animClass: 'q-anim-pioneer',
    emoji: '⛰️',
  },
  shennong: {
    id: 'shennong',
    name: '神農大帝（五穀先帝）',
    shortName: '神農大帝',
    color: '#5F7A23',
    bgColor: '#EEF5DF',
    accentColor: '#E09F1F',
    animClass: 'q-anim-shennong',
    emoji: '🌾',
  },
  yuhuang: {
    id: 'yuhuang',
    name: '玉皇大帝（天公）',
    shortName: '玉皇大帝',
    color: '#B57B05',
    bgColor: '#FFF5CC',
    accentColor: '#F5C43D',
    animClass: 'q-anim-yuhuang',
    emoji: '☀️',
  },
  folk: {
    id: 'folk',
    name: '民間諸神（虎爺／福神）',
    shortName: '民間諸神',
    color: '#C75B1E',
    bgColor: '#FFF0E2',
    accentColor: '#F2A922',
    animClass: 'q-anim-folk',
    emoji: '🐯',
  },
  ancestral: {
    id: 'ancestral',
    name: '姓氏宗祠（宗祠家廟）',
    shortName: '姓氏宗祠',
    color: '#9C3224',
    bgColor: '#FCEBE7',
    accentColor: '#E3A42B',
    animClass: 'q-anim-ancestral',
    emoji: '🏮',
  },
};

const INK = '#3B261D';

function resolveCat(cat) {
  return cat && Object.prototype.hasOwnProperty.call(DEITY_CONFIG, cat) ? cat : 'folk';
}

export function escapeHTML(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function chibiFace({
  skin = '#FFE0C4',
  cheek = '#FF9AA2',
  eyeColor = INK,
  smile = true,
  happyEyes = false,
  brow = '',
}) {
  const eyes = happyEyes
    ? `<g class="q-eye">
         <path d="M23 30 Q26 26.5 29 30" fill="none" stroke="${eyeColor}" stroke-width="2.2" stroke-linecap="round"/>
         <path d="M35 30 Q38 26.5 41 30" fill="none" stroke="${eyeColor}" stroke-width="2.2" stroke-linecap="round"/>
       </g>`
    : `<g class="q-eye">
         <circle cx="26" cy="29.5" r="2.4" fill="${eyeColor}"/>
         <circle cx="25.2" cy="28.6" r="0.85" fill="#FFFFFF"/>
         <circle cx="38" cy="29.5" r="2.4" fill="${eyeColor}"/>
         <circle cx="37.2" cy="28.6" r="0.85" fill="#FFFFFF"/>
       </g>`;

  const mouth = smile
    ? `<path d="M29.5 34.5 Q32 37.2 34.5 34.5" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>`
    : `<path d="M30 35.2 Q32 36.2 34 35.2" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>`;

  return `
    <circle cx="32" cy="29.5" r="13.5" fill="${skin}" stroke="${INK}" stroke-width="2"/>
    ${brow}
    <ellipse class="q-cheek" cx="22.5" cy="33" rx="2.6" ry="1.6" fill="${cheek}" opacity="0.72"/>
    <ellipse class="q-cheek" cx="41.5" cy="33" rx="2.6" ry="1.6" fill="${cheek}" opacity="0.72"/>
    ${eyes}
    ${mouth}
  `;
}

const DEITY_SVG_BODY = {
  // 1. Mazu: pearl-tassel imperial crown, warm pink/red robe, ruyi scepter
  mazu: () => `
    <g class="q-halo">
      <circle cx="32" cy="30" r="24" fill="#FDE8EC" stroke="#F4B942" stroke-width="1.6" stroke-dasharray="4 3"/>
      <circle cx="32" cy="30" r="19" fill="#FFF7E2" opacity="0.8"/>
    </g>
    <g class="q-body">
      <path d="M18 56 C18 44 23 41 32 41 C41 41 46 44 46 56 Z" fill="#E14B60" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M25 41 L32 50 L39 41" fill="#F8C846" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M28 45 L32 56 L36 45" fill="#32A885" opacity="0.88"/>
      ${chibiFace({})}
      <!-- Imperial Crown (冕冠) -->
      <path d="M20 21 C22 14 42 14 44 21 Z" fill="#D93848" stroke="${INK}" stroke-width="1.8"/>
      <rect x="15" y="13" width="34" height="4.5" rx="2" fill="#F6C344" stroke="${INK}" stroke-width="1.8"/>
      <circle cx="32" cy="15.2" r="2.6" fill="#E84A5F" stroke="${INK}" stroke-width="1.3"/>
      <!-- Pearl tassels (冕旒) -->
      <g class="q-tassel">
        <line x1="18" y1="17.5" x2="17.5" y2="27" stroke="#F6C344" stroke-width="1.5"/>
        <circle cx="17.5" cy="22" r="1.4" fill="#FFF7D6" stroke="${INK}" stroke-width="0.9"/>
        <circle cx="17.5" cy="27" r="1.5" fill="#FF6B7F" stroke="${INK}" stroke-width="0.9"/>
        <line x1="46" y1="17.5" x2="46.5" y2="27" stroke="#F6C344" stroke-width="1.5"/>
        <circle cx="46.5" cy="22" r="1.4" fill="#FFF7D6" stroke="${INK}" stroke-width="0.9"/>
        <circle cx="46.5" cy="27" r="1.5" fill="#FF6B7F" stroke="${INK}" stroke-width="0.9"/>
      </g>
      <!-- Jade Ruyi scepter -->
      <g class="q-prop">
        <path d="M44 54 C45 48 48 45 51 44" fill="none" stroke="#F6C344" stroke-width="2.6" stroke-linecap="round"/>
        <circle cx="52" cy="43.5" r="3.4" fill="#3CC29E" stroke="${INK}" stroke-width="1.5"/>
      </g>
    </g>
  `,

  // 2. Tudigong: smiling grandpa, fluffy white beard, official hat, gold ingot
  tudigong: () => `
    <g class="q-halo">
      <circle cx="32" cy="31" r="23" fill="#FEF4D4" opacity="0.9"/>
    </g>
    <g class="q-body">
      <path d="M17 56 C17 44 23 41 32 41 C41 41 47 44 47 56 Z" fill="#F2B129" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M26 42 L32 48 L38 42" fill="#D9432E" stroke="${INK}" stroke-width="1.4"/>
      ${chibiFace({
        happyEyes: true,
        brow: `<path d="M22 25 Q26 23 29 25.5" fill="none" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round"/>
               <path d="M35 25.5 Q38 23 42 25" fill="none" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round"/>`
      })}
      <!-- Fluffy white beard -->
      <path d="M22 35 C21 44 26 49 32 49 C38 49 43 44 42 35 C39 38 35 38 32 37 C29 38 25 38 22 35 Z" fill="#FFFFFF" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
      <!-- Official Hat -->
      <path d="M19 20 C19 12 45 12 45 20 Z" fill="#2E3648" stroke="${INK}" stroke-width="1.8"/>
      <rect x="17" y="18" width="30" height="4" rx="2" fill="#F4C142" stroke="${INK}" stroke-width="1.6"/>
      <ellipse cx="13" cy="18" rx="4.5" ry="2.2" fill="#2E3648" stroke="${INK}" stroke-width="1.5"/>
      <ellipse cx="51" cy="18" rx="4.5" ry="2.2" fill="#2E3648" stroke="${INK}" stroke-width="1.5"/>
      <circle cx="32" cy="12" r="2.6" fill="#E03E2D" stroke="${INK}" stroke-width="1.3"/>
      <!-- Gold Ingot (元寶) -->
      <g class="q-prop">
        <path d="M42 50 C42 47 54 47 54 50 L52 55 C50 56 46 56 44 55 Z" fill="#FFD147" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
        <ellipse cx="48" cy="49" rx="3.2" ry="1.8" fill="#FFE787" stroke="${INK}" stroke-width="1.2"/>
      </g>
    </g>
  `,

  // 3. Guandi: red face, long black beard, green robe & dragon armor, crescent blade
  guandi: () => `
    <g class="q-halo">
      <circle cx="32" cy="31" r="23" fill="#FCE8E6" opacity="0.9"/>
    </g>
    <g class="q-body">
      <!-- Green Dragon Robe & Armor -->
      <path d="M17 56 C17 44 23 41 32 41 C41 41 47 44 47 56 Z" fill="#1D7A52" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M24 42 L32 51 L40 42" fill="#E8B030" stroke="${INK}" stroke-width="1.4"/>
      ${chibiFace({
        skin: '#E85346',
        cheek: '#FF9A8B',
        smile: false,
        brow: `<path d="M21 25 L29 27" stroke="${INK}" stroke-width="2.3" stroke-linecap="round"/>
               <path d="M43 25 L35 27" stroke="${INK}" stroke-width="2.3" stroke-linecap="round"/>`
      })}
      <!-- Long Flowing Black Beard -->
      <path d="M24 35 C24 44 28 52 32 53 C36 52 40 44 40 35 C37 37 27 37 24 35 Z" fill="#232026" stroke="${INK}" stroke-width="1.5"/>
      <!-- Green & Gold Warrior Cap -->
      <path d="M19 21 C20 12 44 12 45 21 Z" fill="#196B47" stroke="${INK}" stroke-width="1.8"/>
      <rect x="18" y="18.5" width="28" height="3.8" rx="1.8" fill="#F4C142" stroke="${INK}" stroke-width="1.5"/>
      <circle cx="32" cy="14" r="2.6" fill="#E84A3C" stroke="${INK}" stroke-width="1.2"/>
      <!-- Crescent Blade (青龍偃月刀) -->
      <g class="q-prop">
        <line x1="51" y1="14" x2="51" y2="56" stroke="#8C5327" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M51 11 C58 13 59 22 51 25 L51 16 Z" fill="#C7D6E2" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
        <circle cx="51" cy="25" r="1.8" fill="#F4C142" stroke="${INK}" stroke-width="1"/>
      </g>
    </g>
  `,

  // 4. Guanyin: white/jade robe, lotus crown, willow branch & jade vase, lotus halo
  guanyin: () => `
    <g class="q-halo">
      <circle cx="32" cy="30" r="24" fill="#E4F7F1" stroke="#4DB89C" stroke-width="1.6"/>
      <circle cx="32" cy="30" r="19" fill="#FFFFFF" opacity="0.75"/>
    </g>
    <g class="q-body">
      <path d="M17 56 C18 43 23 40 32 40 C41 40 46 43 47 56 Z" fill="#FFFFFF" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M24 41 Q32 47 40 41" fill="none" stroke="#36A989" stroke-width="2.2" stroke-linecap="round"/>
      <!-- White Veil & Lotus Crown -->
      <path d="M15 41 C15 17 22 13 32 13 C42 13 49 17 49 41 L43 41 L43 24 L21 24 L21 41 Z" fill="#F5FCFA" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
      ${chibiFace({})}
      <path d="M25 18 L28 11 L32 16 L36 11 L39 18 Z" fill="#F6C84C" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
      <circle cx="32" cy="14" r="2" fill="#E85A71"/>
      <!-- Jade Vase & Willow Branch -->
      <g class="q-prop">
        <path d="M44 47 C44 44 49 44 49 47 L50 54 C48 56 45 56 43 54 Z" fill="#52C4A5" stroke="${INK}" stroke-width="1.5"/>
        <path d="M46.5 44 Q49 36 54 34" fill="none" stroke="#2D9658" stroke-width="1.8" stroke-linecap="round"/>
        <circle cx="54" cy="34" r="1.7" fill="#4DC27A"/>
        <circle cx="51" cy="37" r="1.5" fill="#4DC27A"/>
      </g>
    </g>
  `,

  // 5. Buddha: golden skin/halo, spiral curls, urna dot, peaceful smile, lotus seat
  buddha: () => `
    <g class="q-halo">
      <circle cx="32" cy="27" r="23" fill="#FFF1B8" stroke="#E5A21B" stroke-width="2"/>
      <circle cx="32" cy="27" r="18" fill="#FFE073" opacity="0.65"/>
    </g>
    <g class="q-body">
      <!-- Lotus Pedestal -->
      <path d="M16 54 C19 49 25 49 28 53 C30 49 34 49 36 53 C39 49 45 49 48 54 C44 58 20 58 16 54 Z" fill="#F99BB3" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
      <!-- Saffron Robe -->
      <path d="M20 52 C21 43 25 40 32 40 C39 40 43 43 44 52 Z" fill="#E68A1E" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>
      <path d="M23 43 L38 51" stroke="#FAD05A" stroke-width="2" stroke-linecap="round"/>
      ${chibiFace({ skin: '#FFD466', cheek: '#FF9A66', happyEyes: true })}
      <!-- Spiral Hair Curls & Ushnisha -->
      <circle cx="32" cy="14" r="4.5" fill="#2A344F" stroke="${INK}" stroke-width="1.6"/>
      <path d="M19 24 C19 15 45 15 45 24 C41 21 23 21 19 24 Z" fill="#2A344F" stroke="${INK}" stroke-width="1.6"/>
      <circle cx="24" cy="19.5" r="2" fill="#3B496B"/>
      <circle cx="32" cy="18.5" r="2" fill="#3B496B"/>
      <circle cx="40" cy="19.5" r="2" fill="#3B496B"/>
      <!-- Urna Dot (白毫) -->
      <circle cx="32" cy="24.5" r="1.4" fill="#E04338"/>
    </g>
  `,

  // 6. Xuantian: dark-blue/gold armor, flowing hair, seven-star sword, turtle-snake
  xuantian: () => `
    <g class="q-halo">
      <circle cx="32" cy="30" r="23" fill="#E4ECF9" stroke="#365A99" stroke-width="1.5" stroke-dasharray="5 3"/>
    </g>
    <g class="q-body">
      <!-- Flowing Hair -->
      <path d="M16 42 C14 26 20 14 32 14 C44 14 50 26 48 42 L44 43 L43 24 L21 24 L20 43 Z" fill="#202738" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
      <!-- Dark Blue & Gold Armor -->
      <path d="M18 55 C19 43 24 41 32 41 C40 41 45 43 46 55 Z" fill="#213E70" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M25 42 L32 49 L39 42" fill="#F0BD3E" stroke="${INK}" stroke-width="1.4"/>
      ${chibiFace({
        smile: false,
        brow: `<path d="M22 25.5 L28.5 27" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
               <path d="M42 25.5 L35.5 27" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`
      })}
      <circle cx="32" cy="14" r="3" fill="#F0BD3E" stroke="${INK}" stroke-width="1.5"/>
      <!-- Seven-Star Sword (七星劍) -->
      <g class="q-prop">
        <path d="M48 14 L52 18 L48 44 L44 44 Z" fill="#D5E3F2" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
        <circle cx="48" cy="22" r="1" fill="#F2B705"/>
        <circle cx="48" cy="28" r="1" fill="#F2B705"/>
        <circle cx="48" cy="34" r="1" fill="#F2B705"/>
        <rect x="43" y="44" width="10" height="2.6" rx="1" fill="#E8AE2B" stroke="${INK}" stroke-width="1.2"/>
        <line x1="48" y1="46.6" x2="48" y2="52" stroke="#7A4A24" stroke-width="2.4" stroke-linecap="round"/>
      </g>
      <!-- Turtle-Snake Motif -->
      <ellipse cx="20" cy="54" rx="5.5" ry="3.2" fill="#3D8C6D" stroke="${INK}" stroke-width="1.4"/>
      <path d="M15 54 Q20 50 25 54" fill="none" stroke="#F0BD3E" stroke-width="1.3"/>
    </g>
  `,

  // 7. Nezha: twin hair buns, red sash, golden hoop, glowing wind-fire wheels
  nezha: () => `
    <g class="q-halo">
      <circle cx="32" cy="30" r="23" fill="#FFECE6" opacity="0.9"/>
    </g>
    <g class="q-body">
      <!-- Wind-Fire Wheels (風火輪) -->
      <g class="q-wheel">
        <circle cx="21" cy="54" r="5.2" fill="#FF7B29" stroke="${INK}" stroke-width="1.6"/>
        <circle cx="21" cy="54" r="2.2" fill="#FFE066"/>
        <circle cx="43" cy="54" r="5.2" fill="#FF7B29" stroke="${INK}" stroke-width="1.6"/>
        <circle cx="43" cy="54" r="2.2" fill="#FFE066"/>
      </g>
      <!-- Red Sash (混天綾) -->
      <g class="q-prop">
        <path d="M14 45 Q10 35 17 31" fill="none" stroke="#E83B28" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M50 45 Q54 35 47 31" fill="none" stroke="#E83B28" stroke-width="3.2" stroke-linecap="round"/>
      </g>
      <!-- Tunic -->
      <path d="M21 51 C21 42 25 40 32 40 C39 40 43 42 43 51 Z" fill="#EE4B35" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="32" cy="46" r="4.5" fill="none" stroke="#FFD147" stroke-width="2.2"/>
      <!-- Twin Space Buns (沖天鬏) -->
      <circle cx="19" cy="17" r="5" fill="#28232B" stroke="${INK}" stroke-width="1.8"/>
      <circle cx="45" cy="17" r="5" fill="#28232B" stroke="${INK}" stroke-width="1.8"/>
      <path d="M17 21 L22 19" stroke="#EE4B35" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M47 21 L42 19" stroke="#EE4B35" stroke-width="2.2" stroke-linecap="round"/>
      ${chibiFace({})}
      <path d="M21 21 Q32 15 43 21" fill="#28232B" stroke="${INK}" stroke-width="1.6"/>
    </g>
  `,

  // 8. Baosheng: physician scholar-official robe, medicine gourd & herbs
  baosheng: () => `
    <g class="q-halo">
      <circle cx="32" cy="31" r="23" fill="#E3F5F3" opacity="0.9"/>
    </g>
    <g class="q-body">
      <path d="M17 56 C18 44 23 41 32 41 C41 41 46 44 47 56 Z" fill="#208076" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M25 41 L32 49 L39 41" fill="#F0B83A" stroke="${INK}" stroke-width="1.4"/>
      ${chibiFace({})}
      <path d="M27 36 C27 42 30 45 32 45 C34 45 37 42 37 36" fill="#26232B" stroke="${INK}" stroke-width="1.3"/>
      <!-- Scholar-Official Hat -->
      <path d="M20 20 C21 13 43 13 44 20 Z" fill="#A62B2B" stroke="${INK}" stroke-width="1.8"/>
      <rect x="18" y="18" width="28" height="3.8" rx="1.8" fill="#F4C142" stroke="${INK}" stroke-width="1.5"/>
      <ellipse cx="14" cy="18" rx="4" ry="2" fill="#26232B" stroke="${INK}" stroke-width="1.4"/>
      <ellipse cx="50" cy="18" rx="4" ry="2" fill="#26232B" stroke="${INK}" stroke-width="1.4"/>
      <!-- Medicine Gourd (藥壺) & Herbs -->
      <g class="q-prop">
        <circle cx="48" cy="46" r="3.4" fill="#DF892B" stroke="${INK}" stroke-width="1.5"/>
        <circle cx="48" cy="52" r="4.6" fill="#DF892B" stroke="${INK}" stroke-width="1.5"/>
        <path d="M48 42.5 Q51 37 54 38" fill="none" stroke="#289456" stroke-width="1.8" stroke-linecap="round"/>
        <circle cx="54" cy="38" r="1.8" fill="#46BF78"/>
      </g>
    </g>
  `,

  // 9. Wangye: majestic royal crown, embroidered dragon robe, royal tablet
  wangye: () => `
    <g class="q-halo">
      <circle cx="32" cy="30" r="23" fill="#FBE6EB" stroke="#E6A825" stroke-width="1.5"/>
    </g>
    <g class="q-body">
      <path d="M16 56 C17 44 23 41 32 41 C41 41 47 44 48 56 Z" fill="#B5233D" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="32" cy="49" r="4.5" fill="#F3BE3A" stroke="${INK}" stroke-width="1.3"/>
      ${chibiFace({
        brow: `<path d="M22 25.5 Q26 24 29 26" fill="none" stroke="${INK}" stroke-width="1.9" stroke-linecap="round"/>
               <path d="M35 26 Q38 24 42 25.5" fill="none" stroke="${INK}" stroke-width="1.9" stroke-linecap="round"/>`
      })}
      <path d="M27 36 Q32 41 37 36" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
      <!-- Royal Crown -->
      <path d="M19 20 L22 10 L28 15 L32 8 L36 15 L42 10 L45 20 Z" fill="#F3BE3A" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
      <circle cx="22" cy="10" r="2" fill="#E03B4B" stroke="${INK}" stroke-width="1"/>
      <circle cx="32" cy="8" r="2.2" fill="#E03B4B" stroke="${INK}" stroke-width="1"/>
      <circle cx="42" cy="10" r="2" fill="#E03B4B" stroke="${INK}" stroke-width="1"/>
      <!-- Royal Tablet (奏板) -->
      <g class="q-prop">
        <rect x="28.5" y="42" width="7" height="13" rx="2" fill="#FFF7DF" stroke="${INK}" stroke-width="1.5"/>
        <circle cx="32" cy="46.5" r="1.4" fill="#E6A825"/>
      </g>
    </g>
  `,

  // 10. Chenghuang: judicial winged hat, dignified brows, abacus for justice
  chenghuang: () => `
    <g class="q-halo">
      <circle cx="32" cy="31" r="23" fill="#EAEFF7" opacity="0.9"/>
    </g>
    <g class="q-body">
      <path d="M17 56 C18 44 23 41 32 41 C41 41 46 44 47 56 Z" fill="#324B75" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      <rect x="27" y="42" width="10" height="8" rx="1.5" fill="#E8B43C" stroke="${INK}" stroke-width="1.3"/>
      ${chibiFace({
        smile: false,
        brow: `<path d="M21.5 25 L29 26.8" stroke="${INK}" stroke-width="2.1" stroke-linecap="round"/>
               <path d="M42.5 25 L35 26.8" stroke="${INK}" stroke-width="2.1" stroke-linecap="round"/>`
      })}
      <path d="M27.5 36.5 Q32 39.5 36.5 36.5" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
      <!-- Judicial Winged Hat -->
      <path d="M20 20 L21 11 L43 11 L44 20 Z" fill="#20283B" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
      <circle cx="32" cy="15.5" r="2.6" fill="#F4C142" stroke="${INK}" stroke-width="1.2"/>
      <path d="M12 17 L20 17 L18 20 L11 19 Z" fill="#20283B" stroke="${INK}" stroke-width="1.4"/>
      <path d="M52 17 L44 17 L46 20 L53 19 Z" fill="#20283B" stroke="${INK}" stroke-width="1.4"/>
      <!-- Justice Abacus (算盤) -->
      <g class="q-prop">
        <rect x="42" y="43" width="13" height="11" rx="2" fill="#D99B26" stroke="${INK}" stroke-width="1.5"/>
        <rect x="44" y="45" width="9" height="7" fill="#FFF7E2"/>
        <line x1="44" y1="48.5" x2="53" y2="48.5" stroke="${INK}" stroke-width="1.2"/>
        <circle cx="46.5" cy="46.8" r="1.1" fill="#8E4E24"/>
        <circle cx="50.5" cy="46.8" r="1.1" fill="#8E4E24"/>
        <circle cx="46.5" cy="50.3" r="1.1" fill="#8E4E24"/>
        <circle cx="50.5" cy="50.3" r="1.1" fill="#8E4E24"/>
      </g>
    </g>
  `,

  // 11. Yuelao: rosy-cheeked matchmaker grandpa, red thread, floating hearts
  yuelao: () => `
    <g class="q-halo">
      <circle cx="32" cy="31" r="23" fill="#FFEAF0" opacity="0.92"/>
    </g>
    <g class="q-body">
      <path d="M17 56 C18 44 23 41 32 41 C41 41 46 44 47 56 Z" fill="#E35677" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      ${chibiFace({ happyEyes: true, cheek: '#FF758F' })}
      <path d="M23 35 C22 43 26 48 32 48 C38 48 42 43 41 35 C37 37 27 37 23 35 Z" fill="#FFFFFF" stroke="${INK}" stroke-width="1.6"/>
      <!-- Round Elder Cap -->
      <path d="M20 20 C21 12 43 12 44 20 Z" fill="#C93456" stroke="${INK}" stroke-width="1.8"/>
      <rect x="19" y="18" width="26" height="3.6" rx="1.8" fill="#F7C948" stroke="${INK}" stroke-width="1.4"/>
      <!-- Red Thread (紅線) -->
      <g class="q-prop">
        <path d="M40 48 C47 47 48 41 53 42 C56 43 54 49 49 52" fill="none" stroke="#E02446" stroke-width="2.2" stroke-linecap="round"/>
      </g>
      <!-- Floating Hearts -->
      <g class="q-heart">
        <path d="M49 24 C49 22.3 51.5 22 52 23.6 C52.5 22 55 22.3 55 24 C55 26 52 28 52 28 C52 28 49 26 49 24 Z" fill="#FF5C82" stroke="${INK}" stroke-width="1"/>
        <path d="M11 26 C11 24.7 13 24.5 13.4 25.7 C13.8 24.5 15.8 24.7 15.8 26 C15.8 27.6 13.4 29 13.4 29 C13.4 29 11 27.6 11 26 Z" fill="#FF7D9D" stroke="${INK}" stroke-width="0.9"/>
      </g>
    </g>
  `,

  // 12. Wenchang: scholar official hat, giant calligraphy brush (文昌筆)
  wenchang: () => `
    <g class="q-halo">
      <circle cx="32" cy="31" r="23" fill="#E5F2FA" opacity="0.9"/>
    </g>
    <g class="q-body">
      <path d="M17 56 C18 44 23 41 32 41 C41 41 46 44 47 56 Z" fill="#2A6D99" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M26 41 L32 49 L38 41" fill="#FFF7DF" stroke="${INK}" stroke-width="1.4"/>
      ${chibiFace({})}
      <!-- Scholar Hat -->
      <path d="M20 20 C21 12 43 12 44 20 Z" fill="#1F4D6E" stroke="${INK}" stroke-width="1.8"/>
      <rect x="18" y="18" width="28" height="3.8" rx="1.8" fill="#F2BE3E" stroke="${INK}" stroke-width="1.5"/>
      <ellipse cx="14" cy="18" rx="4.2" ry="2" fill="#1F4D6E" stroke="${INK}" stroke-width="1.4"/>
      <ellipse cx="50" cy="18" rx="4.2" ry="2" fill="#1F4D6E" stroke="${INK}" stroke-width="1.4"/>
      <!-- Giant Calligraphy Brush (文昌筆) -->
      <g class="q-prop">
        <line x1="47" y1="24" x2="53" y2="54" stroke="#B87333" stroke-width="3.6" stroke-linecap="round"/>
        <path d="M44.5 22 C44 17 47 13 48 13 C49.5 14 50.5 19 49.5 24 Z" fill="#252836" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>
        <circle cx="15" cy="38" r="2" fill="#F5C43D"/>
      </g>
    </g>
  `,

  // 13. Qingshui: Buddhist monk robes, kind bronze-toned face, prayer beads
  qingshui: () => `
    <g class="q-halo">
      <circle cx="32" cy="31" r="23" fill="#F5EDE4" opacity="0.92"/>
    </g>
    <g class="q-body">
      <path d="M17 56 C18 44 23 41 32 41 C41 41 46 44 47 56 Z" fill="#9E6B3B" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M23 42 L39 53" stroke="#E0B15A" stroke-width="2.2" stroke-linecap="round"/>
      ${chibiFace({ skin: '#D49E72', cheek: '#E8846B' })}
      <!-- Shaved head incense marks & kind nose highlight -->
      <circle cx="29" cy="20" r="0.9" fill="#FFF3D6"/>
      <circle cx="32" cy="19.5" r="0.9" fill="#FFF3D6"/>
      <circle cx="35" cy="20" r="0.9" fill="#FFF3D6"/>
      <circle cx="32" cy="31.8" r="1.4" fill="#B5754A"/>
      <!-- Prayer Beads (念珠) -->
      <g class="q-prop">
        <circle cx="25" cy="48" r="1.9" fill="#6E3E1E" stroke="${INK}" stroke-width="0.9"/>
        <circle cx="28.5" cy="50.5" r="1.9" fill="#6E3E1E" stroke="${INK}" stroke-width="0.9"/>
        <circle cx="32.5" cy="51.2" r="1.9" fill="#D99B26" stroke="${INK}" stroke-width="0.9"/>
        <circle cx="36.5" cy="50.5" r="1.9" fill="#6E3E1E" stroke="${INK}" stroke-width="0.9"/>
        <circle cx="40" cy="48" r="1.9" fill="#6E3E1E" stroke="${INK}" stroke-width="0.9"/>
      </g>
    </g>
  `,

  // 14. Pioneer: Three-Mountain King / Kai-Zhang guardian, mountain-cloud crest
  pioneer: () => `
    <g class="q-halo">
      <circle cx="32" cy="31" r="23" fill="#E4F3EF" opacity="0.9"/>
    </g>
    <g class="q-body">
      <path d="M17 56 C18 44 23 41 32 41 C41 41 46 44 47 56 Z" fill="#267363" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M25 42 L32 49 L39 42" fill="#EBB434" stroke="${INK}" stroke-width="1.4"/>
      ${chibiFace({})}
      <!-- Plumed Guardian Crown -->
      <path d="M20 20 L24 12 L32 15 L40 12 L44 20 Z" fill="#EBB434" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
      <circle cx="32" cy="14" r="2.4" fill="#2A8C78" stroke="${INK}" stroke-width="1.2"/>
      <!-- Three-Mountain & Cloud Badge -->
      <g class="q-prop">
        <path d="M43 54 L46.5 46 L49 50 L51.5 44 L55 54 Z" fill="#32997E" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>
        <path d="M43 54 Q49 56 55 54" fill="none" stroke="#F4C142" stroke-width="1.8" stroke-linecap="round"/>
      </g>
    </g>
  `,

  // 15. Shennong: earthy farmer-emperor, leafy crown, golden rice stalks
  shennong: () => `
    <g class="q-halo">
      <circle cx="32" cy="31" r="23" fill="#EEF5DF" stroke="#E0A526" stroke-width="1.4" stroke-dasharray="4 3"/>
    </g>
    <g class="q-body">
      <path d="M17 56 C18 44 23 41 32 41 C41 41 46 44 47 56 Z" fill="#B56534" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M22 42 Q32 48 42 42" fill="#5A8F34" stroke="${INK}" stroke-width="1.5"/>
      ${chibiFace({ skin: '#F2C099' })}
      <!-- Leafy Wreath Crown -->
      <path d="M19 22 C19 15 45 15 45 22" fill="#3D2D24" stroke="${INK}" stroke-width="1.6"/>
      <ellipse cx="23" cy="17" rx="3.5" ry="2" transform="rotate(-25 23 17)" fill="#58A63C" stroke="${INK}" stroke-width="1.2"/>
      <ellipse cx="32" cy="15.5" rx="3.8" ry="2" fill="#70BD4E" stroke="${INK}" stroke-width="1.2"/>
      <ellipse cx="41" cy="17" rx="3.5" ry="2" transform="rotate(25 41 17)" fill="#58A63C" stroke="${INK}" stroke-width="1.2"/>
      <!-- Golden Rice Stalks (稻穗) -->
      <g class="q-prop">
        <path d="M47 55 Q49 44 53 38" fill="none" stroke="#D99B16" stroke-width="2.2" stroke-linecap="round"/>
        <ellipse cx="51" cy="40" rx="2.4" ry="1.4" transform="rotate(-35 51 40)" fill="#F7C948" stroke="${INK}" stroke-width="1"/>
        <ellipse cx="53.5" cy="43" rx="2.4" ry="1.4" transform="rotate(20 53.5 43)" fill="#F7C948" stroke="${INK}" stroke-width="1"/>
        <ellipse cx="49.5" cy="44" rx="2.4" ry="1.4" transform="rotate(-35 49.5 44)" fill="#F7C948" stroke="${INK}" stroke-width="1"/>
      </g>
    </g>
  `,

  // 16. Yuhuang: supreme golden-yellow imperial dragon robe, pearl-curtain crown, sun halo
  yuhuang: () => `
    <g class="q-halo">
      <circle cx="32" cy="29" r="24" fill="#FFF3B0" stroke="#D99207" stroke-width="1.8"/>
      <line x1="32" y1="3" x2="32" y2="7" stroke="#E5A21B" stroke-width="2" stroke-linecap="round"/>
      <line x1="12" y1="12" x2="15" y2="15" stroke="#E5A21B" stroke-width="2" stroke-linecap="round"/>
      <line x1="52" y1="12" x2="49" y2="15" stroke="#E5A21B" stroke-width="2" stroke-linecap="round"/>
    </g>
    <g class="q-body">
      <path d="M16 56 C17 44 23 41 32 41 C41 41 47 44 48 56 Z" fill="#F2B718" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M25 42 L32 50 L39 42" fill="#C93428" stroke="${INK}" stroke-width="1.4"/>
      ${chibiFace({})}
      <!-- Imperial Crown with Pearl Curtain -->
      <rect x="14" y="12.5" width="36" height="4.5" rx="2" fill="#F6C844" stroke="${INK}" stroke-width="1.8"/>
      <circle cx="32" cy="11.5" r="2.6" fill="#E84435" stroke="${INK}" stroke-width="1.2"/>
      <g class="q-tassel">
        <line x1="20" y1="17" x2="20" y2="23" stroke="#E8AE2B" stroke-width="1.4"/>
        <circle cx="20" cy="23.5" r="1.3" fill="#FFF7D6" stroke="${INK}" stroke-width="0.9"/>
        <line x1="44" y1="17" x2="44" y2="23" stroke="#E8AE2B" stroke-width="1.4"/>
        <circle cx="44" cy="23.5" r="1.3" fill="#FFF7D6" stroke="${INK}" stroke-width="0.9"/>
      </g>
      <!-- Imperial Jade Tablet (玉圭) -->
      <g class="q-prop">
        <path d="M29.5 44 L32 40.5 L34.5 44 L34.5 55 L29.5 55 Z" fill="#46C2A3" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>
      </g>
    </g>
  `,

  // 17. Folk: cute Taiwanese Tiger God (虎爺) mascot with incense glow
  folk: () => `
    <g class="q-halo">
      <circle cx="32" cy="31" r="23" fill="#FFF0E2" opacity="0.92"/>
    </g>
    <g class="q-body">
      <!-- Tiger Ears -->
      <circle cx="20" cy="18" r="4.8" fill="#F29E2E" stroke="${INK}" stroke-width="1.8"/>
      <circle cx="20" cy="18" r="2.2" fill="#FFD6BA"/>
      <circle cx="44" cy="18" r="4.8" fill="#F29E2E" stroke="${INK}" stroke-width="1.8"/>
      <circle cx="44" cy="18" r="2.2" fill="#FFD6BA"/>
      <!-- Body & Red Bell Collar -->
      <path d="M19 55 C20 43 24 41 32 41 C40 41 44 43 45 55 Z" fill="#F5A631" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      <ellipse cx="32" cy="49" rx="6.5" ry="5" fill="#FFF3DB"/>
      <path d="M23 41 Q32 45 41 41" fill="none" stroke="#D9382E" stroke-width="3" stroke-linecap="round"/>
      <circle cx="32" cy="44" r="2.5" fill="#FFD147" stroke="${INK}" stroke-width="1.2"/>
      ${chibiFace({ skin: '#F5A631', cheek: '#FF7D7D' })}
      <!-- Forehead 王 mark -->
      <path d="M29 19.5 H35 M29 22 H35 M29 24.5 H35 M32 19.5 V24.5" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/>
      <!-- Incense Burner & Glow -->
      <g class="q-glow">
        <path d="M44 50 H54 L53 55 H45 Z" fill="#C98836" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>
        <path d="M47.5 47 Q46 43 49 40" fill="none" stroke="#E07A38" stroke-width="1.5" stroke-linecap="round"/>
        <path d="M51 47 Q52.5 43 50 40" fill="none" stroke="#E07A38" stroke-width="1.5" stroke-linecap="round"/>
      </g>
    </g>
  `,

  // 18. Ancestral: Taiwanese swallowtail roof (燕尾屋脊) hall with swaying red lanterns
  ancestral: () => `
    <g class="q-halo">
      <circle cx="32" cy="32" r="23" fill="#FCEBE7" opacity="0.9"/>
    </g>
    <g class="q-body">
      <!-- Hall Base & Columns -->
      <rect x="16" y="34" width="32" height="20" rx="2" fill="#FFF7EB" stroke="${INK}" stroke-width="1.8"/>
      <rect x="14" y="52" width="36" height="4" rx="1.5" fill="#C9B295" stroke="${INK}" stroke-width="1.5"/>
      <rect x="25" y="40" width="14" height="12" rx="1.5" fill="#7D291D" stroke="${INK}" stroke-width="1.5"/>
      <line x1="32" y1="40" x2="32" y2="52" stroke="#F4C142" stroke-width="1.3"/>
      <!-- Golden Plaque (宗祠) -->
      <rect x="24" y="34.5" width="16" height="4.8" rx="1" fill="#F4C142" stroke="${INK}" stroke-width="1.2"/>
      <!-- Swallowtail Roof (燕尾屋脊) -->
      <path d="M9 28 Q17 26 23 19 L41 19 Q47 26 55 28 L50 35 L14 35 Z" fill="#C93A2B" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M8 25 Q18 22 24 16 L40 16 Q46 22 56 25" fill="none" stroke="#F4C142" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="32" cy="15.5" r="2.5" fill="#FFD147" stroke="${INK}" stroke-width="1.2"/>
      <!-- Swaying Red Lanterns -->
      <g class="q-lantern">
        <line x1="18" y1="35" x2="18" y2="38" stroke="${INK}" stroke-width="1.2"/>
        <ellipse cx="18" cy="41.5" rx="3.2" ry="3.8" fill="#E83A2E" stroke="${INK}" stroke-width="1.3"/>
        <line x1="46" y1="35" x2="46" y2="38" stroke="${INK}" stroke-width="1.2"/>
        <ellipse cx="46" cy="41.5" rx="3.2" ry="3.8" fill="#E83A2E" stroke="${INK}" stroke-width="1.3"/>
      </g>
    </g>
  `,
};

/**
 * Render crisp inline SVG markup for one of the 18 canonical Q-version deities.
 * Falls back to `folk` if `cat` is unknown.
 */
export function renderDeitySVG(cat, size = 48) {
  const key = resolveCat(cat);
  const s = Number.isFinite(Number(size)) && Number(size) > 0 ? Math.round(Number(size)) : 48;
  const inner = DEITY_SVG_BODY[key]();
  return `<svg class="q-deity-svg q-deity-svg--${key}" width="${s}" height="${s}" viewBox="0 0 64 64" aria-hidden="true" focusable="false">${inner}</svg>`;
}

/**
 * Build HTML string for Leaflet L.divIcon marker.
 */
export function createDeityMarkerHTML({
  cat,
  name,
  county,
  tier = 4,
  festCount = 0,
  isSelected = false,
  isFeatured = false,
} = {}) {
  const key = resolveCat(cat);
  const cfg = DEITY_CONFIG[key];
  const numericTier = [1, 2, 3, 4].includes(Number(tier)) ? Number(tier) : 4;
  const svgSizeMap = { 1: 44, 2: 36, 3: 30, 4: 26 };
  const svgSize = svgSizeMap[numericTier];

  const safeName = escapeHTML(name || cfg.shortName);
  const safeCounty = escapeHTML(county || '');
  const fCount = Number(festCount) > 0 ? Number(festCount) : 0;

  const classes = [
    'q-marker',
    `q-marker--tier${numericTier}`,
    cfg.animClass,
    isSelected ? 'q-marker--selected' : '',
    isFeatured ? 'q-marker--featured' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const festBadge =
    fCount > 0
      ? `<span class="q-marker-fest" title="年度慶典 ${fCount} 場" aria-label="年度慶典 ${fCount} 場">${fCount > 9 ? '9+' : fCount}</span>`
      : '';

  const ariaLabel = safeCounty ? `${safeName}（${safeCounty}）` : safeName;

  return `
    <div class="${classes}" data-cat="${key}" data-tier="${numericTier}" data-county="${safeCounty}" role="img" aria-label="${ariaLabel}" style="--deity-color:${cfg.color};--deity-bg:${cfg.bgColor};--deity-accent:${cfg.accentColor};">
      <span class="q-marker-ring" aria-hidden="true"></span>
      <div class="q-marker-badge">
        ${renderDeitySVG(key, svgSize)}
        ${festBadge}
      </div>
      <span class="q-marker-pointer" aria-hidden="true"></span>
      <span class="q-marker-ribbon">${safeName}</span>
    </div>
  `.trim();
}
