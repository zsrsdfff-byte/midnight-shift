import { GameState } from './engine/gameState.js';
import { ClinicalEngine } from './engine/clinicalEngine.js';
import { WorldRenderer } from './world/worldRenderer.js';
import { MonitorCanvasRenderer } from './ui/monitorCanvas.js';
import { UIManager } from './ui/uiManager.js';
import { DIALOGUES } from './data/dialogues.js';
import { RANDOM_EVENTS } from './data/events.js';
import { sound } from './engine/audio.js';

// 《夜班零点》Midnight Shift v1.5 完整 7 天周排班循环 + 住院医技能树 + 8 大盲盒急症主控入口
const gameState = new GameState();
const clinicalEngine = new ClinicalEngine(gameState);

const monitorRenderer = new MonitorCanvasRenderer(
  document.getElementById('ecg-canvas'),
  document.getElementById('defib-ecg-canvas'),
  document.getElementById('cpr-ecg-canvas'),
  document.getElementById('ecg-12lead-canvas')
);

let worldRenderer = null;
let ui = null;

function syncSceneAmbience() {
  if (gameState.scene === 'er') sound.setAmbience('er');
  else if (gameState.scene === 'street') sound.setAmbience('street');
  else sound.setAmbience('hospital_day');
}

function triggerRandomEventPool(poolKey, preferredId = null, onDone = null) {
  const pool = RANDOM_EVENTS[poolKey] || [];
  let ev = null;
  if (preferredId) {
    ev = pool.find((e) => e.id === preferredId && !gameState.seenEvents.includes(e.id));
  }
  if (!ev) {
    const unseen = pool.filter((e) => !gameState.seenEvents.includes(e.id));
    if (unseen.length > 0) ev = unseen[Math.floor(Math.random() * unseen.length)];
  }
  if (ev) ui.openRandomEvent(ev, onDone);
  else if (onDone) onDone();
}

