// v1.3 16-bit 像素临床可视化引擎（试剂试纸 / 胶体金双杠卡 / CT与CTA读片 / 注射输液胸穿操作 / 病人实时反应动画）
// 所有画面均在整数像素网格上以 imageSmoothingEnabled=false 绘制，与全游戏《元气骑士》像素视觉 100% 同源！

const OUT = '#1d1726';

function pxBox(ctx, x, y, w, h, fill, hi, sh) {
  ctx.fillStyle = OUT;
  ctx.fillRect(x + 1, y, w - 2, 1);
  ctx.fillRect(x + 1, y + h - 1, w - 2, 1);
  ctx.fillRect(x, y + 1, 1, h - 2);
  ctx.fillRect(x + w - 1, y + 1, 1, h - 2);
  ctx.fillStyle = fill;
  ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
  if (hi) { ctx.fillStyle = hi; ctx.fillRect(x + 2, y + 1, w - 4, 1); }
  if (sh) { ctx.fillStyle = sh; ctx.fillRect(x + 2, y + h - 2, w - 4, 1); }
}

export class ClinicalVisualRenderer {
  constructor(canvas, captionEl, badgeEl) {
    this.canvas = canvas;
    this.ctx = canvas ? canvas.getContext('2d') : null;
    this.captionEl = captionEl;
    this.badgeEl = badgeEl;

    this.mode = 'idle'; // 'idle' | 'glucometer' | 'ctni' | 'ct_head' | 'cta_aorta' | 'syringe' | 'oxygen' | 'thoracentesis' | 'auscultation' | 'error'
    this.payload = {};
    this.timer = 0;
    this.duration = 4.2;
  }

  trigger(mode, payload = {}, duration = 4.5) {
    this.mode = mode;
    this.payload = payload;
    this.timer = 0;
    this.duration = duration;
    if (this.badgeEl) {
      this.badgeEl.textContent = payload.badge || '临床实景视窗';
      this.badgeEl.className = `vis-badge ${payload.tone || ''}`;
    }
    if (this.captionEl) {
      this.captionEl.textContent = payload.caption || '';
    }
  }

  resetToPatientState(bed) {
    this.mode = 'idle';
    this.payload = { bed };
    this.timer = 0;
    if (this.badgeEl) {
      this.badgeEl.textContent = bed.resolved ? '已平稳结案' : '床旁实时观察';
      this.badgeEl.className = `vis-badge ${bed.vitals.stability < 45 && !bed.resolved ? 'danger' : ''}`;
    }
    if (this.captionEl) {
      this.captionEl.textContent = bed.resolved
        ? `${bed.caseData.patient.shortName}已完成本次急诊处置`
        : `点击查体、检验或用药，此处将实时呈现像素试剂、影像与操作过程`;
    }
  }

  render(dt, bed) {
    if (!this.ctx || !this.canvas) return;
    this.timer += dt;
    const ctx = this.ctx;
    const W = this.canvas.width;  // 160
    const H = this.canvas.height; // 68
    ctx.imageSmoothingEnabled = false;

    // 1. 统一像素深底暗纹背景
    ctx.fillStyle = '#181421';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#211b2e';
    for (let y = 0; y < H; y += 8) ctx.fillRect(0, y, W, 1);
    for (let x = 0; x < W; x += 8) ctx.fillRect(x, 0, 1, H);

    const p = Math.min(1, this.timer / Math.max(0.6, Math.min(1.6, this.duration * 0.45)));

    if (this.mode === 'glucometer') {
      this.drawGlucometer(ctx, W, H, p);
    } else if (this.mode === 'ctni') {
      this.drawTroponinCassette(ctx, W, H, p);
    } else if (this.mode === 'ct_head') {
      this.drawHeadCT(ctx, W, H, p);
    } else if (this.mode === 'cta_aorta') {
      this.drawAorticCTA(ctx, W, H, p);
    } else if (this.mode === 'syringe') {
      this.drawSyringeInfusion(ctx, W, H, p);
    } else if (this.mode === 'oxygen') {
      this.drawOxygenFlow(ctx, W, H, this.timer);
    } else if (this.mode === 'thoracentesis') {
      this.drawThoracentesis(ctx, W, H, p);
    } else if (this.mode === 'auscultation') {
      this.drawAuscultationWave(ctx, W, H, this.timer);
    } else if (this.mode === 'error') {
      this.drawRedlineAlarm(ctx, W, H, this.timer);
    } else {
      this.drawIdlePatientMonitor(ctx, W, H, bed, this.timer);
    }
  }

