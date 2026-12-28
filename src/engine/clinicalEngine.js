import { ER_SHIFT_PRESETS, DIFFERENTIAL_DIAGNOSES, UNIVERSAL_ER_TOOLKIT, getRandomERShift } from '../data/cases.js';
import { sound } from './audio.js';

class BedState {
  constructor(caseData, arrivedAtStart = true) {
    this.caseData = caseData;
    this.arrived = arrivedAtStart;
    this.resolved = false;
    this.outcome = null; // 'saved' | 'deceased'
    this.deathReason = '';

    this.vitals = { ...caseData.baselineVitals };
    this.deteriorationScale = 1.0;

    this.completedActions = new Set();
    this.completedExams = new Set();
    this.pendingOrders = new Map(); // actionId -> { remaining, total, label }
    this.clues = [];
    this.logs = [];
    this.ecgReportUnlocked = false;
    this.lockedDiagnosisId = null;

    this.crisisState = 'none'; // 'none' | 'defib_needed' | 'cpr_needed' | 'rosc_done'
    this.crisisCountdown = 30;
  }

  addLog(timeStr, text, tone = 'normal') {
    this.logs.unshift({ time: timeStr, text, tone });
    if (this.logs.length > 28) this.logs.pop();
  }
}

// v0.6 全急诊通用临床工具箱引擎（支持 Day 1 心梗/过敏休克 & Day 4 脑卒中/重度低血糖昏迷 + 住院医技能树加成）
export class ClinicalEngine {
  constructor(gameState = null) {
    this.gameState = gameState;
    this.shiftKey = 'day1';
    this.reset('day1');
  }

  attachGameState(gs) {
    this.gameState = gs;
  }

  hasSkill(skillId) {
    return !!(this.gameState && this.gameState.skills && this.gameState.skills.includes(skillId));
  }

  isTutorial() {
    return this.shiftKey === 'tutorial';
  }

  stabBoost(base) {
    return this.hasSkill('clinical_precision') ? Math.round(base * 1.25) : base;
  }

  reset(shiftKey = 'day1') {
    this.shiftKey = shiftKey;
    const preset = shiftKey === 'random'
      ? getRandomERShift()
      : (ER_SHIFT_PRESETS[shiftKey] || ER_SHIFT_PRESETS.day1);

    this.active = false;
    this.finished = false;
    this.elapsedSec = 0;
    this.activeBedIndex = 0;
    this.beepAccumulator = 0;

    this.beds = [
      new BedState(preset[0], true),
      new BedState(preset[1], false),
    ];

    const p0 = preset[0].patient;
    this.beds[0].addLog('22:15', `120 推入 ${p0.age} 岁${p0.sex}性${p0.name}（${p0.blindHeader}），病因待查！`, 'warn');

    this.bed2JustArrived = false;
    this.recentReportToasts = [];
    this.mistakes = [];
    this.goodDecisions = [];
  }

  startShift(shiftKey = 'day1') {
    this.reset(shiftKey);
    this.active = true;
  }

  getActiveBed() { return this.beds[this.activeBedIndex]; }
  get caseData() { return this.getActiveBed().caseData; }
  get vitals() { return this.getActiveBed().vitals; }
  get crisisState() { return this.getActiveBed().crisisState; }
  get crisisCountdown() { return this.getActiveBed().crisisCountdown; }
  get completedOrders() { return this.getActiveBed().completedActions; }
  get clues() { return this.getActiveBed().clues; }
  get logs() { return this.getActiveBed().logs; }
  get ecgReportUnlocked() { return this.getActiveBed().ecgReportUnlocked; }
  get diagnosisConfirmed() { return this.getActiveBed().lockedDiagnosisId === this.getActiveBed().caseData.trueDiagnosisId; }

  selectBed(index) {
    if (this.beds[index] && this.beds[index].arrived) {
      this.activeBedIndex = index;
      return true;
    }
    return false;
  }

  formatClock() {
    const totalMin = 22 * 60 + 15 + Math.floor(this.elapsedSec / 3);
    const hh = String(Math.floor(totalMin / 60) % 24).padStart(2, '0');
    const mm = String(totalMin % 60).padStart(2, '0');
    return `${hh}:${mm}`;
  }

  triggerBed2Arrival() {
    const bed2 = this.beds[1];
    if (bed2.arrived) return;
    bed2.arrived = true;
    this.bed2JustArrived = true;
    const p = bed2.caseData.patient;
    bed2.addLog(
      this.formatClock(),
      `紧急新入 2 号床！${p.age} 岁${p.sex}性${p.name}（${p.blindHeader}），病因待查！`,
      'bad'
    );
    sound.playAmbulanceArrival();
  }