function handleWorldInteract(hotspotId) {
  // ===== 急诊室交互（Day 1 & Day 4 共用）=====
  const shiftEnded =
    (gameState.day === 1 && !!gameState.flags.day1Outcome) ||
    (gameState.day === 4 && !!gameState.flags.day4Outcome);

  if (hotspotId === 'er_bed_1') {
    if (shiftEnded) {
      ui.showToast('本班抢救已全部结案，请前往下方【急诊出口门】下夜班！', 'info');
      return;
    }
    sound.playClick();
    ui.openERModal(0);
    return;
  }

  if (hotspotId === 'er_bed_2') {
    if (!clinicalEngine.beds[1].arrived) {
      ui.showToast('2 号抢救床目前空置待命。', 'info');
      return;
    }
    if (shiftEnded) {
      ui.showToast('本班抢救已全部结案，请前往下方【急诊出口门】下夜班！', 'info');
      return;
    }
    sound.playClick();
    ui.openERModal(1);
    return;
  }

  if (hotspotId === 'er_senior') {
    const res = clinicalEngine.executeOrder('u_senior');
    ui.showToast(res.msg, 'info');
    return;
  }

  if (hotspotId === 'er_exit_door') {
    if (!shiftEnded) {
      ui.showToast('抢救床还有危重患者未结案，不能擅离急诊岗位！', 'warn');
      return;
    }
    if (gameState.day === 1) enterDay2Rest();
    else enterDay5Rest();
    return;
  }

  // ===== 霓虹烟火大道交互（Day 2 / Day 3 傍晚 / Day 5 / Day 7 周日）=====
  if (hotspotId === 'street_hospital_gate') {
    if (gameState.day === 2 || gameState.day === 5 || gameState.day === 7) {
      ui.showToast('今天是休假补休日！主任叮嘱别往医院跑，好好在街上歇一天。', 'info');
    } else {
      ui.showToast('白班已经结束了，今晚好好享受下班时光吧。', 'info');
    }
    return;
  }

  if (hotspotId === 'street_noodle_shop') {
    // Day 3 傍晚偶遇老陈的女儿陈雨
    if (gameState.day === 3 && gameState.phase === 'day3_evening' && !gameState.flags.day3StreetReunionDone) {
      gameState.flags.day3StreetReunionDone = true;
      const lines =
        gameState.flags.day1Outcome === 'saved'
          ? DIALOGUES.day3_street_reunion_saved
          : DIALOGUES.day3_street_reunion_lost;
      sound.playWarmChord();
      ui.startDialogue(lines, () => {
        gameState.applyStats({ stamina: 24, stress: -15, xp: 10 });
        gameState.saveToStorage();
        ui.refreshHUD();
        ui.showToast('暖心收尾！回右侧【安和公寓】睡一觉，明晚迎战 Day 4 脑卒中/代谢急诊夜班！', 'success');
      });
      return;
    }
    // Day 5 清晨偶遇昨晚高糖救醒出院的大学生周小宇！
    if (gameState.day === 5 && gameState.flags.day4Bed2Outcome === 'saved' && !gameState.flags.day5StudentReunionDone) {
      gameState.flags.day5StudentReunionDone = true;
      sound.playWarmChord();
      ui.startDialogue(DIALOGUES.day5_noodle_student_reunion, () => {
        gameState.applyStats({ stamina: 20, stress: -14, xp: 10 });
        gameState.saveToStorage();
        ui.refreshHUD();
        ui.showToast('老病号街头重逢！再点面馆可正常点单，或回【安和公寓】补觉进入 Day 6 周六门诊！', 'success');
      });
      return;
    }
    ui.openShopModal('noodle');
    return;
  }

  if (hotspotId === 'street_cafe') {
    if (gameState.day === 2 && gameState.flags.bed2Outcome === 'saved' && !gameState.flags.day2SuReunionDone) {
      gameState.flags.day2SuReunionDone = true;
      gameState.flags.day2VisitedCafe = true;
      gameState.day2Activities.push('在晨光咖啡馆偶遇康复出院的苏晚晴');
      sound.playWarmChord();
      ui.startDialogue(DIALOGUES.day2_cafe_su_reunion, () => {
        gameState.applyStats({ stamina: 18, stress: -14, xp: 10, buff: '患者善意回响' });
        gameState.saveToStorage();
        ui.refreshHUD();
        ui.showToast('暖心奇遇！再点咖啡馆可正常点单，或回【安和公寓】补觉进入 Day 3！', 'success');
      });
      return;
    }
    ui.openShopModal('cafe');
    return;
  }

  if (hotspotId === 'street_bbq_bar') {
    ui.openShopModal('bbq_bar');
    return;
  }

  if (hotspotId === 'street_heimlich') {
    if (gameState.flags.streetHeimlichDone) return;
    ui.openHeimlichModal();
    return;
  }

  if (hotspotId === 'street_apartment') {
    ui.openShopModal('apartment');
    return;
  }

  // ===== 综合门诊交互（Day 3：林阿姨/张浩/许晴 & Day 6：孙大伯/沈佳/王建军，共 6 例！）=====
  if (hotspotId === 'clinic_desk') {
    if (gameState.day === 3) {
      const d3Ids = ['clinic_lin_hypoglycemia', 'clinic_zhang_hyperventilation', 'clinic_xu_anemia'];
      const d3Idx = [0, 1, 4];
      const done = d3Ids.filter((id) => gameState.flags.clinicCasesDone.includes(id)).length;
      if (done >= 3) {
        ui.showToast('上午三位门诊患者已诊毕！走下方【诊室出口】去心内科病房查房。', 'info');
        return;
      }
      ui.openClinicCase(d3Idx[done]);
    } else {
      const d6Ids = ['clinic_sun_angina', 'clinic_shen_hyperthyroid', 'clinic_wang_gout'];
      const d6Idx = [2, 3, 5];
      const done = d6Ids.filter((id) => gameState.flags.clinicCasesDone.includes(id)).length;
      if (done >= 3) {
        ui.showToast('周六上午三位门诊患者已诊毕！走下方【诊室出口】去神经内科病房查房。', 'info');
        return;
      }
      ui.openClinicCase(d6Idx[done]);
    }
    return;
  }

  if (hotspotId === 'clinic_exit_to_ward') {
    const dayIds =
      gameState.day === 3
        ? ['clinic_lin_hypoglycemia', 'clinic_zhang_hyperventilation', 'clinic_xu_anemia']
        : ['clinic_sun_angina', 'clinic_shen_hyperthyroid', 'clinic_wang_gout'];
    const done = dayIds.filter((id) => gameState.flags.clinicCasesDone.includes(id)).length;
    if (done < 3) {
      ui.showToast(`诊室里还有 ${3 - done} 位候诊患者没看完，请先在【门诊诊桌】完成上午接诊！`, 'warn');
      return;
    }
    if (gameState.day === 3) enterDay3Ward();
    else enterDay6Ward();
    return;
  }

  // ===== 病房交互（Day 3 心内病房老陈 & Day 6 神内病房赵大爷：升级为真实查房工作台！）=====
  if (hotspotId === 'ward_bed_12') {
    if (gameState.day === 3) {
      if (gameState.flags.day3WardVisited) {
        ui.showToast('查房记录已完成，可以走出病房下班去霓虹大道吃晚饭了！', 'info');
        return;
      }
      if (gameState.flags.day1Outcome === 'saved') {
        ui.openWardRounds('day3_chen', () => {
          gameState.flags.day3WardVisited = true;
          gameState.clockText = '17:30';
          gameState.saveToStorage();
          ui.refreshHUD();
          ui.showToast('心内科查房圆满完成！走到底部【病房出口门】，下班去霓虹大道吃晚饭！', 'success');
        });
      } else {
        sound.playWarmChord();
        ui.startDialogue(DIALOGUES.day3_ward_lost, () => {
          gameState.flags.day3WardVisited = true;
          gameState.clockText = '17:30';
          gameState.applyStats({ xp: 10 });
          gameState.saveToStorage();
          ui.refreshHUD();
          ui.showToast('查房记录完成，走出病房去霓虹大道透透气吧。', 'info');
        });
      }
    } else {
      if (gameState.flags.day6WardVisited) {
        ui.showToast('卒中单元查房已完成！走出医院迎接 Day 7 完整周日休假吧！', 'info');
        return;
      }
      if (gameState.flags.day4Bed1Outcome === 'saved') {
        ui.openWardRounds('day6_zhao', () => {
          gameState.flags.day6WardVisited = true;
          gameState.clockText = '17:30';
          gameState.saveToStorage();
          ui.refreshHUD();
          ui.showToast('卒中单元查房圆满结束！走出病房出口迎接周日全天休假！', 'success');
        });
      } else {
        sound.playWarmChord();
        ui.startDialogue(DIALOGUES.day6_ward_zhao_lost, () => {
          gameState.flags.day6WardVisited = true;
          gameState.clockText = '17:30';
          gameState.applyStats({ xp: 15 });
          gameState.saveToStorage();
          ui.refreshHUD();
          ui.showToast('走出病房迎接周日休假吧。', 'info');
        });
      }
    }
    return;
  }

  if (hotspotId === 'ward_exit_door') {
    if (gameState.day === 3) {
      if (!gameState.flags.day3WardVisited) {
        ui.showToast('请先去 12 号床完成今天的查房交接！', 'warn');
        return;
      }
      enterDay3EveningStreet();
    } else {
      if (!gameState.flags.day6WardVisited) {
        ui.showToast('请先去卒中床探望赵大爷完成查房交接！', 'warn');
        return;
      }
      enterDay7Sunday();
    }
  }
}

