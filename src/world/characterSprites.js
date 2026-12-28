// v0.9 纯正《元气骑士》风格 16×18 整数像素矩阵角色引擎
// 规范：320×180 逻辑像素坐标系，深紫炭黑描边 (#1d1726)，1×2 Q萌豆豆眼，1px微腮红，
//       零大白眼珠、零锯齿矢量描边、带呼吸微压缩、蹦跳步态、脚底烟尘与悬浮手部像素小道具！

const SPRITES = {
  base: [
    '....OOOOOOOO....',
    '...OOHHHHHHOO...',
    '..OHhHHHHHHHHO..',
    '..OHHHHHHHHHHO..',
    '..OHHSSSSSSHHO..',
    '..OHSSSSSSSSHO..',
    '..OSSEssssESSO..',
    '..OSSEssssESSO..',
    '..OSbSSSSSSbSO..',
    '...OSSSSSSSSO...',
    '...OOCCICCCOO...',
    '..OCCCIITICCCO..',
    '..OCCCIIICCCCO..',
    '..OCcCCCCCCcCO..',
    '..O.OCCCCCCOO.O.',
    '....OOPPPPOO....',
    '....OOP..POO....',
    '.....OO..OO.....',
  ],
  walkA: [
    '....OOOOOOOO....',
    '...OOHHHHHHOO...',
    '..OHhHHHHHHHHO..',
    '..OHHHHHHHHHHO..',
    '..OHHSSSSSSHHO..',
    '..OHSSSSSSSSHO..',
    '..OSSEssssESSO..',
    '..OSSEssssESSO..',
    '..OSbSSSSSSbSO..',
    '...OSSSSSSSSO...',
    '...OOCCICCCOO...',
    '..OCCCIITICCCO..',
    '..OCCCIIICCCCO..',
    '..OCcCCCCCCcCO..',
    '....OCCCCCCOO...',
    '...OOPP..PPOO...',
    '...OO......OO...',
    '................',
  ],
  walkB: [
    '....OOOOOOOO....',
    '...OOHHHHHHOO...',
    '..OHhHHHHHHHHO..',
    '..OHHHHHHHHHHO..',
    '..OHHSSSSSSHHO..',
    '..OHSSSSSSSSHO..',
    '..OSSEssssESSO..',
    '..OSSEssssESSO..',
    '..OSbSSSSSSbSO..',
    '...OSSSSSSSSO...',
    '...OOCCICCCOO...',
    '..OCCCIITICCCO..',
    '..OCCCIIICCCCO..',
    '..OCcCCCCCCcCO..',
    '....OCCCCCCOO...',
    '....OOPPPPOO....',
    '.....OO..OO.....',
    '................',
  ],
  glasses: [
    '....OOOOOOOO....',
    '...OOHHHHHHOO...',
    '..OHhHHHHHHHHO..',
    '..OHHHHHHHHHHO..',
    '..OHHSSSSSSHHO..',
    '..OHOOOOOOOHOO..',
    '..OSOGEOOEGOSO..',
    '..OSOOOOOOOOSO..',
    '..OSbSSSSSSbSO..',
    '...OSSSSSSSSO...',
    '...OOCCICCCOO...',
    '..OCCCIITICCCO..',
    '..OCCCIIICCCCO..',
    '..OCcCCCCCCcCO..',
    '....OCCCCCCOO...',
    '....OOPPPPOO....',
    '....OOP..POO....',
    '.....OO..OO.....',
  ],
  longHair: [
    '....OOOOOOOO....',
    '...OOHHHHHHOO...',
    '..OHhHHHHHHHHO..',
    '..OHHHHHHHHHHO..',
    '.OOHHSSSSSSHHOO.',
    '.OHHSSSSSSSSSHHO',
    '.OHSSEssssESSHO.',
    '.OHSSEssssESSHO.',
    '.OHSbSSSSSSbSHO.',
    '.OHHOSSSSSSOHHO.',
    '.OH.OOCCCCOO.HO.',
    '.OO.OCCIICCO.OO.',
    '....OCCCCCCCO...',
    '....OCcCCcCCO...',
    '....OCCCCCCCO...',
    '.....OOPPPOO....',
    '.....OO...OO....',
    '................',
  ],
  bun: [
    '.....OOOOOO.....',
    '....OHhHHHOO....',
    '...OOHHHHHHOO...',
    '..OHHHHHHHHHHO..',
    '..OHHSSSSSSHHO..',
    '..OHSSSSSSSSHO..',
    '..OSSEssssESSO..',
    '..OSSEssssESSO..',
    '..OSbSSSSSSbSO..',
    '...OSSSSSSSSO...',
    '...OOCCICCCOO...',
    '..OCCCCCCCCCCO..',
    '..OCCcCCCCcCCO..',
    '..OCCCCCCCCCCO..',
    '....OCCCCCCOO...',
    '....OOPPPPOO....',
    '.....OO..OO.....',
    '................',
  ],
  ponytail: [
    '....OOOOOOOO....',
    '...OOHHHHHHOO...',
    '..OHhHHHHHHHHOOO',
    '..OHHHHHHHHHHOHO',
    '..OHHSSSSSSHHOHO',
    '..OHSSSSSSSSHOOO',
    '..OSSEssssESSO..',
    '..OSSEssssESSO..',
    '..OSbSSSSSSbSO..',
    '...OSSSSSSSSO...',
    '...OOCCICCCOO...',
    '..OCCCIIICCCCO..',
    '..OCcCCCCCCcCO..',
    '....OCCCCCCOO...',
    '....OOPPPPOO....',
    '.....OO..OO.....',
    '................',
    '................',
  ],
  cat: [
    '..OO....OO..',
    '.OFOOOOOOFO.',
    '.OFFFFFFFFO.',
    'OFFEFFFEFFFO',
    'OFFFFPFFFFFO',
    '.OFFFFFFFFO.',
    '.OFCFFFFCFOO',
    '.OFFFFFFFFOO',
    '..OO....OO..',
  ],
};