  tick(rawDt, isModalOpen) {
    if (!this.active || this.finished) return;
    // 技能【急诊神眼】将临床专注减速从 15% 深化至 9%！
    const slowFactor = this.hasSkill('focus_mastery') ? 0.09 : 0.15;
    const timeScale = isModalOpen ? slowFactor : 1.0;
    const dt = rawDt * timeScale;
    this.elapsedSec += dt;

    if (!this.isTutorial() && !this.beds[1].arrived && (this.beds[0].completedActions.size >= 2 || this.elapsedSec >= 15)) {
      this.triggerBed2Arrival();
    }

    const curBed = this.getActiveBed();
    if (isModalOpen && curBed.arrived && !curBed.resolved) {
      this.beepAccumulator += rawDt;
      const isVF = curBed.crisisState === 'defib_needed' || curBed.crisisState === 'cpr_needed';
      const beatInterval = isVF ? 0.44 : Math.max(0.34, 60 / Math.max(45, curBed.vitals.hr));
      if (this.beepAccumulator >= beatInterval) {
        this.beepAccumulator = 0;
        sound.playMonitorBeep(curBed.vitals.spo2, isVF || curBed.vitals.stability < 34);
      }
    }

    for (let i = 0; i < this.beds.length; i++) {
      const bed = this.beds[i];
      if (!bed.arrived || bed.resolved) continue;

      // 推进该床位的异步检验/影像出报告倒计时（使用真实时间 rawDt，鼓励切床分诊！）
      if (bed.pendingOrders.size > 0) {
        for (const [actId, pend] of Array.from(bed.pendingOrders.entries())) {
          pend.remaining -= rawDt;
          if (pend.remaining <= 0) {
            bed.pendingOrders.delete(actId);
            const res = bed.caseData.workupResults[actId];
            if (res) {
              bed.completedActions.add(actId);
              bed.clues.push({ text: res.clue, abnormal: !!res.abnormal });
              bed.addLog(this.formatClock(), `【报告回报】${res.clue}`, res.abnormal ? 'warn' : 'good');
              if (res.unlocksEcgReport) bed.ecgReportUnlocked = true;
              sound.playReportReady();
              this.recentReportToasts.push({
                msg: `#${bed.caseData.bedNum} ${bed.caseData.patient.shortName}【${pend.label}】报告已回报！`,
                tone: res.abnormal ? 'warn' : 'success',
                visualEvent:
                  actId === 'u_troponin'
                    ? { mode: 'ctni', abnormal: !!res.abnormal, badge: '肌钙蛋白试剂卡', tone: res.abnormal ? 'danger' : 'ok', caption: res.clue }
                    : actId === 'u_head_ct'
                    ? { mode: 'ct_head', abnormal: !!res.abnormal, badge: '急诊头颅 CT 读片', tone: res.abnormal ? 'warn' : 'ok', caption: res.clue }
                    : actId === 'u_cta'
                    ? { mode: 'cta_aorta', abnormal: !!res.abnormal, badge: '主动脉增强 CTA', tone: res.abnormal ? 'danger' : 'ok', caption: res.clue }
                    : null,
              });
            }
          }
        }
      }

      const isVF = bed.crisisState === 'defib_needed' || bed.crisisState === 'cpr_needed';
      if (isVF) {
        const focusFactor = i === this.activeBedIndex ? (isModalOpen ? 0.34 : 0.65) : 0.22;
        bed.crisisCountdown -= rawDt * focusFactor;
        bed.vitals.stability = Math.max(0, bed.vitals.stability - rawDt * 0.65);
        if (bed.crisisCountdown <= 0) {
          this.markBedDeceased(bed, '突发室颤后未能在黄金窗口内完成电除颤与心肺复苏。');
        }
        continue;
      }

      const rates = bed.caseData.deteriorationPerSec;
      const bgFactor = isModalOpen && i !== this.activeBedIndex ? 0.56 : 1.0;
      const s = bed.deteriorationScale * bgFactor;

      bed.vitals.hr = Math.min(168, Math.max(54, bed.vitals.hr + rates.hr * s * dt));
      bed.vitals.sbp = Math.min(196, Math.max(52, bed.vitals.sbp + rates.sbp * s * dt));
      bed.vitals.dbp = Math.min(114, Math.max(32, bed.vitals.dbp + rates.sbp * 0.55 * s * dt));
      bed.vitals.spo2 = Math.min(99, Math.max(74, bed.vitals.spo2 + rates.spo2 * s * dt));
      bed.vitals.stability = Math.min(100, Math.max(this.isTutorial() ? 64 : 0, bed.vitals.stability + rates.stability * s * dt));

      const dx = bed.caseData.trueDiagnosisId;
      if (dx === 'stemi') {
        if (bed.vitals.sbp < 76 || bed.vitals.stability < 25) {
          bed.vitals.consciousness = '意识模糊、四肢湿冷（心源性休克先兆！）';
        } else if (bed.vitals.stability > 78) {
          bed.vitals.consciousness = '清醒，情绪稍稳，仍有胸闷痛感';
        } else {
          bed.vitals.consciousness = '清醒，极度烦躁大汗';
        }
        if (
          bed.crisisState === 'none' &&
          (bed.vitals.stability <= 18 ||
            (bed.lockedDiagnosisId === 'stemi' &&
              bed.completedActions.has('drug_dapt') &&
              bed.completedActions.has('u_senior')))
        ) {
          this.triggerVFCrisis(bed);
        }
      } else if (dx === 'anaphylaxis') {
        bed.vitals.consciousness =
          bed.vitals.spo2 < 84 || bed.vitals.sbp < 70
            ? '喉鸣剧烈、口唇紫绀、意识逐渐模糊！'
            : bed.completedActions.has('drug_epi_im')
            ? '喉头紧缩明显缓解，呼吸平稳'
            : '烦躁、呼吸费力、声音嘶哑';
      } else if (dx === 'ischemic_stroke') {
        bed.vitals.consciousness = bed.completedActions.has('drug_rtpa')
          ? '静脉溶栓进行中，言语较前清晰，右侧肌力初显改善！'
          : bed.vitals.stability < 32
          ? '意识嗜睡加深，缺血半暗带持续扩大！'
          : '清醒但言语含糊，右侧肢体偏瘫（溶栓窗倒计时中）';
      } else if (dx === 'hypoglycemia') {
        bed.vitals.consciousness = bed.completedActions.has('drug_dextrose')
          ? '高糖静推后神志迅速转清，右侧无力完全消失！'
          : bed.vitals.stability < 30
          ? '深度低血糖昏迷！随时发生不可逆脑损伤！'
          : '昏睡嗜睡、胡言乱语、大汗淋漓';
      } else if (dx === 'aortic_dissection') {
        bed.vitals.consciousness = bed.completedActions.has('drug_esmolol')
          ? '静脉控压降心率已起效！撕裂痛减轻，血压稳步下降，速送心外科！'
          : bed.vitals.stability < 32
          ? '主动脉假腔持续扩张！随时破裂大出血！严禁抗凝！'
          : '极度痛苦辗转、面色苍白大汗（血压高压冲击中！）';
      } else if (dx === 'tension_pneumo') {
        bed.vitals.consciousness = bed.completedActions.has('proc_thoracentesis')
          ? '胸腔穿刺排气后左肺迅速复张，缺氧发绀明显缓解！'
          : '极度呼吸窘迫、气管偏斜、口唇发绀（急需穿刺减压！）';
      } else if (dx === 'dka') {
        bed.vitals.consciousness = bed.completedActions.has('drug_insulin_iv')
          ? '补液与小剂量胰岛素持续静滴中，酸中毒与神志稳步改善！'
          : '嗜睡烦躁、Kussmaul 深大呼吸、呼气烂苹果味';
      } else if (dx === 'endstage_hf') {
        bed.vitals.consciousness = '呼吸轻柔浅促，女儿正安静握着吴奶奶的手（请以尊重与体面送别）';
        // 医学边界人文病例：不因倒计时判失败死，让玩家从容完成尊重生命的缓和医疗告别
        bed.vitals.stability = Math.max(22, bed.vitals.stability);
      }

      if (bed.vitals.stability <= 0) {
        const reasons = {
          stemi: '大面积心肌梗死引发不可逆心源性休克与循环衰竭。',
          anaphylaxis: '严重过敏性休克合并喉头水肿窒息，未能及时肌注一线肾上腺素。',
          ischemic_stroke: '急性大血管闭塞错失静脉溶栓时机，并发恶性脑水肿。',
          hypoglycemia: '极重度低血糖未及时推注高糖，导致不可逆低血糖脑病。',
          aortic_dissection: 'Stanford A 型主动脉夹层未及时控压或误用抗栓，引发夹层破裂致命大出血。',
          tension_pneumo: '张力性气胸未及时行胸腔穿刺排气减压，导致纵隔摆动梗阻性休克。',
          dka: '重度糖尿病酮症酸中毒未及时补液与小剂量胰岛素静滴，引发休克与酸中毒衰竭。',
        };
        this.markBedDeceased(bed, reasons[dx] || '病情持续恶化抢救无效。');
      }
    }

    this.checkAllBedsResolved();
  }

  triggerVFCrisis(bed) {
    bed.crisisState = 'defib_needed';
    bed.crisisCountdown = 30;
    bed.vitals.hr = 0; bed.vitals.sbp = 0; bed.vitals.dbp = 0; bed.vitals.spo2 = 79; bed.vitals.rr = 0;
    bed.vitals.consciousness = '意识丧失！监护仪呈室颤（VF）波形——急需 200J 非同步电除颤！';
    bed.addLog(this.formatClock(), '危急警报！患者突发意识丧失呈室颤（VF）！立即执行【200J 非同步电除颤】并衔接 CPR！', 'bad');
    sound.playCrisisAlarm();
  }

  resolveDefib(success) {
    const bed = this.beds[0];
    if (success) {
      bed.crisisState = 'cpr_needed';
      bed.crisisCountdown = 26;
      bed.vitals.consciousness = '除颤放电完成！立即衔接高质量胸外按压（CPR）巩固自主循环！';
      this.goodDecisions.push('突发室颤第一时间完成 200J 非同步电除颤');
      bed.addLog(this.formatClock(), '200J 非同步电除颤成功打断室颤！立刻实施胸外按压！', 'good');
      sound.playDefibShock();
    }
  }

  resolveCPR(success) {
    const bed = this.beds[0];
    if (success) {
      bed.crisisState = 'rosc_done';
      bed.vitals.hr = 94; bed.vitals.sbp = Math.max(100, Math.round(bed.vitals.sbp || 102));
      bed.vitals.dbp = 64; bed.vitals.spo2 = 95; bed.vitals.rr = 19;
      bed.vitals.stability = 82; bed.deteriorationScale = 0.25;
      bed.vitals.consciousness = '自主循环恢复（ROSC），微弱睁眼，亟待送往导管室！';
      this.goodDecisions.push('除颤后无缝衔接高质量 CPR，成功恢复自主循环（ROSC）');
      bed.addLog(this.formatClock(), '自主循环恢复（ROSC）！立即启动【胸痛中心 PCI 导管室】转运！', 'good');
      sound.playWarmChord();
    } else {
      this.markBedDeceased(bed, '室颤除颤后未能在黄金窗口内完成有效胸外按压。');
      this.checkAllBedsResolved();
    }
  }

  markBedDeceased(bed, reason) {
    if (bed.resolved) return;
    bed.resolved = true;
    bed.outcome = 'deceased';
    bed.deathReason = reason;
    bed.addLog(this.formatClock(), `抢救无效宣告临床死亡：${reason}`, 'bad');
  }

