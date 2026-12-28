// v1.1 纯正《元气骑士》像素点阵物品与场景组件库（彻底告别廉价纯色几何方块！）
// 所有物品均采用与主角小人完全一致的像素语言：
//   - 统一深紫炭黑圆角步进描边 (#1d1726，切去四角像素绝不画死板直角黑框！)
//   - 3 阶色相明暗层次（高光像素 + 主色 + 冷暖阴影带 + 像素纹理点缀）
//   - 2.5D 顶面+立面透视 + 统一柔暗底影

const OUT = '#1d1726';

// 辅助：画带切角像素描边的 16-bit 圆角像素盒（元气骑士所有箱子/柜子/床/桌子的核心轮廓法！）
export function drawPixelRoundedBox(ctx, x, y, w, h, fill, hi, shade, outline = OUT) {
  const rx = Math.round(x);
  const ry = Math.round(y);
  // 切去 4 个 1px 顶点形成经典像素圆角描边
  ctx.fillStyle = outline;
  ctx.fillRect(rx + 1, ry, w - 2, 1);
  ctx.fillRect(rx + 1, ry + h - 1, w - 2, 1);
  ctx.fillRect(rx, ry + 1, 1, h - 2);
  ctx.fillRect(rx + w - 1, ry + 1, 1, h - 2);
  // 主体填充
  ctx.fillStyle = fill;
  ctx.fillRect(rx + 1, ry + 1, w - 2, h - 2);
  // 顶部与左侧 1px 高光像素
  if (hi) {
    ctx.fillStyle = hi;
    ctx.fillRect(rx + 2, ry + 1, w - 4, 1);
    ctx.fillRect(rx + 1, ry + 2, 1, h - 4);
  }
  // 底部与右侧 1px 暗面像素
  if (shade) {
    ctx.fillStyle = shade;
    ctx.fillRect(rx + 2, ry + h - 2, w - 4, 1);
    ctx.fillRect(rx + w - 2, ry + 2, 1, h - 4);
  }
}

function drawMatrixSprite(ctx, matrix, x, y, pal) {
  const rx = Math.round(x);
  const ry = Math.round(y);
  for (let r = 0; r < matrix.length; r++) {
    const line = matrix[r];
    for (let c = 0; c < line.length; c++) {
      const ch = line[c];
      if (ch === '.' || !pal[ch]) continue;
      ctx.fillStyle = pal[ch];
      ctx.fillRect(rx + c, ry + r, 1, 1);
    }
  }
}

// =========================================================================
// 1. 精细像素地板纹理（木地板木纹拼缝 / 医院水磨石点阵噪点）
// =========================================================================
export function drawTexturedPixelFloor(ctx, x, y, w, h, mode = 'wood') {
  const tile = 16;
  for (let ty = y; ty < y + h; ty += tile) {
    for (let tx = x; tx < x + w; tx += tile) {
      const col = Math.floor((tx - x) / tile);
      const row = Math.floor((ty - y) / tile);
      const alt = (col + row) % 2 === 0;
      if (mode === 'er') {
        ctx.fillStyle = alt ? '#323d4d' : '#394657';
        ctx.fillRect(tx, ty, tile, tile);
        // 柔和砖缝与微小水磨石像素颗粒
        ctx.fillStyle = '#27303d';
        ctx.fillRect(tx, ty + tile - 1, tile, 1);
        ctx.fillRect(tx + tile - 1, ty, 1, tile);
        ctx.fillStyle = alt ? '#425063' : '#4a5a6e';
        ctx.fillRect(tx + 2, ty + 2, 2, 1);
        if ((col * 7 + row * 13) % 3 === 0) {
          ctx.fillRect(tx + 9, ty + 10, 1, 1);
        }
        ctx.fillStyle = '#262f3b';
        if ((col * 5 + row * 11) % 2 === 0) {
          ctx.fillRect(tx + 5, ty + 7, 1, 1);
        }
      } else {
        // 温馨像素实木拼接地板（每块木板带高光边与木纹短线）
        ctx.fillStyle = alt ? '#856b54' : '#7a614b';
        ctx.fillRect(tx, ty, tile, tile);
        ctx.fillStyle = '#634d3b';
        ctx.fillRect(tx, ty + 7, tile, 1);
        ctx.fillRect(tx, ty + 15, tile, 1);
        const seam = (row * 5 + col * 3) % 12;
        ctx.fillRect(tx + seam, ty, 1, 8);
        ctx.fillRect(tx + ((seam + 7) % 14), ty + 8, 1, 8);
        ctx.fillStyle = '#997c62';
        ctx.fillRect(tx + 2, ty + 2, 4, 1);
        ctx.fillRect(tx + 6, ty + 10, 5, 1);
      }
    }
  }
  // 墙根像素阶梯投影（2.5D 立体深度感！）
  ctx.fillStyle = 'rgba(20, 14, 28, 0.34)';
  ctx.fillRect(x, y, w, 3);
  ctx.fillStyle = 'rgba(20, 14, 28, 0.16)';
  ctx.fillRect(x, y + 3, w, 2);
}