export const CHARACTER_STYLES = {
  player_coat: {
    sprite: 'base', prop: 'clipboard',
    pal: { O: '#1d1726', H: '#2b2438', h: '#564b6e', S: '#ffdbb8', s: '#ffdbb8', b: '#f59ea8', E: '#1d1726', C: '#f5f1e8', c: '#cdd4de', I: '#2b7063', T: '#43556b', P: '#2e3345' },
  },
  player_casual: {
    sprite: 'base', prop: 'coffee',
    pal: { O: '#1d1726', H: '#2b2438', h: '#564b6e', S: '#ffdbb8', s: '#ffdbb8', b: '#f59ea8', E: '#1d1726', C: '#495c52', c: '#314039', I: '#e6b86a', T: '#e6b86a', P: '#2b303d' },
  },
  senior_zhou: {
    sprite: 'glasses', prop: 'coffee',
    pal: { O: '#1d1726', H: '#272a36', h: '#4e556b', S: '#f7d1ae', s: '#f7d1ae', b: '#eba098', E: '#1d1726', G: '#9be8ff', C: '#f2eee6', c: '#c8d1db', I: '#1e4e42', T: '#c99646', P: '#262b38' },
  },
  lin_auntie: {
    sprite: 'bun', prop: 'bag',
    pal: { O: '#1d1726', H: '#8c94a3', h: '#c4cbd6', S: '#f5cca6', s: '#f5cca6', b: '#f09ba3', E: '#1d1726', C: '#a83b5d', c: '#7a2540', I: '#f7e8eb', T: '#f7e8eb', P: '#333647' },
  },
  zhang_coder: {
    sprite: 'glasses', prop: 'phone',
    pal: { O: '#1d1726', H: '#232630', h: '#454c5e', S: '#f7d6bc', s: '#f7d6bc', b: '#eba6a6', E: '#1d1726', G: '#a6e3ff', C: '#384659', c: '#26303d', I: '#78b0c4', T: '#78b0c4', P: '#222630' },
  },
  sun_uncle: {
    sprite: 'base', prop: null,
    pal: { O: '#1d1726', H: '#6e7580', h: '#9aa2ad', S: '#ebc09b', s: '#ebc09b', b: '#de958c', E: '#1d1726', C: '#455466', c: '#2f3a47', I: '#e3dcd0', T: '#e3dcd0', P: '#292e38' },
  },
  shen_jia: {
    sprite: 'ponytail', prop: 'bag',
    pal: { O: '#1d1726', H: '#33242b', h: '#634653', S: '#ffe0c7', s: '#ffe0c7', b: '#f5a4ad', E: '#1d1726', C: '#cc7c4d', c: '#9e5a33', I: '#faf3e6', T: '#faf3e6', P: '#383038' },
  },
  su_casual: {
    sprite: 'longHair', prop: 'coffee',
    pal: { O: '#1d1726', H: '#3a2538', h: '#6b4768', S: '#ffe0c4', s: '#ffe0c4', b: '#f7a6b0', E: '#1d1726', C: '#8c7ab8', c: '#65548f', I: '#faf5eb', T: '#faf5eb', P: '#322e42' },
  },
  chen_daughter: {
    sprite: 'ponytail', prop: 'thermos',
    pal: { O: '#1d1726', H: '#2e2226', h: '#59424a', S: '#fcd8be', s: '#fcd8be', b: '#f5a2a8', E: '#1d1726', C: '#c9794c', c: '#995733', I: '#faf2e4', T: '#faf2e4', P: '#332e3b' },
  },
  rider_ajie: {
    sprite: 'base', prop: null,
    pal: { O: '#1d1726', H: '#222630', h: '#464d5e', S: '#f2c8a7', s: '#f2c8a7', b: '#e89690', E: '#1d1726', C: '#e6b23c', c: '#b88621', I: '#2b313d', T: '#2b313d', P: '#252933' },
  },
  zhou_student: {
    sprite: 'base', prop: 'coffee',
    pal: { O: '#1d1726', H: '#222633', h: '#454d66', S: '#fad6b9', s: '#fad6b9', b: '#f2a2a8', E: '#1d1726', C: '#3e6d96', c: '#284a69', I: '#f5efe6', T: '#f5efe6', P: '#282d3b' },
  },
  ped1: {
    sprite: 'base', prop: null,
    pal: { O: '#1d1726', H: '#2b2833', h: '#4c4759', S: '#f5cfa8', s: '#f5cfa8', b: '#e89d9d', E: '#1d1726', C: '#526170', c: '#394552', I: '#e8e2d5', T: '#e8e2d5', P: '#2a2e38' },
  },
  ped2: {
    sprite: 'longHair', prop: null,
    pal: { O: '#1d1726', H: '#38292e', h: '#614851', S: '#fcdbc0', s: '#fcdbc0', b: '#f2a4ac', E: '#1d1726', C: '#7a4d5c', c: '#573440', I: '#f5ece4', T: '#f5ece4', P: '#2e2933' },
  },
  ped3: {
    sprite: 'base', prop: null,
    pal: { O: '#1d1726', H: '#3b2e26', h: '#665043', S: '#f2caa8', s: '#f2caa8', b: '#e89e9e', E: '#1d1726', C: '#3e6156', c: '#29423a', I: '#ede6d8', T: '#ede6d8', P: '#282d33' },
  },
};