  // 默认态：病人像素生命反应动态（呼吸起伏 + 汗滴 / 紫绀 / 平稳绿光）
  drawIdlePatientMonitor(ctx, W, H, bed, t) {
    if (!bed) return;
    const stab = bed.vitals.stability;
    const isBad = !bed.resolved && stab < 48;
    const isGood = bed.resolved || stab >= 78;

    // 迷你像素心率波形背景
    ctx.fillStyle = isBad ? 'rgba(255,77,77,0.12)' : 'rgba(72,230,130,0.08)';
    ctx.fillRect(4, 4, W - 8, H - 8);

    // 左侧：迷你像素卧床病人侧写反应
    pxBox(ctx, 10, 14, 52, 40, '#2a2438', '#3f3654', '#161221');
    const br = Math.round(Math.sin(t * (isBad ? 8 : 3)));
    // 枕头 + 头部
    ctx.fillStyle = '#f5efe2'; ctx.fillRect(14, 24, 10, 20);
    ctx.fillStyle = OUT; ctx.fillRect(16, 28, 10, 12);
    ctx.fillStyle = isBad ? '#e8bda0' : '#ffdbb8'; ctx.fillRect(17, 29, 8, 10);
    // 眉眼表情
    ctx.fillStyle = OUT;
    if (isGood) {
      ctx.fillRect(20, 32, 2, 1); ctx.fillRect(20, 36, 2, 1);
    } else {
      ctx.fillRect(19, 31, 3, 1); ctx.fillRect(19, 36, 3, 1);
    }
    // 危象动画冷汗滴 / 好转绿色星星
    if (isBad) {
      const sy = 26 + Math.floor((t * 14) % 10);
      ctx.fillStyle = '#75d6ff'; ctx.fillRect(26, sy, 2, 3);
      ctx.fillStyle = '#ff5252';
      if (Math.sin(t * 10) > 0) ctx.fillRect(54, 18, 3, 6);
    } else if (isGood) {
      const sy = 20 - Math.floor((t * 8) % 6);
      ctx.fillStyle = '#52f298';
      ctx.fillRect(46, sy, 3, 1); ctx.fillRect(47, sy - 1, 1, 3);
    }
    // 被褥呼吸起伏
    ctx.fillStyle = isGood ? '#5ea68a' : '#6c89a6';
    ctx.fillRect(27, 24 - br, 30, 22 + br * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(29, 26 - br, 24, 3);

    // 右侧：实时体征反应文字框
    ctx.fillStyle = isBad ? '#ff8a8a' : isGood ? '#7af2b0' : '#f2d99b';
    ctx.font = 'bold 9px monospace';
    const stateTxt = bed.resolved
      ? 'STATUS: STABLE / OK'
      : isBad
      ? 'STATUS: DISTRESS !!'
      : 'STATUS: MONITORING';
    ctx.fillText(stateTxt, 68, 24);
    ctx.fillStyle = '#d6cde0';
    ctx.fillText(`HR ${Math.round(bed.vitals.hr)}  SpO2 ${Math.round(bed.vitals.spo2)}%`, 68, 38);
    ctx.fillText(`BP ${Math.round(bed.vitals.sbp)}/${Math.round(bed.vitals.dbp)}`, 68, 50);
  }

  // 1. 像素血糖仪与检测试纸可视化（血滴虹吸 → 屏幕闪烁出值！）
  drawGlucometer(ctx, W, H, p) {
    const val = this.payload.value || '6.4';
    const isDanger = !!this.payload.abnormal;
    // 像素血糖仪主机
    pxBox(ctx, 18, 10, 56, 48, '#363d4d', '#58627a', '#212630');
    pxBox(ctx, 24, 15, 44, 24, '#1a2b24', '#263d33', '#0f1a15');
    // 试纸插入底部 + 红色血滴虹吸动画
    pxBox(ctx, 40, 52, 12, 14, '#f5efe2', '#ffffff', '#cfc4b0');
    const wickH = Math.round(p * 10);
    ctx.fillStyle = '#d93232';
    ctx.fillRect(43, 64 - wickH, 6, wickH);
    if (p < 0.7) {
      // 下落像素血滴
      ctx.fillStyle = '#ff4d4d';
      ctx.fillRect(44, 58, 4, 4);
    }
    // 液晶屏数字读数
    ctx.fillStyle = p < 0.75 ? '#85d6b0' : isDanger ? '#ff5959' : '#52f298';
    ctx.font = 'bold 11px monospace';
    ctx.fillText(p < 0.75 ? 'SCAN..' : val, 28, 31);
    // 右侧单位与结果判读（精简短标签防裁边，完整说明在下方 HTML 字幕）
    ctx.fillStyle = '#f3ede0';
    ctx.font = 'bold 8px monospace';
    ctx.fillText('GLUCOSE', 80, 22);
    ctx.fillStyle = isDanger ? '#ff7878' : '#7af2b0';
    ctx.fillText(p < 0.75 ? 'SCANNING' : `${val} mM`, 80, 36);
    ctx.fillStyle = '#cfc4b2';
    ctx.fillText(p < 0.75 ? 'WAIT...' : isDanger ? 'ALERT!!' : 'NORMAL', 80, 50);
  }

  // 2. 肌钙蛋白 cTnI 胶体金快检试剂卡（单杠阴性 vs 双杠阳性显色动画！）
  drawTroponinCassette(ctx, W, H, p) {
    const pos = !!this.payload.abnormal;
    // 白色塑料试剂卡壳
    pxBox(ctx, 14, 16, 132, 36, '#f2ece0', '#ffffff', '#c7bda8');
    // 左侧加样孔 S（滴入暗红样本）
    pxBox(ctx, 24, 26, 14, 16, '#ded4c3', '#f5efe2', '#a89e8c');
    ctx.fillStyle = '#b82a2a';
    ctx.fillRect(27, 29, 8, 10);
    // 中间硝酸纤维素膜显色窗（层析液推进动画）
    pxBox(ctx, 50, 24, 72, 20, '#faf7f0', '#ffffff', '#d4c9b6');
    const flowW = Math.round(p * 68);
    ctx.fillStyle = 'rgba(235, 195, 195, 0.45)';
    ctx.fillRect(52, 26, flowW, 16);
    // C 质控线（必然显红）
    if (p > 0.45) {
      ctx.fillStyle = '#c92a2a';
      ctx.fillRect(72, 26, 3, 16);
    }
    // T 检测线（心梗阳性显深红双杠！）
    if (pos && p > 0.72) {
      ctx.fillStyle = '#b81d1d';
      ctx.fillRect(98, 26, 4, 16);
    }
    ctx.fillStyle = '#4a423a';
    ctx.font = 'bold 8px monospace';
    ctx.fillText('S', 29, 23);
    ctx.fillText('C', 71, 22);
    ctx.fillText('T', 98, 22);
    ctx.fillStyle = pos ? '#ff7a7a' : '#7af2b0';
    ctx.font = 'bold 9px monospace';
    ctx.fillText(p < 0.75 ? 'cTnI 胶体金层析中...' : pos ? 'cTnI 双杠阳性 (+)' : 'cTnI 单杠阴性 (-)', 28, 62);
  }

  // 3. 急诊头颅 CT 像素读片灯（轴位像素脑部切面 + 扫描线）
  drawHeadCT(ctx, W, H, p) {
    pxBox(ctx, 14, 6, 56, 56, '#0b0e12', '#262f3b', '#05070a');
    // 像素颅骨椭圆环 + 脑实质 + 脑室蝴蝶形
    ctx.fillStyle = '#dce6f0';
    ctx.fillRect(26, 12, 32, 44); ctx.fillRect(22, 18, 40, 32);
    ctx.fillStyle = '#384352';
    ctx.fillRect(28, 15, 28, 38); ctx.fillRect(25, 20, 34, 28);
    ctx.fillStyle = '#566478';
    ctx.fillRect(30, 18, 11, 32); ctx.fillRect(43, 18, 11, 32);
    // 脑室暗影
    ctx.fillStyle = '#181e26';
    ctx.fillRect(38, 26, 3, 14); ctx.fillRect(43, 26, 3, 14);
    // 绿色扫描光扫过
    const scanY = 8 + Math.floor((this.timer * 32) % 50);
    ctx.fillStyle = 'rgba(82, 242, 152, 0.45)';
    ctx.fillRect(16, scanY, 52, 2);

    ctx.fillStyle = '#75e6b0';
    ctx.font = 'bold 8px monospace';
    ctx.fillText('HEAD CT', 78, 22);
    ctx.fillStyle = '#e8e2d5';
    ctx.fillText('NO BLEED', 78, 36);
    ctx.fillStyle = '#a8b8c7';
    ctx.fillText('SAFE OK', 78, 50);
  }

  // 4. 急诊主动脉增强 CTA 像素读片（真假双腔内膜撕裂片高亮闪烁！）
  drawAorticCTA(ctx, W, H, p) {
    const isTear = !!this.payload.abnormal;
    pxBox(ctx, 14, 6, 56, 56, '#0b0e12', '#262f3b', '#05070a');
    // 胸廓暗影 + 中心大动脉横截面
    ctx.fillStyle = '#242c38';
    ctx.fillRect(20, 14, 44, 40);
    ctx.fillStyle = '#d94848';
    ctx.fillRect(34, 22, 18, 18); ctx.fillRect(32, 24, 22, 14);
    ctx.fillStyle = '#ff9985';
    ctx.fillRect(36, 25, 14, 12);
    if (isTear) {
      // 清晰撕裂内膜片（红黄闪烁分割真假双腔！）
      ctx.fillStyle = Math.sin(this.timer * 10) > 0 ? '#181421' : '#ffe066';
      ctx.fillRect(36, 30, 14, 2);
      ctx.fillStyle = '#ff3838';
      ctx.fillRect(35, 32, 16, 6);
    }
    ctx.fillStyle = isTear ? '#ff6b6b' : '#75e6b0';
    ctx.font = 'bold 8px monospace';
    ctx.fillText('AORTA CTA', 78, 22);
    ctx.fillText(isTear ? 'TEAR!!' : 'INTACT', 78, 36);
    ctx.fillStyle = '#d6cde0';
    ctx.fillText(isTear ? 'TYPE A' : 'NO FLAP', 78, 50);
  }

  // 5. 临床操作可视化：像素注射器推注 / 静脉给药动画
  drawSyringeInfusion(ctx, W, H, p) {
    const col = this.payload.fluidColor || '#52d4f2';
    const label = this.payload.label || 'IV INFUSION';
    // 像素注射器针筒
    pxBox(ctx, 42, 24, 64, 18, '#e8f0f5', '#ffffff', '#b5c4cf');
    // 药液余量随推杆动态减少
    const remainW = Math.max(4, Math.round((1 - p) * 52));
    ctx.fillStyle = col;
    ctx.fillRect(46, 27, remainW, 12);
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fillRect(46, 28, remainW, 2);
    // 推杆随进度向左推进
    const rodX = 46 + remainW;
    ctx.fillStyle = '#384252';
    ctx.fillRect(rodX, 26, 4, 14);
    ctx.fillRect(rodX + 4, 31, 34, 4);
    ctx.fillRect(rodX + 36, 25, 4, 16);
    // 针头与药液注入粒子
    ctx.fillStyle = '#9aa8b5'; ctx.fillRect(26, 32, 16, 2);
    if (p < 0.95) {
      const dx = 22 - Math.floor((this.timer * 24) % 12);
      ctx.fillStyle = col; ctx.fillRect(dx, 31, 3, 3);
    }
    ctx.fillStyle = '#ffe6a8';
    ctx.font = 'bold 9px monospace';
    ctx.fillText(label, 14, 15);
    ctx.fillStyle = '#7af2b0';
    ctx.fillText(p >= 0.98 ? '给药完成 · 药物起效中!' : '正在规范推注给药...', 14, 56);
  }

  // 6. 高流量吸氧像素气流气泡动画
  drawOxygenFlow(ctx, W, H, t) {
    pxBox(ctx, 20, 14, 24, 42, '#2e7fb0', '#63b5e6', '#1c5375');
    ctx.fillStyle = '#e8f5fc'; ctx.fillRect(24, 26, 16, 4);
    // 湿化瓶 + 上升像素氧气泡
    pxBox(ctx, 56, 20, 26, 34, '#1b3542', '#386880', '#102029');
    ctx.fillStyle = '#3d8cb8'; ctx.fillRect(58, 34, 22, 18);
    for (let i = 0; i < 6; i++) {
      const by = 48 - Math.floor(((t * 22 + i * 7) % 24));
      const bx = 61 + (i * 4) % 16;
      ctx.fillStyle = '#bdf0ff'; ctx.fillRect(bx, by, 2, 2);
    }
    ctx.fillStyle = '#7ae2ff';
    ctx.font = 'bold 8px monospace';
    ctx.fillText('O2 10L/m', 88, 28);
    ctx.fillStyle = '#7af2b0';
    ctx.fillText('FLOW OK', 88, 44);
  }

  // 7. 胸腔穿刺排气减压可视化（塌陷像素肺随排气重新复张！）
  drawThoracentesis(ctx, W, H, p) {
    pxBox(ctx, 14, 8, 62, 52, '#1d2230', '#384159', '#10131c');
    // 右肺正常（左侧屏幕）
    ctx.fillStyle = '#b56e78'; ctx.fillRect(20, 16, 18, 34);
    // 左肺随排气从塌陷复张！
    const expand = Math.round(p * 12);
    ctx.fillStyle = '#12151f'; ctx.fillRect(46, 14, 24, 38); // 胸膜腔高压气体暗区
    ctx.fillStyle = '#c97b86'; ctx.fillRect(48, 24 - Math.round(expand * 0.5), 8 + expand, 16 + expand);
    // 锁骨中线第2肋间减压粗针 + 气泡喷出
    ctx.fillStyle = '#f2d978'; ctx.fillRect(58, 12, 18, 2);
    const bx = 76 + Math.floor((this.timer * 20) % 14);
    ctx.fillStyle = '#9be8ff'; ctx.fillRect(bx, 11, 2, 2); ctx.fillRect(bx + 4, 14, 2, 2);

    ctx.fillStyle = '#7af2b0';
    ctx.font = 'bold 8px monospace';
    ctx.fillText('DECOMP', 84, 24);
    ctx.fillStyle = '#f5efe2';
    ctx.fillText(p >= 0.9 ? 'LUNG OK!' : 'VENTING', 84, 40);
  }

  // 8. 听诊器声波可视化
  drawAuscultationWave(ctx, W, H, t) {
    const pat = this.payload.soundPattern || 'normal_tachy';
    ctx.fillStyle = '#ffe6a8';
    ctx.font = 'bold 9px monospace';
    ctx.fillText(`AUSCULTATION: ${pat.toUpperCase()}`, 12, 15);
    ctx.fillStyle = pat === 'wheezing' || pat === 'diastolic_murmur' ? '#ff7878' : '#52f298';
    for (let x = 10; x < W - 10; x += 4) {
      let amp = 4;
      if (pat === 'wheezing') amp = 10 + Math.sin(x * 0.35 + t * 14) * 8;
      else if (pat === 'absent_left') amp = x < W / 2 ? 12 * Math.abs(Math.sin(x * 0.2 + t * 6)) : 1;
      else if (pat === 'afib') amp = (x * 7) % 19 < 4 ? 14 : 3;
      else amp = Math.abs(Math.sin(x * 0.25 + t * 8)) * 11;
      const h = Math.max(2, Math.round(amp));
      ctx.fillRect(x, 38 - Math.floor(h / 2), 2, h);
    }
    ctx.fillStyle = '#d6cde0';
    ctx.fillText(pat === 'absent_left' ? '左侧呼吸音消失!!' : '听诊声学波形捕捉中...', 12, 60);
  }

  // 9. 红线误治警报闪烁可视化
  drawRedlineAlarm(ctx, W, H, t) {
    const flash = Math.sin(t * 14) > 0;
    ctx.fillStyle = flash ? '#591414' : '#2e0d0d';
    ctx.fillRect(4, 4, W - 8, H - 8);
    ctx.fillStyle = '#ff5252';
    ctx.font = 'bold 12px monospace';
    ctx.fillText('! REDLINE WARNING !', 14, 30);
    ctx.fillStyle = '#ffd4d4';
    ctx.font = 'bold 9px monospace';
    ctx.fillText(this.payload.shortMsg || '临床红线冲突 · 病情恶化!', 14, 48);
  }
}

// =========================================================================
// v1.5 门诊像素物证放大镜视窗（每张桌面物证对应专属 16-bit 像素特写！）
// =========================================================================
export function renderClinicEvidenceVisual(canvas, badgeEl, captionEl, ev) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width;  // 160
  const H = canvas.height; // 68
  ctx.imageSmoothingEnabled = false;