function startTutorial(skipIntro = false) {
  document.getElementById('title-screen').classList.add('hidden');
  gameState.reset();
  gameState.started = true;
  gameState.day = 1;
  gameState.phase = 'tutorial';
  gameState.timeOfDay = 'night';
  gameState.clockText = '21:50';
  clinicalEngine.startShift('tutorial');
  worldRenderer.setScene('er');
  syncSceneAmbience();
  ui.refreshHUD();
  ui.updateTutorialGuides();

  if (!skipIntro) {
    ui.startDialogue(DIALOGUES.tutorial_intro, () => {
      ui.updateTutorialGuides();
      ui.showToast('新手教程第 1 步：点击【1 号抢救床】（或走近按 E）接诊模拟演练患者！', 'info');
    });
  } else {
    ui.showToast('重新开始新手教程：请点击【1 号抢救床】开始演练！', 'info');
  }
}

function startERShift(shiftKey = 'day1', skipIntro = false) {
  const isDay1 = shiftKey === 'day1';
  const isCampaign = shiftKey === 'day1' || shiftKey === 'day4';
  gameState.day = shiftKey === 'day4' ? 4 : 1;
  gameState.phase = shiftKey === 'day4' ? 'day4_er' : 'er_shift';
  gameState.timeOfDay = 'night';
  gameState.clockText = '22:15';
  if (shiftKey === 'day4') {
    gameState.flags.day4Outcome = null;
    gameState.flags.day4Bed1Outcome = null;
    gameState.flags.day4Bed2Outcome = null;
  } else {
    gameState.flags.day1Outcome = null;
    gameState.flags.bed1Outcome = null;
    gameState.flags.bed2Outcome = null;
  }
  clinicalEngine.startShift(shiftKey);
  worldRenderer.setScene('er');
  syncSceneAmbience();
  ui.refreshHUD();
  ui.updateTutorialGuides();

  if (shiftKey === 'dissection') {
    ui.showToast('⚠ 红线挑战开启！双床均为剧烈胸痛：请靠【双侧血压 + 听诊 + ECG】辨别哪床是主动脉夹层（严禁抗凝）！', 'danger');
  } else if (shiftKey === 'random') {
    ui.showToast('🎲 随机夜班盲盒开启（8大急症池随机抽签）！用床旁查体与试剂可视化揪出真实病因！', 'info');
  } else if (shiftKey === 'pneumo_dka') {
    ui.showToast('⚠ 高危急诊专场：1号床急骤呼吸窘迫 vs 2号床深大呼吸烂苹果味！', 'warn');
  } else if (shiftKey === 'endstage') {
    ui.showToast('终末期人文病例已入室：有时治愈，常常帮助，总是安慰。', 'info');
  } else if (!skipIntro && isCampaign) {
    ui.startDialogue(isDay1 ? DIALOGUES.day1_intro : DIALOGUES.day4_er_intro, () => {
      ui.showToast(
        isDay1
          ? '点击【1号抢救床】接诊盲盒患者！随时留意 2 号床新入急救！'
          : '神经与代谢夜班开启！牢记“疑似卒中先测血糖、溶栓必做头颅 CT”！',
        'info'
      );
    });
  } else {
    ui.showToast(`已开启急诊夜班——迎战双床盲盒分诊！`, 'warn');
  }
}