const CAT_PAL = { O: '#1d1726', F: '#e89843', C: '#fff1d6', E: '#1d1726', P: '#f08b95' };

function drawMatrix(ctx, matrix, x, y, palette, flipX = false, squashY = 1) {
  const h = matrix.length;
  const w = matrix[0].length;
  const rx = Math.round(x);
  const ry = Math.round(y);
  ctx.save();
  ctx.translate(rx, ry);
  if (flipX) ctx.scale(-1, 1);
  if (squashY !== 1) ctx.scale(1 / Math.sqrt(squashY), squashY);

  const ox = -Math.floor(w / 2);
  const oy = -h;
  for (let row = 0; row < h; row++) {
    const line = matrix[row];
    for (let col = 0; col < w; col++) {
      const ch = line[col];
      if (ch === '.' || !palette[ch]) continue;
      ctx.fillStyle = palette[ch];
      ctx.fillRect(ox + col, oy + row, 1, 1);
    }
  }
  ctx.restore();
}

function drawHeldProp(ctx, type, x, y, facing, time) {
  if (!type) return;
  const px = Math.round(x + facing * 9);
  const py = Math.round(y - 6 + Math.sin(time * 5) * 0.7);
  if (type === 'clipboard') {
    ctx.fillStyle = '#1d1726'; ctx.fillRect(px - 3, py - 4, 6, 8);
    ctx.fillStyle = '#a87544'; ctx.fillRect(px - 2, py - 3, 4, 6);
    ctx.fillStyle = '#f5f0e4'; ctx.fillRect(px - 1, py - 2, 3, 4);
    ctx.fillStyle = '#d94848'; ctx.fillRect(px - 1, py - 1, 2, 1);
  } else if (type === 'coffee') {
    ctx.fillStyle = '#1d1726'; ctx.fillRect(px - 2, py - 3, 5, 6);
    ctx.fillStyle = '#f2eadc'; ctx.fillRect(px - 1, py - 2, 3, 4);
    ctx.fillStyle = '#c98842'; ctx.fillRect(px - 1, py - 1, 3, 2);
  } else if (type === 'bag') {
    ctx.fillStyle = '#1d1726'; ctx.fillRect(px - 3, py - 3, 6, 6);
    ctx.fillStyle = '#e8f0f2'; ctx.fillRect(px - 2, py - 2, 4, 4);
    ctx.fillStyle = '#38a169'; ctx.fillRect(px - 1, py - 1, 2, 2);
  } else if (type === 'phone') {
    ctx.fillStyle = '#1d1726'; ctx.fillRect(px - 2, py - 3, 4, 6);
    ctx.fillStyle = '#7de8ff'; ctx.fillRect(px - 1, py - 2, 2, 4);
  } else if (type === 'thermos') {
    ctx.fillStyle = '#1d1726'; ctx.fillRect(px - 2, py - 4, 5, 7);
    ctx.fillStyle = '#d99848'; ctx.fillRect(px - 1, py - 3, 3, 5);
    ctx.fillStyle = '#f5ebd6'; ctx.fillRect(px - 1, py - 3, 3, 1);
  }
}

