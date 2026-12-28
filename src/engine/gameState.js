// v0.6 全局游戏状态：完整 7 天周排班循环 + 住院医临床技能树 + 经验值 + 无尽下周循环 + 本地自动存档
const SAVE_KEY = 'white_coat_neon_save_v06';
const TUTORIAL_KEY = 'midnight_shift_tutorial_done_v1';

export class GameState {
  constructor() {
    this.reset();
  }

  reset() {
    this.started = false;
    this.week = 1;
    this.day = 1; // 1..7 完整周排班！
    // 'er_shift' | 'day2_rest' | 'day3_clinic' | 'day3_ward' | 'day3_evening'
    // | 'day4_er' | 'day5_rest' | 'day6_clinic' | 'day6_ward' | 'day7_sunday'
    this.phase = 'er_shift';
    this.scene = 'er'; // 'er' | 'street' | 'clinic' | 'ward'
    this.timeOfDay = 'night';
    this.clockText = '22:15';

    this.stamina = 88;
    this.stress = 20;
    this.money = 420;
    this.xp = 20; // 开局赠送 20 临床经验，方便玩家第一时间体验技能树！
    this.skills = [];
    this.buff = null;
    this.empathyScore = 0;
    this.decorItems = [];

    this.flags = {
      day1Outcome: null,
      bed1Outcome: null,
      bed2Outcome: null,
      day4Outcome: null,
      day4Bed1Outcome: null, // 赵大爷 脑卒中
      day4Bed2Outcome: null, // 周小宇 低血糖
      day2AteNoodle: false,
      day2VisitedCafe: false,
      day2NoodleChatted: false,
      day2SuReunionDone: false,
      day5StudentReunionDone: false,
      zhouHangoutDone: false,
      streetHeimlichDone: false,
      clinicCasesDone: [],
      clinicCorrectCount: 0,
      day3WardVisited: false,
      day3StreetReunionDone: false,
      day6WardVisited: false,
      zhouUlcerSaved: false,
      lastShiftGrade: null,
    };

    this.day2Activities = [];
    this.seenEvents = [];
    this.journalEntries = [
      { day: 'W1 · D1', tag: '入职手记', text: '领到了市一院印着名字的白大褂。急诊科冷白灯光下，今晚是第一个大夜班。', tone: 'info' },
    ];
  }

  addJournal(tag, text, tone = 'info') {
    const dayLabel = `W${this.week} · D${this.day}`;
    this.journalEntries.unshift({ day: dayLabel, tag, text, tone });
    if (this.journalEntries.length > 40) this.journalEntries.pop();
  }

  // 开启下一周无尽循环（保留存款、已学技能、临床经验、公寓软装与同事羁绊！）
  startNextWeekLoop() {
    const keepMoney = this.money;
    const keepXp = this.xp;
    const keepSkills = [...this.skills];
    const keepDecor = [...this.decorItems];
    const keepEmpathy = this.empathyScore;
    const keepZhou = this.flags.zhouHangoutDone;
    const keepJournal = [...this.journalEntries];
    const nextWeek = this.week + 1;

    this.reset();
    this.started = true;
    this.week = nextWeek;
    this.money = keepMoney;
    this.xp = keepXp;
    this.skills = keepSkills;
    this.decorItems = keepDecor;
    this.empathyScore = keepEmpathy;
    this.flags.zhouHangoutDone = keepZhou;
    this.journalEntries = keepJournal;
    this.addJournal('新执业周', `开启第 ${nextWeek} 周住院医值班，继续在急诊与霓虹之间前行。`, 'info');
  }

  hasSkill(skillId) {
    return this.skills.includes(skillId);
  }

  unlockSkill(skill) {
    if (this.hasSkill(skill.id) || this.xp < skill.cost) return false;
    this.xp -= skill.cost;
    this.skills.push(skill.id);
    this.saveToStorage();
    return true;
  }