// =========================================================================
// 2. 元气骑士同款精细像素病床 + 卧床像素小人 + 像素监护仪 + 输液架
// =========================================================================
const LYING_HEAD_MATRIX = [
  '..OOOOOO..',
  '.OHhHHHHO.',
  'OHHHSSSSO.',
  'OHHSSSSSSO',
  'OHSSESSbSO',
  'OHSSSSSSSO',
  'OHSSESSbSO',
  'OHHSSSSSSO',
  '.OHHSSSSO.',
  '..OOOOOO..',
];

export function drawSoulKnightBed(ctx, x, y, time, opts = {}) {
  const rx = Math.round(x);
  const ry = Math.round(y);

  // 1. 墙面像素医用气体面板（氧气/负压/空气接口）
  drawPixelRoundedBox(ctx, rx + 5, ry - 15, 26, 10, '#dfd8cc', '#f5f0e6', '#b8afa0');
  ctx.fillStyle = '#2d8a62'; ctx.fillRect(rx + 8, ry - 11, 3, 3);
  ctx.fillStyle = '#52c994'; ctx.fillRect(rx + 8, ry - 11, 1, 1);
  ctx.fillStyle = '#d99c38'; ctx.fillRect(rx + 14, ry - 11, 3, 3);
  ctx.fillStyle = '#3b7db3'; ctx.fillRect(rx + 20, ry - 11, 3, 3);

  // 2. 墙面像素床旁心电监护仪（带机壳高光、支架、实时双色波形与指示灯！）
  if (opts.showMonitor !== false) {
    // 金属壁挂支臂
    ctx.fillStyle = OUT; ctx.fillRect(rx + 46, ry - 7, 4, 6);
    ctx.fillStyle = '#738291'; ctx.fillRect(rx + 47, ry - 6, 2, 4);
    // 监护仪机身
    drawPixelRoundedBox(ctx, rx + 35, ry - 20, 26, 15, '#2b333d', '#495666', '#1a1f26');
    // CRT 深色像素屏幕
    ctx.fillStyle = '#0c1a15'; ctx.fillRect(rx + 37, ry - 18, 18, 11);
    // 侧面 3 颗功能指示灯
    ctx.fillStyle = opts.crisis ? '#ff4d4d' : '#4ef290'; ctx.fillRect(rx + 57, ry - 17, 2, 2);
    ctx.fillStyle = '#f2c14e'; ctx.fillRect(rx + 57, ry - 14, 2, 2);
    ctx.fillStyle = '#5ec7e6'; ctx.fillRect(rx + 57, ry - 11, 2, 2);
    // 实时像素心电波 + SpO2 波
    const sigCol = opts.crisis
      ? (Math.sin(time * 12) > 0 ? '#ff5959' : '#b82525')
      : (opts.vitalColor || '#4ef290');
    ctx.fillStyle = sigCol;
    const bx = Math.floor((time * (opts.crisis ? 28 : 16)) % 14);
    ctx.fillRect(rx + 38, ry - 14, 16, 1);
    ctx.fillRect(rx + 38 + bx, ry - 17, 2, 4);
    ctx.fillStyle = '#5ec7e6';
    ctx.fillRect(rx + 38, ry - 10, 16, 1);
    ctx.fillRect(rx + 38 + ((bx + 5) % 14), ry - 11, 2, 1);
  }

  // 3. 精细像素不锈钢输液架 + 透明盐水袋 + 滴液微光
  if (opts.showIV) {
    ctx.fillStyle = 'rgba(20,14,28,0.35)'; ctx.fillRect(rx - 9, ry + 32, 9, 3);
    ctx.fillStyle = OUT; ctx.fillRect(rx - 6, ry - 9, 4, 42);
    ctx.fillStyle = '#a8b7c4'; ctx.fillRect(rx - 5, ry - 8, 2, 40);
    ctx.fillStyle = '#eef5fa'; ctx.fillRect(rx - 5, ry - 8, 1, 36);
    ctx.fillStyle = OUT; ctx.fillRect(rx - 9, ry - 9, 10, 2);
    // 盐水袋
    drawPixelRoundedBox(ctx, rx - 9, ry - 7, 7, 10, '#d8f1fa', '#ffffff', '#8bc5db');
    ctx.fillStyle = '#6eb8d6'; ctx.fillRect(rx - 8, ry - 2, 5, 4);
    // 输液小滴管闪烁
    ctx.fillStyle = Math.sin(time * 6) > 0 ? '#ffffff' : '#9be0f5';
    ctx.fillRect(rx - 6, ry + 4, 1, 2);
  }

  // 4. 危象脉冲红光外框
  if (opts.crisis) {
    ctx.fillStyle = Math.sin(time * 10) > 0 ? 'rgba(255, 77, 77, 0.85)' : 'rgba(184, 34, 34, 0.65)';
    ctx.fillRect(rx - 2, ry - 2, 68, 38);
  }

  // 5. 地面柔和阴影 + 4 个万向滚轮 + 金属床尾护栏
  ctx.fillStyle = 'rgba(20,14,28,0.40)'; ctx.fillRect(rx + 3, ry + 34, 58, 5);
  ctx.fillStyle = OUT;
  ctx.fillRect(rx + 4, ry + 33, 5, 4); ctx.fillRect(rx + 55, ry + 33, 5, 4);
  ctx.fillStyle = '#5c6673';
  ctx.fillRect(rx + 5, ry + 34, 3, 2); ctx.fillRect(rx + 56, ry + 34, 3, 2);

  // 6. 像素病床主体（圆角金属床框 + 护栏高光）
  drawPixelRoundedBox(ctx, rx, ry, 64, 34, '#e8e2d5', '#fcfaf2', '#b8b0a0');
  // 床头板与床尾深蓝/青灰医用护板
  drawPixelRoundedBox(ctx, rx + 1, ry + 2, 5, 30, '#5a6e82', '#8299b0', '#384654');
  drawPixelRoundedBox(ctx, rx + 58, ry + 2, 5, 30, '#5a6e82', '#8299b0', '#384654');
  // 上下侧翻金属床档栏杆
  ctx.fillStyle = '#9aa8b5'; ctx.fillRect(rx + 12, ry + 1, 36, 1); ctx.fillRect(rx + 12, ry + 32, 36, 1);

  // 7. 柔软像素枕头（带压陷微阴影）
  drawPixelRoundedBox(ctx, rx + 7, ry + 6, 13, 22, '#faf6ed', '#ffffff', '#d6cbb8', '#8a7e6e');

  // 8. 像素质感褶皱被褥（三色明暗 + 白色翻折被领 + 柔和褶皱纹理）
  const blk = opts.blanket || '#7fa7c4';
  const blkHi = opts.blanketHi || '#a8cde6';
  const blkSh = opts.blanketSh || '#587b96';
  drawPixelRoundedBox(ctx, rx + 20, ry + 4, 38, 26, blk, blkHi, blkSh, '#334859');
  // 白色翻折被头
  ctx.fillStyle = '#f5f2ea'; ctx.fillRect(rx + 21, ry + 5, 5, 24);
  ctx.fillStyle = '#d4cec2'; ctx.fillRect(rx + 26, ry + 5, 1, 24);
  // 被褥像素褶皱（高光+阴影配对，呈现布料立体质感）
  ctx.fillStyle = blkSh;
  ctx.fillRect(rx + 29, ry + 11, 25, 1);
  ctx.fillRect(rx + 31, ry + 20, 23, 1);
  ctx.fillStyle = blkHi;
  ctx.fillRect(rx + 29, ry + 10, 22, 1);
  ctx.fillRect(rx + 31, ry + 19, 20, 1);

  // 9. 元气骑士同款画风卧床患者（逐像素矩阵头部 + 呼吸起伏被褥 + 透明吸氧面罩 + 输液管）
  if (opts.hasPatient) {
    const br = opts.distress ? Math.round(Math.sin(time * 7) * 0.8) : Math.round(Math.sin(time * 2.4) * 0.5);
    const headPal = {
      O: OUT,
      H: opts.hair || '#575e6b',
      h: opts.hairHi || '#8a93a6',
      S: opts.distress ? '#f0c5a5' : '#ffdbb8',
      b: '#f09ba3',
      E: OUT,
    };
    drawMatrixSprite(ctx, LYING_HEAD_MATRIX, rx + 8, ry + 12, headPal);
    // 急诊透明像素吸氧面罩 + 连墙氧气细管
    if (opts.distress) {
      ctx.fillStyle = '#bcecf7'; ctx.fillRect(rx + 15, ry + 15, 3, 4);
      ctx.fillStyle = '#6db8cc'; ctx.fillRect(rx + 16, ry + 16, 1, 2);
      ctx.fillStyle = 'rgba(155, 224, 245, 0.7)';
      ctx.fillRect(rx + 16, ry + 11, 1, 4);
      ctx.fillRect(rx + 12, ry + 10, 4, 1);
      ctx.fillRect(rx + 12, ry - 4, 1, 14);
    }
    // 病号服双肩 + 呼吸起伏隆起
    ctx.fillStyle = opts.shirt || '#5c829c';
    ctx.fillRect(rx + 19, ry + 9 - br, 5, 16 + br * 2);
    ctx.fillStyle = blkHi;
    ctx.fillRect(rx + 28, ry + 12 - br, 18, 3);
    ctx.fillStyle = blkSh;
    ctx.fillRect(rx + 28, ry + 22 + br, 20, 2);
  }
}