  checkAllBedsResolved() {
    if (this.isTutorial()) {
      if (this.beds[0].resolved) {
        this.finished = true;
        this.active = false;
      }
      return;
    }
    if (this.beds[0].resolved && this.beds[1].arrived && this.beds[1].resolved) {
      this.finished = true;
      this.active = false;
    } else if (this.beds[0].resolved && !this.beds[1].arrived) {
      this.triggerBed2Arrival();
    }
  }

  performBedsideExam(examKey) {
    const bed = this.getActiveBed();
    if (!this.active || bed.resolved) return { ok: false, msg: '该床已结案', tone: 'info' };
    if (bed.completedExams.has(examKey)) return { ok: false, msg: '该床旁查体已完成', tone: 'info' };

    const exams = bed.caseData.bedsideExams || {};
    const ex = exams[examKey];
    if (!ex) return { ok: false, msg: '无对应查体项', tone: 'info' };

    bed.completedExams.add(examKey);
    const clock = this.formatClock();
    bed.clues.push({ text: ex.finding, abnormal: !!ex.abnormal });
    bed.addLog(clock, `亲手查体 · ${ex.finding}`, ex.abnormal ? 'warn' : 'normal');

    if (examKey === 'finger_glucose') {
      bed.completedActions.add('u_glucose');
    }
    if (ex.redlineClear) {
      bed.vitals.stability = Math.min(100, bed.vitals.stability + this.stabBoost(3));
      this.goodDecisions.push(`#${bed.caseData.bedNum} ${ex.redlineClear}`);
    }

    if (ex.soundPattern) {
      sound.playAuscultation(ex.soundPattern);
    } else {
      sound.playClick(ex.abnormal ? 'warn' : 'good');
    }

    let visualEvent = null;
    if (examKey === 'finger_glucose') {
      const m = ex.finding.match(/(\d+\.\d+)/);
      visualEvent = {
        mode: 'glucometer',
        value: ex.glucoseVal || (m ? m[1] : '6.2'),
        abnormal: !!ex.abnormal,
        badge: '床旁指尖血糖试纸',
        tone: ex.abnormal ? 'danger' : 'ok',
        caption: ex.finding,
      };
    } else if (examKey === 'auscultation') {
      visualEvent = {
        mode: 'auscultation',
        soundPattern: ex.soundPattern || 'normal_tachy',
        badge: '听诊器声学捕捉',
        tone: ex.abnormal ? 'warn' : 'ok',
        caption: ex.finding,
      };
    }

    return {
      ok: true,
      msg: ex.toast || ex.finding,
      tone: ex.abnormal ? 'warn' : 'success',
      visualEvent,
    };
  }

  submitBedDiagnosis(dxId) {
    const bed = this.getActiveBed();
    if (!this.active || bed.resolved) return { ok: false, msg: '该床已结案', tone: 'info' };
    if (bed.clues.length < 1) {
      sound.playClick('bad');
      return { ok: false, msg: '缺乏临床依据！请先做问诊、查体或关键检查再下诊断。', tone: 'warn' };
    }

    const clock = this.formatClock();
    const dxObj = DIFFERENTIAL_DIAGNOSES.find((d) => d.id === dxId);
    if (dxId === bed.caseData.trueDiagnosisId) {
      bed.lockedDiagnosisId = dxId;
      bed.vitals.stability = Math.min(100, bed.vitals.stability + this.stabBoost(6));
      bed.addLog(clock, `初步诊断锁定：【${dxObj.label}】与客观检查高度吻合！请执行对因药物与转归！`, 'good');
      this.goodDecisions.push(`#${bed.caseData.bedNum} 结合线索独立精准定诊【${dxObj.label}】`);
      sound.playWarmChord();
      return { ok: true, msg: `诊断精准：【${dxObj.label}】！接下来请选用对因药物与正确转归！`, tone: 'success' };
    } else {
      if (this.isTutorial()) {
        sound.playClick('warn');
        return {
          ok: false,
          msg: '周二线教学提示：再看一眼查到的【哮鸣音 + 红斑风团】，请点选【严重过敏性休克】！',
          tone: 'warn',
        };
      }
      bed.vitals.stability = Math.max(8, bed.vitals.stability - 8);
      this.mistakes.push(`#${bed.caseData.bedNum} 误判诊断为【${dxObj ? dxObj.label : dxId}】，延误了抢救窗口`);
      bed.addLog(clock, `诊断偏差：【${dxObj ? dxObj.label : dxId}】与当前检查线索矛盾，请仔细核对血糖/ECG/CT 重新判断！`, 'bad');
      sound.playClick('bad');
      return { ok: false, msg: '诊断与现有客观线索不符！请核对检查结果重新判断！', tone: 'danger' };
    }
  }