function handleERShiftAllResolved() {
  ui.closeERModal();
  const sk = clinicalEngine.shiftKey;

  // 岗前新手教程完成：明确询问是否重新来一遍，或正式开始主线七日值班！
  if (sk === 'tutorial') {
    ui.updateTutorialGuides();
    sound.playWarmChord();
    ui.showOutcomeModal({
      badge: '岗前新手教程 · 演练通关',
      badgeClass: 'warm',
      title: '太棒了！你已跑通《夜班零点》核心急诊流程',
      subtitle:
        '你刚刚亲手完成了【走动交互 → 床旁查体听诊 → 自主签章定诊 → 肌注肾上腺素 → 留观结案】全流程。请问是否想再重新练一遍新手教程，还是直接正式开始主线七日值班？',
      metrics: [
        { label: '岗前模拟演练', value: '顺利通关' },
        { label: '核心临床流程', value: '5 / 5 掌握' },
        { label: '主线内容预告', value: '双床急诊·门诊·病房·街区' },
      ],
      notesHtml: `
        <p><b>正式主线七日值班小贴士：</b></p>
        <p>• <b>双床并发分诊</b>：正式夜班随时会有 2 号床新入患者，注意通过顶栏切床照看；打开病历时自动开启 15% 临床专注减速。</p>
        <p>• <b>严防跨病种红线</b>：先查体再开药（例如：主动脉夹层严禁按心梗抗凝、疑似脑卒中必先测指尖血糖与头颅 CT）。</p>
        <p>• <b>脱下白大褂的烟火</b>：下夜班后可全天补休，去面馆、咖啡馆、烧烤摊解压，并迎来门诊侦探与病房查房！</p>
      `,
      actions: [
        {
          label: '已掌握基础玩法 · 正式开始主线七日值班',
          cls: 'btn-primary',
          onClick: () => {
            gameState.markTutorialCompleted();
            gameState.reset();
            gameState.started = true;
            startERShift('day1', false);
          },
        },
        {
          label: '还想再熟悉一下 · 重新来一遍新手教程',
          cls: 'btn-warm',
          onClick: () => {
            startTutorial(true);
          },
        },
      ],
    });
    return;
  }

  const isDay1 = sk === 'day1';
  const isStandalone = ['dissection', 'random', 'pneumo_dka', 'endstage'].includes(sk);
  const b1 = clinicalEngine.beds[0].outcome;
  const b2 = clinicalEngine.beds[1].outcome;

  const qc = clinicalEngine.evaluateShiftGrade();
  gameState.flags.lastShiftGrade = qc.grade;

  if (isDay1) {
    gameState.flags.bed1Outcome = b1;
    gameState.flags.bed2Outcome = b2;
    gameState.flags.day1Outcome = b1;
  } else if (sk === 'day4') {
    gameState.flags.day4Bed1Outcome = b1;
    gameState.flags.day4Bed2Outcome = b2;
    gameState.flags.day4Outcome = b1;
  }

  const savedCount = qc.savedCount;
  const xpEarned = savedCount * 20 + (qc.grade === 'S' ? 25 : qc.grade === 'A' ? 15 : 6);
  const n1 = clinicalEngine.beds[0].caseData.patient.shortName;
  const n2 = clinicalEngine.beds[1].caseData.patient.shortName;

  gameState.addJournal(
    `急诊夜班质控 ${qc.grade} 级（${qc.score}分）`,
    `接诊 ${n1}（${b1 === 'saved' ? '妥善结案' : '抢救遗憾'}）与 ${n2}（${b2 === 'saved' ? '妥善结案' : '抢救遗憾'}）；查体 ${qc.totalExams} 项，红线失误 ${qc.mistakeCount} 次。`,
    savedCount === 2 ? 'good' : 'warn'
  );
  gameState.saveToStorage();

  const mistakesHtml =
    clinicalEngine.mistakes.length > 0
      ? `<p style="color:#a82424;margin-top:6px;"><b>临床失误复盘：</b>${clinicalEngine.mistakes.join('；')}</p>`
      : '<p style="color:#225946;margin-top:6px;"><b>零跨病种红线失误</b>：临床推理、查体与安全把控堪称教科书级别！</p>';

  const goodsHtml =
    clinicalEngine.goodDecisions.length > 0
      ? `<p><b>亮点临床决策：</b><br/>• ${clinicalEngine.goodDecisions.slice(0, 5).join('<br/>• ')}</p>`
      : '';

  const gradeBadge = `${qc.grade} 级 · ${qc.score} 分`;

  if (savedCount === 2) {
    gameState.applyStats({ stamina: -36, stress: 26, money: 340, xp: xpEarned });
    ui.refreshHUD();

    const actions = isStandalone
      ? [
          { label: '再来一局随机夜班盲盒（8大急症池）', cls: 'btn-primary', onClick: () => startERShift('random', true) },
          { label: '脱下白大褂去霓虹街区吃碗热面', cls: 'btn-warm', onClick: () => enterDay2Rest() },
        ]
      : [
          {
            label: `脱下白大褂，进入 Day ${gameState.day + 1} 全天补休`,
            cls: 'btn-warm',
            onClick: () => (isDay1 ? enterDay2Rest() : enterDay5Rest()),
          },
        ];

    ui.showOutcomeModal({
      badge: `急诊夜班质控单 · ${qc.grade} 级`,
      title: `双床圆满结案！${n1}与${n2}均已妥善处置`,
      subtitle: `本次夜班完成了 ${qc.totalExams} 项床旁亲手查体、${qc.mistakeCount} 次红线失误。脱下白大褂，去人间烟火里缓一口气吧。`,
      metrics: [
        { label: '三甲质控评级', value: gradeBadge },
        { label: '补贴与经验', value: `+¥340 / +${xpEarned}XP` },
        { label: '双床结案', value: '2 / 2 圆满' },
      ],
      notesHtml: `${goodsHtml}${mistakesHtml}`,
      actions,
    });
  } else {
    ui.showOutcomeModal({
      badge: `急诊夜班质控单 · ${qc.grade} 级（存在遗憾）`,
      badgeClass: 'fail',
      title: savedCount === 1 ? '救回一人，却仍有一床没能留住……' : '双床抢救失利 · 监护仪归于沉寂',
      subtitle: `1号床${n1}：${b1 === 'saved' ? '妥善结案' : '抢救无效'} ｜ 2号床${n2}：${b2 === 'saved' ? '妥善结案' : '抢救无效'}。你可以带着真实遗憾继续前行，也可以回溯重试。`,
      metrics: [
        { label: '三甲质控评级', value: gradeBadge },
        { label: '复盘经验', value: `+${xpEarned} XP` },
        { label: '双床结果', value: `${savedCount} / 2` },
      ],
      notesHtml: `${goodsHtml}${mistakesHtml}`,
      actions: [
        {
          label: '回溯本班次重试',
          cls: 'btn-paper',
          onClick: () => startERShift(clinicalEngine.shiftKey, true),
        },
        {
          label: isStandalone ? '进入霓虹街区散心' : `承担现实，进入 Day ${gameState.day + 1} 全天补休`,
          cls: 'btn-primary',
          onClick: () => {
            gameState.applyStats({ stamina: -40, stress: 38, money: 180, xp: xpEarned });
            ui.refreshHUD();
            if (isDay1 || isStandalone) enterDay2Rest();
            else enterDay5Rest();
          },
        },
      ],
    });
  }
}