// =========================================================================
// 3. 像素红色急救抢救车 + 除颤仪（带抽屉高光、万向轮、除颤手柄与闪屏）
// =========================================================================
export function drawSoulKnightCrashCart(ctx, x, y, time) {
  const rx = Math.round(x);
  const ry = Math.round(y);
  ctx.fillStyle = 'rgba(20,14,28,0.40)'; ctx.fillRect(rx + 2, ry + 26, 20, 4);
  // 滚轮
  ctx.fillStyle = OUT; ctx.fillRect(rx + 3, ry + 25, 4, 3); ctx.fillRect(rx + 15, ry + 25, 4, 3);
  // 车体（圆角深红+高亮边）
  drawPixelRoundedBox(ctx, rx, ry, 22, 26, '#c43131', '#eb5e5e', '#851c1c');
  // 白色不锈钢顶盘
  ctx.fillStyle = '#e8e2d8'; ctx.fillRect(rx + 2, ry + 2, 18, 4);
  ctx.fillStyle = '#ffffff'; ctx.fillRect(rx + 2, ry + 2, 18, 1);
  // 3 格立体抽屉 + 银色拉手
  for (let i = 0; i < 3; i++) {
    const dy = ry + 8 + i * 5;
    ctx.fillStyle = '#9e2222'; ctx.fillRect(rx + 3, dy, 16, 4);
    ctx.fillStyle = '#e04848'; ctx.fillRect(rx + 3, dy, 16, 1);
    ctx.fillStyle = '#f5f0e6'; ctx.fillRect(rx + 8, dy + 2, 6, 1);
  }
  // 顶部双相波除颤仪主机 + 闪烁 ECG 绿屏 + 黄色手柄
  drawPixelRoundedBox(ctx, rx + 3, ry - 9, 16, 10, '#2a3038', '#4b5563', '#161a20');
  ctx.fillStyle = '#0a1c14'; ctx.fillRect(rx + 5, ry - 7, 9, 6);
  ctx.fillStyle = Math.sin(time * 9) > 0 ? '#52f298' : '#23784a';
  ctx.fillRect(rx + 6, ry - 4, 7, 1);
  ctx.fillRect(rx + 9, ry - 6, 1, 3);
  ctx.fillStyle = '#f2b84b'; ctx.fillRect(rx + 15, ry - 7, 2, 6); // 除颤手柄
}