  executeOrder(actionId) {
    const bed = this.getActiveBed();
    const dx = bed.caseData.trueDiagnosisId;

    if (!this.active || this.finished || bed.resolved) {
      return { ok: false, msg: '该床位已结案，请切换另一床位或离开急诊。', tone: 'info' };
    }
    if (bed.crisisState === 'defib_needed') {
      return { ok: false, msg: '室颤危象！必须立即点击左侧【立即 200J 电除颤】！', tone: 'danger' };
    }
    if (bed.crisisState === 'cpr_needed') {
      return { ok: false, msg: '除颤后必须立即点击左侧【实施 CPR】恢复自主循环！', tone: 'danger' };
    }

    const clock = this.formatClock();
    if (this.isTutorial()) {
      const blockedInTut = [
        'drug_dapt',
        'drug_esmolol',
        'drug_epi_iv',
        'drug_rtpa',
        'drug_dextrose',
        'drug_insulin_iv',
        'drug_nitro',
        'proc_thoracentesis',
        'disp_pci',
        'disp_cardiac_surg',
        'disp_stroke_unit',
        'disp_palliative',
      ];
      if (blockedInTut.includes(actionId)) {
        sound.playClick('warn');
        const tip =
          actionId === 'drug_epi_iv'
            ? '周二线及时拦住了你：模拟演练正是为了排雷！非心搏骤停严禁直接静推肾上腺素，请选【肌注肾上腺素（0.5mg IM）】！'
            : actionId.startsWith('disp_')
            ? '周二线提示：严重过敏性休克肌注缓解后，请点击【转急诊留观 / 康复出院】结案！'
            : '周二线及时拦住了你：这位模拟患者是严重过敏性休克，不需要该药物/操作，请按高亮指引选择【肌注肾上腺素（0.5mg IM）】！';
        return { ok: false, msg: tip, tone: 'warn' };
      }
    }
    const repeatable = ['u_senior', 'disp_pci', 'disp_stroke_unit', 'disp_observe', 'u_fluids'];
    if (bed.completedActions.has(actionId) && !repeatable.includes(actionId)) {
      return { ok: false, msg: '该项检查或用药已对当前患者执行过。', tone: 'warn' };
    }

    // 1. 通用问诊与客观检查（带真实化验/CT 异步出报告读条！）
    if (bed.caseData.workupResults[actionId]) {
      if (bed.pendingOrders.has(actionId)) {
        return { ok: false, msg: '该检查正在出结果，可先切床分诊另一位患者！', tone: 'info' };
      }
      const toolMeta = UNIVERSAL_ER_TOOLKIT[0].items.find((it) => it.id === actionId);
      if (toolMeta && toolMeta.waitSec) {
        bed.pendingOrders.set(actionId, {
          remaining: toolMeta.waitSec,
          total: toolMeta.waitSec,
          label: toolMeta.name,
        });
        bed.addLog(clock, `已开具【${toolMeta.name}】，预计 ${toolMeta.waitSec} 秒后回报（等待间隙可切床处理另一床位！）。`, 'normal');
        sound.playClick('good');
        return { ok: true, msg: `已送检【${toolMeta.name}】（约 ${toolMeta.waitSec}s 出报告，趁现在可切床照看另一位患者！）`, tone: 'info' };
      }
      const res = bed.caseData.workupResults[actionId];
      bed.completedActions.add(actionId);
      bed.clues.push({ text: res.clue, abnormal: !!res.abnormal });
      bed.addLog(clock, res.clue, res.abnormal ? 'warn' : 'normal');
      if (res.unlocksEcgReport) bed.ecgReportUnlocked = true;
      sound.playClick('good');
      return { ok: true, msg: res.clue, tone: res.abnormal ? 'warn' : 'info' };
    }

    // 2. 气道与循环支持（ABC）
    if (actionId === 'u_oxygen') {
      bed.completedActions.add(actionId);
      bed.vitals.spo2 = Math.min(99, bed.vitals.spo2 + (dx === 'anaphylaxis' ? 7 : 4));
      bed.vitals.stability = Math.min(100, bed.vitals.stability + this.stabBoost(9));
      bed.deteriorationScale *= 0.84;
      bed.addLog(clock, '已予吸氧支持，血氧饱和度改善。', 'good');
      sound.playClick('good');
      return {
        ok: true,
        msg: '吸氧支持已就位，保护心脑供氧！',
        tone: 'success',
        visualEvent: { mode: 'oxygen', badge: '高流量面罩吸氧', tone: 'ok', caption: '氧气湿化供氧中，SpO₂ 稳步改善！' },
      };
    }

    if (actionId === 'proc_thoracentesis') {
      bed.completedActions.add(actionId);
      if (dx === 'tension_pneumo') {
        bed.vitals.spo2 = Math.min(98, bed.vitals.spo2 + 13);
        bed.vitals.sbp = Math.min(118, bed.vitals.sbp + 26);
        bed.vitals.hr = Math.max(92, bed.vitals.hr - 28);
        bed.vitals.stability = Math.min(100, bed.vitals.stability + this.stabBoost(36));
        bed.deteriorationScale *= 0.25;
        bed.addLog(clock, '教科书级救命操作！锁骨中线第2肋间粗针穿刺瞬间排出高压气体，左肺复张、紫绀骤消！', 'good');
        this.goodDecisions.push('精准识别张力性气胸并第一时间实施锁骨中线第2肋间穿刺减压');
        sound.playWarmChord();
        return {
          ok: true,
          msg: '嘶——高压气体瞬间排出！左肺迅速复张，陆明呼吸立刻顺畅了！',
          tone: 'success',
          visualEvent: { mode: 'thoracentesis', badge: '胸腔穿刺排气减压', tone: 'ok', caption: '左胸腔高压气体排出，塌陷肺组织迅速复张！' },
        };
      } else {
        bed.vitals.spo2 = Math.max(75, bed.vitals.spo2 - 8);
        bed.vitals.stability = Math.max(8, bed.vitals.stability - 22);
        this.mistakes.push(`#${bed.caseData.bedNum} 非气胸患者误行胸腔穿刺，造成医源性气胸损伤！`);
        bed.addLog(clock, '严重有创误操作！该患者并无气胸，盲目胸穿导致医源性肺损伤！', 'bad');
        sound.playCrisisAlarm();
        return {
          ok: true,
          msg: '严重误操作！该患者不是气胸，盲目穿刺造成医源性损伤！',
          tone: 'danger',
          visualEvent: { mode: 'error', badge: '有创操作红线', tone: 'danger', shortMsg: '非气胸误行胸腔穿刺！' },
        };
      }
    }

    if (actionId === 'u_iv') {
      bed.completedActions.add(actionId);
      bed.vitals.stability = Math.min(100, bed.vitals.stability + this.stabBoost(5));
      bed.addLog(clock, '护士已建立 18G 外周静脉通路，现可执行静脉给药与补液。', 'good');
      sound.playClick('good');
      return { ok: true, msg: '静脉通路已建立！', tone: 'success' };
    }

    if (actionId === 'u_fluids') {
      if (!bed.completedActions.has('u_iv')) {
        sound.playClick('bad');
        return { ok: false, msg: '请先【建立外周静脉通路】再行静脉补液！', tone: 'warn' };
      }
      if (bed.completedActions.has('u_fluids')) {
        return { ok: false, msg: '已完成快速补液，避免过量负荷。', tone: 'warn' };
      }
      bed.completedActions.add(actionId);
      if (dx === 'stemi' || dx === 'anaphylaxis' || dx === 'dka') {
        bed.vitals.sbp = Math.min(132, bed.vitals.sbp + (dx === 'anaphylaxis' ? 14 : 12));
        bed.vitals.dbp = Math.min(86, bed.vitals.dbp + 8);
        bed.vitals.stability = Math.min(100, bed.vitals.stability + this.stabBoost(dx === 'dka' ? 16 : 11));
        bed.deteriorationScale *= 0.8;
        bed.addLog(clock, '快速晶体液补液后有效循环改善，收缩压回升！', 'good');
        sound.playClick('good');
        return {
          ok: true,
          msg: dx === 'dka' ? '大量生理盐水补液生效，DKA 严重脱水明显改善！' : '补液稳压生效，灌注明显改善！',
          tone: 'success',
          visualEvent: { mode: 'syringe', fluidColor: '#78d4f2', label: '0.9% NS 500mL IV', badge: '快速晶体液补液', tone: 'ok', caption: '生理盐水快速补液中，有效循环容量回升！' },
        };
      } else {
        bed.vitals.stability = Math.min(100, bed.vitals.stability + 3);
        bed.addLog(clock, '予少量等渗生理盐水维持静脉通道通畅。', 'normal');
        sound.playClick('good');
        return { ok: true, msg: '已维持等渗通路补液。', tone: 'info' };
      }
    }

    // 3. 急诊常备药柜（四大病种全交叉禁忌裁决！）
    if (actionId === 'drug_dapt') {
      bed.completedActions.add(actionId);
      if (dx === 'stemi') {
        if (!bed.completedActions.has('u_ecg')) {
          this.mistakes.push('1号床：未拉 12 导联 ECG 确诊前盲目负荷双联抗血小板');
          bed.addLog(clock, '提醒：未做 ECG 前给双抗风险极高，好在确系心梗。', 'warn');
        }
        bed.vitals.stability = Math.min(100, bed.vitals.stability + this.stabBoost(15));
        bed.deteriorationScale *= 0.72;
        bed.addLog(clock, '已予双联抗血小板负荷（阿司匹林+替格瑞洛），有效抑制冠脉血栓！', 'good');
        this.goodDecisions.push('针对 STEMI 精准给予双联抗血小板负荷');
        sound.playClick('good');
        return { ok: true, msg: '双联抗血小板负荷生效！', tone: 'success' };
      } else if (dx === 'aortic_dissection') {
        bed.vitals.sbp = Math.max(66, bed.vitals.sbp - 42);
        bed.vitals.stability = Math.max(6, bed.vitals.stability - 34);
        this.mistakes.push(`#${bed.caseData.bedNum} 致命医疗红线！主动脉夹层误按心梗负荷双联抗血小板，触发假腔撕裂大出血！`);
        bed.addLog(clock, '💀 致命临床红线触发！！患者系【主动脉夹层】而非心梗，负荷抗血小板导致夹层假腔出血急剧恶化！', 'bad');
        sound.playCrisisAlarm();
        return { ok: true, msg: '💀 致命红线事故！这是主动脉夹层不是心梗，抗栓诱发夹层大出血！立即控压！', tone: 'danger' };
      } else if (dx === 'ischemic_stroke') {
        bed.vitals.stability = Math.max(10, bed.vitals.stability - 14);
        this.mistakes.push('急性卒中拟溶栓窗内提前予双联抗血小板，显著增加溶栓后颅内出血风险！');
        bed.addLog(clock, '严重违规！拟行静脉溶栓的卒中患者 24 小时内严禁提前负荷双联抗血小板，否则极易致颅内大出血！', 'bad');
        sound.playCrisisAlarm();
        return { ok: true, msg: '用药冲突！卒中溶栓前严禁提前负荷双抗，增加脑出血风险！', tone: 'danger' };
      } else {
        bed.vitals.spo2 = Math.max(75, bed.vitals.spo2 - 4);
        bed.vitals.stability = Math.max(10, bed.vitals.stability - 14);
        this.mistakes.push(`#${bed.caseData.bedNum} 非冠脉血栓病种误用双联抗血小板`);
        bed.addLog(clock, '严重选错药！该患者并非急性心梗，误用阿司匹林加重气道痉挛或出血风险！', 'bad');
        sound.playCrisisAlarm();
        return { ok: true, msg: '严重选错药！阿司匹林对该病因有害无益！', tone: 'danger' };
      }
    }

    if (actionId === 'drug_esmolol') {
      if (!bed.completedActions.has('u_iv')) {
        sound.playClick('bad');
        return { ok: false, msg: '静脉控压降心率必须先【建立外周静脉通路】！', tone: 'warn' };
      }
      bed.completedActions.add(actionId);
      if (dx === 'aortic_dissection') {
        bed.vitals.sbp = 114;
        bed.vitals.dbp = 68;
        bed.vitals.hr = 68;
        bed.vitals.stability = Math.min(100, bed.vitals.stability + this.stabBoost(32));
        bed.deteriorationScale *= 0.25;
        bed.addLog(clock, '教科书级抗冲击控压！艾司洛尔+硝普钠将收缩压稳控至 114mmHg、心率 68次/分，撕裂风险大幅遏制！', 'good');
        this.goodDecisions.push('精准识别主动脉夹层并第一时间静脉控压降心率稳住主动脉壁');
        sound.playWarmChord();
        return {
          ok: true,
          msg: '救命方案命中！血压心率精准达标（114/68, HR 68），速完 CTA 转心外科！',
          tone: 'success',
          visualEvent: { mode: 'syringe', fluidColor: '#9be0a8', label: 'ESMOLOL + SNP IV', badge: '静脉控压降心率', tone: 'ok', caption: '艾司洛尔+硝普钠静脉微泵控压，动脉壁冲击骤减！' },
        };
      } else {
        bed.vitals.sbp = Math.max(58, bed.vitals.sbp - 28);
        bed.vitals.stability = Math.max(8, bed.vitals.stability - 20);
        this.mistakes.push(`#${bed.caseData.bedNum} 非主动脉夹层误用强效静脉降压药导致严重低血压休克`);
        bed.addLog(clock, '严重选错药！非夹层患者盲目强效静脉降压导致血压暴跌！', 'bad');
        sound.playCrisisAlarm();
        return { ok: true, msg: '严重选错药！非主动脉夹层患者严禁暴力静脉降压！', tone: 'danger' };
      }
    }

    if (actionId === 'drug_epi_im') {
      bed.completedActions.add(actionId);
      if (dx === 'anaphylaxis') {
        bed.vitals.sbp = Math.min(126, bed.vitals.sbp + 26);
        bed.vitals.dbp = Math.min(82, bed.vitals.dbp + 15);
        bed.vitals.hr = Math.max(88, bed.vitals.hr - 14);
        bed.vitals.spo2 = Math.min(99, bed.vitals.spo2 + 6);
        bed.vitals.stability = Math.min(100, bed.vitals.stability + this.stabBoost(30));
        bed.deteriorationScale *= 0.4;
        bed.addLog(clock, '一线救命药精准命中！肾上腺素 0.5mg 肌注迅速逆转休克与喉头水肿！', 'good');
        this.goodDecisions.push('精准从通用药柜选用一线肾上腺素肌注逆转过敏性休克');
        sound.playWarmChord();
        return {
          ok: true,
          msg: '一线救命药命中！喉鸣迅速减轻，血压大幅回升！',
          tone: 'success',
          visualEvent: { mode: 'syringe', fluidColor: '#ffe078', label: 'EPINEPHRINE 0.5mg IM', badge: '大腿外侧肌注', tone: 'ok', caption: '肾上腺素 0.5mg 肌注生效，喉头水肿与休克迅速逆转！' },
        };
      } else {
        bed.vitals.hr = Math.min(166, bed.vitals.hr + 30);
        bed.vitals.sbp = Math.min(196, bed.vitals.sbp + 22);
        bed.vitals.stability = Math.max(10, bed.vitals.stability - 22);
        this.mistakes.push(`#${bed.caseData.bedNum} 非过敏休克/非骤停期误用肾上腺素，心率血压剧烈飙升`);
        bed.addLog(clock, '致命错药！非过敏休克乱打肾上腺素导致血压心率暴涨，诱发室颤或脑出血风险！', 'bad');
        sound.playCrisisAlarm();
        return { ok: true, msg: '致命错药！心率与血压暴涨，立即停止误用肾上腺素！', tone: 'danger' };
      }
    }

    if (actionId === 'drug_rtpa') {
      if (!bed.completedActions.has('u_iv')) {
        sound.playClick('bad');
        return { ok: false, msg: '静脉溶栓必须先【建立外周静脉通路】！', tone: 'warn' };
      }
      bed.completedActions.add(actionId);
      if (dx === 'ischemic_stroke') {
        if (!bed.completedActions.has('u_head_ct')) {
          bed.vitals.stability = Math.max(12, bed.vitals.stability - 24);
          this.mistakes.push('1号床：未做急诊头颅 CT 排除脑出血前盲目推注阿替普酶溶栓（重大医疗安全红线！）');
          bed.addLog(clock, '重大安全红线违规！未做头颅 CT 排除脑出血前盲目溶栓，一旦是脑出血将瞬间致命！', 'bad');
          sound.playCrisisAlarm();
          return { ok: true, msg: '严重违规！溶栓前必须先做【急诊头颅 CT】排除脑出血！', tone: 'danger' };
        }
        bed.vitals.stability = Math.min(100, bed.vitals.stability + this.stabBoost(30));
        bed.deteriorationScale *= 0.32;
        bed.addLog(clock, '黄金 4.5h 窗内完成 CT 排出血并予阿替普酶 rt-PA 静脉溶栓！脑血管再通在望！', 'good');
        this.goodDecisions.push('严格先查血糖与头颅 CT 排出血，再果断于黄金窗内实施 rt-PA 静脉溶栓');
        sound.playWarmChord();
        return { ok: true, msg: '阿替普酶 rt-PA 静脉溶栓顺利启动！患者言语与肢体功能初现好转！', tone: 'success' };
      } else {
        bed.vitals.stability = Math.max(8, bed.vitals.stability - 26);
        this.mistakes.push(`#${bed.caseData.bedNum} 非缺血性脑卒中盲目使用强效溶栓药 rt-PA，触发致命大出血风险！`);
        bed.addLog(clock, '灾难性错药！对非脑梗死患者盲目使用 rt-PA 溶栓，极易引发颅内/消化道大出血！', 'bad');
        sound.playCrisisAlarm();
        return { ok: true, msg: '灾难性错药！该患者并非缺血性脑卒中，严禁使用 rt-PA 溶栓！', tone: 'danger' };
      }
    }

    if (actionId === 'drug_dextrose') {
      if (!bed.completedActions.has('u_iv')) {
        sound.playClick('bad');
        return { ok: false, msg: '静推 50% 高糖需先【建立外周静脉通路】！', tone: 'warn' };
      }
      bed.completedActions.add(actionId);
      if (dx === 'hypoglycemia') {
        bed.vitals.hr = 88;
        bed.vitals.sbp = 114;
        bed.vitals.spo2 = 98;
        bed.vitals.stability = Math.min(100, bed.vitals.stability + this.stabBoost(36));
        bed.deteriorationScale *= 0.22;
        bed.addLog(clock, '神效复苏！50% 葡萄糖 40mL 静推完毕，周小宇迅速睁眼清醒，右侧无力完全消失！', 'good');
        this.goodDecisions.push('快速查出 1.8 mmol/L 低血糖伪卒中，果断静推 50% 高糖立竿见影苏醒');
        sound.playWarmChord();
        return {
          ok: true,
          msg: '特效救命药命中！50% 高糖推完几分钟，患者彻底清醒过来了！',
          tone: 'success',
          visualEvent: { mode: 'syringe', fluidColor: '#fff2b8', label: '50% DEXTROSE 40mL IV', badge: '高糖静脉推注', tone: 'ok', caption: '50% 高渗葡萄糖推注生效，大脑供能瞬间恢复！' },
        };
      } else if (dx === 'dka') {
        bed.vitals.stability = Math.max(8, bed.vitals.stability - 26);
        this.mistakes.push(`#${bed.caseData.bedNum} 致命红线！DKA 患者血糖已高达 29.4 mmol/L，误推 50% 高糖雪上加霜诱发高渗昏迷！`);
        bed.addLog(clock, '💀 致命错药！患者系 DKA 爆表高血糖（29.4 mmol/L），静推高糖导致致命高渗昏迷！', 'bad');
        sound.playCrisisAlarm();
        return {
          ok: true,
          msg: '💀 致命错药！血糖已经 29.4 爆表了还推高糖？！立刻改用补液 + 小剂量胰岛素！',
          tone: 'danger',
          visualEvent: { mode: 'error', badge: '高糖红线冲突', tone: 'danger', shortMsg: 'DKA 误推 50% 葡萄糖！' },
        };
      } else {
        bed.vitals.stability = Math.max(10, bed.vitals.stability - 6);
        this.mistakes.push(`#${bed.caseData.bedNum} 血糖正常却盲目静推 50% 高糖，延误真正病因救治`);
        bed.addLog(clock, '盲目推注高糖！该患者血糖正常，高血糖反而加重脑/心肌缺血损伤！', 'bad');
        sound.playClick('bad');
        return { ok: true, msg: '患者并非低血糖！盲目推注高糖无效且耽误时间！', tone: 'warn' };
      }
    }

    if (actionId === 'drug_insulin_iv') {
      if (!bed.completedActions.has('u_iv')) {
        sound.playClick('bad');
        return { ok: false, msg: '小剂量胰岛素持续静滴必须先【建立外周静脉通路】！', tone: 'warn' };
      }
      bed.completedActions.add(actionId);
      if (dx === 'dka') {
        bed.vitals.hr = 94;
        bed.vitals.rr = 20;
        bed.vitals.stability = Math.min(100, bed.vitals.stability + this.stabBoost(32));
        bed.deteriorationScale *= 0.24;
        bed.addLog(clock, '精准命中 DKA 核心方案！小剂量胰岛素（0.1 U/kg/h）持续微泵静滴，酮体与血糖稳步回落！', 'good');
        this.goodDecisions.push('精准识别 DKA 爆表高糖，规范联用补液与小剂量胰岛素持续静滴');
        sound.playWarmChord();
        return {
          ok: true,
          msg: 'DKA 核心方案命中！小剂量胰岛素持续静滴起效，烂苹果呼吸与酸中毒迅速缓解！',
          tone: 'success',
          visualEvent: { mode: 'syringe', fluidColor: '#a6f0d2', label: 'INSULIN 0.1U/kg/h IV', badge: '胰岛素微泵静滴', tone: 'ok', caption: '小剂量胰岛素持续静滴中，平稳降糖消除酮症！' },
        };
      } else if (dx === 'hypoglycemia') {
        bed.vitals.stability = Math.max(5, bed.vitals.stability - 34);
        this.mistakes.push(`#${bed.caseData.bedNum} 致命医疗红线！低血糖昏迷（1.8 mmol/L）误用胰岛素致死风险！`);
        bed.addLog(clock, '💀 致命红线事故！低血糖患者错打胰岛素会导致不可逆脑死亡！', 'bad');
        sound.playCrisisAlarm();
        return {
          ok: true,
          msg: '💀 致命错药！这是低血糖昏迷不是高糖！绝不能打胰岛素，快推 50% 高糖！',
          tone: 'danger',
          visualEvent: { mode: 'error', badge: '致命红线事故', tone: 'danger', shortMsg: '低血糖误用胰岛素！' },
        };
      } else {
        bed.vitals.stability = Math.max(10, bed.vitals.stability - 12);
        bed.addLog(clock, '选错药！非高糖危象患者盲目静滴胰岛素易诱发严重低血糖！', 'bad');
        sound.playClick('bad');
        return { ok: true, msg: '选错药！该患者血糖正常，严禁静滴胰岛素！', tone: 'danger' };
      }
    }

    if (actionId === 'drug_nitro') {
      bed.completedActions.add(actionId);
      if (dx === 'ischemic_stroke') {
        bed.vitals.sbp = Math.max(110, bed.vitals.sbp - 34);
        bed.vitals.stability = Math.max(10, bed.vitals.stability - 22);
        this.mistakes.push('急性缺血性脑卒中期误用硝酸甘油暴力降压，导致缺血半暗带脑灌注骤降！');
        bed.addLog(clock, '红线误治！急性脑梗死期需要允许性高血压维持脑灌注，含服硝酸甘油暴力降压加重偏瘫！', 'bad');
        sound.playCrisisAlarm();
        return { ok: true, msg: '卒中降压红线！暴力降压导致脑血流灌注暴跌，偏瘫加重！', tone: 'danger' };
      } else if (bed.vitals.sbp < 95) {
        bed.vitals.sbp = Math.max(54, bed.vitals.sbp - 22);
        bed.vitals.dbp = Math.max(34, bed.vitals.dbp - 14);
        bed.vitals.hr = Math.min(160, bed.vitals.hr + 16);
        bed.vitals.stability = Math.max(10, bed.vitals.stability - 24);
        this.mistakes.push(`#${bed.caseData.bedNum} 收缩压 < 95 mmHg 时误用硝酸甘油诱发休克暴跌`);
        bed.addLog(clock, '红线禁忌触发！低血压时误用硝酸甘油导致血压断崖式下跌！', 'bad');
        sound.playCrisisAlarm();
        return { ok: true, msg: '低血压禁忌！血压暴跌，快补液稳压！', tone: 'danger' };
      } else if (dx === 'stemi') {
        bed.vitals.sbp -= 6;
        bed.vitals.stability = Math.min(100, bed.vitals.stability + 5);
        bed.addLog(clock, '血压稳住后小剂量含服硝酸甘油，胸痛略有缓解。', 'good');
        sound.playClick('good');
        return { ok: true, msg: '血压安全前提下应用硝酸甘油，胸痛减轻。', tone: 'success' };
      } else {
        bed.vitals.sbp = Math.max(60, bed.vitals.sbp - 16);
        bed.vitals.stability = Math.max(10, bed.vitals.stability - 12);
        bed.addLog(clock, '选错药！非心绞痛患者使用硝酸甘油无益且降压。', 'bad');
        sound.playClick('bad');
        return { ok: true, msg: '不对症！硝酸甘油对该患者无益！', tone: 'danger' };
      }
    }

    if (actionId === 'drug_steroid') {
      if (!bed.completedActions.has('u_iv')) {
        sound.playClick('bad');
        return { ok: false, msg: '静脉糖皮质激素需先【建立外周静脉通路】！', tone: 'warn' };
      }
      bed.completedActions.add(actionId);
      if (dx === 'anaphylaxis') {
        bed.vitals.stability = Math.min(100, bed.vitals.stability + this.stabBoost(10));
        bed.addLog(clock, '已予静脉甲泼尼龙预防双相过敏复发。', 'good');
        sound.playClick('good');
        return { ok: true, msg: '激素辅助用药生效，降低双相过敏风险！', tone: 'success' };
      } else {
        bed.vitals.stability = Math.max(10, bed.vitals.stability - 6);
        bed.addLog(clock, '不对症！该病种常规不建议使用大剂量糖皮质激素。', 'warn');
        sound.playClick('bad');
        return { ok: true, msg: '不对症！大剂量激素对该患者无益！', tone: 'warn' };
      }
    }

    if (actionId === 'drug_loratadine') {
      bed.completedActions.add(actionId);
      bed.vitals.stability = Math.max(10, bed.vitals.stability - (dx === 'anaphylaxis' ? 15 : 6));
      if (dx === 'anaphylaxis') {
        this.mistakes.push('过敏性休克危重期错用口服氯雷他定延误救治');
        bed.addLog(clock, '延误抢救！口服氯雷他定无法救休克，必须首选肌注肾上腺素！', 'bad');
      } else {
        bed.addLog(clock, '无效用药！口服抗过敏药对此危重症毫无作用。', 'bad');
      }
      sound.playCrisisAlarm();
      return { ok: true, msg: '选错药！口服氯雷他定无法处理当前危重病情！', tone: 'danger' };
    }

    // 4. 二线主治会诊（覆盖全部 4 种盲盒急症！）
    if (actionId === 'u_senior') {
      bed.completedActions.add('u_senior');
      let advice = '';
      if (dx === 'stemi') {
        advice = !bed.completedActions.has('u_ecg')
          ? '周二线：“胸痛大汗第一优先拉 12 导联 ECG！注意血压不到 95 千万别给硝酸甘油！”'
          : bed.lockedDiagnosisId !== 'stemi'
          ? '周二线：“ST 段弓背抬高摆在眼前了，先锁定【急性心肌梗死】诊断，再给双联抗血小板！”'
          : !bed.completedActions.has('drug_dapt')
          ? '周二线：“诊断精准！从药柜予双联抗血小板负荷，我签字确认 PCI 绿通！”'
          : '周二线：“绿通授权已签字！盯紧室颤危象，稳住后立刻送【胸痛中心 PCI 导管室】！”';
      } else if (dx === 'anaphylaxis') {
        advice = !bed.completedActions.has('drug_epi_im')
          ? '周二线：“海鲜过敏 + 喉鸣 + 血压 70 多，典型过敏性休克！别犹豫，首选【肾上腺素 0.5mg 肌注】！”'
          : '周二线：“肾上腺素非常果断！锁定诊断、吸氧补液到位后就能转【急诊留观室】！”';
      } else if (dx === 'aortic_dissection') {
        bed.vitals.sbp = Math.max(66, bed.vitals.sbp - 42);
        bed.vitals.stability = Math.max(6, bed.vitals.stability - 34);
        this.mistakes.push(`#${bed.caseData.bedNum} 致命医疗红线！主动脉夹层误按心梗负荷双联抗血小板，触发假腔撕裂大出血！`);
        bed.addLog(clock, '💀 致命临床红线触发！！患者系【主动脉夹层】而非心梗，负荷抗血小板导致夹层假腔出血急剧恶化！', 'bad');
        sound.playCrisisAlarm();
        return { ok: true, msg: '💀 致命红线事故！这是主动脉夹层不是心梗，抗栓诱发夹层大出血！立即控压！', tone: 'danger' };
      } else if (dx === 'ischemic_stroke') {
        advice = !bed.completedActions.has('u_head_ct') || !bed.completedActions.has('u_glucose')
          ? '周二线：“偏瘫失语 2.5 小时还在 4.5h 溶栓窗内！铁律：先测【指尖血糖】+ 急查【头颅 CT】排出血，千万别拿硝酸甘油乱降血压！”'
          : !bed.completedActions.has('drug_rtpa')
          ? '周二线：“CT 已排除出血、血糖正常！锁定【急性缺血性脑卒中】，建通路立刻予【阿替普酶 rt-PA 溶栓】，我签字授权！”'
          : '周二线：“溶栓时机抢得太漂亮了！立即点【启动卒中中心 · 神经内科卒中单元】转入！”';
      } else if (dx === 'hypoglycemia') {
        advice = !bed.completedActions.has('u_glucose')
          ? '周二线：“19 岁大学生突发昏睡大汗伴偏瘫，别急着当脑中风！第一时间查【床旁指尖血糖】！”'
          : !bed.completedActions.has('drug_dextrose')
          ? '周二线：“血糖 1.8 mmol/L！典型的低血糖伪卒中！建静脉通路立刻推【50% 葡萄糖 40mL】！”'
          : '周二线：“高糖推完人就醒了！锁定【重度低血糖昏迷】诊断后转【急诊留观室】观察即可！”';
      } else if (dx === 'aortic_dissection') {
        advice = !bed.completedExams.has('bilateral_bp')
          ? '周二线：“撕裂样胸痛放射后背 + 高血压 186，红警！！先量【双侧上肢血压】并拉 ECG，千万别盲目按心梗给双抗！”'
          : !bed.completedActions.has('drug_esmolol')
          ? '周二线：“双臂压差 48mmHg！典型主动脉夹层！快建静脉通路予【艾司洛尔+硝普钠控压降心率】，并急查【主动脉增强 CTA】！”'
          : '周二线：“血压心率控制得非常漂亮！CTA 确诊后立刻启动【心外科绿通 · 急诊主动脉手术】，我签字授权！”';
      } else if (dx === 'tension_pneumo') {
        advice = !bed.completedActions.has('proc_thoracentesis')
          ? '周二线：“左侧呼吸音彻底消失 + 气管右偏 + 颈静脉怒张，教科书级张力性气胸！别等拍片了，立刻行【胸腔穿刺排气减压】！”'
          : '周二线：“那一针排气减压太漂亮了！锁定【急性张力性气胸】诊断后转【留观/专科病房】接闭式引流即可！”';
      } else if (dx === 'dka') {
        advice = !bed.completedActions.has('drug_insulin_iv')
          ? '周二线：“血糖 29.4 爆表 + 烂苹果味深大呼吸，典型糖尿病酮症酸中毒（DKA）！记住两板斧：大量【生理盐水补液】+ 【小剂量胰岛素持续静滴】！”'
          : '周二线：“补液加小剂量胰岛素非常规范！锁定【DKA】诊断后转【专科病房监护】监测血钾与血气！”';
      } else if (dx === 'endstage_hf') {
        advice = '周二线（轻声叹息）：“吴奶奶多器官衰竭已到医学尽头，且生前明确签了缓和医疗预嘱。吸氧让她舒服些，锁定诊断后启动【缓和医疗 · 家属床旁体面告别】吧——有时治愈，常常帮助，总是安慰。”';
      }
      bed.addLog(clock, advice, 'warn');
      sound.playClick('good');
      return { ok: true, msg: advice, tone: 'info' };
    }

    // 5. 三大专科转归处置
    if (actionId === 'disp_pci') {
      if (dx !== 'stemi') {
        bed.vitals.stability = Math.max(10, bed.vitals.stability - 8);
        this.mistakes.push(`#${bed.caseData.bedNum} 误将非心梗患者派往心内科 PCI 导管室`);
        bed.addLog(clock, '转归错误！心内科导管室驳回：该患者并非急性心肌梗死！', 'bad');
        sound.playClick('bad');
        return { ok: false, msg: '选错专科！导管室驳回：该患者不是急性心梗！', tone: 'danger' };
      }
      const missing = [];
      if (bed.lockedDiagnosisId !== 'stemi') missing.push('锁定【急性心肌梗死】诊断');
      if (!bed.completedActions.has('u_ecg')) missing.push('12 导联心电图');
      if (!bed.completedActions.has('drug_dapt')) missing.push('双联抗血小板负荷');
      if (!bed.completedActions.has('u_senior')) missing.push('二线主治确认');
      if (missing.length > 0) {
        sound.playClick('bad');
        return { ok: false, msg: `PCI 绿通前置未就绪：${missing.join('、')}`, tone: 'warn' };
      }
      if (bed.crisisState === 'none') {
        this.triggerVFCrisis(bed);
        return { ok: false, msg: '准备转运瞬间老陈突发室颤！立即先做 200J 电除颤！', tone: 'danger' };
      }
      bed.completedActions.add(actionId);
      bed.resolved = true; bed.outcome = 'saved';
      bed.addLog(clock, '胸痛中心 PCI 绿通全速启动！老陈已安全转运导管室！', 'good');
      sound.playWarmChord();
      this.checkAllBedsResolved();
      return { ok: true, msg: this.finished ? '两床抢救全部圆满结案！' : '1号床已安全转运导管室！快切去看 2 号床！', tone: 'success' };
    }

    if (actionId === 'disp_cardiac_surg') {
      if (dx !== 'aortic_dissection') {
        bed.vitals.stability = Math.max(10, bed.vitals.stability - 8);
        this.mistakes.push(`#${bed.caseData.bedNum} 误将非主动脉夹层患者派往心外科急诊开胸手术`);
        bed.addLog(clock, '转归错误！心外科驳回：该患者并非主动脉夹层！', 'bad');
        sound.playClick('bad');
        return { ok: false, msg: '选错专科！心外科驳回：该患者并非主动脉夹层！', tone: 'danger' };
      }
      const missing = [];
      if (bed.lockedDiagnosisId !== 'aortic_dissection') missing.push('锁定【主动脉夹层】诊断');
      if (!bed.completedActions.has('u_cta')) missing.push('急诊主动脉增强 CTA 确诊');
      if (!bed.completedActions.has('drug_esmolol')) missing.push('艾司洛尔+硝普钠静脉控压');
      if (!bed.completedActions.has('u_senior')) missing.push('二线主治确认');
      if (missing.length > 0) {
        sound.playClick('bad');
        return { ok: false, msg: `心外科手术绿通前置未就绪：${missing.join('、')}`, tone: 'warn' };
      }
      bed.completedActions.add(actionId);
      bed.resolved = true; bed.outcome = 'saved';
      bed.addLog(clock, '心外科绿通全速开启！李国栋已平稳转入急诊手术室行主动脉置换术！', 'good');
      sound.playWarmChord();
      this.checkAllBedsResolved();
      return { ok: true, msg: this.finished ? '胸痛红线双床专场圆满结案！' : '1号床主动脉夹层已安全转送心外科！快切去看 2 号床！', tone: 'success' };
    }

    if (actionId === 'disp_stroke_unit') {
      if (dx !== 'ischemic_stroke') {
        bed.vitals.stability = Math.max(10, bed.vitals.stability - 8);
        this.mistakes.push(`#${bed.caseData.bedNum} 误将非脑卒中患者送往神经内科卒中单元`);
        bed.addLog(clock, '转归错误！卒中中心驳回：该患者并非缺血性脑卒中！', 'bad');
        sound.playClick('bad');
        return { ok: false, msg: '选错专科！卒中单元驳回：请核对该患者真实病因（警惕低血糖伪卒中）！', tone: 'danger' };
      }
      const missing = [];
      if (bed.lockedDiagnosisId !== 'ischemic_stroke') missing.push('锁定【急性缺血性脑卒中】诊断');
      if (!bed.completedActions.has('u_head_ct')) missing.push('急诊头颅 CT 排除出血');
      if (!bed.completedActions.has('u_glucose')) missing.push('测指尖血糖排除伪卒中');
      if (!bed.completedActions.has('drug_rtpa')) missing.push('阿替普酶 rt-PA 静脉溶栓');
      if (!bed.completedActions.has('u_senior')) missing.push('二线主治确认');
      if (missing.length > 0) {
        sound.playClick('bad');
        return { ok: false, msg: `卒中中心绿通前置未就绪：${missing.join('、')}`, tone: 'warn' };
      }
      bed.completedActions.add(actionId);
      bed.resolved = true; bed.outcome = 'saved';
      bed.addLog(clock, '卒中中心绿通启动！赵大爷已完成溶栓并安全转入神经内科卒中单元！', 'good');
      sound.playWarmChord();
      this.checkAllBedsResolved();
      return { ok: true, msg: this.finished ? '两床抢救全部圆满结案！' : '1号床赵大爷已转入卒中单元！快切去看 2 号床！', tone: 'success' };
    }

    if (actionId === 'disp_observe') {
      if (dx === 'stemi' || dx === 'ischemic_stroke' || dx === 'aortic_dissection') {
        bed.vitals.stability = Math.max(10, bed.vitals.stability - 8);
        this.mistakes.push(`#${bed.caseData.bedNum} 试图将极高危心梗/夹层/脑卒中送普通留观室`);
        bed.addLog(clock, '致命转归误判！心梗/主动脉夹层/脑卒中必须进对应专科绿通，严禁送留观室！', 'bad');
        sound.playClick('bad');
        return { ok: false, msg: '转归错误！该极高危患者必须进胸痛/心外/卒中绿通，不能留观！', tone: 'danger' };
      }
      const missing = [];
      if (dx === 'anaphylaxis') {
        if (bed.lockedDiagnosisId !== 'anaphylaxis') missing.push('锁定【严重过敏性休克】诊断');
        if (!bed.completedActions.has('drug_epi_im')) missing.push('肾上腺素 0.5mg 肌注');
        if (!this.isTutorial()) {
          if (!bed.completedActions.has('u_oxygen')) missing.push('高流量面罩吸氧');
          if (!bed.completedActions.has('u_fluids')) missing.push('建立通路+快速补液');
        }
      } else if (dx === 'hypoglycemia') {
        if (bed.lockedDiagnosisId !== 'hypoglycemia') missing.push('锁定【重度低血糖昏迷】诊断');
        if (!bed.completedActions.has('u_glucose')) missing.push('床旁指尖血糖确诊');
        if (!bed.completedActions.has('drug_dextrose')) missing.push('50% 葡萄糖静推复苏');
      } else if (dx === 'tension_pneumo') {
        if (bed.lockedDiagnosisId !== 'tension_pneumo') missing.push('锁定【急性张力性气胸】诊断');
        if (!bed.completedActions.has('proc_thoracentesis')) missing.push('胸腔穿刺排气减压');
        if (!bed.completedActions.has('u_oxygen')) missing.push('高流量面罩吸氧');
      } else if (dx === 'dka') {
        if (bed.lockedDiagnosisId !== 'dka') missing.push('锁定【糖尿病酮症酸中毒】诊断');
        if (!bed.completedActions.has('u_fluids')) missing.push('生理盐水快速补液');
        if (!bed.completedActions.has('drug_insulin_iv')) missing.push('小剂量胰岛素持续静滴');
      } else if (dx === 'endstage_hf') {
        return { ok: false, msg: '吴奶奶系终末期人文病例，请予吸氧舒缓并启动【缓和医疗 · 家属床旁体面告别】！', tone: 'warn' };
      }
      if (missing.length > 0) {
        sound.playClick('bad');
        return { ok: false, msg: `患者尚未完全脱险，转收治前请先完成：${missing.join('、')}`, tone: 'warn' };
      }
      bed.completedActions.add(actionId);
      bed.resolved = true; bed.outcome = 'saved';
      bed.addLog(clock, `${bed.caseData.patient.shortName}已彻底脱险平稳，安全转入留观/专科病房监护！`, 'good');
      sound.playWarmChord();
      this.checkAllBedsResolved();
      return {
        ok: true,
        msg: this.isTutorial()
          ? '岗前新手模拟演练顺利通关！'
          : this.finished
          ? '两床抢救全部圆满结案！'
          : '该床已平稳转出！快切床照看另一位患者！',
        tone: 'success',
      };
    }

    if (actionId === 'disp_palliative') {
      if (dx !== 'endstage_hf') {
        sound.playClick('bad');
        return { ok: false, msg: '该患者仍有明确可逆抢救指征！严禁轻言放弃，请全力救治！', tone: 'danger' };
      }
      const missing = [];
      if (bed.lockedDiagnosisId !== 'endstage_hf') missing.push('锁定【终末期心衰·多器官衰竭】诊断');
      if (!bed.completedActions.has('u_oxygen')) missing.push('吸氧舒缓呼吸困难');
      if (!bed.completedActions.has('u_senior')) missing.push('呼叫二线主治共同与家属确认预嘱');
      if (missing.length > 0) {
        sound.playClick('bad');
        return { ok: false, msg: `启动缓和医疗前请先完成：${missing.join('、')}`, tone: 'warn' };
      }
      bed.completedActions.add(actionId);
      bed.resolved = true;
      bed.outcome = 'saved'; // 医学人文圆满结案（不计为失误失败！）
      bed.addLog(clock, '遵循吴奶奶生前预嘱启动缓和医疗：停去刺耳警报，调暖床头灯光，老人在女儿轻柔歌声中安详体面告别。', 'good');
      this.goodDecisions.push('面对终末期医学边界，以专业与悲悯尊重患者生前预嘱，守护生命最后尊严');
      sound.playWarmChord();
      this.checkAllBedsResolved();
      return { ok: true, msg: '吴奶奶在女儿轻声哼唱中安详离去。“有时治愈，常常帮助，总是安慰。”', tone: 'success' };
    }

    return { ok: false, msg: '未知临床指令' };
  }

  // 急诊夜班质控综合评级（S / A / B / C）
  evaluateShiftGrade() {
    const savedCount = this.beds.filter((b) => b.outcome === 'saved').length;
    const totalExams = this.beds.reduce((acc, b) => acc + b.completedExams.size, 0);
    const mistakeCount = this.mistakes.length;

    let score = savedCount * 42 + Math.min(16, totalExams * 3) - mistakeCount * 15;
    if (this.elapsedSec < 160 && savedCount === 2) score += 8;
    score = Math.max(0, Math.min(100, Math.round(score)));

    let grade = 'C';
    if (savedCount === 2 && mistakeCount === 0 && totalExams >= 3) grade = 'S';
    else if (savedCount === 2 && mistakeCount <= 1) grade = 'A';
    else if (savedCount >= 1) grade = 'B';

    return {
      grade,
      score,
      savedCount,
      totalExams,
      mistakeCount,
    };
  }
}
