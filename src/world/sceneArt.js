// v1.1 100% 统一《元气骑士》像素点阵室内外建筑与家具渲染库
// 彻底消灭廉价几何色块堆叠——每一张病床、卧床病人、监护仪、抢救车、诊桌、书柜、沿街店铺与汽车
// 均采用与主角小人完全一致的切角像素描边 (#1d1726)、三阶明暗像素层次与质感纹理！

import { drawPixelCat } from './characterSprites.js';
import {
  drawPixelRoundedBox,
  drawTexturedPixelFloor,
  drawSoulKnightBed,
  drawSoulKnightCrashCart,
  drawSoulKnightERConsole,
  drawSoulKnightClinicDesk,
  drawSoulKnightBookshelf,
  drawSoulKnightSink,
  drawSoulKnightPlant,
  drawSoulKnightVending,
  drawSoulKnightOxygenTanks,
  drawSoulKnightTrolley,
  drawSoulKnightSofa,
  drawSoulKnightTree,
  drawSoulKnightCar,
} from './pixelPropSprites.js';

const OUT = '#1d1726';

// 2.5D 元气骑士像素房间外框（厚顶盖 + 纹理护墙板 + 质感像素地板）
function drawPixelRoomShell(ctx, mode = 'wood') {
  const isER = mode === 'er';
  ctx.fillStyle = '#171221';
  ctx.fillRect(0, 0, 320, 180);

  // 2.5D 房间厚围墙外轮廓（严格对齐 18×16 = 288px）
  ctx.fillStyle = OUT; ctx.fillRect(14, 6, 292, 166);
  // 墙顶厚盖（带 1px 高光）
  ctx.fillStyle = isER ? '#384659' : '#5e493d'; ctx.fillRect(16, 8, 288, 6);
  ctx.fillStyle = isER ? '#52657d' : '#7d6252'; ctx.fillRect(16, 8, 288, 1);

  // 上墙面 + 像素砖纹/壁纸微纹理
  ctx.fillStyle = isER ? '#8fa3b5' : '#e8dcc6'; ctx.fillRect(16, 14, 288, 20);
  ctx.fillStyle = isER ? '#7d92a6' : '#ded0b6';
  for (let wx = 20; wx < 300; wx += 16) {
    ctx.fillRect(wx, 18, 6, 1);
    ctx.fillRect(wx + 8, 26, 5, 1);
  }

  // 下半护墙板（垂直木纹/医用防撞板）
  ctx.fillStyle = isER ? '#5c7285' : '#bfa17e'; ctx.fillRect(16, 34, 288, 12);
  ctx.fillStyle = isER ? '#4c6070' : '#a88a67';
  for (let wx = 18; wx < 302; wx += 8) ctx.fillRect(wx, 35, 1, 10);
  ctx.fillStyle = isER ? '#374959' : '#806449'; ctx.fillRect(16, 33, 288, 2);
  ctx.fillStyle = OUT; ctx.fillRect(16, 46, 288, 2);

  // 质感像素地板（木地板木纹 / 医院水磨石点阵）
  drawTexturedPixelFloor(ctx, 16, 48, 288, 122, mode);
}

// 像素百叶窗 + 窗台高光
function drawPixelWindow(ctx, x, y, w, h) {
  drawPixelRoundedBox(ctx, x, y, w, h, '#fff1c7', '#ffffff', '#d4ba87');
  ctx.fillStyle = '#dec490';
  for (let wy = y + 4; wy < y + h - 3; wy += 4) ctx.fillRect(x + 2, wy, w - 4, 1);
  ctx.fillStyle = '#5e4838';
  ctx.fillRect(x + Math.floor(w / 2), y + 1, 2, h - 2);
  // 窗台投射影
  ctx.fillStyle = 'rgba(29, 23, 38, 0.22)';
  ctx.fillRect(x + 1, y + h, w - 2, 2);
}