// =========================================================================
// 4. 像素急诊中央遥测指挥台（2.5D 弧角柜台 + 双监护屏 + 键盘 + 红电话 + 咖啡）
// =========================================================================
export function drawSoulKnightERConsole(ctx, x, y, time) {
  const rx = Math.round(x);
  const ry = Math.round(y);
  ctx.fillStyle = 'rgba(20,14,28,0.40)'; ctx.fillRect(rx + 2, ry + 27, 58, 5);
  // 柜台立面 + 顶面
  drawPixelRoundedBox(ctx, rx, ry, 62, 28, '#e3dcd0', '#faf6ed', '#b8ae9e');
  ctx.fillStyle = '#47596b'; ctx.fillRect(rx + 1, ry + 20, 60, 7);
  ctx.fillStyle = '#2d3a47'; ctx.fillRect(rx + 1, ry + 25, 60, 2);
  ctx.fillStyle = '#687f96'; ctx.fillRect(rx + 2, ry + 20, 58, 1);

  // 双联临床遥测 CRT 显示器 + 实时闪烁信号 + 键盘
  [rx + 5, rx + 24].forEach((mx, idx) => {
    drawPixelRoundedBox(ctx, mx, ry + 3, 17, 12, '#222830', '#424d5c', '#12161c');
    ctx.fillStyle = '#0d211a'; ctx.fillRect(mx + 2, ry + 5, 13, 8);
    ctx.fillStyle = idx === 0 ? '#4ef290' : '#63d8e6';
    const bx = Math.floor((time * 14 + idx * 5) % 10);
    ctx.fillRect(mx + 3, ry + 9, 11, 1);
    ctx.fillRect(mx + 3 + bx, ry + 7, 2, 3);
    // 像素键盘
    ctx.fillStyle = '#3c4552'; ctx.fillRect(mx + 2, ry + 16, 13, 3);
    ctx.fillStyle = '#8e9bab'; ctx.fillRect(mx + 3, ry + 17, 11, 1);
  });

  // 红色急救直通内线电话 + 纸质病历夹 + 咖啡杯
  drawPixelRoundedBox(ctx, rx + 44, ry + 4, 9, 8, '#c93434', '#f06565', '#821c1c');
  ctx.fillStyle = '#faf5eb'; ctx.fillRect(rx + 44, ry + 13, 13, 6);
  ctx.fillStyle = '#756859'; ctx.fillRect(rx + 46, ry + 15, 9, 1); ctx.fillRect(rx + 46, ry + 17, 7, 1);
  // 冒热气咖啡杯
  ctx.fillStyle = OUT; ctx.fillRect(rx + 54, ry + 5, 5, 6);
  ctx.fillStyle = '#f2eadc'; ctx.fillRect(rx + 55, ry + 6, 3, 4);
  ctx.fillStyle = '#6b4226'; ctx.fillRect(rx + 55, ry + 6, 3, 2);
}