function enterDay2Rest() {
  const saved = gameState.flags.day1Outcome === 'saved';
  ui.playTransition(
    'DAY 2 · 周二',
    '下夜班全天补休 · 清晨 08:15',
    saved
      ? '脱下白大褂迎着朝阳走出急诊大楼。去吃碗热面、去咖啡馆晒晒太阳，别忘了用顶栏【技能】花经验升级！'
      : '走出急诊室时阳光刺眼。今天全天补休，去老周面馆喝口热汤缓一缓情绪吧。',
    () => {
      gameState.day = 2;
      gameState.phase = 'day2_rest';
      gameState.timeOfDay = 'dawn';
      gameState.clockText = '08:15';
      worldRenderer.setScene('street', { x: 106, y: 232 });
      syncSceneAmbience();
      gameState.saveToStorage();
      ui.refreshHUD();
      setTimeout(() => {
        ui.startDialogue(saved ? DIALOGUES.day2_dawn_saved : DIALOGUES.day2_dawn_lost);
      }, 1500);
    }
  );
}

function enterDay3Clinic() {
  ui.playTransition(
    'DAY 3 · 周三上午',
    '综合门诊 3 诊室 · 08:30',
    '补休满血复活！上午先坐诊综合门诊，像侦探一样从患者隐瞒与焦虑中抽丝剥茧。',
    () => {
      gameState.day = 3;
      gameState.phase = 'day3_clinic';
      gameState.timeOfDay = 'morning';
      gameState.clockText = '08:30';
      worldRenderer.setScene('clinic');
      syncSceneAmbience();
      gameState.saveToStorage();
      ui.refreshHUD();
      setTimeout(() => ui.startDialogue(DIALOGUES.day3_clinic_intro), 1500);
    }
  );
}

function enterDay3Ward() {
  ui.playTransition(
    'DAY 3 · 周三下午',
    '心内科 12 号病房 · 14:30',
    gameState.flags.day1Outcome === 'saved'
      ? '午休过后前往心内科病房，探望术后第二天稳步恢复中的老陈。'
      : '午后阳光斜进心内科走廊，去病房完成今日查房与病例复盘。',
    () => {
      gameState.day = 3;
      gameState.phase = 'day3_ward';
      gameState.timeOfDay = 'afternoon';
      gameState.clockText = '14:30';
      worldRenderer.setScene('ward');
      syncSceneAmbience();
      gameState.saveToStorage();
      ui.refreshHUD();
    }
  );
}

function enterDay3EveningStreet() {
  ui.playTransition(
    'DAY 3 · 周三傍晚',
    '下班时刻 · 霓虹暮色 18:30',
    '走出医院大门，华灯初上。老周面馆的红灯笼亮起来了，去吃顿晚饭再回公寓休整。',
    () => {
      gameState.phase = 'day3_evening';
      gameState.timeOfDay = 'evening';
      gameState.clockText = '18:30';
      worldRenderer.setScene('street', { x: 106, y: 232 });
      syncSceneAmbience();
      gameState.saveToStorage();
      ui.refreshHUD();
      ui.showToast('霓虹初上！去【老周深夜面馆】吃晚饭，之后回【安和公寓】睡进 Day 4 夜班 B！', 'info');
    }
  );
}

function enterDay4ER() {
  ui.playTransition(
    'DAY 4 · 周四夜班',
    '急诊夜班 B · 神经与代谢专场 22:15',
    '新的大夜班开始了。偏瘫失语、突发昏迷——在通用急诊药柜里，靠真本事区分真卒中与伪卒中！',
    () => startERShift('day4', false)
  );
}

function enterDay5Rest() {
  ui.playTransition(
    'DAY 5 · 周五',
    '下夜班全天补休 · 清晨 08:20',
    '熬过脑卒中与低血糖的双床大夜班！去老周面馆吃碗热面、升级临床技能或给公寓添件软装吧。',
    () => {
      gameState.day = 5;
      gameState.phase = 'day5_rest';
      gameState.timeOfDay = 'dawn';
      gameState.clockText = '08:20';
      worldRenderer.setScene('street', { x: 106, y: 232 });
      syncSceneAmbience();
      gameState.saveToStorage();
      ui.refreshHUD();
      setTimeout(() => {
        ui.startDialogue(DIALOGUES.day5_dawn_rest, () => {
          // Day 5 街区自然触发「老周隐痛跨天暗线」随机事件！
          triggerRandomEventPool('street', 'ev_zhou_ulcer_arc');
        });
      }, 1500);
    }
  );
}

function enterDay6Clinic() {
  ui.playTransition(
    'DAY 6 · 周六上午',
    '综合门诊 3 诊室 · 08:30',
    '周六门诊迎来两位最容易被草率误诊的患者：喊“老胃病”的保安大伯，与被说“太矫情”的新手宝妈。',
    () => {
      gameState.day = 6;
      gameState.phase = 'day6_clinic';
      gameState.timeOfDay = 'morning';
      gameState.clockText = '08:30';
      worldRenderer.setScene('clinic');
      syncSceneAmbience();
      gameState.saveToStorage();
      ui.refreshHUD();
      setTimeout(() => ui.startDialogue(DIALOGUES.day6_clinic_intro), 1500);
    }
  );
}