// ==================== 1. 元气骑士风 · 综合门诊 3 号诊室 ====================
export function drawPixelClinicRoom(ctx, time, clinicReady) {
  drawPixelRoomShell(ctx, 'wood');

  // 像素织花暖棕地毯（带四角流苏像素）
  drawPixelRoundedBox(ctx, 88, 70, 108, 56, '#874b4c', '#a36062', '#5e3133', '#3b2126');
  ctx.fillStyle = '#cfa059';
  ctx.fillRect(92, 74, 100, 1); ctx.fillRect(92, 121, 100, 1);
  ctx.fillRect(92, 74, 1, 48); ctx.fillRect(191, 74, 1, 48);

  drawSoulKnightBookshelf(ctx, 20, 20, false);
  drawSoulKnightSink(ctx, 60, 38);

  // 像素视力表 + 心脏解剖画 + 模拟小挂钟
  drawPixelRoundedBox(ctx, 92, 15, 18, 22, '#faf6ed', '#ffffff', '#cfc4b2');
  ctx.fillStyle = '#292233';
  ctx.fillRect(96, 19, 10, 2); ctx.fillRect(97, 24, 8, 1); ctx.fillRect(98, 28, 6, 1);
  ctx.fillStyle = '#c93838'; ctx.fillRect(95, 32, 12, 1);

  drawPixelRoundedBox(ctx, 114, 15, 18, 22, '#f5eee0', '#ffffff', '#c7baa5');
  ctx.fillStyle = '#c93c3c'; ctx.fillRect(119, 21, 8, 7); ctx.fillRect(121, 28, 4, 2);
  ctx.fillStyle = '#4875a3'; ctx.fillRect(120, 18, 2, 4);
  ctx.fillStyle = '#ffaba3'; ctx.fillRect(122, 23, 2, 2);

  drawPixelWindow(ctx, 228, 14, 62, 24);

  // 像素实木诊桌（木纹/显示器/病历/暖光台灯/垃圾桶）
  drawSoulKnightClinicDesk(ctx, 104, 72, time);

  // 右侧像素诊查床 + 咖啡自动贩卖机 + 像素龟背竹 + 元气客厅橘猫
  drawSoulKnightBed(ctx, 212, 66, time, {
    showMonitor: true,
    showIV: false,
    hasPatient: false,
    blanket: '#7eb5a3',
    blanketHi: '#a9d9c8',
    blanketSh: '#548575',
  });
  drawSoulKnightVending(ctx, 274, 118, time);
  drawSoulKnightPlant(ctx, 28, 150);
  drawSoulKnightPlant(ctx, 290, 92);
  drawPixelCat(ctx, 56, 150, time);

  // 底部像素木门与编织门垫
  drawPixelRoundedBox(ctx, 142, 154, 36, 7, '#b89668', '#d4b383', '#8c6e45', '#523e24');
  drawPixelRoundedBox(ctx, 134, 162, 52, 12, clinicReady ? '#2c7a5f' : '#635143', '#49a383', '#3b2e26');

  // 暖金晨光斜束
  ctx.fillStyle = 'rgba(255, 240, 190, 0.13)';
  ctx.beginPath(); ctx.moveTo(230, 38); ctx.lineTo(288, 38); ctx.lineTo(234, 166); ctx.lineTo(166, 166); ctx.fill();
}