// =========================================================================
// 5. 像素高精致门诊实木诊桌（带木纹、发光显示器、台灯暖晕、转椅、垃圾桶）
// =========================================================================
export function drawSoulKnightClinicDesk(ctx, x, y, time) {
  const rx = Math.round(x);
  const ry = Math.round(y);
  // 桌后医生黑色旋转椅
  drawPixelRoundedBox(ctx, rx + 18, ry - 9, 16, 11, '#323847', '#535d73', '#1c2029');
  // 桌面投射影
  ctx.fillStyle = 'rgba(20,14,28,0.40)'; ctx.fillRect(rx + 3, ry + 27, 68, 5);
  // 实木诊桌 2.5D 主体（温润橡木高光+前立面）
  drawPixelRoundedBox(ctx, rx, ry, 72, 28, '#b58454', '#d6a472', '#7a5432');
  ctx.fillStyle = '#734e2e'; ctx.fillRect(rx + 1, ry + 20, 70, 7);
  ctx.fillStyle = '#52361f'; ctx.fillRect(rx + 1, ry + 25, 70, 2);
  ctx.fillStyle = '#c99765'; ctx.fillRect(rx + 2, ry + 19, 68, 1);
  // 木纹像素细节
  ctx.fillStyle = '#9c6e42';
  ctx.fillRect(rx + 6, ry + 6, 12, 1);
  ctx.fillRect(rx + 34, ry + 14, 16, 1);

  // 诊桌双屏显示器 + 键盘
  drawPixelRoundedBox(ctx, rx + 7, ry + 3, 20, 13, '#232933', '#444f61', '#14171f');
  ctx.fillStyle = '#56d4b3'; ctx.fillRect(rx + 9, ry + 5, 16, 9);
  ctx.fillStyle = '#b8f7e4'; ctx.fillRect(rx + 10, ry + 6, 8, 2);
  ctx.fillStyle = '#1e5945'; ctx.fillRect(rx + 10, ry + 10, 12, 1);
  ctx.fillStyle = '#3c4552'; ctx.fillRect(rx + 10, ry + 16, 14, 2);

  // 摊开纸质病历夹 + 红笔
  drawPixelRoundedBox(ctx, rx + 32, ry + 6, 18, 12, '#faf6ed', '#ffffff', '#d4c9b6', '#6e6253');
  ctx.fillStyle = '#c93838'; ctx.fillRect(rx + 35, ry + 9, 7, 1);
  ctx.fillStyle = '#6b6054'; ctx.fillRect(rx + 35, ry + 12, 11, 1); ctx.fillRect(rx + 35, ry + 14, 9, 1);

  // 黄铜复古台灯 + 呼吸暖光晕
  const glowA = 0.22 + Math.sin(time * 3) * 0.04;
  ctx.fillStyle = `rgba(255, 224, 138, ${glowA})`;
  ctx.fillRect(rx + 52, ry + 2, 16, 16);
  drawPixelRoundedBox(ctx, rx + 56, ry + 5, 9, 9, '#d9a143', '#ffe08a', '#8c601c');

  // 旁边的黄色医疗垃圾桶
  drawPixelRoundedBox(ctx, rx + 75, ry + 12, 10, 13, '#e3b03b', '#ffda78', '#a3771c');
  ctx.fillStyle = '#1d1726'; ctx.fillRect(rx + 78, ry + 16, 4, 2);
}

