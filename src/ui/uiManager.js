import { HANDBOOK_SECTIONS } from '../data/handbook.js';
import { SHOPS_DATA } from '../data/shops.js';
import { OUTPATIENT_CASES, UNIVERSAL_ER_TOOLKIT, DIFFERENTIAL_DIAGNOSES, WARD_ROUNDS_CASES } from '../data/cases.js';
import { RESIDENT_SKILLS } from '../data/skills.js';
import { getDynamicShopGreeting } from '../data/events.js';
import { renderPortraitSVG } from '../world/portraits.js';
import { pxIcon } from './pixelIcons.js';
import { ClinicalVisualRenderer, renderClinicEvidenceVisual, renderThoracentesisCanvas } from './clinicalVisuals.js';
import { sound } from '../engine/audio.js';

// v0.2 医疗与生活界面管理器（双床工作站 / 200J 电除颤 / CPR / 门诊问诊侦探 / 手册 / 对话 / 店铺）
export class UIManager {
  constructor(gameState, clinicalEngine, monitorRenderer, callbacks) {
    this.gameState = gameState;
    this.engine = clinicalEngine;
    this.monitorRenderer = monitorRenderer;
    this.cb = callbacks;

    this.activeHandbookTab = HANDBOOK_SECTIONS[0].id;
    this.dialogueQueue = [];
    this.dialogueIndex = 0;
    this.onDialogueComplete = null;

    // 除颤小游戏状态
    this.defibActive = false;
    this.defibCharge = 0;
    this.defibCharging = false;
    this.defibCleared = false;

    // CPR 小游戏状态
    this.cprActive = false;
    this.cprCursor = 0.5;
    this.cprDir = 1;
    this.cprSpeed = 1.65;
    this.cprProgress = 0;
    this.cprTarget = 8;
    this.cprTimeLeft = 22.0;
    this.cprCooldown = 0;

    // 门诊“问诊侦探”状态
    this.clinicCase = null;
    this.clinicTrust = 45;
    this.clinicAsked = new Set();
    this.clinicClues = [];
    this.clinicMessages = [];
    this.clinicSubmitted = false;

    // 街头海姆立克急救状态
    this.heimlichActive = false;
    this.heimlichStage = 1;
    this.heimlichHits = 0;
    this.heimlichTarget = 5;
    this.heimlichTimeLeft = 15.0;

    // 胸腔穿刺排气减压定位小游戏状态
    this.thoraActive = false;
    this.thoraState = 'aim';
    this.thoraProgress = 0;

    // 门诊物证放大镜当前高亮条目
    this.clinicActiveEvidence = null;

    // 16-bit 像素临床操作与试剂可视化器
    this.visuals = new ClinicalVisualRenderer(
      document.getElementById('er-visual-canvas'),
      document.getElementById('er-visual-caption'),
      document.getElementById('er-visual-badge')
    );

    this.bindUIEvents();
    this.renderHandbookTabs();
    this.refreshTitleSaveButton();
  }

  refreshTitleSaveButton() {
    const save = this.gameState.peekSave();
    const btn = document.getElementById('btn-continue-save');
    const resetBtn = document.getElementById('btn-reset-save');
    if (save && btn) {
      const phaseLabels = {
        er_shift: 'Day 1 急诊夜班A',
        day2_rest: 'Day 2 补休',
        day3_clinic: 'Day 3 上午门诊',
        day3_ward: 'Day 3 下午心内病房',
        day3_evening: 'Day 3 傍晚霓虹街',
        day4_er: 'Day 4 急诊夜班B',
        day5_rest: 'Day 5 补休',
        day6_clinic: 'Day 6 周六门诊',
        day6_ward: 'Day 6 神内病房',
        day7_sunday: 'Day 7 周日全休',
      };
      const wk = save.week > 1 ? `第${save.week}周 · ` : '';
      btn.textContent = `继续存档（${wk}${phaseLabels[save.phase] || 'Day ' + save.day}）`;
      btn.classList.remove('hidden');
      if (resetBtn) resetBtn.classList.remove('hidden');
    } else {
      if (btn) btn.classList.add('hidden');
      if (resetBtn) resetBtn.classList.add('hidden');
    }
  }