  saveToStorage() {
    try {
      const payload = {
        version: '0.6',
        savedAt: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
        week: this.week,
        day: this.day,
        phase: this.phase,
        scene: this.scene,
        timeOfDay: this.timeOfDay,
        clockText: this.clockText,
        stamina: this.stamina,
        stress: this.stress,
        money: this.money,
        xp: this.xp,
        skills: [...this.skills],
        buff: this.buff,
        empathyScore: this.empathyScore,
        decorItems: [...this.decorItems],
        flags: { ...this.flags, clinicCasesDone: [...this.flags.clinicCasesDone] },
        day2Activities: [...this.day2Activities],
        seenEvents: [...this.seenEvents],
        journalEntries: [...this.journalEntries],
      };
      localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
      return true;
    } catch {
      return false;
    }
  }

  peekSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  clearSave() {
    try {
      localStorage.removeItem(SAVE_KEY);
      localStorage.removeItem(TUTORIAL_KEY);
      return true;
    } catch {
      return false;
    }
  }

  hasCompletedTutorial() {
    try {
      return localStorage.getItem(TUTORIAL_KEY) === '1';
    } catch {
      return false;
    }
  }

  markTutorialCompleted() {
    try {
      localStorage.setItem(TUTORIAL_KEY, '1');
    } catch {
      // ignore storage failure
    }
  }

  loadFromStorage() {
    const data = this.peekSave();
    if (!data) return false;
    this.week = data.week || 1;
    this.day = data.day || 1;
    this.phase = data.phase || 'er_shift';
    this.scene = data.scene || 'er';
    this.timeOfDay = data.timeOfDay || 'night';
    this.clockText = data.clockText || '22:15';
    this.stamina = data.stamina ?? 84;
    this.stress = data.stress ?? 22;
    this.money = data.money ?? 420;
    this.xp = data.xp ?? 20;
    this.skills = Array.isArray(data.skills) ? [...data.skills] : [];
    this.buff = data.buff ?? null;
    this.empathyScore = data.empathyScore ?? 0;
    this.decorItems = Array.isArray(data.decorItems) ? [...data.decorItems] : [];
    this.flags = { ...this.flags, ...(data.flags || {}) };
    this.day2Activities = Array.isArray(data.day2Activities) ? [...data.day2Activities] : [];
    this.seenEvents = Array.isArray(data.seenEvents) ? [...data.seenEvents] : [];
    if (Array.isArray(data.journalEntries) && data.journalEntries.length > 0) {
      this.journalEntries = [...data.journalEntries];
    }
    this.started = true;
    return true;
  }

  clampStats() {
    this.stamina = Math.max(0, Math.min(100, Math.round(this.stamina)));
    this.stress = Math.max(0, Math.min(100, Math.round(this.stress)));
  }

  applyStats({ stamina = 0, stress = 0, money = 0, xp = 0, buff = undefined }) {
    let adjStress = stress;
    let adjStamina = stamina;
    if (this.hasSkill('stress_resilience')) {
      if (adjStress > 0) adjStress = Math.round(adjStress * 0.75);
      if (adjStamina < 0) adjStamina = Math.round(adjStamina * 0.85);
    }
    let adjMoney = money;
    if (this.hasSkill('attending_bonus') && adjMoney > 0) {
      adjMoney = Math.round(adjMoney * 1.3);
    }
    this.stamina += adjStamina;
    this.stress += adjStress;
    this.money += adjMoney;
    this.xp += xp;
    if (buff !== undefined && buff !== null) this.buff = buff;
    this.clampStats();
  }