  ctx.fillStyle = '#181421';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#221c30';
  for (let y = 0; y < H; y += 8) ctx.fillRect(0, y, W, 1);

  if (!ev) {
    pxBox(ctx, 18, 16, 44, 36, '#362d47', '#564970', '#201a2b');
    ctx.fillStyle = '#ffe082';
    ctx.fillRect(36, 28, 8, 8);
    ctx.fillStyle = '#d6cde0';
    ctx.font = 'bold 8px monospace';
    ctx.fillText('MAGNIFIER', 72, 28);
    ctx.fillStyle = '#a399b3';
    ctx.fillText('CLICK ITEM', 72, 42);
    if (badgeEl) { badgeEl.textContent = '物证放大镜'; badgeEl.className = 'vis-badge'; }
    if (captionEl) captionEl.textContent = '点击中栏桌面物证，此处将呈现 16-bit 像素特写检验图';
    return;
  }

  if (badgeEl) {
    badgeEl.textContent = ev.abnormal ? '发现异常物证!' : '常规物证核验';
    badgeEl.className = `vis-badge ${ev.abnormal ? 'danger' : 'ok'}`;
  }
  if (captionEl) captionEl.textContent = ev.detail;

  const id = ev.id || '';
  if (id === 'ev_lin_3' || id === 'ev_lin_2' || id === 'ev_lin_1' || id === 'ev_sun_1') {
    // 像素药盒背面成分表放大特写 + 红框圈出违规成分
    const isIllicit = id === 'ev_lin_3';
    pxBox(ctx, 12, 10, 66, 48, isIllicit ? '#c98e46' : '#f2ece0', '#ffe4b5', '#7a5224');
    ctx.fillStyle = isIllicit ? '#7a251e' : '#2c6b8c';
    ctx.fillRect(16, 14, 58, 10);
    ctx.fillStyle = '#faf5eb';
    ctx.fillRect(18, 28, 52, 24);
    ctx.fillStyle = '#63594f';
    ctx.fillRect(21, 32, 34, 2); ctx.fillRect(21, 37, 42, 2);
    if (ev.abnormal) {
      ctx.fillStyle = '#d92b2b';
      ctx.fillRect(20, 42, 46, 7);
      ctx.fillStyle = '#fff0f0';
      ctx.fillRect(23, 45, 40, 2);
    }
    ctx.fillStyle = ev.abnormal ? '#ff7878' : '#7af2b0';
    ctx.font = 'bold 8px monospace';
    ctx.fillText(isIllicit ? 'ILLEGAL ADD!' : id === 'ev_sun_1' ? 'NO EFFECT!' : ev.abnormal ? 'SULFONYLUREA' : 'CC-BLOCKER', 84, 26);
    ctx.fillStyle = '#e8e0d0';
    ctx.fillText(isIllicit ? 'GLIBENCLAMIDE' : id === 'ev_sun_1' ? 'OMEPRAZOLE' : 'CHECK DOSE', 84, 42);
  } else if (id === 'ev_zh_1' || id === 'ev_zh_2') {
    // 熬夜 03:18 手机屏幕 + 3 杯冰美式像素特写
    pxBox(ctx, 14, 8, 32, 52, '#252b38', '#444e63', '#12161f');
    ctx.fillStyle = '#142638'; ctx.fillRect(17, 13, 26, 40);
    ctx.fillStyle = '#ff6b6b'; ctx.font = 'bold 8px monospace'; ctx.fillText('03:18', 18, 28);
    ctx.fillStyle = '#75d6ff'; ctx.fillText('3.8h', 20, 42);
    [54, 70, 86].forEach((cx) => {
      pxBox(ctx, cx, 24, 12, 24, '#e6edf2', '#ffffff', '#9fb3c2');
      ctx.fillStyle = '#3b2419'; ctx.fillRect(cx + 2, 30, 8, 16);
      ctx.fillStyle = '#48c774'; ctx.fillRect(cx + 5, 18, 2, 8);
    });
    ctx.fillStyle = '#ff8a8a'; ctx.font = 'bold 8px monospace';
    ctx.fillText('CAFFEINE x3', 102, 30);
    ctx.fillText('NO SLEEP!', 102, 44);
  } else if (id === 'ev_zh_3' || id === 'ev_sun_3' || id === 'ev_shen_1') {
    // 像素心电/心率条特写
    const bad = !!ev.abnormal;
    pxBox(ctx, 10, 12, 140, 44, bad ? '#291518' : '#10241b', '#4d3338', '#0d090b');
    ctx.fillStyle = bad ? '#ff5959' : '#4ef290';
    for (let x = 14; x < 144; x += 2) {
      const p = (x % 32) / 32;
      let y = 36;
      if (p > 0.25 && p < 0.35) y = 20;
      else if (bad && p >= 0.35 && p < 0.65) y = 43; // 下壁 ST 水平压低!
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.fillStyle = bad ? '#ff8a8a' : '#7af2b0';
    ctx.font = 'bold 8px monospace';
    ctx.fillText(id === 'ev_sun_3' ? 'ST DEPRESS -0.25mV!' : id === 'ev_shen_1' ? 'REST HR 118 BPM!' : 'SINUS ECG OK', 16, 22);
  } else if (id === 'ev_xu_2' || id === 'ev_w_2') {
    // 许晴反甲/匙状甲 OR 王建军红肿第一跖趾关节痛风特写！
    if (id === 'ev_w_2') {
      pxBox(ctx, 14, 14, 62, 40, '#f0c8a8', '#ffe0c7', '#c49574');
      // 滚烫发红肿胀第一跖趾关节 + 黄色痛风尿酸结晶像素点
      ctx.fillStyle = '#d93838'; ctx.fillRect(46, 22, 24, 22);
      ctx.fillStyle = '#ff6b6b'; ctx.fillRect(50, 26, 16, 14);
      ctx.fillStyle = '#ffe066'; ctx.fillRect(54, 30, 2, 2); ctx.fillRect(60, 34, 2, 2); ctx.fillRect(56, 36, 2, 2);
      ctx.fillStyle = '#ff7878'; ctx.font = 'bold 8px monospace';
      ctx.fillText('1st MTP GOUT', 84, 28);
      ctx.fillText('RED & HOT!!', 84, 42);
    } else {
      // 苍白手指 + 凹陷匙状甲像素特写
      pxBox(ctx, 14, 18, 60, 30, '#f5e2d5', '#fff5ee', '#cfb8a8');
      ctx.fillStyle = '#d9cfc7'; ctx.fillRect(48, 22, 20, 14);
      ctx.fillStyle = '#8c7e75'; ctx.fillRect(52, 26, 12, 6); // 凹陷匙状阴影
      ctx.fillStyle = '#ff8a8a'; ctx.font = 'bold 8px monospace';
      ctx.fillText('SPOON NAIL', 82, 28);
      ctx.fillText('IRON DEF!!', 82, 42);
    }
  } else {
    // 检验化验单（Hb 72 / TSH <0.01 / UA 624 / 饮食记录）
    pxBox(ctx, 12, 10, 62, 48, '#faf5eb', '#ffffff', '#cfc4b2');
    ctx.fillStyle = '#225946'; ctx.fillRect(15, 13, 56, 7);
    ctx.fillStyle = '#5c5247'; ctx.fillRect(17, 25, 42, 2); ctx.fillRect(17, 31, 36, 2);
    ctx.fillStyle = '#d92b2b'; ctx.fillRect(17, 38, 48, 12);
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 8px monospace';
    const tag = id === 'ev_xu_3' ? 'Hb 72!!' : id === 'ev_shen_3' ? 'TSH<.01' : id === 'ev_w_3' ? 'UA 624!' : 'CLUE!!';
    ctx.fillText(tag, 20, 47);
    ctx.fillStyle = ev.abnormal ? '#ff8a8a' : '#7af2b0';
    ctx.fillText('LAB EVIDENCE', 82, 28);
    ctx.fillStyle = '#f5efe2';
    ctx.fillText(tag, 82, 44);
  }
}

// =========================================================================
// v1.5 交互式像素胸腔穿刺定位图（240×132 胸廓解剖 + 肺复张动画！）
// =========================================================================
export function renderThoracentesisCanvas(canvas, state = 'aim', progress = 0) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width;  // 240
  const H = canvas.height; // 132
  ctx.imageSmoothingEnabled = false;

