// v1.5 全角色 100% 统一高精像素风立绘系统（15 位核心角色 104×120 Hi-Bit PNG + 3 位次要角色纯像素格子兜底）
const AI_PORTRAITS = {
  player_coat: './assets/portraits_px/player_coat.png',
  player_casual: './assets/portraits_px/player_casual.png',
  senior_zhou: './assets/portraits_px/senior_zhou.png',
  senior_zhou_casual: './assets/portraits_px/senior_zhou_casual.png',
  chen_er: './assets/portraits_px/chen_er.png',
  chen_ward: './assets/portraits_px/chen_ward.png',
  su_er: './assets/portraits_px/su_er.png',
  su_casual: './assets/portraits_px/su_casual.png',
  zhou_boss: './assets/portraits_px/zhou_boss.png',
  lin_auntie: './assets/portraits_px/lin_auntie.png',
  zhang_coder: './assets/portraits_px/zhang_coder.png',
  chen_daughter: './assets/portraits_px/chen_daughter.png',
  bbq_qiang: './assets/portraits_px/bbq_qiang.png',
  li_dissection: './assets/portraits_px/li_dissection.png',
  zhao_stroke: './assets/portraits_px/zhao_stroke.png',
};

const PIXEL_FALLBACK_PALETTES = {
  lin_xiao: {
    bg1: '#2e222e', bg2: '#523b45', hair1: '#3b242c', hair2: '#6b424e',
    skin1: '#fbdcc4', skin2: '#e0b394', coat1: '#594e4a', coat2: '#38302e', inner: '#f7ead0',
    longHair: true, glasses: false, apron: true, sweat: false,
  },
  rider_ajie: {
    bg1: '#1d2436', bg2: '#33425c', hair1: '#1d1e2b', hair2: '#3f455e',
    skin1: '#f2c9ab', skin2: '#d4a181', coat1: '#e0a938', coat2: '#a6771c', inner: '#242938',
    longHair: false, glasses: false, apron: false, sweat: true,
  },
  zhao_stroke: {
    bg1: '#212533', bg2: '#3a4054', hair1: '#8b94a3', hair2: '#c7d0de',
    skin1: '#e8c2a6', skin2: '#c99e80', coat1: '#505b6b', coat2: '#343c47', inner: '#ebe3d5',
    longHair: false, glasses: true, apron: false, sweat: false,
  },
  zhou_student: {
    bg1: '#1c2433', bg2: '#2d3f57', hair1: '#1e212e', hair2: '#3c435c',
    skin1: '#f5d6be', skin2: '#d9b194', coat1: '#38638a', coat2: '#23405c', inner: '#f5efe6',
    longHair: false, glasses: false, apron: false, sweat: true,
  },
};

export function renderPortraitSVG(characterId, mood = 'warm') {
  if (AI_PORTRAITS[characterId]) {
    return `
      <div class="hd-portrait-wrap mood-${mood}">
        <img class="hd-portrait-img" src="${AI_PORTRAITS[characterId]}" alt="${characterId}" loading="eager" />
        <div class="hd-portrait-vignette"></div>
      </div>
    `;
  }

  // 次要角色也采用 100% 锐利直角像素格绘制（shape-rendering="crispEdges"，零平滑矢量椭圆！）
  const c = PIXEL_FALLBACK_PALETTES[characterId] || PIXEL_FALLBACK_PALETTES.lin_xiao;
  const mouth = mood === 'pain'
    ? `<rect x="17" y="25" width="6" height="1" fill="#1d1726"/><rect x="16" y="26" width="1" height="1" fill="#1d1726"/><rect x="23" y="26" width="1" height="1" fill="#1d1726"/>`
    : `<rect x="17" y="25" width="6" height="1" fill="#8c3b32"/><rect x="16" y="24" width="1" height="1" fill="#8c3b32"/><rect x="23" y="24" width="1" height="1" fill="#8c3b32"/>`;

  return `
  <div class="hd-portrait-wrap mood-${mood}">
    <svg viewBox="0 0 40 46" width="100%" height="100%" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg" style="display:block;image-rendering:pixelated;">
      <!-- 像素夜景/室内分层背景 -->
      <rect x="0" y="0" width="40" height="24" fill="${c.bg1}"/>
      <rect x="0" y="24" width="40" height="22" fill="${c.bg2}"/>
      <rect x="4" y="4" width="4" height="6" fill="#f5d282" opacity="0.28"/>
      <rect x="31" y="6" width="5" height="8" fill="#f5d282" opacity="0.22"/>
      ${c.longHair ? `<rect x="8" y="12" width="24" height="24" fill="${c.hair1}"/><rect x="7" y="14" width="26" height="18" fill="${c.hair1}"/>` : ''}
      <!-- 像素肩颈与服装 -->
      <rect x="5" y="34" width="30" height="12" fill="#1d1726"/>
      <rect x="6" y="35" width="28" height="11" fill="${c.coat1}"/>
      <rect x="6" y="35" width="5" height="11" fill="${c.coat2}"/>
      <rect x="29" y="35" width="5" height="11" fill="${c.coat2}"/>
      <rect x="15" y="34" width="10" height="12" fill="${c.inner}"/>
      ${c.apron ? `<rect x="12" y="38" width="16" height="8" fill="#9c6838"/>` : ''}
      <rect x="16" y="29" width="8" height="6" fill="${c.skin2}"/>
      <!-- 像素头部与深紫炭黑描边 -->
      <rect x="11" y="8" width="18" height="22" fill="#1d1726"/>
      <rect x="10" y="10" width="20" height="18" fill="#1d1726"/>
      <rect x="12" y="11" width="16" height="18" fill="${c.skin1}"/>
      <rect x="11" y="13" width="18" height="14" fill="${c.skin1}"/>
      <rect x="12" y="27" width="16" height="2" fill="${c.skin2}"/>
      <!-- 像素头发与高光 -->
      <rect x="11" y="7" width="18" height="7" fill="${c.hair1}"/>
      <rect x="10" y="9" width="20" height="7" fill="${c.hair1}"/>
      <rect x="13" y="9" width="7" height="2" fill="${c.hair2}"/>
      <rect x="11" y="14" width="3" height="5" fill="${c.hair1}"/>
      <rect x="26" y="14" width="3" height="5" fill="${c.hair1}"/>
      <!-- 像素眉眼与腮红 -->
      <rect x="14" y="18" width="2" height="3" fill="#1d1726"/>
      <rect x="24" y="18" width="2" height="3" fill="#1d1726"/>
      <rect x="14" y="18" width="1" height="1" fill="#ffffff"/>
      <rect x="24" y="18" width="1" height="1" fill="#ffffff"/>
      <rect x="12" y="22" width="2" height="1" fill="#f0999e"/>
      <rect x="26" y="22" width="2" height="1" fill="#f0999e"/>
      ${c.glasses ? `<rect x="12" y="17" width="6" height="5" fill="none" stroke="#1d1726" stroke-width="1"/><rect x="22" y="17" width="6" height="5" fill="none" stroke="#1d1726" stroke-width="1"/><rect x="18" y="19" width="4" height="1" fill="#1d1726"/>` : ''}
      ${c.sweat ? `<rect x="26" y="15" width="2" height="3" fill="#8ce0ff"/>` : ''}
      ${mouth}
    </svg>
    <div class="hd-portrait-vignette"></div>
  </div>`;
}