// =========================================================================
// 6. 像素医学书柜 / 药柜、洗手池、龟背竹、自动咖啡机、氧气瓶、治疗车、沙发
// =========================================================================
export function drawSoulKnightBookshelf(ctx, x, y, med = false) {
  const rx = Math.round(x);
  const ry = Math.round(y);
  ctx.fillStyle = 'rgba(20,14,28,0.36)'; ctx.fillRect(rx + 2, ry + 41, 32, 4);
  drawPixelRoundedBox(
    ctx, rx, ry, 34, 42,
    med ? '#d8e4eb' : '#6e4a30',
    med ? '#f5fafc' : '#966948',
    med ? '#9db3c2' : '#452d1c'
  );
  const cols = med
    ? ['#42b89c', '#e05252', '#4c94db', '#f2c14e', '#f5f2eb']
    : ['#2c785c', '#bd3c3c', '#3c6894', '#d99e42', '#70588c', '#e0d6c5'];
  for (let r = 0; r < 3; r++) {
    const sy = ry + 4 + r * 12;
    ctx.fillStyle = med ? '#8ca6b8' : '#3d2719';
    ctx.fillRect(rx + 3, sy, 28, 9);
    let bx = rx + 4;
    let idx = r * 5;
    while (bx < rx + 28) {
      const bw = 3 + (idx % 2);
      const bh = 6 + ((idx * 3) % 3);
      ctx.fillStyle = cols[idx % cols.length];
      ctx.fillRect(bx, sy + (9 - bh), bw, bh);
      ctx.fillStyle = 'rgba(255,255,255,0.32)';
      ctx.fillRect(bx, sy + (9 - bh) + 1, bw, 1);
      bx += bw + 1;
      idx++;
    }
    ctx.fillStyle = med ? '#b8cdd9' : '#855a3c';
    ctx.fillRect(rx + 3, sy + 9, 28, 2);
  }
}

export function drawSoulKnightSink(ctx, x, y) {
  const rx = Math.round(x);
  const ry = Math.round(y);
  // 镜子 + 斜高光
  drawPixelRoundedBox(ctx, rx + 2, ry - 20, 18, 14, '#bce2f0', '#e6f7fc', '#7eb2c9');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(rx + 5, ry - 18, 2, 6);
  ctx.fillRect(rx + 4, ry - 12, 2, 4);
  // 壁挂手消液
  drawPixelRoundedBox(ctx, rx + 21, ry - 12, 6, 8, '#3d8cb8', '#78c3eb', '#255c7a');
  ctx.fillStyle = '#f5f2eb'; ctx.fillRect(rx + 23, ry - 14, 2, 2);
  // 洗手台柜
  ctx.fillStyle = 'rgba(20,14,28,0.32)'; ctx.fillRect(rx + 1, ry + 15, 20, 3);
  drawPixelRoundedBox(ctx, rx, ry, 22, 16, '#ebe4d8', '#ffffff', '#bfb5a4');
  drawPixelRoundedBox(ctx, rx + 4, ry + 2, 14, 7, '#a8bcc9', '#d2e2ed', '#738996', '#536470');
  ctx.fillStyle = '#475661'; ctx.fillRect(rx + 10, ry, 2, 4);
  ctx.fillStyle = '#b0a696'; ctx.fillRect(rx + 11, ry + 10, 1, 5);
}

