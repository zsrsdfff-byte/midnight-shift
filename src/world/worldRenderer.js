import { SCENES, VIEW_W, VIEW_H } from './scenes.js';
import { drawSoulKnightChar, drawPixelExclamation } from './characterSprites.js';
import {
  drawPixelClinicRoom,
  drawPixelERRoom,
  drawPixelWardRoom,
  drawPixelStreetBoulevard,
} from './sceneArt.js';

// v0.9 320×180 纯正《元气骑士》像素大世界渲染器 + 2.5D 深度排序 + 脚底烟尘 + 高清像素风 DOM 浮标层
export class WorldRenderer {
  constructor(canvas, gameState, clinicalEngine, onInteract) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.overlayEl = document.getElementById('world-ui-layer');
    this.gameState = gameState;
    this.clinicalEngine = clinicalEngine;
    this.onInteract = onInteract;

    // 独立 320×180 原生像素离屏画布，保证 100% 锐利整数像素点阵
    this.pixelCanvas = document.createElement('canvas');
    this.pixelCanvas.width = VIEW_W;
    this.pixelCanvas.height = VIEW_H;
    this.pctx = this.pixelCanvas.getContext('2d');
    this.pctx.imageSmoothingEnabled = false;

    this.player = {
      x: 88,
      y: 132,
      facing: 1,
      speed: 78,
      walkTimer: 0,
      moving: false,
      target: null,
    };

    this.cameraX = 0;
    this.keys = new Set();
    this.nearestHotspot = null;
    this.time = 0;
    this.dusts = [];

    this.cars = [
      { x: 60, y: 146, vx: 38, color: '#d4a346', dir: 1 },
      { x: 380, y: 164, vx: -44, color: '#537b96', dir: -1 },
      { x: 240, y: 146, vx: 32, color: '#ded6c8', dir: 1 },
    ];

    this.pedestrians = [
      { x: 180, y: 124, vx: 16, style: 'ped1' },
      { x: 390, y: 114, vx: -14, style: 'ped2' },
      { x: 280, y: 130, vx: 13, style: 'ped3' },
    ];

    this.scale = 1;
    this.offsetX = 0;
    this.offsetY = 0;
    this.lastOverlaySignature = '';

