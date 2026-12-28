// v0.5 高精致度像素艺术建筑、室内陈设与角色精灵绘制库
// 告别廉价大色块：多阶明暗阴影、1px 轮廓描边、瓦片屋檐、砖墙肌理、暖帘串灯、室外餐桌、输液架、医疗气体墙板与精致比例人物！

export function pxRect(g, x, y, w, h, color) {
  g.fillStyle = color;
  g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

export function pxOutlineRect(g, x, y, w, h, fill, outline = '#1b1816') {
  pxRect(g, x, y, w, h, outline);
  pxRect(g, x + 1, y + 1, w - 2, h - 2, fill);
}

// 细腻交错砖墙纹理（三阶砖色 + 灰缝）
export function drawBrickWall(g, x, y, w, h, base, light, dark, mortar) {
  pxRect(g, x, y, w, h, mortar);
  const bh = 6;
  const bw = 12;
  for (let row = 0; row * bh < h - 1; row++) {
    const offset = (row % 2) * 6;
    for (let col = -1; col * bw + offset < w; col++) {
      const bx = x + col * bw + offset;
      const by = y + row * bh;
      const rx = Math.max(x + 1, bx + 1);
      const rw = Math.min(x + w - 1, bx + bw) - rx;
      const rh = Math.min(y + h - 1, by + bh - 1) - by;
      if (rw <= 0 || rh <= 0) continue;
      const hash = (row * 13 + col * 7) & 7;
      g.fillStyle = hash === 0 ? light : hash === 3 ? dark : base;
      g.fillRect(rx, by + 1, rw, rh);
    }
  }
}

// 瓦片斜坡屋檐（带单瓦弧线与屋檐投影）
export function drawTiledRoof(g, x, y, w, h, mainCol = '#3b3330', hiCol = '#544a45', shadowCol = '#241e1c') {
  pxRect(g, x, y, w, h, shadowCol);
  pxRect(g, x + 1, y + 1, w - 2, h - 3, mainCol);
  // 瓦垄竖纹与瓦檐高光
  for (let rx = x + 4; rx < x + w - 4; rx += 8) {
    pxRect(g, rx, y + 2, 2, h - 4, shadowCol);
    pxRect(g, rx + 2, y + 2, 2, h - 5, hiCol);
  }
  // 底部圆头滴水瓦片
  for (let rx = x + 2; rx < x + w - 4; rx += 8) {
    pxRect(g, rx, y + h - 3, 6, 3, hiCol);
    pxRect(g, rx + 1, y + h - 1, 4, 2, shadowCol);
  }
  // 屋檐投射到墙面的阴影
  g.fillStyle = 'rgba(18, 14, 12, 0.34)';
  g.fillRect(x + 2, y + h + 1, w - 4, 5);
}

// 屋顶/墙面空调外机（带旋转扇叶细节）
export function drawACUnit(g, x, y, time) {
  pxOutlineRect(g, x, y, 22, 14, '#d6cfc4', '#38342f');
  pxRect(g, x + 1, y + 1, 20, 2, '#eee8de');
  // 圆形风扇格栅
  pxRect(g, x + 3, y + 3, 9, 9, '#2b2a28');
  const spin = Math.floor(time * 8) % 2;
  pxRect(g, x + (spin ? 4 : 6), y + 7, spin ? 7 : 3, 1, '#787268');
  pxRect(g, x + 7, y + (spin ? 4 : 6), 1, spin ? 7 : 3, '#787268');
  // 右侧百叶散热口
  for (let ly = y + 4; ly <= y + 10; ly += 2) {
    pxRect(g, x + 14, ly, 5, 1, '#8c857b');
  }
}

// 精致挂壁红灯笼（随微风轻晃 + 暖光晕）
export function drawDetailedLantern(g, x, y, time, phase = 0) {
  const sway = Math.round(Math.sin(time * 2.2 + phase) * 1.2);
  const lx = x + sway;
  // 铁艺支架
  pxRect(g, x, y - 4, 2, 4, '#241e1c');
  // 柔和暖光晕
  const glow = g.createRadialGradient(lx + 4, y + 8, 2, lx + 4, y + 8, 24);
  glow.addColorStop(0, 'rgba(245, 166, 78, 0.38)');
  glow.addColorStop(1, 'rgba(245, 166, 78, 0)');
  g.fillStyle = glow;
  g.fillRect(lx - 20, y - 16, 48, 48);

  // 灯笼上下金盖与红纹灯身
  pxRect(g, lx + 1, y, 8, 2, '#2b221e');
  pxOutlineRect(g, lx - 1, y + 2, 12, 12, '#b83227', '#541814');
  pxRect(g, lx + 1, y + 3, 8, 10, '#d94836');
  pxRect(g, lx + 3, y + 4, 4, 8, '#f08a4b');
  // 骨节横纹
  pxRect(g, lx, y + 6, 10, 1, '#7a2019');
  pxRect(g, lx, y + 10, 10, 1, '#7a2019');
  pxRect(g, lx + 1, y + 14, 8, 2, '#2b221e');
  // 底部流苏
  pxRect(g, lx + 4, y + 16, 2, 4, '#d49b4b');
}

// 精致多阶叶簇梧桐行道树（带树坑与树冠投影）
export function drawDetailedTree(g, x, y, isDawn) {
  // 树冠地面投影
  g.fillStyle = 'rgba(15, 12, 10, 0.25)';
  g.beginPath();
  g.ellipse(x + 4, y + 12, 22, 8, 0, 0, Math.PI * 2);
  g.fill();
  // 人行道树坑
  pxOutlineRect(g, x - 11, y + 4, 22, 10, '#4a3d31', '#2e2620');
  // 树干（多阶树皮明暗）
  pxOutlineRect(g, x - 4, y - 28, 9, 36, '#5c4636', '#291f18');
  pxRect(g, x - 2, y - 26, 2, 32, '#785e4a');
  pxRect(g, x + 2, y - 24, 2, 30, '#423125');
  // 四层橄榄绿像素树冠
  const cDark = isDawn ? '#2d4734' : '#1b2e24';
  const cMid = isDawn ? '#3f6344' : '#264232';
  const cLight = isDawn ? '#5d8456' : '#355c44';
  const cHi = isDawn ? '#87ab71' : '#4a7558';
  [
    [x - 16, y - 48, 32, 24, cDark],
    [x - 21, y - 42, 42, 18, cDark],
    [x - 18, y - 46, 36, 18, cMid],
    [x - 13, y - 54, 26, 16, cMid],
    [x - 14, y - 50, 22, 11, cLight],
    [x + 2, y - 44, 14, 10, cLight],
    [x - 10, y - 52, 12, 5, cHi],
    [x + 3, y - 47, 8, 4, cHi],
  ].forEach(([rx, ry, rw, rh, col]) => pxRect(g, rx, ry, rw, rh, col));
}

// 精致 16×26 带轮廓描边、多阶发丝高光、白大褂听诊器/便装层次的像素人物精灵
export function drawCraftedCharacter(g, x, y, opts) {
  const px = Math.round(x);
  const py = Math.round(y);
  const step = Math.round(opts.walk || 0);
  const isDoctor = !!opts.isDoctor;
  const hairStyle = opts.hairStyle || 'short';

  // 椭圆地面柔和接触影
  g.fillStyle = 'rgba(12, 10, 8, 0.34)';
  g.beginPath();
  g.ellipse(px, py + 11, 10, 4, 0, 0, Math.PI * 2);
  g.fill();

  const leftLegY = py + 2 + Math.max(0, step);
  const rightLegY = py + 2 + Math.max(0, -step);
  // 裤腿与皮鞋（带 1px 描边）
  pxOutlineRect(g, px - 6, leftLegY, 5, 9, '#2b303a', '#161414');
  pxRect(g, px - 6, leftLegY + 7, 5, 2, '#1f1916');
  pxOutlineRect(g, px + 1, rightLegY, 5, 9, '#2b303a', '#161414');
  pxRect(g, px + 1, rightLegY + 7, 5, 2, '#1f1916');

  // 摆动双臂
  const armSwing = Math.round(step * 0.7);
  pxOutlineRect(g, px - 11, py - 11 + armSwing, 4, 11, opts.coat, '#1a1715');
  pxRect(g, px - 10, py - 2 + armSwing, 2, 2, '#f2cdb0');
  pxOutlineRect(g, px + 7, py - 11 - armSwing, 4, 11, opts.coat, '#1a1715');
  pxRect(g, px + 8, py - 2 - armSwing, 2, 2, '#f2cdb0');

  // 躯干外套（白大褂 / 便装夹克 / 围裙，带立体折线与内搭）
  pxOutlineRect(g, px - 8, py - 13, 16, 17, opts.coat, '#1a1715');
  // 侧面阴影折线
  pxRect(g, px - 7, py - 12, 2, 15, 'rgba(0,0,0,0.12)');
  pxRect(g, px + 5, py - 12, 2, 15, 'rgba(0,0,0,0.12)');
  // 内搭 V 领
  pxRect(g, px - 3, py - 12, 6, 14, opts.accent);
  pxRect(g, px - 2, py - 12, 4, 3, '#f2cdb0');
  if (isDoctor) {
    // 像素听诊器与工牌细节
    pxRect(g, px - 5, py - 12, 2, 7, '#22262c');
    pxRect(g, px + 3, py - 12, 2, 7, '#22262c');
    pxRect(g, px + 3, py - 5, 3, 3, '#94a3b8');
    pxRect(g, px - 6, py - 8, 3, 2, '#2d4a63'); // 胸牌
  }
  if (opts.apron) {
    pxRect(g, px - 5, py - 7, 10, 10, '#8c5327');
    pxRect(g, px - 4, py - 11, 1, 5, '#8c5327');
    pxRect(g, px + 3, py - 11, 1, 5, '#8c5327');
  }

  // 后发（女性长发/马尾）
  if (hairStyle === 'long') {
    pxOutlineRect(g, px - 9, py - 26, 18, 17, opts.hair, '#161312');
  } else if (hairStyle === 'ponytail') {
    pxOutlineRect(g, px + 6, py - 24, 5, 11, opts.hair, '#161312');
  }

  // 头部（带轮廓描边、颧骨微红与双像素眼睛）
  pxOutlineRect(g, px - 7, py - 27, 14, 14, '#f5d2b6', '#1c1816');
  pxRect(g, px - 6, py - 16, 12, 2, '#e4b898'); // 下颌柔影
  // 腮红与眼睛
  pxRect(g, px - 5, py - 18, 2, 1, 'rgba(218, 108, 100, 0.45)');
  pxRect(g, px + 3, py - 18, 2, 1, 'rgba(218, 108, 100, 0.45)');
  pxRect(g, px - 4, py - 20, 2, 3, '#1a1715');
  pxRect(g, px + 2, py - 20, 2, 3, '#1a1715');
  pxRect(g, px - 4, py - 20, 1, 1, '#ffffff');
  pxRect(g, px + 2, py - 20, 1, 1, '#ffffff');
  if (opts.glasses) {
    pxRect(g, px - 5, py - 21, 4, 1, '#3b3733');
    pxRect(g, px + 1, py - 21, 4, 1, '#3b3733');
    pxRect(g, px - 1, py - 20, 2, 1, '#3b3733');
  }

  // 精致前发与头顶高光
  pxOutlineRect(g, px - 8, py - 30, 16, 8, opts.hair, '#161312');
  pxRect(g, px - 6, py - 24, 3, 3, opts.hair); // 侧刘海
  pxRect(g, px + 3, py - 24, 3, 3, opts.hair);
  pxRect(g, px - 4, py - 28, 7, 2, 'rgba(255,255,255,0.18)'); // 发丝高光

  if (opts.label) {
    g.font = 'bold 10px "Microsoft YaHei", sans-serif';
    const w = g.measureText(opts.label).width + 12;
    pxOutlineRect(g, px - w / 2, py - 47, w, 15, 'rgba(26, 22, 19, 0.9)', '#b59461');
    g.fillStyle = '#f4ead6';
    g.fillText(opts.label, px - w / 2 + 6, py - 36);
  }
}

// 精致医用抢救床（含金属床架、墙面医用气体终端、输液杆点滴袋、折叠被褥与床旁实时小监护仪）
export function drawCraftedHospitalBed(g, x, y, time, opts) {
  // 墙面医用气体终端条（绿氧/黄空气/蓝负压）
  pxOutlineRect(g, x + 4, y - 30, 62, 16, '#ded8cc', '#4a453e');
  pxRect(g, x + 10, y - 24, 6, 6, '#2d7a53'); // O2
  pxRect(g, x + 22, y - 24, 6, 6, '#c79a38'); // Air
  pxRect(g, x + 34, y - 24, 6, 6, '#3b6a91'); // Vac
  pxRect(g, x + 48, y - 26, 12, 10, '#2b2d2b'); // 呼叫铃

  // 墙面床旁监护仪支架 + 实时闪烁波形
  pxOutlineRect(g, x + 76, y - 34, 40, 26, '#1c1f1d', '#0f1110');
  pxRect(g, x + 79, y - 31, 34, 20, '#0a110c');
  g.strokeStyle = opts.vitalColor;
  g.lineWidth = 1.4;
  g.beginPath();
  for (let i = 0; i < 30; i += 2) {
    const t = time * (opts.crisis ? 18 : 6) + i * 0.42;
    const off = opts.crisis ? Math.sin(t * 2.3) * 5.5 : Math.sin(t) > 0.84 ? -6.5 : 0;
    if (i === 0) g.moveTo(x + 81 + i, y - 21 + off);
    else g.lineTo(x + 81 + i, y - 21 + off);
  }
  g.stroke();

  // 地面接触影与警示边框
  g.fillStyle = 'rgba(12, 14, 18, 0.25)';
  g.fillRect(x + 3, y + 62, 114, 7);
  if (opts.crisis) {
    g.strokeStyle = '#c43131';
    g.lineWidth = 1.5;
    g.strokeRect(x - 5, y - 4, 126, 76);
  }

  // 不锈钢输液杆与透明盐水袋
  pxRect(g, x - 8, y - 16, 2, 72, '#8c949c');
  pxRect(g, x - 13, y - 16, 12, 2, '#b0b8c0');
  pxOutlineRect(g, x - 12, y - 14, 7, 12, '#d9edf5', '#526875');
  pxRect(g, x - 10, y - 7, 3, 4, '#8bc8de');

  // 金属床架 + 护栏 + 滚轮
  pxOutlineRect(g, x, y, 116, 64, '#b8b4aa', '#2c2926');
  pxRect(g, x + 2, y + 2, 112, 60, '#ede7db'); // 白色床垫
  // 枕头（带压痕阴影）
  pxOutlineRect(g, x + 7, y + 12, 24, 40, '#faf7f0', '#b5ada0');
  pxRect(g, x + 10, y + 16, 16, 32, '#f0e9dc');
  // 折叠医院浅蓝条纹被褥 + 皱褶立体线
  pxOutlineRect(g, x + 34, y + 6, 76, 52, '#a7c4d4', '#466170');
  pxRect(g, x + 35, y + 7, 10, 50, '#eef5f8'); // 白色翻折被头
  for (let by = y + 14; by < y + 54; by += 10) {
    pxRect(g, x + 47, by, 60, 2, '#8fb2c7');
  }
  // 床尾护栏与床脚滚轮
  pxRect(g, x + 110, y + 6, 4, 52, '#69727a');
  pxRect(g, x + 8, y + 64, 6, 3, '#222');
  pxRect(g, x + 100, y + 64, 6, 3, '#222');

  if (opts.hasPatient) {
    const breathe = opts.patientDistress ? Math.sin(time * 6) * 1.2 : Math.sin(time * 2) * 0.5;
    // 患者头部（自然枕在枕头上）
    pxOutlineRect(g, x + 13, y + 22, 15, 19, '#ecc4a6', '#2b221e');
    pxRect(g, x + 11, y + 20, 12, 8, opts.hairColor || '#475569');
    pxRect(g, x + 21, y + 27, 2, 2, '#1f1b18');
    pxRect(g, x + 21, y + 33, 2, 2, '#1f1b18');
    // 被褥下随呼吸微微起伏的胸廓轮廓
    pxRect(g, x + 36, y + 15 - breathe * 0.4, 46, 34 + breathe, opts.shirtColor || '#80a6bd');
    pxRect(g, x + 36, y + 15 - breathe * 0.4, 46, 3, 'rgba(255,255,255,0.25)');
    if (opts.crisis) {
      pxOutlineRect(g, x + 6, y + 3, 98, 16, '#a82424', '#4a0f0f');
      g.fillStyle = '#fff5f5';
      g.font = 'bold 10px "Microsoft YaHei", sans-serif';
      g.fillText(opts.crisisLabel || '危象报警!', x + 12, y + 14);
    }
  }

  g.fillStyle = '#e4dccb';
  g.font = 'bold 10px "Microsoft YaHei", monospace';
  g.fillText(opts.bedNum, x + 2, y - 34);
}

// 精致多抽屉红色急救抢救车 + 顶部除颤仪
export function drawCraftedCrashCart(g, x, y) {
  g.fillStyle = 'rgba(0,0,0,0.28)';
  g.fillRect(x + 2, y + 40, 34, 5);
  pxOutlineRect(g, x, y, 36, 40, '#9e2626', '#2b1212');
  pxRect(g, x + 2, y + 2, 32, 4, '#d9d2c5'); // 不锈钢台面
  // 4 层抽屉与银色拉手
  for (let i = 0; i < 4; i++) {
    const dy = y + 9 + i * 7;
    pxRect(g, x + 3, dy, 30, 5, '#ba3232');
    pxRect(g, x + 11, dy + 2, 14, 2, '#e2dbd0');
  }
  // 顶部物理除颤仪主机 + 电极板
  pxOutlineRect(g, x + 5, y - 12, 26, 13, '#252926', '#101211');
  pxRect(g, x + 8, y - 9, 13, 7, '#0d1a12');
  pxRect(g, x + 10, y - 6, 9, 2, '#48c774');
  pxRect(g, x + 23, y - 9, 5, 6, '#d49b4b'); // 电极把手
}

// 精致都市街区建筑：老周深夜面馆（瓦片屋檐、空调外机、木格移门、暖帘、红灯笼、热汤雾气、室外啤酒箱）
export function drawNoodleShop(g, x, y, time) {
  // 暖米灰泥墙 + 木结构立柱
  pxOutlineRect(g, x, y + 12, 150, 86, '#dfd3be', '#362c24');
  pxRect(g, x + 3, y + 14, 6, 82, '#5c3c28');
  pxRect(g, x + 141, y + 14, 6, 82, '#5c3c28');
  pxRect(g, x + 3, y + 48, 144, 4, '#4d3221');

  // 瓦片斜坡屋顶 + 右上角空调外机
  drawTiledRoof(g, x - 4, y, 158, 18);
  drawACUnit(g, x + 116, y + 21, time);

  // 复古实木手写招牌（深胡桃木 + 暖金边框）
  pxOutlineRect(g, x + 16, y + 22, 94, 22, '#241914', '#120c09');
  g.strokeStyle = '#c99b56';
  g.lineWidth = 1;
  g.strokeRect(x + 18, y + 24, 90, 18);
  g.fillStyle = '#f5e2bc';
  g.font = 'bold 11.5px "Songti SC", "Microsoft YaHei", serif';
  g.fillText('老周深夜面馆', x + 27, y + 37);

  // 暖光大橱窗（可见室内吊灯、木质菜单牌与冒热气的汤锅！）
  pxOutlineRect(g, x + 12, y + 54, 64, 34, '#e8a84a', '#3d281a');
  pxRect(g, x + 15, y + 57, 58, 28, '#f7d89c');
  // 室内吊灯与餐桌剪影
  pxRect(g, x + 28, y + 57, 1, 5, '#5c3c28');
  pxRect(g, x + 24, y + 62, 9, 4, '#b85328');
  pxRect(g, x + 52, y + 57, 1, 5, '#5c3c28');
  pxRect(g, x + 48, y + 62, 9, 4, '#b85328');
  pxRect(g, x + 15, y + 76, 58, 9, '#9e6838'); // 吧台
  pxRect(g, x + 24, y + 71, 14, 6, '#cfd4d8'); // 不锈钢汤锅
  // 窗格木条
  pxRect(g, x + 43, y + 56, 2, 30, '#4d3221');

  // 飘升的细腻面汤热气
  for (let i = 0; i < 4; i++) {
    const sy = y + 66 - ((time * 14 + i * 9) % 24);
    const sx = x + 26 + i * 7 + Math.sin(time * 2.5 + i) * 2.5;
    g.fillStyle = 'rgba(255, 250, 240, 0.42)';
    g.fillRect(sx, sy, 3, 3);
  }

  // 木格移门 + 轻晃四片式赭红暖帘（Noren）
  pxOutlineRect(g, x + 84, y + 52, 48, 46, '#6e472c', '#2b1b11');
  pxRect(g, x + 88, y + 56, 40, 38, '#f0be6e'); // 透出室内暖光
  for (let i = 0; i < 4; i++) {
    const sway = Math.round(Math.sin(time * 2.4 + i * 0.7) * 1);
    pxOutlineRect(g, x + 86 + i * 11, y + 53, 10, 18 + sway, '#9c3226', '#4a1812');
    pxRect(g, x + 89 + i * 11, y + 59, 4, 5, '#f2dec2'); // 暖帘小纹章
  }

  // 门口塑料啤酒箱与小绿植
  pxOutlineRect(g, x + 134, y + 84, 12, 12, '#3d694b', '#1c3323');
  pxRect(g, x + 136, y + 80, 3, 5, '#7c5328');
  pxRect(g, x + 140, y + 80, 3, 5, '#7c5328');

  // 左右红灯笼
  drawDetailedLantern(g, x + 2, y + 26, time, 0);
  drawDetailedLantern(g, x + 138, y + 26, time, 1.8);
}

// 精致都市建筑：晨光街角咖啡馆（红砖墙、条纹波浪遮阳棚、咖啡机室内窗、室外双人桌椅与小黑板）
export function drawCafeShop(g, x, y, time) {
  drawBrickWall(g, x, y + 8, 136, 90, '#8f5946', '#a86c56', '#734435', '#52342a');
  pxRect(g, x - 2, y + 4, 140, 6, '#362d29');
  pxRect(g, x, y + 94, 136, 4, '#3d342f');

  // 极简墨绿黄铜招牌
  pxOutlineRect(g, x + 20, y + 14, 96, 18, '#1f3a30', '#11211b');
  g.fillStyle = '#efe2c6';
  g.font = 'bold 10.5px "Microsoft YaHei", sans-serif';
  g.fillText('晨光咖啡 · CAFE', x + 29, y + 27);

  // 波浪边绿白条纹遮阳棚 + 投射阴影
  for (let i = 0; i < 8; i++) {
    const col = i % 2 === 0 ? '#275743' : '#f2eadc';
    pxRect(g, x + 4 + i * 16, y + 36, 16, 14, col);
    pxRect(g, x + 6 + i * 16, y + 50, 12, 3, col);
  }
  g.fillStyle = 'rgba(18, 14, 12, 0.32)';
  g.fillRect(x + 4, y + 53, 128, 5);

  // 落地木窗（可见意式咖啡机与吊灯暖光）
  pxOutlineRect(g, x + 10, y + 56, 66, 34, '#3d2b22', '#1f1612');
  pxRect(g, x + 13, y + 59, 60, 28, '#f5d9a6');
  pxRect(g, x + 20, y + 73, 16, 12, '#6e7378'); // 咖啡机
  pxRect(g, x + 44, y + 66, 22, 2, '#6b4932'); // 咖啡豆架
  pxRect(g, x + 48, y + 61, 4, 5, '#4a3525');
  pxRect(g, x + 55, y + 61, 4, 5, '#7a4d2b');

  // 实木玻璃门
  pxOutlineRect(g, x + 84, y + 54, 38, 44, '#593b29', '#241710');
  pxRect(g, x + 89, y + 59, 28, 22, '#e8c487');
  pxRect(g, x + 114, y + 76, 3, 6, '#d49b4b'); // 黄铜门把手

  // 街边小黑板立牌 + 盆栽
  pxOutlineRect(g, x + 123, y + 82, 11, 16, '#242926', '#6b4b32');
  pxRect(g, x + 125, y + 86, 7, 1, '#f0e6d2');
  pxRect(g, x + 125, y + 89, 5, 1, '#d6b680');
}

// 精致都市建筑：阿强炭火烧烤·精酿小馆（暗木砖墙、暖黄串灯、真实炭火烤架、精酿吧台与室外折桌）
export function drawBBQBar(g, x, y, time) {
  drawBrickWall(g, x, y + 10, 210, 88, '#4a3a3a', '#5e4c4c', '#382b2b', '#261e1e');
  drawTiledRoof(g, x - 4, y - 2, 218, 16, '#2d2626', '#453b3b', '#1a1515');

  // 复古胡桃木暖金灯箱招牌
  pxOutlineRect(g, x + 30, y + 18, 150, 24, '#241715', '#120b0a');
  g.strokeStyle = '#c96f4b';
  g.lineWidth = 1.5;
  g.strokeRect(x + 32, y + 20, 146, 20);
  g.fillStyle = '#f7dfba';
  g.font = 'bold 12px "Songti SC", "Microsoft YaHei", serif';
  g.fillText('阿强炭火烧烤 · 精酿小馆', x + 41, y + 34);

  // 悬挂暖黄串灯（Fairy String Lights）
  g.strokeStyle = '#29221e';
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(x + 4, y + 48);
  g.quadraticCurveTo(x + 105, y + 58, x + 206, y + 48);
  g.stroke();
  for (let i = 0; i <= 8; i++) {
    const t = i / 8;
    const lx = x + 6 + t * 198;
    const ly = y + 49 + Math.sin(t * Math.PI) * 5;
    const bright = 0.7 + Math.sin(time * 3 + i) * 0.25;
    g.fillStyle = `rgba(247, 205, 118, ${bright})`;
    g.fillRect(lx - 2, ly, 4, 4);
  }

  // 左侧不锈钢炭火烤炉（红热炭火 + 跳跃火星 + 烤串 + 炭烟）
  pxOutlineRect(g, x + 12, y + 66, 56, 28, '#545b61', '#222629');
  pxRect(g, x + 15, y + 69, 50, 8, '#2b1310');
  pxRect(g, x + 17, y + 71, 46, 5, '#c94426');
  pxRect(g, x + 22 + Math.sin(time * 10) * 3, y + 72, 14, 3, '#f2b84b');
  pxRect(g, x + 42 - Math.cos(time * 9) * 2, y + 72, 12, 3, '#f2b84b');
  for (let i = 0; i < 4; i++) {
    const sy = y + 64 - ((time * 18 + i * 8) % 24);
    g.fillStyle = 'rgba(245, 224, 198, 0.34)';
    g.fillRect(x + 20 + i * 11 + Math.sin(time * 3 + i) * 3, sy, 4, 4);
  }

  // 中间精酿玻璃窗（可见酒桶与暖黄酒吧台）
  pxOutlineRect(g, x + 78, y + 56, 62, 34, '#362620', '#1a120f');
  pxRect(g, x + 81, y + 59, 56, 28, '#e8b366');
  pxRect(g, x + 86, y + 74, 46, 11, '#5e3924');
  // 三排精酿酒瓶剪影
  for (let bx = x + 86; bx < x + 128; bx += 7) {
    pxRect(g, bx, y + 64, 4, 8, bx % 2 === 0 ? '#2b593f' : '#8c3b28');
  }

  // 右侧木门与室外啤酒小桌
  pxOutlineRect(g, x + 150, y + 54, 44, 44, '#4d2b24', '#21120f');
  pxRect(g, x + 156, y + 60, 32, 18, '#f0c078');
}

// 精致公寓楼：安和公寓 402（暖砖住宅、混凝土阳台铁艺栏杆、排水管、响应已购软装的窗景！）
export function drawApartmentBuilding(g, x, y, time, isDawn, decorItems = []) {
  // 建筑主体暖灰砖面
  drawBrickWall(g, x, y, 166, 134, '#6e645b', '#80756b', '#5c534b', '#47403a');
  pxRect(g, x - 3, y - 4, 172, 7, '#3b3530');
  // 排水管
  pxRect(g, x + 158, y + 4, 4, 128, '#474542');

  const hasLamp = decorItems.includes('warm_lamp');
  const hasPlant = decorItems.includes('monstera_plant');
  const hasSpeaker = decorItems.includes('vinyl_speaker');

  // 二楼两扇带阳台的落地窗（402 室实景软装反馈！）
  [x + 18, x + 98].forEach((wx, idx) => {
    const winCol = hasLamp ? '#f5cb73' : isDawn ? '#8ea6b5' : '#e0c682';
    pxOutlineRect(g, wx, y + 18, 48, 36, winCol, '#2e2925');
    // 窗帘褶皱
    pxRect(g, wx + 2, y + 20, 8, 32, '#bfb3a1');
    pxRect(g, wx + 38, y + 20, 8, 32, '#bfb3a1');
    if (hasLamp && idx === 0) {
      pxRect(g, wx + 20, y + 36, 8, 5, '#fff3cc'); // 暖光台灯灯罩
      pxRect(g, wx + 23, y + 41, 2, 9, '#5c4329');
    }
    if (hasPlant) {
      pxRect(g, wx + 12, y + 42, 10, 10, '#2d6e47'); // 龟背竹叶片
      pxRect(g, wx + 14, y + 47, 6, 5, '#9c5c3b');   // 陶土花盆
    }
    if (hasSpeaker && idx === 1) {
      pxRect(g, wx + 18, y + 43, 12, 7, '#29221e'); // 黑胶音箱
      pxRect(g, wx + 20, y + 45, 3, 3, '#d49b4b');
    }
    // 混凝土阳台与铁艺栏杆
    pxOutlineRect(g, wx - 4, y + 44, 56, 14, 'rgba(0,0,0,0)', '#2b2826');
    for (let rx = wx; rx < wx + 48; rx += 6) {
      pxRect(g, rx, y + 45, 2, 11, '#33302d');
    }
    pxRect(g, wx - 4, y + 55, 56, 5, '#b8afa2');
  });

  // 公寓铜牌门头
  pxOutlineRect(g, x + 44, y + 70, 78, 18, '#26221e', '#141210');
  g.fillStyle = '#e8d3a7';
  g.font = 'bold 10.5px "Songti SC", "Microsoft YaHei", serif';
  g.fillText('安和公寓 · 402', x + 51, y + 83);

  // 一楼刷卡单元门 + 暖光雨棚
  pxRect(g, x + 54, y + 92, 58, 5, '#3b3530');
  pxOutlineRect(g, x + 60, y + 97, 46, 37, '#292522', '#141210');
  pxRect(g, x + 65, y + 102, 16, 26, '#d9b573');
  pxRect(g, x + 85, y + 102, 16, 26, '#c7a465');
}

// 精致都市建筑：三甲医院急诊大楼 + 120 急救车
export function drawHospitalFacade(g, x, y, time) {
  // 现代米灰石材幕墙建筑
  pxOutlineRect(g, x, y, 156, 122, '#cfc8bc', '#3d3935');
  pxRect(g, x, y, 156, 14, '#8d877e');
  // 二楼大玻璃幕墙（带对角反光高光）
  for (let wx = x + 12; wx < x + 136; wx += 34) {
    pxOutlineRect(g, wx, y + 20, 26, 20, '#6a8599', '#384652');
    pxRect(g, wx + 4, y + 23, 6, 14, 'rgba(255,255,255,0.22)');
  }
  // 急诊雨棚与克制红十字灯箱
  pxOutlineRect(g, x + 16, y + 48, 124, 24, '#1f262e', '#10141a');
  pxRect(g, x + 24, y + 57, 14, 4, '#c43131');
  pxRect(g, x + 29, y + 52, 4, 14, '#c43131');
  g.fillStyle = '#edf2f5';
  g.font = 'bold 11px "Microsoft YaHei", sans-serif';
  g.fillText('市一院 · 急诊部', x + 46, y + 64);

  // 自动玻璃感应门
  pxOutlineRect(g, x + 52, y + 76, 56, 46, '#3c5c70', '#1e2c36');
  pxRect(g, x + 56, y + 80, 22, 40, '#8fb8cc');
  pxRect(g, x + 82, y + 80, 22, 40, '#7ea8bd');
  pxRect(g, x + 60, y + 84, 6, 30, 'rgba(255,255,255,0.25)');

  // 精细 120 救护车
  pxOutlineRect(g, x + 4, y + 96, 44, 24, '#f2efe9', '#2b2b2b');
  pxRect(g, x + 5, y + 108, 42, 4, '#c43131');
  pxRect(g, x + 31, y + 100, 12, 7, '#34495e');
  pxRect(g, x + 10, y + 118, 7, 5, '#1a1a1a');
  pxRect(g, x + 33, y + 118, 7, 5, '#1a1a1a');
  pxRect(g, x + 18, y + 92, 6, 4, Math.sin(time * 10) > 0 ? '#dc2626' : '#3b82f6');
  pxRect(g, x + 24, y + 92, 6, 4, Math.sin(time * 10) > 0 ? '#3b82f6' : '#dc2626');
}

// 精致像素汽车（带车顶反光、前后保险杠、车轮与暖光车灯）
export function drawDetailedCar(g, x, y, dir, color, isDawn) {
  const cx = Math.round(x);
  const cy = Math.round(y);
  g.fillStyle = 'rgba(0,0,0,0.34)';
  g.fillRect(cx + 2, cy + 16, 46, 5);
  pxOutlineRect(g, cx, cy + 5, 50, 13, color, '#1a1816');
  pxOutlineRect(g, cx + 9, cy, 30, 8, color, '#1a1816');
  pxRect(g, cx + 12, cy + 2, 11, 5, '#3b4f61');
  pxRect(g, cx + 25, cy + 2, 11, 5, '#2b3b4a');
  pxRect(g, cx + 8, cy + 16, 8, 5, '#181818');
  pxRect(g, cx + 34, cy + 16, 8, 5, '#181818');
  pxRect(g, cx + 10, cy + 18, 4, 2, '#9ca3af');
  pxRect(g, cx + 36, cy + 18, 4, 2, '#9ca3af');
  // 前灯与尾灯
  if (dir > 0) {
    pxRect(g, cx + 47, cy + 8, 3, 4, '#f7df94');
    pxRect(g, cx, cy + 8, 2, 4, '#c43131');
  } else {
    pxRect(g, cx, cy + 8, 3, 4, '#f7df94');
    pxRect(g, cx + 48, cy + 8, 2, 4, '#c43131');
  }

  if (!isDawn) {
    g.fillStyle = 'rgba(247, 223, 148, 0.18)';
    g.beginPath();
    if (dir > 0) {
      g.moveTo(cx + 50, cy + 7); g.lineTo(cx + 108, cy - 6); g.lineTo(cx + 108, cy + 24); g.lineTo(cx + 50, cy + 14);
    } else {
      g.moveTo(cx, cy + 7); g.lineTo(cx - 58, cy - 6); g.lineTo(cx - 58, cy + 24); g.lineTo(cx, cy + 14);
    }
    g.fill();
  }
}