export function drawSoulKnightChar(ctx, x, y, time, styleId, opts = {}) {
  const cfg = CHARACTER_STYLES[styleId] || CHARACTER_STYLES.player_coat;
  const moving = !!opts.moving;
  const walkT = opts.walkTimer || 0;
  const facing = opts.facing === -1 ? -1 : 1;

  // 像素椭圆投影
  ctx.fillStyle = 'rgba(20, 15, 28, 0.42)';
  ctx.fillRect(Math.round(x) - 5, Math.round(y) - 2, 10, 3);

  const hop = moving ? Math.abs(Math.sin(walkT)) * -2 : 0;
  const squash = moving ? 1 : 1 + Math.sin(time * 4.2 + x * 0.1) * 0.04;

  let mat = SPRITES[cfg.sprite] || SPRITES.base;
  if (moving && (cfg.sprite === 'base' || cfg.sprite === 'glasses')) {
    mat = Math.floor(walkT) % 2 === 0 ? SPRITES.walkA : SPRITES.walkB;
  }

  drawMatrix(ctx, mat, x, y + hop, cfg.pal, facing < 0, squash);
  drawHeldProp(ctx, cfg.prop, x, y + hop, facing, time + x * 0.1);
}

export function drawPixelCat(ctx, x, y, time) {
  ctx.fillStyle = '#1d1726'; ctx.fillRect(Math.round(x) - 9, Math.round(y) - 6, 18, 11);
  ctx.fillStyle = '#c76152'; ctx.fillRect(Math.round(x) - 8, Math.round(y) - 5, 16, 9);
  drawMatrix(ctx, SPRITES.cat, x, y + 1 + Math.sin(time * 3) * 0.4, CAT_PAL);
}

export function drawPixelExclamation(ctx, x, y, time, col = '#ffe066') {
  const py = Math.round(y + Math.sin(time * 6) * 1.5);
  ctx.fillStyle = '#1d1726'; ctx.fillRect(Math.round(x) - 3, py - 8, 6, 9);
  ctx.fillStyle = col; ctx.fillRect(Math.round(x) - 1, py - 7, 2, 4); ctx.fillRect(Math.round(x) - 1, py - 2, 2, 2);
}