  bindUIEvents() {
    document.getElementById('btn-start-game').addEventListener('click', () => {
      sound.playWarmChord();
      this.cb.onStartGame();
    });

    const disBtn = document.getElementById('btn-start-dissection');
    if (disBtn) {
      disBtn.addEventListener('click', () => {
        sound.playCrisisAlarm();
        if (this.cb.onStartDissection) this.cb.onStartDissection();
      });
    }

    const rndBtn = document.getElementById('btn-start-random');
    if (rndBtn) {
      rndBtn.addEventListener('click', () => {
        sound.playWarmChord();
        if (this.cb.onStartRandom) this.cb.onStartRandom();
      });
    }

    const tutBtn = document.getElementById('btn-start-tutorial');
    if (tutBtn) {
      tutBtn.addEventListener('click', () => {
        sound.playWarmChord();
        if (this.cb.onStartTutorial) this.cb.onStartTutorial();
      });
    }

    ['btn-skip-tutorial-world', 'btn-skip-tutorial-er'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('click', () => {
          sound.playClick('good');
          if (this.cb.onSkipTutorial) this.cb.onSkipTutorial();
        });
      }
    });

    document.getElementById('btn-continue-save').addEventListener('click', () => {
      sound.playWarmChord();
      this.cb.onContinueSave();
    });

    const resetSaveBtn = document.getElementById('btn-reset-save');
    if (resetSaveBtn) {
      resetSaveBtn.addEventListener('click', () => {
        this.gameState.clearSave();
        this.refreshTitleSaveButton();
        sound.playClick('warn');
        this.showToast('本地浏览器存档已清空，可重新开启新七日值班！', 'info');
      });
    }

    document.querySelectorAll('.thora-opt').forEach((btn) => {
      btn.addEventListener('click', () => this.handleThoracentesisSite(btn.dataset.site));
    });

    // 移动端 3 标签页切换（急诊 / 门诊 / 病房）
    document.querySelectorAll('.mobile-tab-bar').forEach((bar) => {
      const modalId = bar.dataset.modal;
      bar.querySelectorAll('.mobile-tab-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          sound.playClick();
          this.setMobileTab(modalId, Number(btn.dataset.tab));
        });
      });
    });

    const mobileCrisisJump = document.getElementById('btn-mobile-crisis-jump');
    if (mobileCrisisJump) {
      mobileCrisisJump.addEventListener('click', () => {
        const bed = this.engine.getActiveBed();
        if (bed.crisisState === 'defib_needed') this.startDefibMiniGame();
        else if (bed.crisisState === 'cpr_needed') this.startCPRMiniGame();
      });
    }

    document.getElementById('btn-save-hud').addEventListener('click', () => {
      const ok = this.gameState.saveToStorage();
      sound.playClick('good');
      this.showToast(ok ? '💾 进度已自动保存到本地浏览器！' : '存档失败，请检查浏览器存储权限', ok ? 'success' : 'warn');
    });

    document.querySelectorAll('.heimlich-opt').forEach((btn) => {
      btn.addEventListener('click', () => this.handleHeimlichChoice(btn.dataset.opt));
    });
    document.getElementById('btn-heimlich-thrust').addEventListener('click', () => this.handleHeimlichThrust());

    document.getElementById('btn-mute').addEventListener('click', (e) => {
      const muted = sound.toggleMute();
      e.currentTarget.textContent = muted ? '🔇' : '🔊';
    });

    document.getElementById('btn-bgm').addEventListener('click', (e) => {
      const bgmOff = sound.toggleBgm();
      e.currentTarget.textContent = bgmOff ? '🎵×' : '🎵';
      this.showToast(bgmOff ? '已关闭场景氛围背景音乐' : '🎵 已开启场景动态氛围音乐', 'info');
    });

    document.getElementById('btn-skills-hud').addEventListener('click', () => this.openSkillsModal());
    document.getElementById('btn-skills-close').addEventListener('click', () => this.closeSkillsModal());

    const jBtn = document.getElementById('btn-journal-hud');
    if (jBtn) jBtn.addEventListener('click', () => this.openJournalModal());
    const jClose = document.getElementById('btn-journal-close');
    if (jClose) jClose.addEventListener('click', () => this.closeJournalModal());

    document.getElementById('btn-handbook-hud').addEventListener('click', () => this.openHandbook());
    document.getElementById('btn-er-handbook').addEventListener('click', () => this.openHandbook());
    document.getElementById('btn-clinic-handbook').addEventListener('click', () => this.openHandbook());
    document.getElementById('btn-handbook-close').addEventListener('click', () => this.closeHandbook());

    document.getElementById('btn-er-close').addEventListener('click', () => this.closeERModal());
    document.getElementById('btn-clinic-close').addEventListener('click', () => this.closeClinicModal());
    const wardClose = document.getElementById('btn-ward-close');
    if (wardClose) wardClose.addEventListener('click', () => this.closeWardModal());

    // 室颤危急按钮：先电除颤，再 CPR！
    document.getElementById('btn-launch-crisis').addEventListener('click', () => {
      const bed = this.engine.getActiveBed();
      if (bed.crisisState === 'defib_needed') this.startDefibMiniGame();
      else if (bed.crisisState === 'cpr_needed') this.startCPRMiniGame();
    });

    // 除颤仪步骤按钮
    document.getElementById('btn-defib-charge').addEventListener('click', () => {
      if (this.defibCharging || this.defibCharge >= 100) return;
      this.defibCharging = true;
      sound.playDefibCharge();
      document.getElementById('btn-defib-charge').disabled = true;
    });

    document.getElementById('btn-defib-clear').addEventListener('click', () => {
      if (this.defibCharge < 100) return;
      this.defibCleared = true;
      sound.playClick('good');
      document.getElementById('defib-s2-badge').classList.add('done');
      document.getElementById('btn-defib-clear').textContent = '✅ 已全员清场';
      document.getElementById('btn-defib-clear').disabled = true;
      const shockBtn = document.getElementById('btn-defib-shock');
      shockBtn.disabled = false;
      shockBtn.classList.add('btn-pulse');
    });

    document.getElementById('btn-defib-shock').addEventListener('click', () => {
      if (!this.defibCleared || this.defibCharge < 100) return;
      this.finishDefib();
    });

    document.getElementById('btn-cpr-press').addEventListener('click', () => this.handleCPRPress());
    document.getElementById('btn-shop-close').addEventListener('click', () => this.closeShopModal());

    document.querySelector('.dialogue-box').addEventListener('click', (e) => {
      if (e.target.closest('.choice-btn')) return;
      this.advanceDialogue();
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!document.getElementById('handbook-modal').classList.contains('hidden')) {
          this.closeHandbook();
        } else if (!document.getElementById('journal-modal').classList.contains('hidden')) {
          this.closeJournalModal();
        } else if (!document.getElementById('skills-modal').classList.contains('hidden')) {
          this.closeSkillsModal();
        } else if (!document.getElementById('shop-modal').classList.contains('hidden')) {
          this.closeShopModal();
        } else if (!document.getElementById('ward-modal').classList.contains('hidden')) {
          this.closeWardModal();
        } else if (!document.getElementById('clinic-modal').classList.contains('hidden')) {
          this.closeClinicModal();
        } else if (this.thoraActive && this.thoraState === 'aim') {
          this.thoraActive = false;
          document.getElementById('thoracentesis-modal').classList.add('hidden');
        } else if (
          !document.getElementById('er-modal').classList.contains('hidden') &&
          !this.cprActive &&
          !this.defibActive &&
          !this.thoraActive
        ) {
          this.closeERModal();
        }
      } else if (e.key === ' ') {
        if (this.cprActive) {
          e.preventDefault();
          this.handleCPRPress();
        } else if (this.heimlichActive && this.heimlichStage === 2) {
          e.preventDefault();
          this.handleHeimlichThrust();
        } else if (!document.getElementById('dialogue-overlay').classList.contains('hidden')) {
          const choices = document.getElementById('dialogue-choices');
          if (choices.children.length === 0) {
            e.preventDefault();
            this.advanceDialogue();
          }
        }
      }
    });
  }

  // ===== HUD & Toast =====
  refreshHUD() {
    const hud = document.getElementById('top-hud');
    const bar = document.getElementById('controls-bar');
    if (!this.gameState.started) {
      hud.classList.add('hidden');
      bar.classList.add('hidden');
      return;
    }
    hud.classList.remove('hidden');
    bar.classList.remove('hidden');

    const badge = this.gameState.getDayBadge();
    const badgeEl = document.getElementById('hud-day-badge');
    badgeEl.textContent = badge.text;
    badgeEl.className = `day-badge ${badge.cls}`;

    const clockText =
      (this.gameState.day === 1 || this.gameState.day === 4) && this.engine.active
        ? this.engine.formatClock()
        : this.gameState.clockText;
    document.getElementById('hud-clock').textContent = clockText;
    document.getElementById('hud-location').textContent = this.gameState.getLocationName();
    document.getElementById('hud-objective-text').textContent = this.gameState.getObjectiveText();

    document.getElementById('hud-stamina-bar').style.width = `${this.gameState.stamina}%`;
    document.getElementById('hud-stamina-val').textContent = this.gameState.stamina;
    document.getElementById('hud-stress-bar').style.width = `${this.gameState.stress}%`;
    document.getElementById('hud-stress-val').textContent = this.gameState.stress;
    document.getElementById('hud-money').textContent = `¥ ${this.gameState.money}`;
    const skillBtn = document.getElementById('btn-skills-hud');
    if (skillBtn) skillBtn.textContent = `技能 ${this.gameState.xp}XP`;

    const buffEl = document.getElementById('buff-pill');
    if (this.gameState.buff) {
      buffEl.textContent = `✨ ${this.gameState.buff}`;
      buffEl.classList.remove('hidden');
    } else {
      buffEl.classList.add('hidden');
    }

    const vig = document.getElementById('fatigue-vignette');
    if (vig) vig.classList.toggle('active', this.gameState.stress >= 75);
  }

  showToast(message, tone = 'info') {
    const container = document.getElementById('toast-container');
    while (container.children.length >= 2) {
      container.firstElementChild.remove();
    }
    const div = document.createElement('div');
    div.className = `toast ${tone}`;
    div.textContent = message;
    container.appendChild(div);
    setTimeout(() => {
      div.style.opacity = '0';
      div.style.transition = 'opacity 0.25s ease';
      setTimeout(() => div.remove(), 260);
    }, 3400);
  }

  playTransition(dayLabel, title, sub, onMidpoint) {
    const curtain = document.getElementById('transition-curtain');
    document.getElementById('curtain-day').textContent = dayLabel;
    document.getElementById('curtain-title').textContent = title;
    document.getElementById('curtain-sub').textContent = sub;
    curtain.classList.remove('hidden');

    setTimeout(() => {
      if (onMidpoint) onMidpoint();
    }, 650);

    setTimeout(() => {
      curtain.classList.add('hidden');
    }, 2200);
  }

  // ===== Dual-Bed ER Workstation =====
  isERModalOpen() {
    return !document.getElementById('er-modal').classList.contains('hidden');
  }

  setMobileTab(modalId, tabIdx) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    modal.querySelectorAll('.mobile-tab-btn').forEach((btn) => {
      const active = Number(btn.dataset.tab) === tabIdx;
      btn.classList.toggle('active', active);
      if (active) btn.classList.remove('has-new');
    });
    modal.querySelectorAll('[data-mobile-tab]').forEach((col) => {
      col.classList.toggle('mobile-tab-active', Number(col.dataset.mobileTab) === tabIdx);
    });
    if (modalId === 'er-modal') this.updateTutorialGuides();
  }

  openERModal(bedIndex = null) {
    if (bedIndex !== null) {
      this.engine.selectBed(bedIndex);
    }
    document.getElementById('er-modal').classList.remove('hidden');
    this.setMobileTab('er-modal', 1);
    if (this.visuals) this.visuals.resetToPatientState(this.engine.getActiveBed());
    this.renderBedTabs();
    this.renderEROrders();
    this.refreshERPanel();
  }

  closeERModal() {
    document.getElementById('er-modal').classList.add('hidden');
    this.updateTutorialGuides();
  }

  renderBedTabs() {
    const tabsEl = document.getElementById('er-bed-tabs');
    const arrivedBeds = this.engine.beds.filter((b) => b.arrived);

    // 仅当到达床位数量变化时才重建 DOM，彻底避免每秒刷新吞掉鼠标点击！
    if (tabsEl.children.length !== arrivedBeds.length) {
      tabsEl.innerHTML = '';
      this.engine.beds.forEach((bed, idx) => {
        if (!bed.arrived) return;
        const btn = document.createElement('button');
        btn.dataset.bedIdx = String(idx);
        btn.innerHTML = `<span class="bed-tab-name">#${bed.caseData.bedNum} ${bed.caseData.patient.shortName}</span><span class="bed-tab-pill"></span>`;
        btn.addEventListener('click', () => {
          if (this.engine.selectBed(idx)) {
            sound.playClick();
            this.updateBedTabsInPlace();
            this.renderEROrders();
            this.refreshERPanel();
          }
        });
        tabsEl.appendChild(btn);
      });
    }
    this.updateBedTabsInPlace();
  }

  updateBedTabsInPlace() {
    const tabsEl = document.getElementById('er-bed-tabs');
    Array.from(tabsEl.children).forEach((btn) => {
      const idx = Number(btn.dataset.bedIdx);
      const bed = this.engine.beds[idx];
      if (!bed) return;

      const isActive = idx === this.engine.activeBedIndex;
      const isUrgent =
        !bed.resolved &&
        (bed.crisisState === 'defib_needed' ||
          bed.crisisState === 'cpr_needed' ||
          bed.vitals.stability < 42);

      let cls = 'bed-tab-btn';
      if (isActive) cls += ' active';
      if (isUrgent) cls += ' urgent';
      else if (bed.resolved) cls += ' resolved';

      let pill = `稳 ${Math.round(bed.vitals.stability)}%`;
      if (bed.crisisState === 'defib_needed') pill = '⚡ 室颤除颤!';
      else if (bed.crisisState === 'cpr_needed') pill = '💓 急需CPR!';
      else if (bed.outcome === 'saved') pill = '✅ 已救回';
      else if (bed.outcome === 'deceased') pill = '✖ 已离世';

      if (btn.className !== cls) btn.className = cls;
      const pillEl = btn.querySelector('.bed-tab-pill');
      if (pillEl && pillEl.textContent !== pill) pillEl.textContent = pill;
    });
  }

  renderEROrders() {
    const bed = this.engine.getActiveBed();

    // 0. 渲染第一步：床旁亲手物理查体工具条（听诊器 / 双侧血压 / 瞳孔视诊 / 指尖血糖）
    const examBox = document.getElementById('er-bedside-exams');
    if (examBox) {
      const exams = bed.caseData.bedsideExams || {};
      const keys = Object.keys(exams);
      const prog = document.getElementById('er-exam-progress');
      if (prog) prog.textContent = `${bed.completedExams.size} / ${keys.length}`;
      examBox.innerHTML = '';
      for (const k of keys) {
        const ex = exams[k];
        const done = bed.completedExams.has(k);
        const btn = document.createElement('button');
        btn.className = `bedside-exam-btn ${done ? (ex.abnormal ? 'critical' : 'done') : ''}`;
        btn.dataset.examKey = k;
        btn.innerHTML = `${done ? pxIcon('check') : pxIcon(ex.icon || 'steth')}<span>${ex.label}</span>`;
        btn.disabled = bed.resolved || done;
        btn.addEventListener('click', () => {
          const res = this.engine.performBedsideExam(k);
          this.showToast(res.msg, res.tone || 'info');
          if (res.visualEvent && this.visuals) {
            this.visuals.trigger(res.visualEvent.mode, res.visualEvent);
          }
          this.renderEROrders();
          this.refreshERPanel();
        });
        examBox.appendChild(btn);
      }
    }

    // 1. 渲染患者自主鉴别诊断签章按钮区（彻底告别系统剧透病名！）
    const dxBox = document.getElementById('er-dx-buttons');
    const dxLabel = document.getElementById('dx-locked-label');
    if (dxBox) {
      dxBox.innerHTML = '';
      const locked = bed.lockedDiagnosisId;
      dxLabel.textContent = locked ? '已签章锁定' : '未签章';
      dxLabel.className = `dx-stamp-sub ${locked ? 'locked' : ''}`;

      for (const dx of DIFFERENTIAL_DIAGNOSES) {
        const btn = document.createElement('button');
        const isLockedThis = locked === dx.id;
        btn.className = `er-dx-btn ${isLockedThis ? 'locked-correct' : ''}`;
        btn.dataset.dxId = dx.id;
        btn.textContent = isLockedThis ? `✓ ${dx.label}` : dx.label;
        btn.disabled = bed.resolved || !!locked;
        btn.addEventListener('click', () => {
          const res = this.engine.submitBedDiagnosis(dx.id);
          this.showToast(res.msg, res.tone || 'info');
          this.renderEROrders();
          this.refreshERPanel();
        });
        dxBox.appendChild(btn);
      }
    }

    // 2. 渲染全急诊通用的临床工具箱与常备药柜（两床完全共享同一套工具！）
    const container = document.getElementById('orders-container');
    container.innerHTML = '';

    for (const cat of UNIVERSAL_ER_TOOLKIT) {
      const catEl = document.createElement('div');
      catEl.className = 'order-cat';
      catEl.innerHTML = `<div class="order-cat-title">${cat.title}</div>`;
      const grid = document.createElement('div');
      grid.className = 'order-grid';

      for (const item of cat.items) {
        const done = bed.completedActions.has(item.id);
        const pend = bed.pendingOrders.get(item.id);
        const repeatable = ['u_senior', 'disp_pci', 'disp_cardiac_surg', 'disp_stroke_unit', 'disp_observe'].includes(item.id);
        const btn = document.createElement('button');
        btn.className = 'order-btn';
        btn.dataset.actionId = item.id;
        if (pend) btn.classList.add('pending');
        else if (done && !repeatable) btn.classList.add('done');
        if (
          (item.id === 'disp_pci' && bed.crisisState === 'rosc_done') ||
          (item.id === 'disp_observe' && bed.completedActions.has('drug_epi_im')) ||
          (item.id === 'disp_cardiac_surg' && bed.completedActions.has('drug_esmolol') && bed.completedActions.has('u_cta'))
        ) {
          btn.classList.add('highlight');
        }

        const statusText = bed.resolved
          ? '已结案'
          : pend
          ? `出片中 ${Math.ceil(pend.remaining)}s`
          : done && !repeatable
          ? '已执行'
          : item.id.startsWith('disp_')
          ? '转归'
          : item.waitSec
          ? `${item.waitSec}s`
          : '执行';

        const pendBar = pend
          ? `<div class="pending-bar-track"><div class="pending-bar-fill" style="width:${Math.round(((pend.total - pend.remaining) / pend.total) * 100)}%"></div></div>`
          : '';

        btn.innerHTML = `
          <div class="order-btn-top">
            <span>${item.name}</span>
            <span class="order-status">${statusText}</span>
          </div>
          <div class="order-btn-sub">${item.sub}</div>
          ${pendBar}
        `;
        btn.disabled = bed.resolved || !!pend || (done && !repeatable);
        btn.addEventListener('click', () => {
          // 张力性气胸胸腔穿刺排气：触发交互式像素解剖定位实操小游戏！
          if (
            item.id === 'proc_thoracentesis' &&
            bed.caseData.trueDiagnosisId === 'tension_pneumo' &&
            !bed.completedActions.has('proc_thoracentesis')
          ) {
            this.startThoracentesisMiniGame();
            return;
          }
          const res = this.engine.executeOrder(item.id);
          this.showToast(res.msg, res.tone || 'info');
          if (res.visualEvent && this.visuals) {
            this.visuals.trigger(res.visualEvent.mode, res.visualEvent);
          }
          this.renderBedTabs();
          this.renderEROrders();
          this.refreshERPanel();
          if (this.engine.finished) {
            this.cb.onERShiftAllResolved();
          }
        });
        grid.appendChild(btn);
      }

      catEl.appendChild(grid);
      container.appendChild(catEl);
    }
  }

  refreshERPanel() {
    const bed = this.engine.getActiveBed();
    const p = bed.caseData.patient;
    const v = bed.vitals;
    const isVF = bed.crisisState === 'defib_needed' || bed.crisisState === 'cpr_needed';

    document.getElementById('er-patient-title').textContent = `${p.name}（${p.sex}，${p.age}岁）· ${p.blindHeader}`;
    document.getElementById('er-chief-complaint').textContent = p.chiefComplaint;
    const pSlot = document.getElementById('er-portrait-slot');
    const pMood = bed.outcome === 'saved' ? 'relieved' : 'pain';
    const pKey = `${p.portraitId}:${pMood}`;
    if (pSlot.dataset.portraitKey !== pKey) {
      pSlot.dataset.portraitKey = pKey;
      pSlot.innerHTML = renderPortraitSVG(p.portraitId, pMood);
    }

    document.getElementById('v-hr').textContent = isVF ? 'VF!' : Math.round(v.hr);
    document.getElementById('v-bp').textContent = isVF ? '---/--' : `${Math.round(v.sbp)}/${Math.round(v.dbp)}`;
    document.getElementById('v-spo2').textContent = Math.round(v.spo2);
    document.getElementById('v-rr').textContent = isVF ? '0' : Math.round(v.rr);
    document.getElementById('v-conscious').textContent =
      bed.outcome === 'saved' ? '已安全转运/留观结案' : v.consciousness;

    // 同步刷新手机端顶部迷你生命体征条与室颤快捷抢救键
    const mvHr = document.getElementById('mv-hr');
    if (mvHr) {
      mvHr.textContent = isVF ? 'VF!' : Math.round(v.hr);
      document.getElementById('mv-bp').textContent = isVF ? '--/--' : `${Math.round(v.sbp)}/${Math.round(v.dbp)}`;
      document.getElementById('mv-spo2').textContent = `${Math.round(v.spo2)}%`;
      document.getElementById('mv-stab').textContent = `${Math.round(v.stability)}%`;
      const jumpBtn = document.getElementById('btn-mobile-crisis-jump');
      if (jumpBtn) {
        const showJump = !bed.resolved && (bed.crisisState === 'defib_needed' || bed.crisisState === 'cpr_needed');
        jumpBtn.classList.toggle('hidden', !showJump);
        if (showJump) {
          jumpBtn.textContent = bed.crisisState === 'defib_needed' ? '⚡ 200J除颤!' : '💓 开始CPR!';
        }
      }
    }

    const cards = document.querySelectorAll('.vital-card');
    cards[0].classList.toggle('abnormal', isVF || v.hr > 115);
    cards[1].classList.toggle('abnormal', isVF || v.sbp < 95);
    cards[2].classList.toggle('abnormal', v.spo2 < 94);
    cards[3].classList.toggle('abnormal', isVF || v.rr > 24);

    const stab = Math.round(v.stability);
    document.getElementById('v-stability-pct').textContent = `${stab}%`;
    document.getElementById('v-stability-fill').style.width = `${stab}%`;

    const alarmBadge = document.getElementById('monitor-alarm-badge');
    if (bed.outcome === 'saved') {
      alarmBadge.textContent = '已结案';
      alarmBadge.className = 'alarm-badge normal';
    } else if (isVF) {
      alarmBadge.textContent = `室颤 ${Math.ceil(bed.crisisCountdown)}s`;
      alarmBadge.className = 'alarm-badge critical';
    } else if (v.sbp < 95 || stab < 48) {
      alarmBadge.textContent = '体征预警';
      alarmBadge.className = 'alarm-badge warn';
    } else {
      alarmBadge.textContent = '监护中';
      alarmBadge.className = 'alarm-badge normal';
    }

    const crisisBox = document.getElementById('crisis-alert-box');
    const crisisBtn = document.getElementById('btn-launch-crisis');
    if (bed.crisisState === 'defib_needed' && !bed.resolved) {
      crisisBox.classList.remove('hidden');
      document.getElementById('crisis-alert-title').textContent = '危急值：室颤 / 突发心搏骤停';
      document.getElementById('crisis-alert-desc').textContent = '患者意识丧失呈室颤波形！立即执行 200J 非同步电除颤！';
      crisisBtn.textContent = '立即非同步电除颤（200J）';
    } else if (bed.crisisState === 'cpr_needed' && !bed.resolved) {
      crisisBox.classList.remove('hidden');
      document.getElementById('crisis-alert-title').textContent = '除颤完成 · 立即衔接 CPR';
      document.getElementById('crisis-alert-desc').textContent = '立即实施 100–120 次/分高质量胸外按压恢复自主循环！';
      crisisBtn.textContent = '立即开始紧急 CPR 抢救';
    } else {
      crisisBox.classList.add('hidden');
    }

    const dxTag = document.getElementById('emr-dx-status');
    if (bed.lockedDiagnosisId) {
      const dxObj = DIFFERENTIAL_DIAGNOSES.find((d) => d.id === bed.lockedDiagnosisId);
      dxTag.textContent = `已定诊：${dxObj ? dxObj.label : ''}`;
      dxTag.className = 'emr-tag confirmed';
    } else {
      dxTag.textContent = '诊断未锁定';
      dxTag.className = 'emr-tag';
    }

    const ecgBox = document.getElementById('ecg-report-box');
    if (bed.caseData.hasEcgReport && bed.ecgReportUnlocked) {
      ecgBox.classList.remove('hidden');
      this.monitorRenderer.render12LeadReport();
    } else {
      ecgBox.classList.add('hidden');
    }

    const clueBox = document.getElementById('emr-clues-list');
    if (bed.clues.length === 0) {
      clueBox.innerHTML = '<div class="clue-empty">尚未开展问诊或检查。请从右侧通用工具箱自主选择检查项目排查病因。</div>';
    } else {
      clueBox.innerHTML = bed.clues
        .map((c) => `<div class="clue-item ${c.abnormal ? 'abnormal' : ''}">${c.text}</div>`)
        .join('');
    }

    const logBox = document.getElementById('emr-log-list');
    logBox.innerHTML = bed.logs
      .map((l) => `<div class="log-entry ${l.tone}"><span class="log-time">[${l.time}]</span>${l.text}</div>`)
      .join('');

    // 原位刷新正在读条中的检验/CT 按钮进度条（不重建 DOM，绝不吞点击！）
    if (bed.pendingOrders.size > 0) {
      bed.pendingOrders.forEach((pend, actId) => {
        const btn = document.querySelector(`#orders-container .order-btn[data-action-id="${actId}"]`);
        if (btn) {
          const st = btn.querySelector('.order-status');
          if (st) st.textContent = `出片中 ${Math.ceil(pend.remaining)}s`;
          const fill = btn.querySelector('.pending-bar-fill');
          if (fill) fill.style.width = `${Math.min(100, Math.round(((pend.total - pend.remaining) / pend.total) * 100))}%`;
        }
      });
    }

    const slowBadge = document.querySelector('.slowmo-badge');
    if (slowBadge) {
      slowBadge.textContent = this.gameState.hasSkill('focus_mastery')
        ? '急诊神眼减速 9%'
        : '临床专注减速 15%';
    }

    // 30秒轻引导条：仅在非教程模式的首周首日 1 号床未结案时柔和提示三步临床流
    const onbBar = document.getElementById('er-onboarding-bar');
    if (onbBar) {
      const showOnb =
        !this.engine.isTutorial() &&
        this.gameState.week === 1 &&
        this.gameState.day === 1 &&
        this.engine.activeBedIndex === 0 &&
        !bed.resolved;
      onbBar.classList.toggle('hidden', !showOnb);
      if (showOnb) {
        const s1 = document.getElementById('onb-s1');
        const s2 = document.getElementById('onb-s2');
        const s3 = document.getElementById('onb-s3');
        const examDone = bed.completedExams.size >= 1;
        const dxDone = !!bed.lockedDiagnosisId;
        if (s1) s1.className = `onb-step ${examDone ? 'done' : 'active'}`;
        if (s2) s2.className = `onb-step ${dxDone ? 'done' : examDone ? 'active' : ''}`;
        if (s3) s3.className = `onb-step ${dxDone ? 'active' : ''}`;
      }
    }

    this.updateTutorialGuides();
    this.renderBedTabs();
  }

  // ===== Live Interactive Tutorial Banner & Pulsing Target Highlighter =====
  updateTutorialGuides() {
    const worldBanner = document.getElementById('tutorial-world-banner');
    const erBanner = document.getElementById('er-tutorial-banner');
    document.querySelectorAll('.tut-highlight').forEach((el) => el.classList.remove('tut-highlight'));

    const inTut = this.gameState.started && this.engine.isTutorial() && !this.engine.finished;
    if (!inTut) {
      if (worldBanner) worldBanner.classList.add('hidden');
      if (erBanner) erBanner.classList.add('hidden');
      return;
    }

    const erOpen = this.isERModalOpen();
    if (worldBanner) worldBanner.classList.toggle('hidden', erOpen);
    if (erBanner) erBanner.classList.toggle('hidden', !erOpen);
    if (!erOpen) return;

    const bed = this.engine.getActiveBed();
    const pill = document.getElementById('er-tut-step-pill');
    const text = document.getElementById('er-tut-step-text');
    const tab1 = document.querySelector('#er-mobile-tabs button[data-tab="1"]');
    const tab2 = document.querySelector('#er-mobile-tabs button[data-tab="2"]');

    if (bed.completedExams.size === 0) {
      if (pill) pill.textContent = '教程 2/5 · 查体';
      if (text) text.textContent = '点击下方高亮的【听诊器·气道与双肺】亲手查体，先听后判不盲开药！';
      const el = document.querySelector('#er-bedside-exams .bedside-exam-btn[data-exam-key="auscultation"]');
      if (el) el.classList.add('tut-highlight');
      if (tab1 && !tab1.classList.contains('active')) tab1.classList.add('tut-highlight');
    } else if (!bed.lockedDiagnosisId) {
      if (pill) pill.textContent = '教程 3/5 · 定诊';
      if (text) text.textContent = '听见哮鸣音且有过敏线索！点击高亮的【严重过敏性休克】自主签章锁定诊断！';
      const el = document.querySelector('#er-dx-buttons .er-dx-btn[data-dx-id="anaphylaxis"]');
      if (el) el.classList.add('tut-highlight');
      if (tab1 && !tab1.classList.contains('active')) tab1.classList.add('tut-highlight');
    } else if (!bed.completedActions.has('drug_epi_im')) {
      if (pill) pill.textContent = '教程 4/5 · 用药';
      if (text) text.textContent = '定诊精准！在【药柜·转归】点击高亮的【肌注肾上腺素（0.5mg IM）】对因抢救！';
      const el = document.querySelector('#orders-container .order-btn[data-action-id="drug_epi_im"]');
      if (el) el.classList.add('tut-highlight');
      if (tab2 && !tab2.classList.contains('active')) tab2.classList.add('tut-highlight');
    } else if (!bed.resolved) {
      if (pill) pill.textContent = '教程 5/5 · 结案';
      if (text) text.textContent = '血压血氧已回升！点击【药柜·转归】底部高亮的【转急诊留观 / 康复出院】完成演练！';
      const el = document.querySelector('#orders-container .order-btn[data-action-id="disp_observe"]');
      if (el) el.classList.add('tut-highlight');
      if (tab2 && !tab2.classList.contains('active')) tab2.classList.add('tut-highlight');
    }
  }

  // ===== Interactive Pixel Thoracentesis Landmark Mini-Game =====
  startThoracentesisMiniGame() {
    this.thoraActive = true;
    this.thoraState = 'aim';
    this.thoraProgress = 0;

    const fb = document.getElementById('thoracentesis-feedback');
    if (fb) {
      fb.textContent = '请选择正确穿刺点（警惕心脏与健侧肺误伤！）';
      fb.style.color = '#ffe5b0';
    }
    document.querySelectorAll('.thora-opt').forEach((btn) => {
      btn.disabled = false;
      btn.style.opacity = '1';
    });
    renderThoracentesisCanvas(document.getElementById('thoracentesis-canvas'), 'aim', 0);
    document.getElementById('thoracentesis-modal').classList.remove('hidden');
    sound.playClick('warn');
  }

  handleThoracentesisSite(site) {
    if (!this.thoraActive || this.thoraState !== 'aim') return;
    const fb = document.getElementById('thoracentesis-feedback');
    const bed = this.engine.getActiveBed();

    if (site === 'left_2nd') {
      this.thoraState = 'venting';
      this.thoraProgress = 0;
      document.querySelectorAll('.thora-opt').forEach((btn) => (btn.disabled = true));
      if (fb) {
        fb.textContent = '定位精准！14G 粗针刺入左侧锁骨中线第 2 肋间——高压气体嘶嘶喷涌，左肺正在复张！';
        fb.style.color = '#7af2b0';
      }
      sound.playWarmChord();
      return;
    }

    sound.playCrisisAlarm();
    bed.vitals.stability = Math.max(15, bed.vitals.stability - 6);
    const errMap = {
      right_2nd: '危险误判！右侧是健侧好肺！若刺穿健侧将酿成双侧气胸致死——请重选左侧患侧！',
      heart_4th: '致命禁区！胸骨左侧第 4 肋间紧邻心脏与心包，绝对禁止穿刺减压！',
      liver_6th: '解剖误区！右侧第 6 肋间下缘逼近膈肌与肝脏实质，存在内脏大出血风险！',
    };
    if (fb) {
      fb.textContent = errMap[site] || '穿刺定位错误，请结合听诊左侧呼吸音消失重新定位！';
      fb.style.color = '#ff8a8a';
    }
    this.showToast('穿刺定位错误！生命稳定度 -6%，请重新选准左侧锁骨中线第 2 肋间！', 'danger');
  }

  updateThoracentesis(dt) {
    if (!this.thoraActive) return;
    const canvas = document.getElementById('thoracentesis-canvas');
    if (this.thoraState === 'venting') {
      this.thoraProgress = Math.min(1, this.thoraProgress + dt * 0.92);
      renderThoracentesisCanvas(canvas, 'venting', this.thoraProgress);
      if (this.thoraProgress >= 1) {
        this.finishThoracentesis();
      }
    }
  }

  finishThoracentesis() {
    this.thoraActive = false;
    document.getElementById('thoracentesis-modal').classList.add('hidden');
    const res = this.engine.executeOrder('proc_thoracentesis');
    this.showToast(res.msg, res.tone || 'success');
    if (res.visualEvent && this.visuals) {
      this.visuals.trigger(res.visualEvent.mode, res.visualEvent, 5.2);
    }
    this.renderBedTabs();
    this.renderEROrders();
    this.refreshERPanel();
    if (this.engine.finished) {
      this.cb.onERShiftAllResolved();
    }
  }

  // ===== Defibrillation Mini-Game =====
  startDefibMiniGame() {
    this.defibActive = true;
    this.defibCharge = 0;
    this.defibCharging = false;
    this.defibCleared = false;

    document.getElementById('defib-s1-badge').classList.remove('done');
    document.getElementById('defib-s2-badge').classList.remove('done');
    document.getElementById('defib-charge-fill').style.width = '0%';
    document.getElementById('defib-charge-label').textContent = '待充电 (0 / 200 J)';
    document.getElementById('btn-defib-charge').disabled = false;
    document.getElementById('btn-defib-clear').disabled = true;
    document.getElementById('btn-defib-clear').textContent = '✋ 全员清场确认';
    const shockBtn = document.getElementById('btn-defib-shock');
    shockBtn.disabled = true;
    shockBtn.classList.remove('btn-pulse');

    document.getElementById('defib-modal').classList.remove('hidden');
  }

  updateDefib(dt) {
    if (!this.defibActive) return;
    this.monitorRenderer.renderDefibWave(dt);

    if (this.defibCharging && this.defibCharge < 100) {
      this.defibCharge = Math.min(100, this.defibCharge + dt * 88);
      const joules = Math.round(this.defibCharge * 2);
      document.getElementById('defib-charge-fill').style.width = `${this.defibCharge}%`;
      document.getElementById('defib-charge-label').textContent =
        this.defibCharge >= 100 ? '✅ 充电就绪 (200 / 200 J)' : `充电中… (${joules} / 200 J)`;

      if (this.defibCharge >= 100) {
        this.defibCharging = false;
        document.getElementById('defib-s1-badge').classList.add('done');
        document.getElementById('btn-defib-clear').disabled = false;
      }
    }
  }

  finishDefib() {
    this.defibActive = false;
    document.getElementById('defib-modal').classList.add('hidden');
    this.engine.resolveDefib(true);
    this.refreshERPanel();
    this.showToast('⚡ 200J 除颤放电完成！无缝衔接高质量 CPR 按压！', 'warn');
    setTimeout(() => this.startCPRMiniGame(), 320);
  }

  // ===== CPR Rhythm Mini-Game =====
  startCPRMiniGame() {
    this.cprActive = true;
    this.cprCursor = 0.15;
    this.cprDir = 1;
    this.cprProgress = 0;
    this.cprTarget = 8;
    this.cprTimeLeft = 22.0;
    this.cprCooldown = 0;

    document.getElementById('cpr-modal').classList.remove('hidden');
    document.getElementById('cpr-feedback').textContent = '跟紧节奏！光标进入绿色区按 [空格] 或点击按钮！';
    this.updateCPRUI();
  }

  updateCPR(dt) {
    if (!this.cprActive) return;
    if (this.cprCooldown > 0) this.cprCooldown -= dt;

    this.cprCursor += this.cprDir * this.cprSpeed * dt;
    if (this.cprCursor >= 0.96) { this.cprCursor = 0.96; this.cprDir = -1; }
    else if (this.cprCursor <= 0.04) { this.cprCursor = 0.04; this.cprDir = 1; }

    this.cprTimeLeft -= dt;
    this.monitorRenderer.renderCPRWave(dt, this.cprProgress / this.cprTarget);
    this.updateCPRUI();

    if (this.cprTimeLeft <= 0) this.finishCPR(false);
  }

  handleCPRPress() {
    if (!this.cprActive || this.cprCooldown > 0) return;
    this.cprCooldown = 0.16;
    const dist = Math.abs(this.cprCursor - 0.5);
    const fb = document.getElementById('cpr-feedback');

    if (dist <= 0.095) {
      this.cprProgress = Math.min(this.cprTarget, this.cprProgress + 1.35);
      fb.textContent = '💚 完美按压深度与节律！（+1.35）';
      fb.style.color = '#6ee7b7';
      sound.playCPRHit('perfect');
    } else if (dist <= 0.19) {
      this.cprProgress = Math.min(this.cprTarget, this.cprProgress + 0.85);
      fb.textContent = '💛 节律良好！继续稳住！（+0.85）';
      fb.style.color = '#fde68a';
      sound.playCPRHit('ok');
    } else {
      this.cprProgress = Math.max(0, this.cprProgress - 0.3);
      fb.textContent = '⚠ 按压时机偏了，等光标进入绿色区！';
      fb.style.color = '#fca5a5';
      sound.playCPRHit('miss');
    }

    this.updateCPRUI();
    if (this.cprProgress >= this.cprTarget) this.finishCPR(true);
  }

  updateCPRUI() {
    document.getElementById('cpr-cursor').style.left = `${this.cprCursor * 100}%`;
    const pct = Math.min(100, (this.cprProgress / this.cprTarget) * 100);
    document.getElementById('cpr-rosc-fill').style.width = `${pct}%`;
    document.getElementById('cpr-rosc-text').textContent = `${this.cprProgress.toFixed(1)} / ${this.cprTarget} 有效按压`;
    document.getElementById('cpr-timer').textContent = `${Math.max(0, this.cprTimeLeft).toFixed(1)}s`;
  }

  finishCPR(success) {
    this.cprActive = false;
    document.getElementById('cpr-modal').classList.add('hidden');
    this.engine.resolveCPR(success);
    this.renderBedTabs();
    this.renderEROrders();
    this.refreshERPanel();

    if (success) {
      this.showToast('✅ 自主循环恢复（ROSC）！立即点击【启动胸痛中心 PCI 绿通】！', 'success');
    } else if (this.engine.finished) {
      this.cb.onERShiftAllResolved();
    } else {
      this.showToast('1号床抢救未能挽回……请强忍悲痛继续守住 2 号床！', 'danger');
    }
  }

  // ===== Resident Skill Tree Modal =====
  openSkillsModal() {
    sound.playClick();
    this.renderSkillsList();
    document.getElementById('skills-modal').classList.remove('hidden');
  }

  closeSkillsModal() {
    document.getElementById('skills-modal').classList.add('hidden');
  }

  renderSkillsList() {
    document.getElementById('skills-xp-summary').textContent =
      `当前可用临床经验：${this.gameState.xp} XP ｜ 已解锁 ${this.gameState.skills.length} / ${RESIDENT_SKILLS.length} 项临床专长`;
    const listEl = document.getElementById('skills-list');
    listEl.innerHTML = '';

    for (const sk of RESIDENT_SKILLS) {
      const owned = this.gameState.hasSkill(sk.id);
      const canBuy = !owned && this.gameState.xp >= sk.cost;
      const row = document.createElement('div');
      row.className = 'shop-item';
      row.innerHTML = `
        <div>
          <div class="shop-item-name">${sk.name}<span class="skill-tag">${sk.tag}</span></div>
          <div class="shop-item-desc">${sk.desc}</div>
        </div>
        <button class="${owned ? 'btn-paper' : 'btn-primary'} btn-sm" ${!canBuy ? 'disabled style="opacity:0.55;cursor:not-allowed;"' : ''}>
          ${owned ? '✓ 已掌握' : `${sk.cost} XP 解锁`}
        </button>
      `;
      row.querySelector('button').addEventListener('click', () => {
        if (this.gameState.unlockSkill(sk)) {
          sound.playWarmChord();
          this.showToast(`已掌握临床专长【${sk.name}】！`, 'success');
          this.refreshHUD();
          this.renderSkillsList();
        }
      });
      listEl.appendChild(row);
    }
  }

  // ===== Outpatient "问诊侦探 + 桌面物证 + 纸质处方签章" Modal =====
  openClinicCase(caseIndex) {
    const c = OUTPATIENT_CASES[caseIndex];
    if (!c) return;
    this.clinicCase = c;
    const bonusTrust = this.gameState.hasSkill('empathy_aura') ? 15 : 0;
    this.clinicTrust = Math.min(95, c.initialTrust + bonusTrust);
    this.clinicAsked = new Set();
    this.clinicInspectedEvidence = new Set();
    this.clinicSelectedDx = null;
    this.clinicSelectedRx = new Set();
    this.clinicClues = [];
    this.clinicActiveEvidence = null;
    this.clinicSubmitted = false;
    this.clinicMessages = [{ role: 'patient', text: `${c.name}：${c.chiefComplaint}` }];

    document.getElementById('clinic-patient-title').textContent = `${c.name}（${c.sex}，${c.age}岁 · ${c.occupation}）`;
    document.getElementById('clinic-result-box').classList.add('hidden');
    document.getElementById('clinic-modal').classList.remove('hidden');
    this.setMobileTab('clinic-modal', 1);
    renderClinicEvidenceVisual(
      document.getElementById('clinic-visual-canvas'),
      document.getElementById('clinic-visual-badge'),
      document.getElementById('clinic-visual-caption'),
      null
    );
    sound.playClick();
    this.renderClinicUI();
  }

  closeClinicModal() {
    document.getElementById('clinic-modal').classList.add('hidden');
  }

  renderClinicUI() {
    const c = this.clinicCase;
    if (!c) return;

    document.getElementById('clinic-portrait-slot').innerHTML = renderPortraitSVG(
      c.portraitId,
      this.clinicTrust >= c.hiddenClueThreshold ? 'relieved' : 'serious'
    );
    document.getElementById('clinic-trust-val').textContent = `${this.clinicTrust} / 100`;
    document.getElementById('clinic-trust-bar').style.width = `${this.clinicTrust}%`;
    document.getElementById('clinic-trust-hint').textContent =
      this.clinicTrust >= c.hiddenClueThreshold
        ? '✅ 患者已敞开心扉，现在可以深挖隐藏病史了！'
        : `需要信任度 ≥ ${c.hiddenClueThreshold} 才能撬出患者的隐瞒真相`;
    document.getElementById('clinic-progress-tag').textContent = `已采集 ${this.clinicClues.length} 条线索`;

    // 线索板
    const cluesEl = document.getElementById('clinic-clues-list');
    if (this.clinicClues.length === 0) {
      cluesEl.innerHTML = '<div class="clue-empty">先翻看桌上的药盒/检查单物证，再结合问诊收集客观线索。</div>';
    } else {
      cluesEl.innerHTML = this.clinicClues
        .map((cl) => `<div class="clue-item ${cl.abnormal ? 'abnormal' : ''}">${cl.text}</div>`)
        .join('');
    }

    // 桌面物证卡片（可点击翻开查看隐藏成分/指标！）
    const evEl = document.getElementById('clinic-evidence-list');
    if (evEl) {
      evEl.innerHTML = '';
      (c.deskEvidence || []).forEach((ev) => {
        const inspected = this.clinicInspectedEvidence.has(ev.id);
        const card = document.createElement('div');
        card.className = `evidence-card ${inspected ? (ev.abnormal ? 'abnormal' : 'inspected') : ''}`;
        card.innerHTML = `
          <div class="evidence-title">${pxIcon(ev.icon || 'chart')}<span>${ev.title}</span></div>
          <div class="evidence-detail">${inspected ? ev.detail : `${ev.preview}（点击翻看）`}</div>
        `;
        card.addEventListener('click', () => {
          this.clinicActiveEvidence = ev;
          renderClinicEvidenceVisual(
            document.getElementById('clinic-visual-canvas'),
            document.getElementById('clinic-visual-badge'),
            document.getElementById('clinic-visual-caption'),
            ev
          );
          const magTabBtn = document.getElementById('clinic-tab-btn-0');
          if (magTabBtn && !magTabBtn.classList.contains('active')) {
            magTabBtn.classList.add('has-new');
          }
          if (this.clinicSubmitted || inspected) {
            sound.playClick();
            return;
          }
          this.clinicInspectedEvidence.add(ev.id);
          this.clinicClues.push({ text: `【物证】${ev.title}：${ev.detail}`, abnormal: !!ev.abnormal });
          this.clinicMessages.push({ role: 'system', text: `你翻看了桌面物证【${ev.title}】：${ev.detail}` });
          if (ev.abnormal) {
            this.clinicTrust = Math.min(100, this.clinicTrust + 8);
            sound.playClick('warn');
            this.showToast(`发现关键物证线索：${ev.title}！`, 'warn');
          } else {
            sound.playClick('good');
          }
          this.renderClinicUI();
        });
        evEl.appendChild(card);
      });
    }

    // 对话流
    const chatEl = document.getElementById('clinic-chat-log');
    chatEl.innerHTML = this.clinicMessages
      .map((m) => `<div class="chat-bubble ${m.role}">${m.text}</div>`)
      .join('');
    chatEl.scrollTop = chatEl.scrollHeight;

    // 问诊选项
    const qEl = document.getElementById('clinic-questions-list');
    qEl.innerHTML = '';
    c.questions.forEach((q) => {
      const asked = this.clinicAsked.has(q.id);
      const locked = q.requiresTrust && this.clinicTrust < q.requiresTrust;
      const btn = document.createElement('button');
      btn.className = `clinic-q-btn ${locked && !asked ? 'secret-locked' : ''}`;
      btn.disabled = this.clinicSubmitted || asked;
      btn.innerHTML = asked
        ? `${pxIcon('check')}<span>${q.label}</span>`
        : locked
        ? `${pxIcon('lock')}<span>[需信任≥${q.requiresTrust}] ${q.label}</span>`
        : `<span>${q.label}</span>`;

      btn.addEventListener('click', () => {
        if (this.clinicSubmitted) return;
        this.clinicMessages.push({ role: 'doctor', text: `我：${q.label}` });

        if (q.requiresTrust && this.clinicTrust < q.requiresTrust) {
          sound.playClick('bad');
          this.clinicMessages.push({ role: 'patient', text: `${c.name}：${q.lowTrustReply}` });
          this.showToast('患者还有戒心！先翻看桌面物证或温和共情拉高信任度再来追问！', 'warn');
        } else {
          this.clinicAsked.add(q.id);
          if (q.trustDelta) this.clinicTrust = Math.min(100, this.clinicTrust + q.trustDelta);
          const replyText = q.highTrustReply || q.reply;
          this.clinicMessages.push({
            role: q.type === 'exam' ? 'system' : 'patient',
            text: q.type === 'exam' ? `${replyText} ${q.clue}` : `${c.name}：${replyText}`,
          });
          if (q.clue) this.clinicClues.push({ text: q.clue, abnormal: !!q.abnormal });
          sound.playClick('good');
        }
        this.renderClinicUI();
      });
      qEl.appendChild(btn);
    });

    // 右侧：第一步选诊断
    const dxEl = document.getElementById('clinic-dx-list');
    dxEl.innerHTML = '';
    c.diagnoses.forEach((dx) => {
      const isSelected = this.clinicSelectedDx && this.clinicSelectedDx.id === dx.id;
      const btn = document.createElement('button');
      btn.className = 'dx-card-btn';
      if (isSelected) {
        btn.style.borderColor = '#1e5945';
        btn.style.background = '#e5f2ec';
      }
      btn.disabled = this.clinicSubmitted;
      btn.innerHTML = `
        <div class="dx-card-title">${isSelected ? '✓ ' : ''}${dx.label}</div>
        <div class="dx-card-plan">思路：${dx.plan}</div>
      `;
      btn.addEventListener('click', () => {
        if (this.clinicClues.length < 2) {
          this.showToast('临床依据不足！请至少先翻看物证或问诊采集 2 条线索！', 'warn');
          return;
        }
        this.clinicSelectedDx = dx;
        sound.playClick('good');
        this.renderClinicUI();
      });
      dxEl.appendChild(btn);
    });

    // 右侧：第二步勾画纸质处方笺并加盖医师私章
    const rxLabel = document.getElementById('rx-selected-dx');
    const rxList = document.getElementById('clinic-rx-list');
    const stampBtn = document.getElementById('btn-clinic-stamp');
    if (rxLabel && rxList && stampBtn) {
      rxLabel.textContent = this.clinicSelectedDx ? `拟诊：${this.clinicSelectedDx.label.slice(0, 14)}…` : '请先点选上方诊断';
      rxList.innerHTML = '';
      (c.prescriptionItems || []).forEach((item) => {
        const label = document.createElement('label');
        label.className = 'rx-opt';
        const checked = this.clinicSelectedRx.has(item.id);
        label.innerHTML = `<input type="checkbox" ${checked ? 'checked' : ''} ${this.clinicSubmitted ? 'disabled' : ''} /><span>${item.text}</span>`;
        label.querySelector('input').addEventListener('change', (e) => {
          if (e.target.checked) this.clinicSelectedRx.add(item.id);
          else this.clinicSelectedRx.delete(item.id);
          stampBtn.disabled = this.clinicSubmitted || !this.clinicSelectedDx || this.clinicSelectedRx.size === 0;
        });
        rxList.appendChild(label);
      });
      stampBtn.disabled = this.clinicSubmitted || !this.clinicSelectedDx || this.clinicSelectedRx.size === 0;
      stampBtn.onclick = () => {
        if (!this.clinicSelectedDx || this.clinicSubmitted) return;
        this.submitClinicDiagnosis(this.clinicSelectedDx);
      };
    }
  }

  submitClinicDiagnosis(dx) {
    this.clinicSubmitted = true;
    const items = this.clinicCase.prescriptionItems || [];
    const pickedBadRx = items.some((it) => !it.correct && this.clinicSelectedRx.has(it.id));
    const pickedGoodCount = items.filter((it) => it.correct && this.clinicSelectedRx.has(it.id)).length;
    const rxPerfect = !pickedBadRx && pickedGoodCount >= 2;
    const overallSuccess = dx.correct && !pickedBadRx;

    const box = document.getElementById('clinic-result-box');
    box.className = `clinic-result-box ${overallSuccess ? 'correct' : 'wrong'}`;
    box.classList.remove('hidden');

    if (overallSuccess) {
      sound.playWarmChord();
      this.gameState.flags.clinicCorrectCount += 1;
      this.gameState.empathyScore += 2;
      this.gameState.applyStats({ stress: -6, money: rxPerfect ? 110 : 85, xp: rxPerfect ? 20 : 12 });
    } else {
      sound.playClick('bad');
      this.gameState.applyStats({ stress: 12, xp: 5 });
    }

    if (!this.gameState.flags.clinicCasesDone.includes(this.clinicCase.id)) {
      this.gameState.flags.clinicCasesDone.push(this.clinicCase.id);
    }
    this.refreshHUD();

    const isDay6 = this.gameState.day === 6;
    const dayGroupCases = OUTPATIENT_CASES.filter((c) => c.dayGroup === (isDay6 ? 6 : 3));
    const remaining = dayGroupCases.filter((c) => !this.gameState.flags.clinicCasesDone.includes(c.id)).length;
    const nextLabel = remaining > 0 ? '接诊下一位门诊患者 →' : '上午门诊圆满收官（前往病房查房）';

    const rxNote = pickedBadRx
      ? '⚠ 处方警示：你在处方笺中误勾了高风险错误医嘱，已被药房审方拦截！'
      : rxPerfect
      ? '🏅 处方笺开具规范无误（额外奖励 ¥20 绩效 + 5XP）！'
      : '提示：核心诊断正确，下次可把生活指导与随访医嘱勾选更完整。';

    box.innerHTML = `
      <div><b>${overallSuccess ? '✅ 诊断与处方签发精准！' : '⚠ 诊断或处方存在偏差！'}</b> ${dx.feedback}</div>
      <div style="margin-top:6px;font-size:12px;">${rxNote}</div>
      <div class="rx-stamp-badge">市一院 · 住院医师签章</div>
      <button id="btn-clinic-next" class="btn-primary btn-sm" style="margin-top: 10px; width: 100%;">${nextLabel}</button>
    `;

    this.renderClinicUI();
    document.getElementById('btn-clinic-next').addEventListener('click', () => {
      this.closeClinicModal();
      this.cb.onClinicCaseCompleted(remaining);
    });
  }

  // ===== Ward Rounds Workstation (v1.2: 次日恢复趋势 + 维持医嘱调整 + 真实医患两难抉择) =====
  openWardRounds(wardKey, onComplete) {
    const w = WARD_ROUNDS_CASES[wardKey];
    if (!w) return;
    this.wardCase = w;
    this.wardOnComplete = onComplete;
    this.wardSelectedOrders = new Set();
    this.wardSelectedDilemma = null;
    this.wardSubmitted = false;

    document.getElementById('ward-dept-stamp').textContent = w.dept;
    document.getElementById('ward-patient-title').textContent = w.patientName;
    document.getElementById('ward-meta-name').textContent = w.patientName;
    document.getElementById('ward-meta-desc').textContent = w.meta;
    document.getElementById('ward-portrait-slot').innerHTML = renderPortraitSVG(w.portraitId, 'relieved');
    document.getElementById('ward-result-box').classList.add('hidden');
    document.getElementById('ward-modal').classList.remove('hidden');
    this.setMobileTab('ward-modal', 0);

    sound.playWarmChord();
    this.renderWardUI();
  }

  closeWardModal() {
    document.getElementById('ward-modal').classList.add('hidden');
  }

  renderWardUI() {
    const w = this.wardCase;
    if (!w) return;

    // 1. 渲染左侧次日复查恢复趋势卡片
    const trendsEl = document.getElementById('ward-trends-list');
    trendsEl.innerHTML = w.trends
      .map(
        (tr) => `
        <div class="ward-trend-card">
          <div class="ward-trend-top">
            <span>${tr.label}</span>
            <span class="ward-trend-vals ${tr.status === 'warn' ? 'warn' : ''}">${tr.before} → ${tr.now}</span>
          </div>
          <div class="stat-bar paper-bar" style="width:100%;height:7px;">
            <div class="stat-fill ${tr.status === 'warn' ? 'stress' : 'stamina'}" style="width:${tr.pct}%"></div>
          </div>
          <div class="ward-trend-note">${tr.note}</div>
        </div>
      `
      )
      .join('');

    // 2. 渲染中栏住院阶段医嘱勾选单
    const ordersEl = document.getElementById('ward-orders-list');
    ordersEl.innerHTML = '<div class="rx-head"><span>℞ 住院查房维持医嘱</span><span style="font-size:11px;color:#5c4e42;">勾选正确方案</span></div>';
    const listWrap = document.createElement('div');
    listWrap.className = 'rx-list';
    w.orders.forEach((ord) => {
      const lbl = document.createElement('label');
      lbl.className = 'rx-opt';
      const checked = this.wardSelectedOrders.has(ord.id);
      lbl.innerHTML = `<input type="checkbox" ${checked ? 'checked' : ''} ${this.wardSubmitted ? 'disabled' : ''} /><span>${ord.text}</span>`;
      lbl.querySelector('input').addEventListener('change', (e) => {
        if (e.target.checked) this.wardSelectedOrders.add(ord.id);
        else this.wardSelectedOrders.delete(ord.id);
        this.syncWardSubmitState();
      });
      listWrap.appendChild(lbl);
    });
    ordersEl.appendChild(listWrap);

    // 3. 渲染右栏医患两难抉择
    document.getElementById('ward-dilemma-prompt').textContent = w.dilemmaPrompt;
    const chEl = document.getElementById('ward-dilemma-choices');
    chEl.innerHTML = '';
    w.dilemmaChoices.forEach((ch) => {
      const selected = this.wardSelectedDilemma && this.wardSelectedDilemma.id === ch.id;
      const btn = document.createElement('button');
      btn.className = 'dx-card-btn';
      if (selected) {
        btn.style.borderColor = '#1f5e47';
        btn.style.background = '#cfe8da';
      }
      btn.disabled = this.wardSubmitted;
      btn.innerHTML = `<div class="dx-card-title" style="font-size:12px;line-height:1.5;">${selected ? '✓ ' : ''}${ch.label}</div>`;
      btn.addEventListener('click', () => {
        this.wardSelectedDilemma = ch;
        sound.playClick('good');
        this.renderWardUI();
      });
      chEl.appendChild(btn);
    });

    const subBtn = document.getElementById('btn-ward-submit');
    subBtn.onclick = () => this.submitWardRounds();
    this.syncWardSubmitState();
  }

  syncWardSubmitState() {
    const subBtn = document.getElementById('btn-ward-submit');
    if (subBtn) {
      subBtn.disabled = this.wardSubmitted || this.wardSelectedOrders.size === 0 || !this.wardSelectedDilemma;
    }
  }

  submitWardRounds() {
    if (this.wardSubmitted || !this.wardSelectedDilemma) return;
    this.wardSubmitted = true;
    const w = this.wardCase;
    const pickedBad = w.orders.some((o) => !o.correct && this.wardSelectedOrders.has(o.id));
    const goodCount = w.orders.filter((o) => o.correct && this.wardSelectedOrders.has(o.id)).length;
    const ch = this.wardSelectedDilemma;
    const perfect = !pickedBad && goodCount >= 2 && ch.best;

    if (perfect) {
      sound.playWarmChord();
      this.gameState.empathyScore += 3;
      this.gameState.applyStats({ xp: ch.stats.xp + 10, stress: ch.stats.stress, money: ch.stats.money });
    } else if (pickedBad || ch.unsafe) {
      sound.playClick('bad');
      this.gameState.applyStats({ xp: 5, stress: 12 });
    } else {
      sound.playClick('good');
      this.gameState.applyStats(ch.stats);
    }
    this.refreshHUD();

    const box = document.getElementById('ward-result-box');
    box.className = `clinic-result-box ${pickedBad || ch.unsafe ? 'wrong' : 'correct'}`;
    box.classList.remove('hidden');
    const orderNote = pickedBad
      ? '⚠ 医嘱审方警示：勾选了高危错误停药项，已由上级医师及时纠正！'
      : goodCount >= 2
      ? '✅ 住院维持医嘱开具非常规范！'
      : '提示：维持医嘱可勾选得更全面。';

    box.innerHTML = `
      <div><b>${ch.reply}</b></div>
      <div style="margin-top:6px;font-size:12px;">${orderNote}</div>
      <div class="rx-stamp-badge">市一院 · 查房医师签章</div>
      <button id="btn-ward-finish" class="btn-primary btn-sm" style="margin-top:10px;width:100%;">完成本床查房交接 →</button>
    `;
    this.renderWardUI();
    document.getElementById('btn-ward-finish').addEventListener('click', () => {
      this.closeWardModal();
      if (this.wardOnComplete) this.wardOnComplete();
    });
  }

  // ===== Resident Journal & Random Events (v1.3) =====
  openJournalModal() {
    const listEl = document.getElementById('journal-list');
    if (listEl) {
      const entries = this.gameState.journalEntries || [];
      listEl.innerHTML =
        entries.length === 0
          ? '<div class="clue-empty">还没有执业手记，完成急诊、门诊或街头事件后会自动记录。</div>'
          : entries
              .map(
                (e) => `
              <div class="journal-entry ${e.tone || 'info'}">
                <div class="journal-meta"><span>${e.tag}</span><span>${e.day}</span></div>
                <div class="journal-text">${e.text}</div>
              </div>`
              )
              .join('');
    }
    document.getElementById('journal-modal').classList.remove('hidden');
    sound.playClick();
  }

  closeJournalModal() {
    document.getElementById('journal-modal').classList.add('hidden');
  }

  openRandomEvent(ev, onComplete = null) {
    if (!ev) return;
    if (!this.gameState.seenEvents.includes(ev.id)) {
      this.gameState.seenEvents.push(ev.id);
    }
    document.getElementById('event-kicker').textContent = ev.kicker || '随机突发事件';
    document.getElementById('event-title').textContent = ev.title;
    document.getElementById('event-desc').textContent = ev.desc;
    document.getElementById('event-portrait-slot').innerHTML = renderPortraitSVG(ev.portraitId || 'player_coat', 'serious');
    const resEl = document.getElementById('event-result');
    resEl.classList.add('hidden');
    resEl.innerHTML = '';

    const chEl = document.getElementById('event-choices');
    chEl.innerHTML = '';
    ev.choices.forEach((ch) => {
      const btn = document.createElement('button');
      btn.className = 'dx-card-btn';
      btn.innerHTML = `<div class="dx-card-title" style="font-size:12.5px;line-height:1.5;">${ch.label}</div>`;
      btn.addEventListener('click', () => {
        chEl.querySelectorAll('button').forEach((b) => (b.disabled = true));
        if (ch.stats) this.gameState.applyStats(ch.stats);
        if (ch.flag) this.gameState.flags[ch.flag] = true;
        if (ch.journal) this.gameState.addJournal(ev.title, ch.journal, ch.tone === 'success' ? 'good' : 'warn');
        this.gameState.saveToStorage();
        this.refreshHUD();

        sound.playClick(ch.tone === 'success' ? 'good' : 'warn');
        resEl.className = `clinic-result-box ${ch.tone === 'warn' ? 'wrong' : 'correct'}`;
        resEl.classList.remove('hidden');
        resEl.innerHTML = `
          <div>${ch.outcome}</div>
          <button id="btn-event-done" class="btn-primary btn-sm" style="margin-top:10px;width:100%;">记入执业手记并继续 →</button>
        `;
        document.getElementById('btn-event-done').addEventListener('click', () => {
          document.getElementById('random-event-modal').classList.add('hidden');
          if (onComplete) onComplete();
        });
      });
      chEl.appendChild(btn);
    });

    document.getElementById('random-event-modal').classList.remove('hidden');
    sound.playReportReady();
  }

  // ===== Handbook, Dialogue, Shop, Outcome =====
  renderHandbookTabs() {
    const tabsEl = document.getElementById('handbook-tabs');
    tabsEl.innerHTML = '';
    for (const sec of HANDBOOK_SECTIONS) {
      const btn = document.createElement('button');
      btn.className = `tab-btn ${sec.id === this.activeHandbookTab ? 'active' : ''}`;
      btn.textContent = sec.title;
      btn.addEventListener('click', () => {
        this.activeHandbookTab = sec.id;
        this.renderHandbookTabs();
        this.renderHandbookContent();
      });
      tabsEl.appendChild(btn);
    }
    this.renderHandbookContent();
  }

  renderHandbookContent() {
    const sec = HANDBOOK_SECTIONS.find((s) => s.id === this.activeHandbookTab) || HANDBOOK_SECTIONS[0];
    document.getElementById('handbook-content').innerHTML = sec.blocks
      .map(
        (b) => `
        <div class="hb-block ${b.type === 'warn' ? 'warn' : ''}">
          <h3>${b.heading}</h3>
          <ul>${b.points.map((p) => `<li>${p}</li>`).join('')}</ul>
        </div>`
      )
      .join('');
  }

  openHandbook() {
    sound.playClick();
    document.getElementById('handbook-modal').classList.remove('hidden');
  }

  closeHandbook() {
    document.getElementById('handbook-modal').classList.add('hidden');
  }

  startDialogue(lines, onComplete = null) {
    this.dialogueQueue = lines.map((l) => ({ ...l }));
    this.dialogueIndex = 0;
    this.onDialogueComplete = onComplete;
    document.getElementById('dialogue-overlay').classList.remove('hidden');
    this.renderCurrentDialogueLine();
  }

  renderCurrentDialogueLine() {
    const line = this.dialogueQueue[this.dialogueIndex];
    if (!line) {
      document.getElementById('dialogue-overlay').classList.add('hidden');
      const done = this.onDialogueComplete;
      this.onDialogueComplete = null;
      if (done) done();
      return;
    }

    document.getElementById('dialogue-portrait').innerHTML = renderPortraitSVG(
      line.portrait || 'player_coat',
      line.mood || 'warm'
    );
    document.getElementById('dialogue-speaker').textContent = line.speaker;
    document.getElementById('dialogue-role').textContent = line.role || '';
    document.getElementById('dialogue-text').textContent = line.text;

    const choicesEl = document.getElementById('dialogue-choices');
    const nextHint = document.getElementById('dialogue-next-hint');
    choicesEl.innerHTML = '';

    if (line.choices && line.choices.length > 0) {
      nextHint.classList.add('hidden');
      line.choices.forEach((choice) => {
        const btn = document.createElement('button');
        btn.className = 'choice-btn';
        btn.textContent = choice.label;
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          sound.playClick('good');
          if (choice.stressDelta) {
            this.gameState.applyStats({ stress: choice.stressDelta });
            this.refreshHUD();
          }
          if (choice.empathyDelta) this.gameState.empathyScore += choice.empathyDelta;
          if (choice.reply) this.dialogueQueue.splice(this.dialogueIndex + 1, 0, choice.reply);
          this.dialogueIndex += 1;
          this.renderCurrentDialogueLine();
        });
        choicesEl.appendChild(btn);
      });
    } else {
      nextHint.classList.remove('hidden');
    }
  }

  advanceDialogue() {
    const line = this.dialogueQueue[this.dialogueIndex];
    if (line && line.choices && line.choices.length > 0) return;
    sound.playClick();
    this.dialogueIndex += 1;
    this.renderCurrentDialogueLine();
  }

  // ===== Street Emergency: Heimlich Maneuver =====
  openHeimlichModal() {
    this.heimlichActive = true;
    this.heimlichStage = 1;
    this.heimlichHits = 0;
    this.heimlichTimeLeft = 15.0;

    document.getElementById('heimlich-portrait-slot').innerHTML = renderPortraitSVG('rider_ajie', 'pain');
    document.getElementById('heimlich-stage-1').classList.remove('hidden');
    document.getElementById('heimlich-stage-2').classList.add('hidden');
    document.getElementById('heimlich-fill').style.width = '0%';
    document.getElementById('heimlich-count').textContent = `0 / ${this.heimlichTarget} 次有效腹部冲击`;
    document.getElementById('heimlich-timer').textContent = '15.0s';
    document.getElementById('heimlich-modal').classList.remove('hidden');
    sound.playCrisisAlarm();
  }

  handleHeimlichChoice(opt) {
    if (opt === 'water') {
      sound.playClick('bad');
      this.showToast('⚠ 危险操作！气道异物梗阻喂水会加重呛咳与完全窒息！', 'danger');
    } else if (opt === 'finger') {
      sound.playClick('bad');
      this.showToast('⚠ 危险操作！盲目深掏喉咙极易把卤蛋推向气管更深处！', 'danger');
    } else {
      sound.playClick('good');
      this.heimlichStage = 2;
      document.getElementById('heimlich-stage-1').classList.add('hidden');
      document.getElementById('heimlich-stage-2').classList.remove('hidden');
      this.showToast('✅ 专业决策！快连按【空格】或按钮实施向内上方腹部冲击！', 'success');
    }
  }

  updateHeimlich(dt) {
    if (!this.heimlichActive || this.heimlichStage !== 2) return;
    this.heimlichTimeLeft -= dt;
    document.getElementById('heimlich-timer').textContent = `${Math.max(0, this.heimlichTimeLeft).toFixed(1)}s`;
    if (this.heimlichTimeLeft <= 0) {
      this.heimlichTimeLeft = 10.0;
      this.showToast('时间紧迫！再加把劲继续向内上方冲击腹部！', 'warn');
    }
  }

  handleHeimlichThrust() {
    if (!this.heimlichActive || this.heimlichStage !== 2) return;
    this.heimlichHits += 1;
    sound.playHeimlichThrust(this.heimlichHits);
    const pct = Math.min(100, (this.heimlichHits / this.heimlichTarget) * 100);
    document.getElementById('heimlich-fill').style.width = `${pct}%`;
    document.getElementById('heimlich-count').textContent = `${this.heimlichHits} / ${this.heimlichTarget} 次有效腹部冲击`;

    if (this.heimlichHits >= this.heimlichTarget) {
      this.heimlichActive = false;
      document.getElementById('heimlich-modal').classList.add('hidden');
      sound.playWarmChord();
      this.cb.onHeimlichSuccess();
    }
  }

  openShopModal(shopId) {
    const shop = SHOPS_DATA[shopId];
    if (!shop) return;
    sound.playClick();

    document.getElementById('shop-title').textContent = shop.title;
    document.getElementById('shop-subtitle').textContent = shop.subtitle;
    document.getElementById('shop-keeper-portrait').innerHTML = renderPortraitSVG(
      shop.keeperId,
      this.gameState.flags.day1Outcome === 'deceased' && this.gameState.day === 2 ? 'serious' : 'warm'
    );

    let quote = getDynamicShopGreeting(shopId, this.gameState) || shop.quoteDay2;
    if (!getDynamicShopGreeting(shopId, this.gameState)) {
      if (this.gameState.day === 2 && this.gameState.flags.day1Outcome === 'deceased' && shop.quoteDay2Sad) {
        quote = shop.quoteDay2Sad;
      } else if (this.gameState.day === 3 && shop.quoteDay3) {
        quote = shop.quoteDay3;
      }
    }
    document.getElementById('shop-keeper-quote').textContent = quote;

    const listEl = document.getElementById('shop-items-list');
    listEl.innerHTML = '';

    for (const item of shop.items) {
      let labelName = item.name;
      let actionOverride = item.action;
      let isOwned = false;

      if (item.decorId && this.gameState.decorItems.includes(item.decorId)) {
        isOwned = true;
      }
      if (item.onceFlag && this.gameState.flags[item.onceFlag]) {
        isOwned = true;
      }
      if (shopId === 'apartment' && item.id === 'nap_rest') {
        if (this.gameState.day === 2) {
          labelName = '拉上窗帘深度补觉（进入 Day 3 上午门诊 + 心内病房）';
          actionOverride = 'advance_to_day3';
        } else if (this.gameState.day === 3) {
          labelName = '睡个好觉养足精神（进入 Day 4 急诊夜班 B：卒中/代谢）';
          actionOverride = 'advance_to_day4';
        } else if (this.gameState.day === 5) {
          labelName = '拉上窗帘深度补觉（进入 Day 6 周六门诊 + 神内病房）';
          actionOverride = 'advance_to_day6';
        } else if (this.gameState.day === 7) {
          labelName = '结束本周周日休假，查看【7 天周排班总评】';
          actionOverride = 'finish_week';
        }
      }

      const row = document.createElement('div');
      row.className = 'shop-item';
      const tags = [];
      if (item.stamina > 0) tags.push(`<span class="effect-tag">精力 +${item.stamina}</span>`);
      if (item.stress < 0) tags.push(`<span class="effect-tag stress">压力 ${item.stress}</span>`);
      if (item.buff) tags.push(`<span class="effect-tag buff">✨ ${item.buff}</span>`);

      const btnText = isOwned
        ? item.decorId
          ? '✅ 已布置'
          : '✅ 已约过'
        : item.price > 0
        ? `¥${item.price} 点单`
        : '执行';

      row.innerHTML = `
        <div>
          <div class="shop-item-name">${labelName}</div>
          <div class="shop-item-desc">${item.desc}</div>
          <div class="shop-item-tags">${tags.join('')}</div>
        </div>
        <button class="btn-warm btn-sm" ${isOwned ? 'disabled style="opacity:0.5;cursor:not-allowed;"' : ''}>${btnText}</button>
      `;

      row.querySelector('button').addEventListener('click', () => {
        if (isOwned) return;
        if (item.price > this.gameState.money) {
          this.showToast('钱包余额不足！', 'warn');
          return;
        }
        const decorBonusStress =
          actionOverride === 'advance_to_day3' ? -this.gameState.decorItems.length * 6 : 0;
        this.gameState.applyStats({
          money: -item.price,
          stamina: item.stamina || 0,
          stress: (item.stress || 0) + decorBonusStress,
          buff: item.buff || undefined,
        });
        this.refreshHUD();
        sound.playWarmChord();
        this.closeShopModal();
        this.cb.onShopAction(shopId, { ...item, action: actionOverride });
      });

      listEl.appendChild(row);
    }

    document.getElementById('shop-modal').classList.remove('hidden');
  }

  closeShopModal() {
    document.getElementById('shop-modal').classList.add('hidden');
  }

  showOutcomeModal({ badge, badgeClass = '', title, subtitle, metrics, notesHtml, actions }) {
    const modal = document.getElementById('outcome-modal');
    const badgeEl = document.getElementById('outcome-badge');
    badgeEl.textContent = badge;
    badgeEl.className = `outcome-badge ${badgeClass}`;
    document.getElementById('outcome-title').textContent = title;
    document.getElementById('outcome-subtitle').textContent = subtitle;
    document.getElementById('outcome-metrics').innerHTML = metrics
      .map((m) => `<div class="metric-box"><span>${m.label}</span><strong>${m.value}</strong></div>`)
      .join('');
    document.getElementById('outcome-notes').innerHTML = notesHtml;

    const actionsEl = document.getElementById('outcome-actions');
    actionsEl.innerHTML = '';
    actions.forEach((act) => {
      const btn = document.createElement('button');
      btn.className = act.cls || 'btn-primary';
      btn.textContent = act.label;
      btn.addEventListener('click', () => {
        modal.classList.add('hidden');
        act.onClick();
      });
      actionsEl.appendChild(btn);
    });

    modal.classList.remove('hidden');
  }
}
