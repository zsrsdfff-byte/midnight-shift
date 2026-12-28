// v1.0 像素风实时医疗监护仪波形（步进像素点阵 CRT 渲染，与全游戏像素视觉 100% 统一！）
export class MonitorCanvasRenderer {
  constructor(mainCanvas, defibCanvas, cprCanvas, reportCanvas) {
    this.mainCanvas = mainCanvas;
    this.mainCtx = mainCanvas.getContext('2d');
    this.defibCanvas = defibCanvas;
    this.defibCtx = defibCanvas.getContext('2d');
    this.cprCanvas = cprCanvas;
    this.cprCtx = cprCanvas.getContext('2d');
    this.reportCanvas = reportCanvas;
    this.reportCtx = reportCanvas.getContext('2d');

    this.phase = 0;
    this.cprPhase = 0;
    this.defibPhase = 0;
    this.reportDrawn = false;
  }

  sampleStemiECG(t) {
    const p = t % 1;
    if (p > 0.12 && p < 0.22) return -Math.sin(((p - 0.12) / 0.1) * Math.PI) * 5;
    if (p >= 0.28 && p < 0.31) return 6;
    if (p >= 0.31 && p < 0.355) return -Math.sin(((p - 0.31) / 0.045) * Math.PI) * 28;
    if (p >= 0.355 && p < 0.58) {
      const k = (p - 0.355) / 0.225;
      return -12 - Math.sin(k * Math.PI) * 7;
    }
    if (p >= 0.58 && p < 0.68) return -12 * (1 - (p - 0.58) / 0.1);
    return 0;
  }

  sampleSinusTachyECG(t) {
    const p = t % 1;
    if (p > 0.1 && p < 0.2) return -Math.sin(((p - 0.1) / 0.1) * Math.PI) * 4.5;
    if (p >= 0.26 && p < 0.29) return 5;
    if (p >= 0.29 && p < 0.34) return -Math.sin(((p - 0.29) / 0.05) * Math.PI) * 26;
    if (p >= 0.34 && p < 0.38) return 7;
    if (p >= 0.5 && p < 0.66) return -Math.sin(((p - 0.5) / 0.16) * Math.PI) * 7.5;
    return 0;
  }

  sampleVF(x, time) {
    return (
      Math.sin(x * 0.23 + time * 14) * 11 +
      Math.sin(x * 0.41 - time * 19) * 8 +
      Math.cos(x * 0.13 + time * 11) * 6
    );
  }

  samplePleth(t) {
    const p = t % 1;
    if (p < 0.25) return -Math.sin((p / 0.25) * Math.PI) * 16;
    if (p < 0.55) return -Math.sin(((p - 0.25) / 0.3) * Math.PI) * 7;
    return 0;
  }

  // 以 2×2 步进像素点绘制折线，呈现纯粹的复古像素 CRT 波形
  drawPixelWave(ctx, w, step, color, sampleFn) {
    ctx.fillStyle = color;
    let prevY = null;
    for (let x = 0; x < w; x += step) {
      const y = Math.round(sampleFn(x) / step) * step;
      if (prevY === null) {
        ctx.fillRect(x, y, step, step);
      } else {
        const minY = Math.min(prevY, y);
        const maxY = Math.max(prevY, y);
        for (let py = minY; py <= maxY; py += step) {
          ctx.fillRect(x, py, step, step);
        }
      }
      prevY = y;
    }
  }

  drawCRTGrid(ctx, w, h) {
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#090e0c';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(72, 199, 116, 0.09)';
    for (let x = 0; x < w; x += 16) ctx.fillRect(x, 0, 1, h);
    for (let y = 0; y < h; y += 16) ctx.fillRect(0, y, w, 1);
    // 复古像素 CRT 水平扫描暗纹
    ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
    for (let y = 0; y < h; y += 4) ctx.fillRect(0, y, w, 1);
  }