// ==================== 2. 元气骑士风 · 急诊抢救室 ====================
export function drawPixelERRoom(ctx, time, bed1, bed2, exitReady) {
  drawPixelRoomShell(ctx, 'er');

  // 墙面精细像素药柜 + 分诊白板 + 红字电子表 + 绿光 EXIT 牌
  drawSoulKnightBookshelf(ctx, 22, 18, true);
  drawPixelRoundedBox(ctx, 62, 17, 28, 18, '#f5f2eb', '#ffffff', '#c7c2b8');
  ctx.fillStyle = '#c93838'; ctx.fillRect(63, 18, 26, 3);
  ctx.fillStyle = '#4a5c6b'; ctx.fillRect(66, 24, 16, 2); ctx.fillRect(66, 29, 12, 2);
  ctx.fillStyle = '#38a169'; ctx.fillRect(83, 24, 3, 2);

  drawPixelRoundedBox(ctx, 94, 17, 24, 11, '#181c22', '#2f3742', '#0d0f14');
  ctx.fillStyle = '#ff5252';
  ctx.fillRect(97, 21, 5, 3); ctx.fillRect(104, 21, 2, 3); ctx.fillRect(108, 21, 6, 3);

  drawPixelRoundedBox(ctx, 272, 15, 24, 10, '#1e7848', '#4ee090', '#124a2c');
  ctx.fillStyle = '#d9ffea'; ctx.fillRect(276, 19, 16, 2);

  // 地板黄色抢救工位像素虚线 + 绿色应急中道
  ctx.fillStyle = 'rgba(240, 196, 86, 0.34)';
  for (let x = 112; x < 188; x += 6) { ctx.fillRect(x, 56, 4, 1); ctx.fillRect(x, 104, 4, 1); }
  for (let x = 216; x < 292; x += 6) { ctx.fillRect(x, 56, 4, 1); ctx.fillRect(x, 104, 4, 1); }
  ctx.fillStyle = 'rgba(72, 199, 138, 0.16)';
  ctx.fillRect(154, 108, 12, 52);

  // 左侧中央遥测指挥台
  drawSoulKnightERConsole(ctx, 22, 60, time);

  // 1 号抢救床 + 精细像素卧床患者
  const b1Crisis = bed1.crisisState === 'defib_needed' || bed1.crisisState === 'cpr_needed';
  drawSoulKnightBed(ctx, 118, 62, time, {
    showMonitor: true,
    showIV: true,
    hasPatient: bed1.arrived && bed1.outcome !== 'saved',
    distress: !bed1.resolved,
    crisis: b1Crisis || (!bed1.resolved && bed1.vitals.stability < 40),
    vitalColor: b1Crisis ? '#ff5959' : '#4ef290',
    hair: '#5a6270',
    hairHi: '#8a93a6',
    shirt: '#5a7e99',
  });

  // 中间红色急救抢救车 + 除颤仪
  drawSoulKnightCrashCart(ctx, 192, 68, time);

  // 2 号抢救床
  const b2Urgent = bed2.arrived && !bed2.resolved && bed2.vitals.stability < 55;
  drawSoulKnightBed(ctx, 222, 62, time, {
    showMonitor: true,
    showIV: true,
    hasPatient: bed2.arrived && bed2.outcome !== 'saved',
    distress: bed2.arrived && !bed2.resolved,
    crisis: b2Urgent,
    vitalColor: b2Urgent ? '#ffd15c' : '#6be0e8',
    blanket: '#8b82b5',
    blanketHi: '#b4abd9',
    blanketSh: '#615887',
    hair: '#3a2538',
    hairHi: '#6b4768',
    shirt: '#7a6ea8',
  });

  // 左下不锈钢治疗推车 + 医疗废物桶 & 右下双联高压氧气瓶
  drawSoulKnightTrolley(ctx, 24, 134);
  drawPixelRoundedBox(ctx, 56, 138, 10, 14, '#e3b03b', '#ffda78', '#a3771c');
  drawSoulKnightOxygenTanks(ctx, 274, 130);

  // 底部感应玻璃双开门
  drawPixelRoundedBox(ctx, 130, 162, 60, 12, exitReady ? '#2c7a5f' : '#495a6b', '#7090ad', '#26303b');
  ctx.fillStyle = OUT; ctx.fillRect(159, 163, 2, 10);
  ctx.fillStyle = 'rgba(186, 232, 245, 0.35)';
  ctx.fillRect(134, 165, 22, 6); ctx.fillRect(164, 165, 22, 6);

  if (b1Crisis || b2Urgent) {
    const a = 0.05 + Math.abs(Math.sin(time * 6)) * 0.09;
    ctx.fillStyle = `rgba(255, 64, 64, ${a})`;
    ctx.fillRect(16, 14, 288, 156);
  }
}