    this.bindInputs();
    this.handleResize();
  }

  isStreetHeimlichActive() {
    return (
      this.gameState.scene === 'street' &&
      this.gameState.day === 2 &&
      !this.gameState.flags.streetHeimlichDone &&
      (this.gameState.flags.day2AteNoodle || this.gameState.flags.day2VisitedCafe)
    );
  }

  bindInputs() {
    window.addEventListener('resize', () => this.handleResize());
    window.addEventListener('orientationchange', () => setTimeout(() => this.handleResize(), 120));

    window.addEventListener('keydown', (e) => {
      const k = e.key.toLowerCase();
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
        this.keys.add(k);
        this.player.target = null;
      }
      if ((k === 'e' || k === ' ') && this.canControlWorld()) {
        if (this.nearestHotspot) {
          e.preventDefault();
          this.onInteract(this.nearestHotspot.id);
        }
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.key.toLowerCase());
    });

    this.canvas.addEventListener('click', (e) => {
      if (!this.canControlWorld()) return;
      const rect = this.canvas.getBoundingClientRect();
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;
      const wx = (sx - this.offsetX) / this.scale + this.cameraX;
      const wy = (sy - this.offsetY) / this.scale;

      const scene = SCENES[this.gameState.scene];
      const hitR = window.innerWidth <= 768 || window.innerHeight <= 520 ? 38 : 28;
      for (const h of scene.interactables) {
        if (h.id === 'er_bed_2' && !this.clinicalEngine.beds[1].arrived) continue;
        if (h.id === 'street_heimlich' && !this.isStreetHeimlichActive()) continue;
        if (
          Math.hypot(wx - h.x, wy - h.y) <= hitR ||
          Math.hypot(wx - h.promptX, wy - h.promptY) <= hitR
        ) {
          const dist = Math.hypot(this.player.x - h.x, this.player.y - h.y);
          if (dist <= h.radius + 14) {
            this.onInteract(h.id);
          } else {
            this.player.target = { x: h.x, y: h.y, interactId: h.id };
          }
          return;
        }
      }
      this.player.target = { x: wx, y: wy, interactId: null };
    });
  }

  canControlWorld() {
    if (!this.gameState.started) return false;
    const overlays = document.querySelectorAll('.modal-backdrop:not(.hidden), #dialogue-overlay:not(.hidden)');
    return overlays.length === 0;
  }

  handleResize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    this.canvas.width = Math.floor(vw * dpr);
    this.canvas.height = Math.floor(vh * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.ctx.imageSmoothingEnabled = false;

    const hudEl = document.getElementById('top-hud');
    const isNarrow = vw <= 960 || vh <= 520;
    const hudH = hudEl && !hudEl.classList.contains('hidden') ? hudEl.offsetHeight : 0;
    const topReserve = hudH > 0 ? hudH + 4 : isNarrow ? 42 : 56;
    const bottomReserve = isNarrow ? 6 : 34;
    const padX = vw <= 640 || vh <= 520 ? 6 : 24;
    const availW = Math.max(240, vw - padX);
    const availH = Math.max(140, vh - topReserve - bottomReserve);
    this.scale = Math.max(0.85, Math.min(availW / VIEW_W, availH / VIEW_H));
    this.offsetX = Math.floor((vw - VIEW_W * this.scale) / 2);
    this.offsetY = Math.floor(topReserve + (availH - VIEW_H * this.scale) / 2);
  }

  worldToScreen(wx, wy) {
    return {
      sx: Math.round(this.offsetX + (wx - this.cameraX) * this.scale),
      sy: Math.round(this.offsetY + wy * this.scale),
    };
  }

  setScene(sceneId, customSpawn = null) {
    const s = SCENES[sceneId];
    if (!s) return;
    this.gameState.scene = sceneId;
    if (customSpawn) {
      // 兼容旧 640×380 传入坐标自动折算到 320×180 像素坐标系
      const sx = customSpawn.x > 140 ? customSpawn.x * 0.5 : customSpawn.x;
      const sy = customSpawn.y > 170 ? customSpawn.y * 0.48 : customSpawn.y;
      this.player.x = Math.max(s.bounds.minX, Math.min(s.bounds.maxX, sx));
      this.player.y = Math.max(s.bounds.minY, Math.min(s.bounds.maxY, sy));
    } else {
      this.player.x = s.spawn.x;
      this.player.y = s.spawn.y;
    }
    this.player.target = null;
    this.dusts = [];
    this.cameraX = Math.max(0, Math.min(s.width - VIEW_W, this.player.x - VIEW_W / 2));
    this.lastOverlaySignature = '';
    setTimeout(() => this.handleResize(), 40);
  }

  update(dt) {
    this.time += dt;
    this.updateAmbientLife(dt);

    const scene = SCENES[this.gameState.scene];
    if (scene.width > VIEW_W) {
      const targetCam = Math.max(0, Math.min(scene.width - VIEW_W, this.player.x - VIEW_W / 2));
      this.cameraX += (targetCam - this.cameraX) * Math.min(1, dt * 8);
    } else {
      this.cameraX = 0;
    }

    if (!this.canControlWorld()) {
      this.player.moving = false;
      return;
    }

    let dx = 0;
    let dy = 0;
    if (this.keys.has('w') || this.keys.has('arrowup')) dy -= 1;
    if (this.keys.has('s') || this.keys.has('arrowdown')) dy += 1;
    if (this.keys.has('a') || this.keys.has('arrowleft')) dx -= 1;
    if (this.keys.has('d') || this.keys.has('arrowright')) dx += 1;

    if (dx === 0 && dy === 0 && this.player.target) {
      const vx = this.player.target.x - this.player.x;
      const vy = this.player.target.y - this.player.y;
      const dist = Math.hypot(vx, vy);
      if (dist > 3) {
        dx = vx / dist;
        dy = vy / dist;
      } else {
        const tid = this.player.target.interactId;
        this.player.target = null;
        if (tid) this.onInteract(tid);
      }
    }

    if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy);
      dx /= len;
      dy /= len;
      this.player.moving = true;
      this.player.walkTimer += dt * 12;
      if (dx !== 0) this.player.facing = dx > 0 ? 1 : -1;

      const speedBoost = this.gameState.buff ? 1.09 : 1.0;
      const nx = this.player.x + dx * this.player.speed * speedBoost * dt;
      const ny = this.player.y + dy * this.player.speed * speedBoost * dt;
      this.tryMove(nx, ny);

      if (Math.random() < 0.28) {
        this.dusts.push({ x: this.player.x - this.player.facing * 4, y: this.player.y - 1, life: 0.34, size: 2 });
      }
    } else {
      this.player.moving = false;
      this.player.walkTimer = 0;
    }

    let best = null;
    let bestDist = Infinity;
    for (const h of scene.interactables) {
      if (h.id === 'er_bed_2' && !this.clinicalEngine.beds[1].arrived) continue;
      if (h.id === 'street_heimlich' && !this.isStreetHeimlichActive()) continue;
      const dist = Math.hypot(this.player.x - h.x, this.player.y - h.y);
      if (dist <= h.radius && dist < bestDist) {
        best = h;
        bestDist = dist;
      }
    }
    this.nearestHotspot = best;
  }

  tryMove(nx, ny) {
    const scene = SCENES[this.gameState.scene];
    const b = scene.bounds;
    const clampedX = Math.max(b.minX, Math.min(b.maxX, nx));
    const clampedY = Math.max(b.minY, Math.min(b.maxY, ny));

    const collides = (px, py) =>
      scene.obstacles.some(
        (o) => px > o.x - 5 && px < o.x + o.w + 5 && py > o.y - 3 && py < o.y + o.h + 4
      );

    if (!collides(clampedX, this.player.y)) this.player.x = clampedX;
    if (!collides(this.player.x, clampedY)) this.player.y = clampedY;
  }

  updateAmbientLife(dt) {
    for (let i = this.dusts.length - 1; i >= 0; i--) {
      this.dusts[i].life -= dt;
      this.dusts[i].y -= dt * 8;
      if (this.dusts[i].life <= 0) this.dusts.splice(i, 1);
    }
    for (const car of this.cars) {
      car.x += car.vx * dt;
      if (car.dir > 0 && car.x > 570) car.x = -34;
      if (car.dir < 0 && car.x < -36) car.x = 568;
    }
    for (const ped of this.pedestrians) {
      ped.x += ped.vx * dt;
      if (ped.x > 500 || ped.x < 75) ped.vx *= -1;
    }
  }

  render() {
    const pctx = this.pctx;
    pctx.imageSmoothingEnabled = false;
    pctx.save();
    pctx.translate(-Math.round(this.cameraX), 0);

    const npcsToTag = [];
    const actors = [];

    if (this.gameState.scene === 'er') {
      const exitReady =
        (this.gameState.day === 1 && !!this.gameState.flags.day1Outcome) ||
        (this.gameState.day === 4 && !!this.gameState.flags.day4Outcome);
      drawPixelERRoom(pctx, this.time, this.clinicalEngine.beds[0], this.clinicalEngine.beds[1], exitReady);

      actors.push({ x: 66, y: 102, style: 'senior_zhou', facing: 1 });
      npcsToTag.push({ x: 66, y: 80, text: '周铭 · 二线主治' });
    } else if (this.gameState.scene === 'clinic') {
      const isDay6 = this.gameState.day === 6;
      const doneInDay = isDay6
        ? this.gameState.flags.clinicCasesDone.filter((id) => id.includes('sun') || id.includes('shen') || id.includes('wang')).length
        : this.gameState.flags.clinicCasesDone.filter((id) => id.includes('lin') || id.includes('zhang') || id.includes('xu')).length;
      drawPixelClinicRoom(pctx, this.time, doneInDay >= 3);

      if (!isDay6 && doneInDay === 0) {
        actors.push({ x: 150, y: 112, style: 'lin_auntie', facing: -1 });
        npcsToTag.push({ x: 150, y: 90, text: '林阿姨（候诊中）' });
      } else if (!isDay6 && doneInDay === 1) {
        actors.push({ x: 150, y: 112, style: 'zhang_coder', facing: -1 });
        npcsToTag.push({ x: 150, y: 90, text: '张浩（候诊中）' });
      } else if (!isDay6 && doneInDay === 2) {
        actors.push({ x: 150, y: 112, style: 'su_casual', facing: -1 });
        npcsToTag.push({ x: 150, y: 90, text: '许晴（候诊中）' });
      } else if (isDay6 && doneInDay === 0) {
        actors.push({ x: 150, y: 112, style: 'sun_uncle', facing: -1 });
        npcsToTag.push({ x: 150, y: 90, text: '孙大伯（候诊中）' });
      } else if (isDay6 && doneInDay === 1) {
        actors.push({ x: 150, y: 112, style: 'shen_jia', facing: -1 });
        npcsToTag.push({ x: 150, y: 90, text: '沈佳（候诊中）' });
      } else if (isDay6 && doneInDay === 2) {
        actors.push({ x: 150, y: 112, style: 'sun_uncle', facing: -1 });
        npcsToTag.push({ x: 150, y: 90, text: '王建军（候诊中）' });
      }
    } else if (this.gameState.scene === 'ward') {
      const isDay6Ward = this.gameState.day === 6;
      const alive = isDay6Ward
        ? this.gameState.flags.day4Bed1Outcome === 'saved'
        : this.gameState.flags.day1Outcome === 'saved';
      const ready = isDay6Ward ? this.gameState.flags.day6WardVisited : this.gameState.flags.day3WardVisited;
      drawPixelWardRoom(pctx, this.time, alive, isDay6Ward, ready);

      if (!alive) {
        actors.push({ x: 206, y: 108, style: 'senior_zhou', facing: -1 });
        npcsToTag.push({ x: 206, y: 86, text: '周铭 · 二线主治' });
      }
    } else {
      const isDawn = this.gameState.timeOfDay === 'dawn';
      drawPixelStreetBoulevard(pctx, this.time, isDawn, this.gameState.decorItems, this.cars);

      for (const ped of this.pedestrians) {
        actors.push({
          x: ped.x,
          y: ped.y,
          style: ped.style,
          facing: ped.vx > 0 ? 1 : -1,
          moving: true,
          walkTimer: this.time * 9 + ped.x * 0.2,
        });
      }

      if (this.gameState.day === 2 && this.gameState.flags.bed2Outcome === 'saved' && !this.gameState.flags.day2SuReunionDone) {
        actors.push({ x: 244, y: 122, style: 'su_casual', facing: -1 });
        npcsToTag.push({ x: 244, y: 99, text: '苏晚晴（康复出院）' });
      }
      if (this.isStreetHeimlichActive()) {
        const shake = Math.sin(this.time * 18) * 1.5;
        actors.push({ x: 320 + shake, y: 124, style: 'rider_ajie', facing: 1 });
        pctx.strokeStyle = '#ff4d4d';
        pctx.lineWidth = 1;
        pctx.strokeRect(311, 106, 18, 22);
        npcsToTag.push({ x: 320, y: 100, text: '阿杰（卡喉窒息!）' });
      }
      if (this.gameState.day === 5 && this.gameState.flags.day4Bed2Outcome === 'saved' && !this.gameState.flags.day5StudentReunionDone) {
        actors.push({ x: 162, y: 122, style: 'zhou_student', facing: -1 });
        npcsToTag.push({ x: 162, y: 99, text: '周小宇（已清醒出院）' });
      }
      if (
        this.gameState.day === 3 &&
        this.gameState.phase === 'day3_evening' &&
        this.gameState.flags.day1Outcome === 'saved' &&
        !this.gameState.flags.day3StreetReunionDone
      ) {
        actors.push({ x: 162, y: 122, style: 'chen_daughter', facing: -1 });
        npcsToTag.push({ x: 162, y: 99, text: '陈雨（提着保温汤盒）' });
      }
    }

    // 脚底像素烟尘
    for (const d of this.dusts) {
      pctx.fillStyle = `rgba(245, 240, 230, ${d.life * 1.8})`;
      pctx.fillRect(Math.round(d.x), Math.round(d.y), d.size, d.size);
    }

    // 加入主角并按 Y 坐标进行 2.5D 深度排序
    const inHospital = this.gameState.scene !== 'street';
    actors.push({
      x: this.player.x,
      y: this.player.y,
      style: inHospital ? 'player_coat' : 'player_casual',
      facing: this.player.facing,
      moving: this.player.moving,
      walkTimer: this.player.walkTimer,
      isPlayer: true,
    });
    actors.sort((a, b) => a.y - b.y);

    for (const a of actors) {
      drawSoulKnightChar(pctx, a.x, a.y, this.time, a.style, {
        facing: a.facing,
        moving: a.moving,
        walkTimer: a.walkTimer,
      });
    }

    // 靠近可交互目标时的像素感叹号
    if (this.nearestHotspot) {
      drawPixelExclamation(
        pctx,
        this.nearestHotspot.x,
        this.nearestHotspot.y - 20,
        this.time,
        this.nearestHotspot.type === 'emergency' ? '#ff5252' : '#ffe066'
      );
    }

    // 像素点击地面引导方框
    if (this.player.target) {
      const r = 3 + Math.round(Math.sin(this.time * 10));
      pctx.strokeStyle = '#ffe082';
      pctx.lineWidth = 1;
      pctx.strokeRect(
        Math.round(this.player.target.x - r),
        Math.round(this.player.target.y - r),
        r * 2,
        r * 2
      );
    }

    pctx.restore();

    // 将 320×180 像素离屏画布以最近邻无模糊放大渲染到主屏
    const ctx = this.ctx;
    ctx.fillStyle = '#14111a';
    ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(
      this.pixelCanvas,
      0, 0, VIEW_W, VIEW_H,
      this.offsetX, this.offsetY, Math.round(VIEW_W * this.scale), Math.round(VIEW_H * this.scale)
    );

    this.syncDOMOverlays(npcsToTag);
  }

  syncDOMOverlays(npcsToTag) {
    if (!this.overlayEl) return;
    if (!this.canControlWorld()) {
      if (this.overlayEl.innerHTML !== '') this.overlayEl.innerHTML = '';
      return;
    }

    const scene = SCENES[this.gameState.scene];
    const items = [];

    if (scene.plaque) {
      let text = scene.plaque.text;
      if (this.gameState.scene === 'ward' && this.gameState.day === 6) {
        text = '神经内科 · 卒中单元病房';
      }
      const p = this.worldToScreen(scene.plaque.x, scene.plaque.y);
      items.push(`<div class="world-plaque ${scene.plaque.cls}" style="left:${p.sx}px;top:${p.sy}px;">${text}</div>`);
    }

    for (const npc of npcsToTag) {
      const p = this.worldToScreen(npc.x, npc.y);
      if (p.sx < -80 || p.sx > window.innerWidth + 80) continue;
      items.push(`<div class="world-npc-tag" style="left:${p.sx}px;top:${p.sy}px;">${npc.text}</div>`);
    }

    for (const h of scene.interactables) {
      if (h.id === 'er_bed_2' && !this.clinicalEngine.beds[1].arrived) continue;
      if (h.id === 'street_heimlich' && !this.isStreetHeimlichActive()) continue;

      let label = h.label;
      if (h.id === 'er_bed_1') label = `1 号床 · ${this.clinicalEngine.beds[0].caseData.patient.shortName}`;
      if (h.id === 'er_bed_2') label = `2 号床 · ${this.clinicalEngine.beds[1].caseData.patient.shortName}（新入）`;
      if (h.id === 'ward_bed_12') label = this.gameState.day === 6 ? '查房探望 · 卒中床赵大爷' : '查房探望 · 12床老陈';
      if (h.id === 'clinic_exit_to_ward') label = this.gameState.day === 6 ? '前往神经内科病房查房' : '前往心内科病房查房';
      if (h.id === 'clinic_desk') {
        const isD6 = this.gameState.day === 6;
        const done = isD6
          ? this.gameState.flags.clinicCasesDone.filter((id) => id.includes('sun') || id.includes('shen') || id.includes('wang')).length
          : this.gameState.flags.clinicCasesDone.filter((id) => id.includes('lin') || id.includes('zhang') || id.includes('xu')).length;
        label = !isD6
          ? done === 0 ? '接诊 1 号门诊 · 林阿姨' : done === 1 ? '接诊 2 号门诊 · 张浩' : done === 2 ? '接诊 3 号门诊 · 许晴' : '上午门诊已诊毕'
          : done === 0 ? '接诊 1 号门诊 · 孙大伯' : done === 1 ? '接诊 2 号门诊 · 沈佳' : done === 2 ? '接诊 3 号门诊 · 王建军' : '周六门诊已诊毕';
      }

      const p = this.worldToScreen(h.promptX, h.promptY);
      if (p.sx < -120 || p.sx > window.innerWidth + 120) continue;
      const isNear = this.nearestHotspot && this.nearestHotspot.id === h.id;
      const cls = `world-prompt ${h.type === 'emergency' ? 'emergency' : isNear ? 'near' : ''}`;
      const keyBadge = isNear ? '<span class="prompt-key">E / 点击</span>' : '';
      items.push(`<div class="${cls}" style="left:${p.sx}px;top:${p.sy}px;">${keyBadge}${label}</div>`);
    }

    if (this.gameState.scene === 'street') {
      if (this.cameraX < 180) {
        items.push('<div class="world-nav-hint right">向右漫步：阿强烧烤 / 安和公寓 →</div>');
      }
      if (this.cameraX > 40) {
        items.push('<div class="world-nav-hint left">← 市一院 / 老周面馆</div>');
      }
    }

    const html = items.join('');
    if (html !== this.lastOverlaySignature) {
      this.lastOverlaySignature = html;
      this.overlayEl.innerHTML = html;
    }
  }
}