function enterDay6Ward() {
  ui.playTransition(
    'DAY 6 · 周六下午',
    '神经内科 · 卒中单元病房 14:30',
    gameState.flags.day4Bed1Outcome === 'saved'
      ? '前往神经内科病房，看看溶栓术后第二天正在努力抬起右手的赵大爷。'
      : '前往神经内科病房，与周二线完成卒中病例复盘。',
    () => {
      gameState.day = 6;
      gameState.phase = 'day6_ward';
      gameState.timeOfDay = 'afternoon';
      gameState.clockText = '14:30';
      worldRenderer.setScene('ward');
      syncSceneAmbience();
      gameState.saveToStorage();
      ui.refreshHUD();
    }
  );
}

function enterDay7Sunday() {
  ui.playTransition(
    'DAY 7 · 周日',
    '完整周日休假 · 自由都市时光 10:00',
    '忙碌充实的一周结束了！今天全天没有排班，自由逛街、点亮技能树、布置 402 小屋，回公寓即可查看本周执业年鉴总评！',
    () => {
      gameState.day = 7;
      gameState.phase = 'day7_sunday';
      gameState.timeOfDay = 'dawn';
      gameState.clockText = '10:00';
      worldRenderer.setScene('street', { x: 106, y: 232 });
      syncSceneAmbience();
      gameState.saveToStorage();
      ui.refreshHUD();
      ui.showToast('周日全休！自由享受霓虹大道，回【安和公寓】可查看 7 天周排班总评并开启下周无尽循环！', 'success');
    }
  );
}

function handleClinicCaseCompleted(remaining) {
  gameState.saveToStorage();
  const isD3 = gameState.day === 3;
  const dayIds = isD3
    ? ['clinic_lin_hypoglycemia', 'clinic_zhang_hyperventilation', 'clinic_xu_anemia']
    : ['clinic_sun_angina', 'clinic_shen_hyperthyroid', 'clinic_wang_gout'];
  const dayIdx = isD3 ? [0, 1, 4] : [2, 3, 5];
  const dayNames = isD3 ? ['林阿姨', '张浩', '许晴'] : ['孙大伯', '沈佳', '王建军'];
  const done = dayIds.filter((id) => gameState.flags.clinicCasesDone.includes(id)).length;

  if (done < 3) {
    gameState.clockText = done === 1 ? '09:50' : '11:05';
    ui.refreshHUD();
    const openNext = () => {
      ui.showToast(`正在呼叫下一位候诊患者【${dayNames[done]}】…`, 'info');
      setTimeout(() => ui.openClinicCase(dayIdx[done]), 420);
    };
    if (done === 2) {
      // 门诊中场触发一条随机医院临床/人文事件！
      triggerRandomEventPool('hospital', null, openNext);
    } else {
      openNext();
    }
  } else {
    gameState.clockText = '12:00';
    gameState.addJournal(
      `Day ${gameState.day} 综合门诊收官`,
      `一上午接诊完 3 位门诊患者，识破多起伪装病史并规范签发处方笺。`,
      'good'
    );
    gameState.saveToStorage();
    ui.refreshHUD();
    ui.showToast('上午三位门诊患者全部诊毕！走下方【诊室出口】前往病房查房！', 'success');
  }
}

function handleShopAction(shopId, item) {
  if (item.action === 'colleague_hangout_zhou') {
    gameState.flags.zhouHangoutDone = true;
    gameState.day2Activities.push('在阿强烧烤约周二线撸串谈心');
    gameState.applyStats({ xp: 10 });
    gameState.saveToStorage();
    ui.startDialogue(DIALOGUES.colleague_hangout_zhou, () => {
      gameState.saveToStorage();
      ui.refreshHUD();
      ui.showToast('与周二线羁绊加深！获赠 10 XP 临床心得！', 'success');
    });
    return;
  }
  if (item.action === 'buy_decor' && item.decorId) {
    if (!gameState.decorItems.includes(item.decorId)) gameState.decorItems.push(item.decorId);
    gameState.day2Activities.push(`购置公寓软装【${item.name.replace(/^.+购置：/, '')}】`);
    gameState.saveToStorage();
    ui.refreshHUD();
    ui.showToast('新软装已布置进 402 室！抬头看看公寓窗景的变化，睡觉减压也更稳！', 'success');
    return;
  }
  if (item.action === 'advance_to_day3') { enterDay3Clinic(); return; }
  if (item.action === 'advance_to_day4') { enterDay4ER(); return; }
  if (item.action === 'advance_to_day6') { enterDay6Clinic(); return; }
  if (item.action === 'finish_week') { showWeeklySummary(); return; }
  if (item.action === 'note_review') {
    gameState.applyStats({ xp: 5 });
    gameState.saveToStorage();
    ui.refreshHUD();
    ui.showToast('静心复盘急诊笔记：压力 -12，临床经验 +5 XP。', 'success');
    return;
  }

  if (shopId === 'bbq_bar') {
    gameState.day2Activities.push(`在阿强烧烤点了【${item.name}】`);
    gameState.saveToStorage();
    ui.refreshHUD();
    ui.showToast(`炭火飘香！【${item.name}】下肚，班味一扫而空！`, 'success');
    return;
  }

  if (shopId === 'noodle') {
    gameState.flags.day2AteNoodle = true;
    gameState.day2Activities.push(`在老周面馆吃了【${item.name}】`);
    gameState.clockText = gameState.day === 2 ? '09:20' : gameState.clockText;
    gameState.saveToStorage();
    ui.refreshHUD();

    if (gameState.day === 2 && !gameState.flags.day2NoodleChatted) {
      gameState.flags.day2NoodleChatted = true;
      const lines =
        gameState.flags.day1Outcome === 'saved'
          ? DIALOGUES.day2_noodle_chat_saved
          : DIALOGUES.day2_noodle_chat_lost;
      ui.startDialogue(lines, () => {
        ui.showToast('精力与压力大幅恢复！向右逛街看看咖啡馆、烧烤摊，或回公寓睡进 Day 3！', 'success');
      });
    } else {
      ui.showToast(`热腾腾的【${item.name}】下肚，全身暖洋洋的！`, 'success');
    }
  } else if (shopId === 'cafe') {
    gameState.flags.day2VisitedCafe = true;
    gameState.day2Activities.push(`在晨光咖啡馆点了【${item.name}】`);
    gameState.saveToStorage();
    ui.refreshHUD();
    ui.showToast(`晒着太阳品完【${item.name}】，紧绷的神经彻底放松了。`, 'success');
  }
}