// ==================== 3. 元气骑士风 · 住院部病房 ====================
export function drawPixelWardRoom(ctx, time, patientAlive, isDay6Ward, wardReady) {
  drawPixelRoomShell(ctx, 'wood');

  drawSoulKnightBookshelf(ctx, 20, 20, false);
  drawSoulKnightSink(ctx, 60, 38);

  // 像素装裱治愈山水画
  drawPixelRoundedBox(ctx, 98, 15, 34, 22, '#f5eee0', '#ffffff', '#b8a88e', '#59422e');
  ctx.fillStyle = '#bfe0f2'; ctx.fillRect(101, 18, 28, 9);
  ctx.fillStyle = '#5c9c74'; ctx.fillRect(101, 26, 28, 8);
  ctx.fillStyle = '#3d7352'; ctx.fillRect(104, 24, 10, 4); ctx.fillRect(118, 25, 8, 3);
  ctx.fillStyle = '#ffe082'; ctx.fillRect(122, 19, 4, 4);

  drawPixelWindow(ctx, 224, 14, 68, 24);
  drawSoulKnightTrolley(ctx, 86, 76);

  // 主病床 + 床头柜保温壶水果篮
  drawSoulKnightBed(ctx, 174, 64, time, {
    showMonitor: true,
    showIV: patientAlive,
    hasPatient: patientAlive,
    distress: false,
    crisis: false,
    vitalColor: '#4ef290',
    hair: isDay6Ward ? '#94a3b8' : '#5e6673',
    hairHi: '#cbd5e1',
    shirt: '#7ca8bf',
  });

  if (patientAlive) {
    drawPixelRoundedBox(ctx, 246, 70, 20, 22, '#9c7149', '#c7976b', '#69492c');
    drawPixelRoundedBox(ctx, 249, 63, 6, 8, '#e3a642', '#ffd878', '#9e6b1b'); // 保温汤壶
    ctx.fillStyle = '#d94848'; ctx.fillRect(257, 67, 4, 4);
    ctx.fillStyle = '#52c972'; ctx.fillRect(260, 68, 3, 3);
  }

  drawSoulKnightSofa(ctx, 224, 134);
  drawSoulKnightPlant(ctx, 290, 104);
  drawSoulKnightPlant(ctx, 28, 150);
  drawPixelCat(ctx, 56, 150, time);

  drawPixelRoundedBox(ctx, 134, 162, 52, 12, wardReady ? '#b87d32' : '#635143', '#e0a452', '#3b2e26');

  ctx.fillStyle = 'rgba(255, 240, 190, 0.13)';
  ctx.beginPath(); ctx.moveTo(226, 38); ctx.lineTo(290, 38); ctx.lineTo(230, 166); ctx.lineTo(160, 166); ctx.fill();
}