const PLANT_MATRIX = [
  '.....OOOOOO.....',
  '...OOlGGlGGOO...',
  '..OlGGGGGGlGGO..',
  '.OOGGGgGGGGGGGO.',
  '.OGGlGGGGgGGgGO.',
  '..OOGGGgGGGgOO..',
  '...OOOgGGgOOO...',
  '....OOppppOO....',
  '....OpPPPPpO....',
  '.....OpPPpO.....',
  '.....OpPPpO.....',
  '......OOOO......',
];
const PLANT_PAL = {
  O: OUT, G: '#2e8259', l: '#62cc8f', g: '#1d543a',
  P: '#bf6c43', p: '#e38f64',
};

export function drawSoulKnightPlant(ctx, x, y) {
  ctx.fillStyle = 'rgba(20,14,28,0.34)';
  ctx.fillRect(Math.round(x) - 5, Math.round(y) + 1, 10, 3);
  drawMatrixSprite(ctx, PLANT_MATRIX, Math.round(x) - 8, Math.round(y) - 10, PLANT_PAL);
}

export function drawSoulKnightVending(ctx, x, y, time) {
  const rx = Math.round(x);
  const ry = Math.round(y);
  ctx.fillStyle = 'rgba(20,14,28,0.38)'; ctx.fillRect(rx + 2, ry + 33, 20, 4);
  drawPixelRoundedBox(ctx, rx, ry, 22, 34, '#367569', '#56a394', '#214d45');
  // 发光橱窗
  drawPixelRoundedBox(ctx, rx + 3, ry + 4, 16, 16, '#ccf5ee', '#ffffff', '#8cc9bf');
  const cans = ['#e05248', '#f2bd4e', '#4888c9', '#52b878', '#d97852', '#8c6ec4'];
  for (let r = 0; r < 2; r++) {
    ctx.fillStyle = '#6da69c'; ctx.fillRect(rx + 4, ry + 10 + r * 6, 14, 1);
    for (let c = 0; c < 3; c++) {
      ctx.fillStyle = cans[r * 3 + c];
      ctx.fillRect(rx + 5 + c * 4, ry + 6 + r * 6, 3, 4);
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.fillRect(rx + 5 + c * 4, ry + 6 + r * 6, 1, 2);
    }
  }
  // 闪烁指示灯 + 取货口
  ctx.fillStyle = Math.sin(time * 4) > 0 ? '#ffe066' : '#8c7224';
  ctx.fillRect(rx + 16, ry + 21, 2, 2);
  drawPixelRoundedBox(ctx, rx + 4, ry + 24, 14, 7, '#1b2126', '#2f3840', '#0e1114');
}

export function drawSoulKnightOxygenTanks(ctx, x, y) {
  [x, x + 10].forEach((ox) => {
    const rx = Math.round(ox);
    const ry = Math.round(y);
    ctx.fillStyle = 'rgba(20,14,28,0.36)'; ctx.fillRect(rx, ry + 20, 9, 3);
    drawPixelRoundedBox(ctx, rx, ry + 3, 9, 19, '#2e7fb0', '#63b5e6', '#1c5375');
    ctx.fillStyle = '#e8f5fc'; ctx.fillRect(rx + 2, ry + 8, 5, 2);
    // 顶部黄铜减压阀
    ctx.fillStyle = OUT; ctx.fillRect(rx + 2, ry, 5, 4);
    ctx.fillStyle = '#e6b84c'; ctx.fillRect(rx + 3, ry + 1, 3, 2);
  });
}

export function drawSoulKnightTrolley(ctx, x, y) {
  const rx = Math.round(x);
  const ry = Math.round(y);
  ctx.fillStyle = 'rgba(20,14,28,0.36)'; ctx.fillRect(rx + 2, ry + 17, 24, 4);
  drawPixelRoundedBox(ctx, rx, ry, 28, 18, '#bdcbd4', '#edf4f7', '#7f909c');
  ctx.fillStyle = '#faf7f0'; ctx.fillRect(rx + 3, ry + 3, 10, 7); // 无菌纱布盘
  ctx.fillStyle = '#d94848'; ctx.fillRect(rx + 6, ry + 5, 4, 2);
  drawPixelRoundedBox(ctx, rx + 16, ry + 2, 6, 8, '#3b82b0', '#78bce6', '#215375'); // 碘伏瓶
  ctx.fillStyle = OUT; ctx.fillRect(rx + 4, ry + 17, 3, 2); ctx.fillRect(rx + 21, ry + 17, 3, 2);
}