  renderMain(dt, engine) {
    const ctx = this.mainCtx;
    const w = this.mainCanvas.width;
    const h = this.mainCanvas.height;
    const bed = engine.getActiveBed();

    const hr = Math.max(55, bed.vitals.hr || 100);
    const isVF = bed.crisisState === 'defib_needed' || bed.crisisState === 'cpr_needed';
    const isStemiBed = bed.caseData.trueDiagnosisId === 'stemi';
    this.phase += dt * (isVF ? 1.8 : hr / 60);

    this.drawCRTGrid(ctx, w, h);

    ctx.font = 'bold 10px monospace';
    ctx.fillStyle = isVF ? '#ff6b6b' : '#52eb8c';
    const leadLabel = isVF ? 'II  [⚠ 室颤 VF ALARM]' : 'II  ECG · 25mm/s';
    ctx.fillText(leadLabel, 8, 14);
    ctx.fillStyle = '#56d4e8';
    ctx.fillText('PLETH  SpO₂', 8, 92);

    const ecgBaseY = 54;
    this.drawPixelWave(ctx, w, 2, isVF ? '#ff5959' : '#42e67c', (x) => {
      const cyclePos = x / (isStemiBed ? 92 : 76) - this.phase;
      const norm = ((cyclePos % 1) + 1) % 1;
      const yVal = isVF
        ? this.sampleVF(x, this.phase)
        : isStemiBed
        ? this.sampleStemiECG(norm)
        : this.sampleSinusTachyECG(norm);
      return ecgBaseY + yVal;
    });

    const plethBaseY = 118;
    this.drawPixelWave(ctx, w, 2, '#56d4e8', (x) => {
      const cyclePos = x / (isStemiBed ? 92 : 76) - this.phase + 0.18;
      const norm = ((cyclePos % 1) + 1) % 1;
      const yVal = isVF ? Math.sin(x * 0.2 + this.phase * 8) * 1.5 : this.samplePleth(norm);
      return plethBaseY + yVal;
    });
  }

  render12LeadReport() {
    if (this.reportDrawn) return;
    this.reportDrawn = true;
    const ctx = this.reportCtx;
    const w = this.reportCanvas.width;
    const h = this.reportCanvas.height;
    ctx.imageSmoothingEnabled = false;

    ctx.fillStyle = '#fbf0ed';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(204, 118, 112, 0.25)';
    for (let x = 0; x < w; x += 12) ctx.fillRect(x, 0, 1, h);
    for (let y = 0; y < h; y += 12) ctx.fillRect(0, y, w, 1);

    const baseY = 48;
    this.drawPixelWave(ctx, w, 2, '#8a1818', (x) => {
      const norm = (x % 78) / 78;
      return baseY + this.sampleStemiECG(norm) * 0.9;
    });

    ctx.fillStyle = '#8c1d1d';
    ctx.font = 'bold 10px monospace';
    ctx.fillText('V2 / V3 导联 · ST段弓背抬高 +0.4mV', 8, 14);
  }

  renderDefibWave(dt) {
    const ctx = this.defibCtx;
    const w = this.defibCanvas.width;
    const h = this.defibCanvas.height;
    this.defibPhase += dt * 2.4;
    this.drawCRTGrid(ctx, w, h);
    const midY = h * 0.54;
    this.drawPixelWave(ctx, w, 2, '#ff5959', (x) => midY + this.sampleVF(x, this.defibPhase));
  }

  renderCPRWave(dt, progressRatio) {
    const ctx = this.cprCtx;
    const w = this.cprCanvas.width;
    const h = this.cprCanvas.height;
    this.cprPhase += dt * 2.1;
    this.drawCRTGrid(ctx, w, h);
    const midY = h * 0.56;
    const col = progressRatio > 0.65 ? '#42e67c' : '#ff5959';
    this.drawPixelWave(ctx, w, 2, col, (x) => {
      const norm = (((x / 88) - this.cprPhase) % 1 + 1) % 1;
      const vf = this.sampleVF(x, this.cprPhase);
      const organized = this.sampleStemiECG(norm);
      const blend = Math.min(1, progressRatio);
      return midY + vf * (1 - blend * 0.85) + organized * (blend * 0.85);
    });
  }
}