// ==================== 4. 元气骑士风 · 540×180 精致像素霓虹大道 ====================
export function drawPixelStreetBoulevard(ctx, time, isDawn, decorItems, cars) {
  const W = 540;
  // 1. 分层像素天空 + 星点 + 像素远景天际线
  ctx.fillStyle = isDawn ? '#5c82a3' : '#14182b'; ctx.fillRect(0, 0, W, 22);
  ctx.fillStyle = isDawn ? '#b58b74' : '#212540'; ctx.fillRect(0, 22, W, 24);
  ctx.fillStyle = isDawn ? '#e6c298' : '#362742'; ctx.fillRect(0, 46, W, 22);
  if (!isDawn) {
    ctx.fillStyle = '#ffe9a8';
    [28, 86, 148, 224, 312, 398, 472, 514].forEach((sx, i) => {
      ctx.fillRect(sx, 6 + (i * 7) % 14, 1, 1);
    });
  }

  for (let x = 6; x < W; x += 42) {
    const h = 30 + ((x * 13) % 24);
    const y = 66 - h;
    ctx.fillStyle = isDawn ? '#4e5d73' : '#161929';
    ctx.fillRect(x, y, 32, h);
    ctx.fillStyle = isDawn ? '#61748f' : '#21263d';
    ctx.fillRect(x + 1, y, 30, 1);
    ctx.fillStyle = isDawn ? '#f7e5be' : '#f2c66d';
    for (let wy = y + 4; wy < y + h - 4; wy += 6) {
      for (let wx = x + 4; wx < x + 28; wx += 7) {
        if ((wx + wy) % 3 !== 0) ctx.fillRect(wx, wy, 3, 3);
      }
    }
  }

  // 2. 沿街五大精细像素建筑（带屋檐瓦片、砖墙像素纹理、立体橱窗与像素霓虹灯）
  // 2.1 市一院急诊大楼 + 精细像素救护车
  drawPixelRoundedBox(ctx, 10, 30, 88, 64, '#d9d3c7', '#f5f0e6', '#a8a092');
  ctx.fillStyle = '#8b99a6'; ctx.fillRect(11, 31, 86, 5);
  ctx.fillStyle = '#b8c4cf'; ctx.fillRect(11, 31, 86, 1);
  // 建筑立面竖向柱纹
  ctx.fillStyle = '#c4bdb0';
  for (let px = 16; px < 94; px += 18) ctx.fillRect(px, 37, 2, 55);
  for (let i = 0; i < 4; i++) {
    drawPixelRoundedBox(ctx, 17 + i * 19, 41, 14, 11, '#75a2bd', '#a6d2eb', '#4d738a');
    ctx.fillStyle = '#d9f3ff'; ctx.fillRect(19 + i * 19, 43, 3, 2);
  }
  drawPixelRoundedBox(ctx, 22, 56, 64, 12, '#1f2836', '#37465c', '#121720');
  ctx.fillStyle = '#ff4a4a'; ctx.fillRect(27, 58, 2, 8); ctx.fillRect(24, 61, 8, 2);
  ctx.fillStyle = '#f2ede2'; ctx.fillRect(38, 60, 42, 4);
  // 医院玻璃感应大门
  drawPixelRoundedBox(ctx, 42, 72, 24, 21, '#588aa8', '#8ec2e0', '#34586e');
  ctx.fillStyle = OUT; ctx.fillRect(53, 73, 2, 19);
  // 停在门前的精细像素救护车
  drawPixelRoundedBox(ctx, 13, 77, 25, 14, '#f5f2eb', '#ffffff', '#c7c1b6');
  ctx.fillStyle = '#d93838'; ctx.fillRect(14, 84, 23, 2);
  ctx.fillStyle = '#85c4e0'; ctx.fillRect(30, 79, 6, 5);
  ctx.fillStyle = Math.sin(time * 12) > 0 ? '#ff4242' : '#42a4ff'; ctx.fillRect(23, 75, 5, 2);
  ctx.fillStyle = OUT; ctx.fillRect(16, 89, 4, 3); ctx.fillRect(31, 89, 4, 3);

  // 2.2 老周深夜面馆（像素斜瓦屋檐 + 摇曳红灯笼 + 分瓣红暖帘 + 热气暖光橱窗）
  drawPixelRoundedBox(ctx, 114, 42, 78, 52, '#e8dec8', '#faf3e3', '#bfb299');
  // 像素黑瓦坡屋顶（带瓦楞高光条纹！）
  drawPixelRoundedBox(ctx, 111, 36, 84, 10, '#3e3542', '#5c5063', '#231d26');
  ctx.fillStyle = '#29222e';
  for (let rx = 115; rx < 192; rx += 6) ctx.fillRect(rx, 37, 2, 8);
  drawPixelRoundedBox(ctx, 124, 48, 56, 11, '#261e1c', '#4a3a36', '#140f0e');
  ctx.fillStyle = '#f5c264'; ctx.fillRect(127, 51, 50, 5);
  // 暖黄大玻璃窗（里面可见像素吧台与碗影！）
  drawPixelRoundedBox(ctx, 121, 63, 35, 21, '#ffd98a', '#fff0c2', '#d99e46');
  ctx.fillStyle = '#b57b3a'; ctx.fillRect(123, 76, 31, 6);
  ctx.fillStyle = '#faf5eb'; ctx.fillRect(128, 73, 5, 3); ctx.fillRect(140, 73, 5, 3);
  // 分瓣日式红暖帘 + 木门
  drawPixelRoundedBox(ctx, 160, 63, 25, 29, '#c99352', '#e6b473', '#8c5e2b');
  for (let i = 0; i < 4; i++) {
    drawPixelRoundedBox(ctx, 161 + i * 6, 63, 6, 11, '#c43b31', '#eb6359', '#822019');
  }
  // 发光红灯笼（像素光晕 + 金穗）
  const lg = 0.24 + Math.sin(time * 4) * 0.06;
  [115, 185].forEach((lx) => {
    ctx.fillStyle = `rgba(255, 110, 64, ${lg})`; ctx.fillRect(lx - 4, 47, 13, 15);
    drawPixelRoundedBox(ctx, lx - 1, 49, 7, 10, '#e84335', '#ff7c6e', '#992018');
    ctx.fillStyle = '#ffd166'; ctx.fillRect(lx + 1, 48, 3, 1); ctx.fillRect(lx + 2, 59, 1, 3);
  });

  // 2.3 晨光街角咖啡馆（像素红砖墙 + 波浪绿白遮阳篷 + 暖光橱窗）
  drawPixelRoundedBox(ctx, 202, 42, 74, 52, '#8c533e', '#ad6c53', '#5e3425');
  // 红砖像素肌理
  ctx.fillStyle = '#73412f';
  for (let by = 46; by < 90; by += 6) {
    for (let bx = 205 + ((by % 12) ? 4 : 0); bx < 272; bx += 10) {
      ctx.fillRect(bx, by, 6, 2);
    }
  }
  drawPixelRoundedBox(ctx, 212, 45, 54, 11, '#1e5c47', '#358c6f', '#12382b');
  ctx.fillStyle = '#f7eedc'; ctx.fillRect(216, 49, 46, 3);
  // 绿白波浪像素遮阳篷
  for (let i = 0; i < 7; i++) {
    const ax = 204 + i * 10;
    ctx.fillStyle = i % 2 === 0 ? '#277058' : '#f2eadc';
    ctx.fillRect(ax, 58, 10, 8);
    ctx.fillStyle = i % 2 === 0 ? '#184a39' : '#cfc5b4';
    ctx.fillRect(ax + 1, 66, 8, 2);
  }
  drawPixelRoundedBox(ctx, 209, 70, 33, 18, '#ffe6b0', '#fff7db', '#d4a659');
  drawPixelRoundedBox(ctx, 247, 68, 21, 25, '#6e4c34', '#946a4c', '#452e1e');
  ctx.fillStyle = '#f5d282'; ctx.fillRect(263, 80, 2, 2); // 门把手

  // 2.4 阿强炭火烧烤·精酿（像素串灯 + 暖橙霓虹牌 + 炭火窗）
  drawPixelRoundedBox(ctx, 296, 42, 92, 52, '#4a3c42', '#69565e', '#2e2429');
  drawPixelRoundedBox(ctx, 309, 45, 66, 12, '#21181c', '#3d2c33', '#120d0f');
  ctx.fillStyle = '#ff9248'; ctx.fillRect(312, 48, 60, 6);
  ctx.fillStyle = '#ffe082'; ctx.fillRect(314, 49, 56, 2);
  // 串灯微光
  for (let lx = 302; lx < 384; lx += 10) {
    ctx.fillStyle = Math.sin(time * 5 + lx) > 0 ? '#ffe082' : '#ff9f43';
    ctx.fillRect(lx, 61 + (lx % 20 === 0 ? 1 : 0), 2, 2);
  }
  drawPixelRoundedBox(ctx, 305, 68, 36, 13, '#d9452b', '#ff7b47', '#821f12'); // 炭火炉窗
  drawPixelRoundedBox(ctx, 347, 66, 32, 26, '#ffd275', '#fff0b8', '#c98e38');

  // 2.5 安和公寓 402（像素砌石公寓 + 护栏阳台 + 402 实时软装灯光）
  drawPixelRoundedBox(ctx, 424, 24, 90, 70, '#c7bdab', '#e6ddd0', '#968c7b');
  drawPixelRoundedBox(ctx, 422, 20, 94, 6, '#5c514d', '#7d6f6a', '#38302e');
  const hasLamp = decorItems && decorItems.includes('apt_lamp');
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 3; c++) {
      const is402 = r === 0 && c === 1;
      const wx = 433 + c * 26;
      const wy = 33 + r * 20;
      drawPixelRoundedBox(
        ctx, wx, wy, 19, 14,
        is402 ? (hasLamp ? '#ffe48c' : '#f7d294') : (isDawn ? '#7ca0ba' : '#2a344d'),
        is402 ? '#fff7d4' : '#465678',
        '#1d2436'
      );
      // 像素铁艺窗台护栏
      ctx.fillStyle = OUT; ctx.fillRect(wx - 1, wy + 13, 21, 2);
    }
  }
  drawPixelRoundedBox(ctx, 458, 72, 22, 21, '#6b4d3a', '#916b53', '#422e22');

  // 3. 质感像素人行道地砖 + 路缘石 + 柏油马路 + 像素霓虹水洼倒影
  for (let y = 92; y < 141; y += 12) {
    for (let x = 0; x < W; x += 16) {
      const alt = ((Math.floor(x / 16) + Math.floor(y / 12)) % 2) === 0;
      ctx.fillStyle = isDawn
        ? (alt ? '#7d776f' : '#736d65')
        : (alt ? '#423e47' : '#3a3640');
      ctx.fillRect(x, y, 16, 12);
      ctx.fillStyle = 'rgba(20,14,28,0.16)';
      ctx.fillRect(x, y + 11, 16, 1); ctx.fillRect(x + 15, y, 1, 12);
    }
  }
  ctx.fillStyle = isDawn ? '#aba396' : '#635c6b'; ctx.fillRect(0, 140, W, 3);
  ctx.fillStyle = isDawn ? '#3d434d' : '#191b26'; ctx.fillRect(0, 143, W, 37);
  if (!isDawn) {
    [
      [44, 147, 42, 4, 'rgba(92, 184, 214, 0.25)'],
      [134, 148, 52, 5, 'rgba(255, 168, 76, 0.28)'],
      [224, 147, 40, 4, 'rgba(110, 219, 178, 0.22)'],
      [320, 148, 58, 5, 'rgba(255, 112, 76, 0.26)'],
    ].forEach(([rx, ry, rw, rh, col]) => {
      ctx.fillStyle = col;
      ctx.fillRect(rx + Math.round(Math.sin(time * 2.5 + rx) * 2), ry, rw, rh);
    });
  }
  for (let x = 10; x < W; x += 26) {
    ctx.fillStyle = 'rgba(245, 238, 220, 0.32)';
    ctx.fillRect(x, 160, 14, 2);
  }

  // 精细像素行道树 + 暖光路灯
  [104, 286, 404].forEach((tx) => drawSoulKnightTree(ctx, tx, 95, isDawn));

  // 精细像素小汽车
  for (const car of cars) {
    drawSoulKnightCar(ctx, car.x, car.y, car.dir, car.color);
  }
}