  getDayBadge() {
    const wk = this.week > 1 ? `W${this.week} · ` : '';
    const map = {
      tutorial: { text: '岗前新手教程 · 模拟演练', cls: 'rest-day' },
      er_shift: { text: `${wk}DAY 1 · 急诊夜班 A`, cls: '' },
      day2_rest: { text: `${wk}DAY 2 · 夜班补休`, cls: 'rest-day' },
      day3_clinic: { text: `${wk}DAY 3 · 综合门诊`, cls: 'ward-day' },
      day3_ward: { text: `${wk}DAY 3 · 心内病房`, cls: 'ward-day' },
      day3_evening: { text: `${wk}DAY 3 · 傍晚下班`, cls: 'rest-day' },
      day4_er: { text: `${wk}DAY 4 · 急诊夜班 B`, cls: '' },
      day5_rest: { text: `${wk}DAY 5 · 夜班补休`, cls: 'rest-day' },
      day6_clinic: { text: `${wk}DAY 6 · 周六门诊`, cls: 'ward-day' },
      day6_ward: { text: `${wk}DAY 6 · 神内病房`, cls: 'ward-day' },
      day7_sunday: { text: `${wk}DAY 7 · 周日全休`, cls: 'rest-day' },
    };
    return map[this.phase] || { text: `${wk}DAY ${this.day}`, cls: '' };
  }

  getLocationName() {
    if (this.scene === 'er') return '市一院 · 急诊抢救室';
    if (this.scene === 'clinic') return '市一院 · 综合门诊 3 诊室';
    if (this.scene === 'ward') return this.day === 6 ? '市一院 · 神经内科卒中病房' : '市一院 · 心内科 12 病房';
    return this.timeOfDay === 'dawn' ? '霓虹烟火大道 · 清晨暖阳' : '霓虹烟火大道 · 暮色流光';
  }

  getObjectiveText() {
    if (this.phase === 'tutorial') {
      return '新手教程：点击【1号模拟演练床】按高亮步骤体验完整抢救';
    }
    if (this.phase === 'er_shift') {
      return !this.flags.day1Outcome ? '急诊夜班 A：双床盲盒分诊抢救' : '夜班结束，走【急诊出口】下班';
    }
    if (this.phase === 'day2_rest') {
      if (!this.flags.streetHeimlichDone && (this.flags.day2AteNoodle || this.flags.day2VisitedCafe)) {
        return '街头突发！烧烤摊前有路人卡喉窒息，快施救';
      }
      return '全天补休：逛街解压/升技能，困了回【安和公寓】睡进 Day 3';
    }
    if (this.phase === 'day3_clinic') {
      const n = this.flags.clinicCasesDone.filter((id) => id.includes('lin') || id.includes('zhang') || id.includes('xu')).length;
      return n < 3 ? `上午门诊：在诊桌接诊患者（${n}/3）` : '上午诊毕！走【诊室出口】去心内科病房';
    }
    if (this.phase === 'day3_ward') {
      return !this.flags.day3WardVisited ? '走近 12 号床查房探望老陈' : '查房完毕！走出病房前往傍晚街区';
    }
    if (this.phase === 'day3_evening') {
      return !this.flags.day3StreetReunionDone ? '傍晚下班！去【老周面馆】吃晚饭' : '回【安和公寓】睡一觉，迎战 Day 4 急诊夜班 B';
    }
    if (this.phase === 'day4_er') {
      return !this.flags.day4Outcome ? '急诊夜班 B：神经与代谢双床盲盒分诊' : '夜班结束，走【急诊出口】下班补休';
    }
    if (this.phase === 'day5_rest') {
      return this.flags.day4Bed2Outcome === 'saved' && !this.flags.day5StudentReunionDone
        ? '全天补休！去【老周面馆】吃热面（有熟人），困了回公寓进 Day 6'
        : '全天补休！自由消费/升技能，回【安和公寓】睡进 Day 6 门诊';
    }
    if (this.phase === 'day6_clinic') {
      const n = this.flags.clinicCasesDone.filter((id) => id.includes('sun') || id.includes('shen') || id.includes('wang')).length;
      return n < 3 ? `周六门诊：接诊疑难伪装患者（${n}/3）` : '上午诊毕！走【诊室出口】去神经内科病房';
    }
    if (this.phase === 'day6_ward') {
      return !this.flags.day6WardVisited ? '探望溶栓术后恢复中的赵大爷' : '查房结束！走出医院迎接 Day 7 完整周日休假';
    }
    return '周日全天自由休假！逛街放松后回【安和公寓】查看本周总评';
  }
}