export function drawSoulKnightSofa(ctx, x, y) {
  const rx = Math.round(x);
  const ry = Math.round(y);
  ctx.fillStyle = 'rgba(20,14,28,0.36)'; ctx.fillRect(rx + 2, ry + 18, 54, 4);
  drawPixelRoundedBox(ctx, rx, ry, 58, 19, '#7a5438', '#a67653', '#4f3420');
  drawPixelRoundedBox(ctx, rx + 4, ry + 4, 24, 12, '#c99865', '#e6b885', '#966b40', '#4f3420');
  drawPixelRoundedBox(ctx, rx + 30, ry + 4, 24, 12, '#c99865', '#e6b885', '#966b40', '#4f3420');
}

// =========================================================================
// 7. 像素街区树木、像素小汽车、挂灯笼与屋檐像素瓦片
// =========================================================================
const TREE_MATRIX = [
  '......OOOOOO......',
  '....OOlGGlGGOO....',
  '...OlGGGGGGGlGO...',
  '..OOGGGgGGGGGgOO..',
  '.OlGGGGGGGGgGGGGO.',
  '.OGGGlGGGgGGGGgGO.',
  '.OGGGGGgGGGGgGGGO.',
  '..OOgGGGGgGGggOO..',
  '...OOOgGGGGgOOO...',
  '.....OOOttOOO.....',
  '.......OtTO.......',
  '.......OtTO.......',
  '.......OtTO.......',
  '......OOttOO......',
];

export function drawSoulKnightTree(ctx, x, y, isDawn) {
  ctx.fillStyle = 'rgba(20,14,28,0.36)';
  ctx.fillRect(Math.round(x) - 6, Math.round(y) - 2, 12, 4);
  const pal = isDawn
    ? { O: OUT, G: '#3b875e', l: '#6ed194', g: '#24593d', T: '#754e36', t: '#9e6d4e' }
    : { O: OUT, G: '#265947', l: '#479477', g: '#17382d', T: '#593b2a', t: '#7a543e' };
  drawMatrixSprite(ctx, TREE_MATRIX, Math.round(x) - 9, Math.round(y) - 14, pal);
}

export function drawSoulKnightCar(ctx, x, y, dir, color) {
  const rx = Math.round(x);
  const ry = Math.round(y);
  // 像素车灯锥光
  ctx.fillStyle = 'rgba(255, 232, 150, 0.20)';
  if (dir > 0) {
    ctx.fillRect(rx + 25, ry + 4, 14, 6);
    ctx.fillRect(rx + 39, ry + 3, 10, 8);
  } else {
    ctx.fillRect(rx - 14, ry + 4, 14, 6);
    ctx.fillRect(rx - 24, ry + 3, 10, 8);
  }
  ctx.fillStyle = 'rgba(15,12,20,0.42)'; ctx.fillRect(rx + 2, ry + 11, 22, 3);
  // 车顶 + 车身（圆角步进像素！）
  drawPixelRoundedBox(ctx, rx + 5, ry, 16, 6, color, '#ffffff', '#2e2938');
  ctx.fillStyle = '#9be0f5'; ctx.fillRect(rx + 7, ry + 2, 5, 3); ctx.fillRect(rx + 14, ry + 2, 5, 3);
  drawPixelRoundedBox(ctx, rx, ry + 4, 26, 8, color, 'rgba(255,255,255,0.28)', 'rgba(20,14,28,0.28)');
  // 前后灯
  ctx.fillStyle = dir > 0 ? '#ffe885' : '#ff4d4d'; ctx.fillRect(rx + 24, ry + 6, 2, 3);
  ctx.fillStyle = dir > 0 ? '#ff4d4d' : '#ffe885'; ctx.fillRect(rx, ry + 6, 2, 3);
  // 像素车轮 + 轮毂亮点
  [rx + 4, rx + 18].forEach((wx) => {
    ctx.fillStyle = OUT; ctx.fillRect(wx, ry + 10, 5, 4);
    ctx.fillStyle = '#aeb8c4'; ctx.fillRect(wx + 2, ry + 11, 1, 2);
  });
}