  ctx.fillStyle = '#14111c';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#1f192b';
  for (let x = 0; x < W; x += 12) ctx.fillRect(x, 0, 1, H);
  for (let y = 0; y < H; y += 12) ctx.fillRect(0, y, W, 1);

  // 像素人体胸廓轮廓
  pxBox(ctx, 42, 14, 156, 108, '#2d263b', '#453b59', '#1b1626');
  // 锁骨与胸骨（白色像素骨性标志！）
  ctx.fillStyle = '#f2ece0';
  ctx.fillRect(54, 24, 58, 4); ctx.fillRect(128, 24, 58, 4); // 左右锁骨
  ctx.fillRect(116, 24, 8, 72); // 胸骨正中

  // 患者右侧（屏幕左）正常粉红肺
  pxBox(ctx, 54, 34, 54, 68, '#b56e78', '#d6909a', '#804850');
  // 患者左侧（屏幕右）张力性气胸高压暗腔 + 塌陷肺随 progress 复张！
  ctx.fillStyle = '#0e121a'; ctx.fillRect(132, 34, 54, 68);
  const expand = state === 'venting' ? Math.round(progress * 26) : 0;
  pxBox(ctx, 134, 54 - Math.round(expand * 0.6), 22 + expand, 32 + expand, '#c77984', '#e69ea8', '#874c55');