function handleHeimlichSuccess() {
  gameState.flags.streetHeimlichDone = true;
  gameState.empathyScore += 2;
  gameState.applyStats({ stress: -12, xp: 15, buff: '街头急救勋章' });
  gameState.saveToStorage();
  ui.refreshHUD();
  ui.startDialogue(DIALOGUES.street_heimlich_saved, () => {
    ui.showToast('街头院前急救成功！获得 15 XP 临床经验与市民赞誉！', 'success');
  });
}

function showWeeklySummary() {
  const erSaved =
    (gameState.flags.bed1Outcome === 'saved' ? 1 : 0) +
    (gameState.flags.bed2Outcome === 'saved' ? 1 : 0) +
    (gameState.flags.day4Bed1Outcome === 'saved' ? 1 : 0) +
    (gameState.flags.day4Bed2Outcome === 'saved' ? 1 : 0);
  const clinicAcc = gameState.flags.clinicCorrectCount;
  const titleRank =
    erSaved === 4 && clinicAcc === 6
      ? '年度王牌住院总'
      : erSaved >= 3 && clinicAcc >= 4
      ? '临床骨干住院医'
      : '砥砺成长住院医';

  ui.showOutcomeModal({
    badge: `第 ${gameState.week} 周 · 7 天周排班执业总评`,
    badgeClass: 'warm',
    title: `周考核称号：${titleRank}`,
    subtitle:
      '从周一心梗/过敏双床夜班，到周四脑卒中溶栓与低血糖伪卒中盲盒分诊，再到六例高难伪装门诊与霓虹大道的人间烟火——你走完了完整而真实的三甲住院医一周！',
    metrics: [
      { label: '急诊双班救治', value: `${erSaved} / 4 人` },
      { label: '门诊破案准确', value: `${clinicAcc} / 6 例` },
      { label: '已掌握技能', value: `${gameState.skills.length} / 5 项` },
    ],
    notesHtml: `
      <p><b>本周执业档案（第 ${gameState.week} 周）：</b></p>
      <p>• <b>急诊夜班 A</b>：老陈 STEMI（${gameState.flags.bed1Outcome === 'saved' ? '成功转 PCI' : '遗憾离世'}）｜ 苏晚晴 过敏性休克（${gameState.flags.bed2Outcome === 'saved' ? '肌注肾上腺素出院' : '遗憾离世'}）</p>
      <p>• <b>急诊夜班 B</b>：赵大爷 脑卒中（${gameState.flags.day4Bed1Outcome === 'saved' ? 'CT排出血+rt-PA溶栓' : '遗憾离世'}）｜ 周小宇 低血糖伪卒中（${gameState.flags.day4Bed2Outcome === 'saved' ? '50%高糖苏醒出院' : '遗憾离世'}）</p>
      <p>• <b>都市生活与成长</b>：存款 ¥${gameState.money} ｜ 可用经验 ${gameState.xp} XP ｜ 公寓软装 ${gameState.decorItems.length}/3 ｜ 医患共情 ${gameState.empathyScore} ★</p>
    `,
    actions: [
      {
        label: '继续在周日街区闲逛',
        cls: 'btn-paper',
        onClick: () => {},
      },
      {
        label: `开启第 ${gameState.week + 1} 周无尽执业循环（保留存款/技能/软装）`,
        cls: 'btn-primary',
        onClick: () => {
          gameState.startNextWeekLoop();
          gameState.saveToStorage();
          startERShift('day1', false);
        },
      },
    ],
  });
}

function continueSavedGame() {
  if (!gameState.loadFromStorage()) {
    startERShift('day1', false);
    return;
  }
  document.getElementById('title-screen').classList.add('hidden');
  if (gameState.phase === 'er_shift' && !gameState.flags.day1Outcome) {
    startERShift('day1', true);
    return;
  }
  if (gameState.phase === 'day4_er' && !gameState.flags.day4Outcome) {
    startERShift('day4', true);
    return;
  }
  worldRenderer.setScene(gameState.scene);
  syncSceneAmbience();
  ui.refreshHUD();
  ui.showToast(`已读取存档：${gameState.getDayBadge().text} · 欢迎回来！`, 'success');
}