  // 心脏轮廓（偏左侧第3-5肋间禁区）
  pxBox(ctx, 118, 56, 26, 30, '#8c2b34', '#bd4650', '#59181e');
  // 肋骨像素横条
  ctx.fillStyle = 'rgba(242, 236, 224, 0.35)';
  [36, 52, 68, 84].forEach((ry) => {
    ctx.fillRect(52, ry, 58, 2);
    ctx.fillRect(130, ry, 58, 2);
  });

  // 标注文字
  ctx.fillStyle = '#a8d5e5'; ctx.font = 'bold 8px monospace';
  ctx.fillText('R (NORMAL)', 54, 114);
  ctx.fillStyle = state === 'venting' ? '#52f298' : '#ff7878';
  ctx.fillText(state === 'venting' ? 'L (RE-EXPANDED!)' : 'L (PNEUMOTHORAX!)', 124, 114);

  // 穿刺排气动画（锁骨中线第 2 肋间进针 + 气泡喷涌！）
  if (state === 'venting') {
    ctx.fillStyle = '#ffe066';
    ctx.fillRect(156, 38, 36, 3);
    ctx.fillStyle = '#75e6ff';
    const shift = Math.floor(progress * 36) % 16;
    ctx.fillRect(194 + shift, 35, 3, 3);
    ctx.fillRect(198 + shift, 41, 3, 3);
    ctx.fillRect(204 + shift, 37, 2, 2);
  }
}