ui = new UIManager(gameState, clinicalEngine, monitorRenderer, {
  onStartGame: () => {
    document.getElementById('title-screen').classList.add('hidden');
    if (!gameState.hasCompletedTutorial()) {
      startTutorial(false);
    } else {
      gameState.reset();
      gameState.started = true;
      startERShift('day1', false);
    }
  },
  onStartTutorial: () => {
    startTutorial(false);
  },
  onSkipTutorial: () => {
    gameState.markTutorialCompleted();
    ui.closeERModal();
    gameState.reset();
    gameState.started = true;
    startERShift('day1', false);
  },
  onStartDissection: () => {
    document.getElementById('title-screen').classList.add('hidden');
    gameState.reset();
    gameState.started = true;
    startERShift('dissection', true);
  },
  onStartRandom: () => {
    document.getElementById('title-screen').classList.add('hidden');
    gameState.reset();
    gameState.started = true;
    startERShift('random', true);
  },
  onContinueSave: () => continueSavedGame(),
  onERShiftAllResolved: () => handleERShiftAllResolved(),
  onShopAction: (shopId, item) => handleShopAction(shopId, item),
  onClinicCaseCompleted: (remaining) => handleClinicCaseCompleted(remaining),
  onHeimlichSuccess: () => handleHeimlichSuccess(),
});

worldRenderer = new WorldRenderer(
  document.getElementById('world-canvas'),
  gameState,
  clinicalEngine,
  handleWorldInteract
);

let lastTime = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  if (gameState.started) {
    worldRenderer.update(dt);
    worldRenderer.render();

    if ((gameState.day === 1 || gameState.day === 4) && clinicalEngine.active) {
      const erOpen = ui.isERModalOpen();
      const prevCrisis = clinicalEngine.beds[0].crisisState;
      const prevFinished = clinicalEngine.finished;

      if (!ui.cprActive && !ui.defibActive && !ui.thoraActive) {
        clinicalEngine.tick(dt, erOpen);
      }

      if (clinicalEngine.bed2JustArrived) {
        clinicalEngine.bed2JustArrived = false;
        const p2 = clinicalEngine.beds[1].caseData.patient;
        ui.showToast(`紧急新入 2 号床！${p2.name}（${p2.blindHeader}），快在顶栏切床分诊！`, 'danger');
        if (erOpen) ui.renderBedTabs();
      }

      if (clinicalEngine.recentReportToasts.length > 0) {
        while (clinicalEngine.recentReportToasts.length > 0) {
          const rt = clinicalEngine.recentReportToasts.shift();
          ui.showToast(rt.msg, rt.tone);
          if (rt.visualEvent && ui.visuals) {
            ui.visuals.trigger(rt.visualEvent.mode, rt.visualEvent, 5.5);
          }
        }
        if (erOpen) {
          ui.renderEROrders();
          ui.refreshERPanel();
        }
      }

      if (erOpen) {
        monitorRenderer.renderMain(dt, clinicalEngine);
        if (ui.visuals) ui.visuals.render(dt, clinicalEngine.getActiveBed());
        ui.refreshERPanel();
      }

      if (prevCrisis !== 'defib_needed' && clinicalEngine.beds[0].crisisState === 'defib_needed') {
        ui.showToast('危急！1号床突发室颤心搏骤停！立即切回 1 号床执行 200J 电除颤！', 'danger');
        if (erOpen) {
          ui.renderBedTabs();
          ui.renderEROrders();
        }
      }

      if (!prevFinished && clinicalEngine.finished) {
        handleERShiftAllResolved();
      }

      ui.refreshHUD();
    }

    if (ui.defibActive) ui.updateDefib(dt);
    if (ui.cprActive) ui.updateCPR(dt);
    if (ui.thoraActive) ui.updateThoracentesis(dt);
    if (ui.heimlichActive) ui.updateHeimlich(dt);
  } else {
    worldRenderer.time += dt;
    worldRenderer.render();
  }

  requestAnimationFrame(loop);
}

// 支持 ?preview=tutorial|clinic|ward|street|er|er_dissection|er_pneumo|er_endstage|event_zhou|journal 快速直达
const previewScene = new URLSearchParams(window.location.search).get('preview');
if (
  previewScene &&
  ['tutorial', 'er', 'er_dissection', 'er_pneumo', 'er_endstage', 'clinic', 'ward', 'street', 'event_zhou', 'journal'].includes(
    previewScene
  )
) {
  document.getElementById('title-screen').classList.add('hidden');
  if (previewScene === 'tutorial') {
    startTutorial(true);
  } else {
  gameState.reset();
  gameState.started = true;
  if (previewScene === 'clinic') {
    gameState.day = 3;
    gameState.phase = 'day3_clinic';
    gameState.scene = 'clinic';
    gameState.flags.day1Outcome = 'saved';
    gameState.flags.bed2Outcome = 'saved';
  } else if (previewScene === 'ward') {
    gameState.day = 3;
    gameState.phase = 'day3_ward';
    gameState.scene = 'ward';
    gameState.flags.day1Outcome = 'saved';
    gameState.flags.bed2Outcome = 'saved';
    gameState.flags.clinicCasesDone = ['clinic_lin', 'clinic_zhang'];
  } else if (previewScene === 'street' || previewScene === 'event_zhou' || previewScene === 'journal') {
    gameState.day = 2;
    gameState.phase = 'day2_rest';
    gameState.scene = 'street';
    gameState.flags.day1Outcome = 'saved';
    gameState.flags.bed2Outcome = 'saved';
  } else if (previewScene === 'er_dissection') {
    clinicalEngine.startShift('dissection');
  } else if (previewScene === 'er_pneumo') {
    clinicalEngine.startShift('pneumo_dka');
  } else if (previewScene === 'er_endstage') {
    clinicalEngine.startShift('endstage');
  } else {
    clinicalEngine.startShift('day1');
  }
  worldRenderer.setScene(gameState.scene);
  ui.refreshHUD();
  if (previewScene === 'event_zhou') {
    triggerRandomEventPool('street', 'ev_zhou_ulcer_arc');
  } else if (previewScene === 'journal') {
    ui.openJournalModal();
  }
  }
}

requestAnimationFrame(loop);
