// v0.6 全急诊通用临床工具箱 + 4大盲盒急症（Day 1 心梗/过敏休克 + Day 4 脑卒中/低血糖昏迷）+ 4例门诊侦探

export const DIFFERENTIAL_DIAGNOSES = [
  { id: 'stemi', label: '急性心肌梗死（STEMI）' },
  { id: 'aortic_dissection', label: '主动脉夹层（Stanford A）' },
  { id: 'anaphylaxis', label: '严重过敏性休克' },
  { id: 'ischemic_stroke', label: '急性缺血性脑卒中' },
  { id: 'hypoglycemia', label: '重度低血糖昏迷' },
  { id: 'tension_pneumo', label: '急性张力性气胸' },
  { id: 'dka', label: '糖尿病酮症酸中毒（DKA）' },
  { id: 'endstage_hf', label: '终末期心衰·多器官衰竭' },
];

// 全急诊通用临床工具箱与药柜（检验/影像自带真实出报告耗时读条，鼓励切床分诊！）
export const UNIVERSAL_ER_TOOLKIT = [
  {
    id: 'workup',
    title: '一、问诊与辅助检查（检验 / 影像需等报告）',
    items: [
      { id: 'u_history', name: '追问现病史与过敏/用药史', sub: '排查起病时间窗、病史与诱因' },
      { id: 'u_ecg', name: '12 导联心电图（ECG）', sub: '排查急性心梗 ST 抬高与房颤/心律失常' },
      { id: 'u_troponin', name: '急诊高敏肌钙蛋白（cTnI）', sub: '需 5 秒出结果 · 证实或排除急性心肌坏死', waitSec: 5 },
      { id: 'u_head_ct', name: '急诊头颅 CT 平扫', sub: '需 6 秒出片 · 卒中溶栓前排出血红线！', waitSec: 6 },
      { id: 'u_cta', name: '急诊主动脉增强 CTA', sub: '需 6 秒出片 · 确诊主动脉夹层撕裂破口金标准！', waitSec: 6 },
    ],
  },
  {
    id: 'abc',
    title: '二、气道与循环支持（ABC 稳定）',
    items: [
      { id: 'u_oxygen', name: '高流量面罩吸氧', sub: '纠正低氧血症与保护心脑供氧' },
      { id: 'u_iv', name: '建立外周静脉通路', sub: '静脉补液、高糖、控压与溶栓前提' },
      { id: 'u_fluids', name: '生理盐水快速补液（500mL）', sub: '需建通路 · 纠正休克、低血压与 DKA 严重脱水' },
      { id: 'proc_thoracentesis', name: '胸腔穿刺排气减压（粗针穿刺）', sub: '张力性气胸立竿见影救命操作 · 非气胸禁用！' },
    ],
  },
  {
    id: 'pharmacy',
    title: '三、急诊常备药柜（跨病种误用触发致命红线！）',
    items: [
      { id: 'drug_dapt', name: '双联抗血小板（阿司匹林+替格瑞洛）', sub: 'STEMI 核心抗栓 · 主动脉夹层禁用（致撕裂大出血！）' },
      { id: 'drug_esmolol', name: '艾司洛尔+硝普钠静脉控压降心率', sub: '需建通路 · 主动脉夹层救命一线抗冲击方案！' },
      { id: 'drug_epi_im', name: '肾上腺素 0.5mg 肌注（IM）', sub: '严重过敏性休克一线救命药 · 非骤停心梗/夹层禁用' },
      { id: 'drug_rtpa', name: '阿替普酶（rt-PA）静脉溶栓', sub: '4.5h窗缺血性脑卒中特效 · 必须先查头颅CT排出血！' },
      { id: 'drug_dextrose', name: '50% 葡萄糖 40mL 静推', sub: '需建通路 · 低血糖昏迷急救 · DKA高糖严禁误推！' },
      { id: 'drug_insulin_iv', name: '小剂量胰岛素持续静滴（RI）', sub: '需建通路 · 糖尿病酮症酸中毒（DKA）核心降糖消酮！' },
      { id: 'drug_nitro', name: '硝酸甘油（舌下含服）', sub: '扩张冠脉止痛 · 低血压及急性脑卒中严禁暴力降压' },
      { id: 'drug_steroid', name: '静脉糖皮质激素（甲泼尼龙）', sub: '过敏休克防双相反应二线辅助用药' },
      { id: 'drug_loratadine', name: '口服氯雷他定（抗组胺药）', sub: '轻度皮肤过敏常用口服药' },
    ],
  },
  {
    id: 'disposition',
    title: '四、二线会诊与专科转归',
    items: [
      { id: 'u_senior', name: '呼叫二线主治会诊（周铭）', sub: '获取鉴别思路点拨并签字授权高级处置' },
      { id: 'disp_pci', name: '启动胸痛中心 · 急诊 PCI 导管室', sub: '适用于急性心肌梗死（STEMI）再灌注' },
      { id: 'disp_cardiac_surg', name: '启动心外科绿通 · 急诊主动脉手术', sub: '适用于控压达标并经 CTA 确诊的主动脉夹层' },
      { id: 'disp_stroke_unit', name: '启动卒中中心 · 神经内科卒中单元', sub: '适用于完成 CT 排出血与静脉溶栓的脑卒中' },
      { id: 'disp_observe', name: '转入急诊留观 / 专科病房监护', sub: '适用于过敏休克/低血糖/气胸减压/DKA 稳住后的收治' },
      { id: 'disp_palliative', name: '启动缓和医疗 · 家属床旁体面告别', sub: '适用于医学边界终末期病例，尊重生命尊严不过度创伤' },
    ],
  },
];

// ==================== DAY 1 急诊夜班 A ====================
export const CASE_STEMI_CHEN = {
  caseId: 'er_stemi_chen_001',
  bedIndex: 0,
  bedNum: '01',
  trueDiagnosisId: 'stemi',
  patient: {
    name: '陈建国（老陈）',
    shortName: '老陈',
    portraitId: 'chen_er',
    age: 54,
    sex: '男',
    occupation: '夜市水产运输司机',
    blindHeader: '主诉：突发胸口剧痛大汗 40 分钟',
    chiefComplaint:
      '“医生……四十分钟前卸货时胸口突然像压了块大石头，冷汗止不住，左肩发沉发麻，喘不上气……”',
  },
  baselineVitals: {
    hr: 108, sbp: 92, dbp: 60, spo2: 92, rr: 25, stability: 78,
    consciousness: '清醒，极度烦躁大汗',
  },
  deteriorationPerSec: { hr: 0.19, sbp: -0.17, spo2: -0.08, stability: -0.48 },
  hasEcgReport: true,
  bedsideExams: {
    bilateral_bp: {
      icon: 'bp',
      label: '测双侧上肢血压',
      finding: '【双侧血压红线排查】左上肢 92/60 vs 右上肢 90/58 mmHg（压差仅 2mmHg，规范排除主动脉夹层，可安全启动心梗抗栓！）',
      abnormal: false,
      redlineClear: '床旁测双侧上肢血压规范排除主动脉夹层红线',
      toast: '双侧血压对称（压差2mmHg），已排除主动脉夹层红线！',
    },
    auscultation: {
      icon: 'steth',
      soundPattern: 'crackles',
      label: '听诊器·心肺听诊',
      finding: '【心肺听诊】心率快、第一心音低钝，双肺底闻及少许细湿啰音（心肌缺血早期肺淤血征象），无哮鸣音。',
      abnormal: true,
    },
    pupil_skin: {
      icon: 'light',
      label: '瞳孔与皮肤视诊',
      finding: '【视诊】皮肤苍白湿冷大汗，颈胸无风团皮疹；双侧瞳孔等大等圆、对光灵敏，无面瘫偏瘫。',
      abnormal: true,
    },
    finger_glucose: {
      icon: 'drop',
      label: '指尖快检血糖',
      finding: '【床旁指尖血糖】6.4 mmol/L（正常范围，排除低血糖发作）。',
      abnormal: false,
    },
  },
  workupResults: {
    u_history: {
      clue: '【现病史】持续胸骨后压榨样痛 40 分钟不缓解，向左肩放射；吸烟 25 年，高血压未规律服药；无食物药物过敏史。',
      abnormal: true,
    },
    u_exam: {
      clue: '【查体】皮肤湿冷苍白，无皮疹，气道通畅无喉鸣；神经系统四肢肌力对称正常；双肺底少许湿啰音，血压偏低呈早期低灌注。',
      abnormal: true,
    },
    u_ecg: {
      clue: '【12 导联 ECG 危急】V1–V4 导联 ST 段弓背向上抬高 0.4 mV（典型急性广泛前壁心肌梗死波形）！',
      abnormal: true,
      unlocksEcgReport: true,
    },
    u_glucose: { clue: '【床旁血糖】6.4 mmol/L（正常，排除低血糖）。', abnormal: false },
    u_troponin: { clue: '【肌钙蛋白 cTnI 危急】1.85 ng/mL（↑↑ 显著升高，证实急性心肌坏死！）。', abnormal: true },
    u_head_ct: { clue: '【头颅 CT】颅内未见出血或低密度梗死灶（患者无神经定位体征，非脑卒中）。', abnormal: false },
    u_cta: { clue: '【主动脉 CTA】主动脉壁连续完整，未见内膜撕裂片（明确排除主动脉夹层）。', abnormal: false },
  },
};

export const CASE_ANAPHYLAXIS_SU = {
  caseId: 'er_anaphylaxis_su_002',
  bedIndex: 1,
  bedNum: '02',
  trueDiagnosisId: 'anaphylaxis',
  patient: {
    name: '苏晚晴',
    shortName: '苏晚晴',
    portraitId: 'su_er',
    age: 26,
    sex: '女',
    occupation: '广告策划',
    blindHeader: '主诉：突发气促咽紧、头晕发黑 20 分钟',
    chiefComplaint:
      '“咳咳……喉咙像被掐住一样喘不过气，浑身又烫又痒，头好晕……眼前发黑……”',
  },
  baselineVitals: {
    hr: 132, sbp: 78, dbp: 48, spo2: 87, rr: 28, stability: 72,
    consciousness: '烦躁、呼吸费力、声音嘶哑',
  },
  deteriorationPerSec: { hr: 0.22, sbp: -0.22, spo2: -0.12, stability: -0.52 },
  hasEcgReport: false,
  bedsideExams: {
    auscultation: {
      icon: 'steth',
      soundPattern: 'wheezing',
      label: '听诊器·气道与双肺',
      finding: '【气道肺部听诊极危急！】喉部闻及高调吸气性喉鸣，双肺满布广泛哮鸣音（急性喉头水肿+支气管痉挛！）。',
      abnormal: true,
      redlineClear: '床旁听诊第一时间识别喉头水肿与支气管痉挛',
    },
    pupil_skin: {
      icon: 'light',
      label: '瞳孔与皮肤视诊',
      finding: '【皮肤粘膜视诊危急！】口唇眼睑明显水肿，掀开衣领见颈胸部大片隆起性红斑风团（荨麻疹）——高度锁定严重过敏性休克！',
      abnormal: true,
    },
    bilateral_bp: {
      icon: 'bp',
      label: '测双侧上肢血压',
      finding: '【双侧血压】双上肢均呈休克低血压（78/48 mmHg），四肢温暖潮红（典型分布性休克）。',
      abnormal: true,
    },
    finger_glucose: {
      icon: 'drop',
      label: '指尖快检血糖',
      finding: '【床旁指尖血糖】5.8 mmol/L（正常，排除低血糖）。',
      abnormal: false,
    },
  },
  workupResults: {
    u_history: {
      clue: '【现病史】20 分钟前加班吃海鲜意面外卖（店家误放虾仁），既往有严重甲壳类海鲜过敏史！无胸痛及心脏病史。',
      abnormal: true,
    },
    u_exam: {
      clue: '【查体危急】口唇眼睑明显水肿，颈胸大片红斑风团（荨麻疹）；双肺闻及明显吸气性喉鸣与哮鸣音，血压 78/48 呈休克！',
      abnormal: true,
    },
    u_ecg: { clue: '【12 导联 ECG】窦性心动过速（约 134 次/分），无 ST 段抬高（排除心梗）。', abnormal: false },
    u_glucose: { clue: '【床旁血糖】5.8 mmol/L（正常，排除低血糖）。', abnormal: false },
    u_troponin: { clue: '【肌钙蛋白 cTnI】0.01 ng/mL（阴性正常）。', abnormal: false },
    u_head_ct: { clue: '【头颅 CT】未见异常（纯过敏休克，无需反复行头部影像）。', abnormal: false },
    u_cta: { clue: '【主动脉 CTA】未见血管夹层（此例系急性过敏休克，无需行增强血管造影）。', abnormal: false },
  },
};

// ==================== DAY 4 急诊夜班 B：神经与代谢专场（真卒中 vs 低血糖伪卒中！） ====================
export const CASE_STROKE_ZHAO = {
  caseId: 'er_stroke_zhao_003',
  bedIndex: 0,
  bedNum: '01',
  trueDiagnosisId: 'ischemic_stroke',
  patient: {
    name: '赵文博（赵大爷）',
    shortName: '赵大爷',
    portraitId: 'zhao_stroke',
    age: 68,
    sex: '男',
    occupation: '退休中学语文老师',
    blindHeader: '主诉：突发右侧偏瘫、口角歪斜言语含糊 2.5 小时',
    chiefComplaint:
      '（家属焦急代诉）“大夫快看！两个半小时前老爷子吃完晚饭突然拿不住筷子，右半边身子发软，说话大舌头含糊不清！”',
  },
  baselineVitals: {
    hr: 96, sbp: 168, dbp: 94, spo2: 95, rr: 20, stability: 76,
    consciousness: '清醒但言语含糊，右侧肢体偏瘫',
  },
  deteriorationPerSec: { hr: 0.08, sbp: 0.1, spo2: -0.05, stability: -0.46 },
  hasEcgReport: false,
  bedsideExams: {
    finger_glucose: {
      icon: 'drop',
      label: '指尖快检血糖',
      finding: '【卒中红线快检】指尖血糖 6.1 mmol/L（正常！规范排除低血糖伪卒中，请尽快安排头颅 CT 排出血！）。',
      abnormal: false,
      redlineClear: '疑似卒中第一时间测指尖血糖排除低血糖伪装',
    },
    pupil_skin: {
      icon: 'light',
      label: '瞳孔与 FAST 视诊',
      finding: '【神经定位体征危急！】FAST 阳性：右侧口角歪斜、右侧上下肢肌力 2 级、构音障碍；双瞳孔等大等圆 3mm。',
      abnormal: true,
    },
    auscultation: {
      icon: 'steth',
      soundPattern: 'afib',
      label: '听诊器·心律与双肺',
      finding: '【心脏听诊关键线索】心律绝对不齐、第一心音强弱不等（高度提示心房颤动→心源性脑栓塞！）。',
      abnormal: true,
    },
    bilateral_bp: {
      icon: 'bp',
      label: '测双侧上肢血压',
      finding: '【血压红线】168/94 mmHg（左右对称，符合急性卒中允许性高血压，严禁硝酸甘油暴力降压！）。',
      abnormal: true,
    },
  },
  workupResults: {
    u_history: {
      clue: '【现病史】明确起病 2.5 小时（仍在 4.5 小时静脉溶栓黄金时间窗内！）；既往心房颤动未规律抗凝；无近期外伤、脑出血或手术史。',
      abnormal: true,
    },
    u_exam: {
      clue: '【神经查体危急】FAST 阳性！右侧鼻唇沟变浅、右侧上下肢肌力仅 2 级、构音障碍；双肺清晰无皮疹；血压 168/94（急性卒中允许性高血压，严禁硝酸甘油暴力降压！）。',
      abnormal: true,
    },
    u_ecg: { clue: '【12 导联 ECG】心房颤动心律（易形成心源性脑栓塞！），未见 ST 段抬高。', abnormal: true },
    u_glucose: { clue: '【床旁血糖】6.1 mmol/L（正常！已规范排除低血糖伪卒中）。', abnormal: false },
    u_troponin: { clue: '【肌钙蛋白 cTnI】0.02 ng/mL（阴性正常）。', abnormal: false },
    u_head_ct: {
      clue: '【急诊头颅 CT 关键报告】颅内未见高密度出血灶（已排除脑出血！），结合 2.5h 窗偏瘫失语与房颤，符合【急性缺血性脑卒中】溶栓指征！',
      abnormal: true,
    },
    u_cta: { clue: '【主动脉 CTA】胸腹主动脉未见夹层征象。', abnormal: false },
  },
};

export const CASE_HYPOGLYCEMIA_ZHOU = {
  caseId: 'er_hypo_zhou_004',
  bedIndex: 1,
  bedNum: '02',
  trueDiagnosisId: 'hypoglycemia',
  patient: {
    name: '周小宇',
    shortName: '周小宇',
    portraitId: 'zhou_student',
    age: 19,
    sex: '男',
    occupation: '考研备考大学生',
    blindHeader: '主诉：宿舍突发意识模糊、大汗抽搐伴右侧无力 15 分钟',
    chiefComplaint:
      '（室友急喊）“医生救命！小宇刷题刷着刷着突然满头冷汗、胡言乱语，刚才抽了一下现在喊不醒，右手也抬不起来了，是不是脑中风啊？！”',
  },
  baselineVitals: {
    hr: 122, sbp: 112, dbp: 70, spo2: 96, rr: 22, stability: 66,
    consciousness: '昏睡嗜睡、胡言乱语、大汗淋漓',
  },
  deteriorationPerSec: { hr: 0.16, sbp: -0.1, spo2: -0.07, stability: -0.58 },
  hasEcgReport: false,
  bedsideExams: {
    finger_glucose: {
      icon: 'drop',
      label: '指尖快检血糖',
      finding: '【极危急发现！】床旁指尖血糖仅 1.8 mmol/L（↓↓↓ 重度低血糖昏迷伪装脑卒中！立刻建通路静推 50% 高糖！）',
      abnormal: true,
      redlineClear: '10秒扎指尖血糖识破低血糖伪卒中',
      toast: '极危急！指尖血糖 1.8 mmol/L！不是脑梗，立刻静推 50% 葡萄糖！',
    },
    pupil_skin: {
      icon: 'light',
      label: '瞳孔与皮肤视诊',
      finding: '【视诊】大汗淋漓湿透衣领、皮肤湿冷伴细震颤，呼之不应但双瞳孔对光反射尚存。',
      abnormal: true,
    },
    auscultation: {
      icon: 'steth',
      soundPattern: 'normal_tachy',
      label: '听诊器·心肺听诊',
      finding: '【心肺听诊】心动过速（交感兴奋表现），心律齐，双肺呼吸音清无啰音。',
      abnormal: false,
    },
    bilateral_bp: {
      icon: 'bp',
      label: '测双侧上肢血压',
      finding: '【双侧血压】112/70 mmHg（左右对称平稳）。',
      abnormal: false,
    },
  },
  workupResults: {
    u_history: {
      clue: '【现病史】既往 1 型糖尿病！室友回忆他傍晚注射了速效胰岛素，结果临时被导师叫去开会忘了吃晚饭，空腹撑到现在！',
      abnormal: true,
    },
    u_exam: {
      clue: '【查体】全身大汗湿透衣衫、皮肤湿冷震颤、意识模糊伴一过性右侧肢体无力（典型低血糖“伪卒中”表现！）；无皮疹无喉鸣。',
      abnormal: true,
    },
    u_glucose: {
      clue: '【床旁指尖血糖极危急！】1.8 mmol/L（↓↓↓ 重度低血糖昏迷！随时致不可逆脑损伤，立即建通路推注 50% 高糖！）',
      abnormal: true,
    },
    u_ecg: { clue: '【12 导联 ECG】窦性心动过速（低血糖交感兴奋所致），无 ST 段抬高。', abnormal: false },
    u_troponin: { clue: '【肌钙蛋白 cTnI】0.01 ng/mL（阴性正常）。', abnormal: false },
    u_head_ct: { clue: '【头颅 CT】颅内未见任何出血或脑梗死病灶（证实非真脑卒中）。', abnormal: false },
    u_cta: { clue: '【主动脉 CTA】未见异常。', abnormal: false },
  },
};

// ==================== 高危红线专场病例：主动脉夹层（Stanford A）vs 急性心梗 ====================
export const CASE_DISSECTION_LI = {
  caseId: 'er_dissection_li_005',
  bedIndex: 0,
  bedNum: '01',
  trueDiagnosisId: 'aortic_dissection',
  patient: {
    name: '李国栋',
    shortName: '李国栋',
    portraitId: 'li_dissection',
    age: 59,
    sex: '男',
    occupation: '建筑工程监理',
    blindHeader: '主诉：突发胸背部撕裂样剧痛大汗 30 分钟',
    chiefComplaint:
      '“大夫救命！！半小时前胸口突然像被刀子生生劈开一样剧痛，一直撕到后背肩胛骨！冷汗止不住，疼得我要晕过去了！”',
  },
  baselineVitals: {
    hr: 118, sbp: 186, dbp: 104, spo2: 96, rr: 24, stability: 72,
    consciousness: '极度痛苦辗转、面色苍白大汗',
  },
  deteriorationPerSec: { hr: 0.14, sbp: 0.16, spo2: -0.05, stability: -0.52 },
  hasEcgReport: false,
  bedsideExams: {
    bilateral_bp: {
      icon: 'bp',
      label: '测双侧上肢血压',
      finding: '【致命红线拉响！！】左上肢 186/104 mmHg vs 右上肢 138/78 mmHg —— 压差高达 48mmHg！高度锁定【主动脉夹层】，严禁按心梗抗凝溶栓！',
      abnormal: true,
      redlineClear: '床旁双侧血压第一时间抓出 48mmHg 压差红线，避免致命抗凝事故',
      toast: '极危急红警！左右臂血压差 48mmHg！高度怀疑主动脉夹层，严禁抗栓！',
    },
    auscultation: {
      icon: 'steth',
      soundPattern: 'diastolic_murmur',
      label: '听诊器·心肺听诊',
      finding: '【心脏听诊关键线索】胸骨右缘第二肋间闻及清晰舒张期叹气样递减杂音（主动脉根部撕裂累及主动脉瓣！），双肺呼吸音清。',
      abnormal: true,
    },
    pupil_skin: {
      icon: 'light',
      label: '瞳孔与皮肤视诊',
      finding: '【视诊】面色苍白大汗，无皮疹，双瞳孔等大等圆，四肢肌力对称。',
      abnormal: true,
    },
    finger_glucose: {
      icon: 'drop',
      label: '指尖快检血糖',
      finding: '【床旁指尖血糖】6.8 mmol/L（正常范围）。',
      abnormal: false,
    },
  },
  workupResults: {
    u_history: {
      clue: '【现病史】高血压 18 年从未规律吃药！30 分钟前搬重物突发“刀割撕裂样”胸痛并向后背放射，起病即达高峰（典型主动脉夹层疼痛特征！）。',
      abnormal: true,
    },
    u_ecg: {
      clue: '【12 导联 ECG 关键排除】窦性心动过速伴左室高电压，各导联均未见典型 ST 段弓背抬高（不支持单纯心梗！）。',
      abnormal: false,
    },
    u_troponin: { clue: '【肌钙蛋白 cTnI】0.03 ng/mL（阴性正常，再次排除典型心梗！）。', abnormal: false },
    u_head_ct: { clue: '【头颅 CT】未见异常。', abnormal: false },
    u_cta: {
      clue: '【急诊主动脉 CTA 确诊金标准！】升主动脉见清晰撕裂内膜片与真假双腔 —— 确诊【Stanford A 型主动脉夹层】！急需控压降心率后转心外科手术！',
      abnormal: true,
    },
  },
};

const CASE_STEMI_BED2 = {
  ...CASE_STEMI_CHEN,
  caseId: 'er_stemi_chen_redline_b2',
  bedIndex: 1,
  bedNum: '02',
};

// ==================== 新增 3 例高辨识度急诊病例（气胸 / DKA / 终末期人文留白） ====================
export const CASE_PNEUMO_LU = {
  caseId: 'er_pneumo_lu_006',
  bedIndex: 0,
  bedNum: '01',
  trueDiagnosisId: 'tension_pneumo',
  patient: {
    name: '陆明',
    shortName: '陆明',
    portraitId: 'zhang_coder',
    age: 24,
    sex: '男',
    occupation: '健身工作室教练',
    blindHeader: '主诉：深蹲屏气后突发左胸剧痛、极度窒息感 15 分钟',
    chiefComplaint:
      '“呼……大夫……刚才硬拉憋气突然左胸像气球炸了一样剧痛，现在喘不上气、心慌得快炸了……”',
  },
  baselineVitals: {
    hr: 136, sbp: 84, dbp: 54, spo2: 83, rr: 32, stability: 68,
    consciousness: '极度呼吸窘迫、口唇发绀、颈静脉怒张',
  },
  deteriorationPerSec: { hr: 0.2, sbp: -0.22, spo2: -0.14, stability: -0.54 },
  hasEcgReport: false,
  bedsideExams: {
    auscultation: {
      icon: 'steth',
      soundPattern: 'absent_left',
      label: '听诊器·双肺呼吸音',
      finding: '【极危急体征！！】右侧呼吸音粗糙，左侧胸廓饱满、呼吸音完全消失，叩诊呈鼓音 —— 典型【张力性气胸】！',
      abnormal: true,
      redlineClear: '床旁听诊第一时间识别左侧呼吸音消失锁定张力性气胸',
      toast: '极危急！左侧呼吸音完全消失！立刻准备胸腔穿刺排气减压！',
    },
    pupil_skin: {
      icon: 'light',
      label: '气管位置与颈部视诊',
      finding: '【致命体征】气管明显向右侧偏移，双侧颈静脉显著怒张，口唇发绀！胸腔高压正压迫心脏大血管！',
      abnormal: true,
    },
    bilateral_bp: {
      icon: 'bp',
      label: '测双侧上肢血压',
      finding: '【休克血压】双上肢对称低血压 84/54 mmHg（梗阻性休克表现，非主动脉夹层）。',
      abnormal: true,
    },
    finger_glucose: {
      icon: 'drop',
      label: '指尖快检血糖',
      glucoseVal: '5.9',
      finding: '【床旁指尖血糖】5.9 mmol/L（正常）。',
      abnormal: false,
    },
  },
  workupResults: {
    u_history: { clue: '【现病史】瘦高体型，既往有自发性肺大疱史；15 分钟前大重量硬拉屏气后突发左侧针刺样剧痛伴进行性窒息！', abnormal: true },
    u_ecg: { clue: '【12 导联 ECG】窦性心动过速，无 ST 段抬高（排除心梗）。', abnormal: false },
    u_troponin: { clue: '【肌钙蛋白 cTnI】0.01 ng/mL（阴性正常）。', abnormal: false },
    u_head_ct: { clue: '【头颅 CT】无异常。', abnormal: false },
    u_cta: { clue: '【胸部影像】左侧胸腔大量高压积气，左肺压缩 >85%，纵隔显著右移！', abnormal: true },
  },
};

export const CASE_DKA_CHEN = {
  caseId: 'er_dka_chen_007',
  bedIndex: 1,
  bedNum: '02',
  trueDiagnosisId: 'dka',
  patient: {
    name: '陈小豆',
    shortName: '陈小豆',
    portraitId: 'zhou_student',
    age: 34,
    sex: '男',
    occupation: '独立游戏美术',
    blindHeader: '主诉：恶心呕吐、呼吸深大伴意识模糊 6 小时',
    chiefComplaint:
      '（朋友搀扶喊道）“医生！他停打胰岛素三天了，今天吐了一下午，喘气又深又大，呼出来的气一股烂苹果味儿！”',
  },
  baselineVitals: {
    hr: 124, sbp: 90, dbp: 58, spo2: 97, rr: 28, stability: 70,
    consciousness: '嗜睡烦躁、Kussmaul 深大呼吸、呼气烂苹果味',
  },
  deteriorationPerSec: { hr: 0.14, sbp: -0.14, spo2: -0.04, stability: -0.46 },
  hasEcgReport: false,
  bedsideExams: {
    finger_glucose: {
      icon: 'drop',
      glucoseVal: '29.4',
      label: '指尖快检血糖',
      finding: '【极危急高糖！！】血糖仪爆表显示 29.4 mmol/L（↑↑↑ HI！）—— 严禁误推 50% 高糖！结合烂苹果味呼气确诊【糖尿病酮症酸中毒 DKA】！',
      abnormal: true,
      redlineClear: '床旁指尖血糖精准识别 29.4 mmol/L DKA，规避高糖误推红线',
      toast: '极危急高糖！29.4 mmol/L（HI）！这是 DKA，快补液 + 小剂量胰岛素静滴！',
    },
    pupil_skin: {
      icon: 'light',
      label: '皮肤弹性与气味视诊',
      finding: '【视诊与嗅诊】口唇极度干裂、眼窝凹陷呈重度脱水貌；呼气有明显烂苹果（丙酮）气味！',
      abnormal: true,
    },
    auscultation: {
      icon: 'steth',
      soundPattern: 'normal_tachy',
      label: '听诊器·心肺听诊',
      finding: '【听诊】双肺呈典型深大代偿性呼吸（Kussmaul 呼吸），无哮鸣音与湿啰音，心律齐偏快。',
      abnormal: false,
    },
    bilateral_bp: {
      icon: 'bp',
      label: '测双侧上肢血压',
      finding: '【血压】双侧对称 90/58 mmHg（渗透性利尿致严重容量不足，急需生理盐水补液！）。',
      abnormal: true,
    },
  },
  workupResults: {
    u_history: { clue: '【现病史】1 型糖尿病史 8 年，因赶项目断药停打胰岛素 3 天，出现多饮多尿、腹痛呕吐与深大呼吸。', abnormal: true },
    u_ecg: { clue: '【12 导联 ECG】窦性心动过速，T 波略高尖（提示电解质紊乱风险）。', abnormal: false },
    u_troponin: { clue: '【肌钙蛋白 cTnI】0.01 ng/mL（阴性）。', abnormal: false },
    u_head_ct: { clue: '【头颅 CT】未见出血或梗死。', abnormal: false },
    u_cta: { clue: '【主动脉 CTA】未见夹层。', abnormal: false },
  },
};

export const CASE_ENDSTAGE_WU = {
  caseId: 'er_endstage_wu_008',
  bedIndex: 0,
  bedNum: '01',
  trueDiagnosisId: 'endstage_hf',
  isEndStageHumanity: true,
  patient: {
    name: '吴淑珍（吴奶奶）',
    shortName: '吴奶奶',
    portraitId: 'lin_auntie',
    age: 82,
    sex: '女',
    occupation: '退休小学音乐老师',
    blindHeader: '主诉：终末期心衰合并多器官衰竭 · 家属携生前预嘱入室',
    chiefComplaint:
      '（女儿红着眼握着母亲的手）“大夫，妈妈扩张型心肌病晚期十年了，反复进过三次 ICU……她清醒时反复交代，这次如果真的走到了尽头，不要切开气管、不要压断肋骨，只求别再受苦，让我们陪她体面地走……”',
  },
  baselineVitals: {
    hr: 58, sbp: 74, dbp: 44, spo2: 86, rr: 24, stability: 62,
    consciousness: '微弱嗜睡、呼吸浅促、安详握着女儿的手',
  },
  deteriorationPerSec: { hr: -0.05, sbp: -0.08, spo2: -0.05, stability: -0.22 },
  hasEcgReport: false,
  bedsideExams: {
    auscultation: {
      icon: 'steth',
      soundPattern: 'crackles',
      label: '听诊器·心肺听诊',
      finding: '【听诊】心音极度遥远低钝，双肺满布细湿啰音，心功能已达终末期 NYHA IV 级不可逆阶段。',
      abnormal: true,
    },
    pupil_skin: {
      icon: 'light',
      label: '末梢循环与神志评估',
      finding: '【评估】四肢末梢湿冷发绀，全身重度水肿；老人微弱睁眼看向女儿，眼神平静无恐惧。',
      abnormal: true,
    },
    bilateral_bp: {
      icon: 'bp',
      label: '测双侧上肢血压',
      finding: '【血压】74/44 mmHg（顽固性终末期低灌注，升压药已难以逆转衰竭心肌）。',
      abnormal: true,
    },
    finger_glucose: {
      icon: 'drop',
      glucoseVal: '5.4',
      label: '指尖快检血糖',
      finding: '【指尖血糖】5.4 mmol/L（正常，非可逆代谢性昏迷）。',
      abnormal: false,
    },
  },
  workupResults: {
    u_history: { clue: '【病史与生前预嘱】终末期心肌病（EF 仅 16%）伴肝肾多器官衰竭；老人已书面签署《缓和医疗生前预嘱》（DNR），拒绝创伤性插管与按压。', abnormal: true },
    u_ecg: { clue: '【ECG】广泛心肌纤维化低电压伴慢室率房颤，非可逆急性单支梗死。', abnormal: true },
    u_troponin: { clue: '【肌钙蛋白 cTnI】0.18 ng/mL（慢性心肌衰竭轻度持续升高）。', abnormal: true },
    u_head_ct: { clue: '【头颅 CT】老年脑萎缩，无急性出血。', abnormal: false },
    u_cta: { clue: '【主动脉 CTA】无夹层。', abnormal: false },
  },
};

const ER_RANDOM_POOL = [
  CASE_STEMI_CHEN,
  CASE_ANAPHYLAXIS_SU,
  CASE_STROKE_ZHAO,
  CASE_HYPOGLYCEMIA_ZHOU,
  CASE_DISSECTION_LI,
  CASE_PNEUMO_LU,
  CASE_DKA_CHEN,
  CASE_ENDSTAGE_WU,
];

export function getRandomERShift() {
  const pool = [...ER_RANDOM_POOL].sort(() => Math.random() - 0.5);
  const c1 = { ...pool[0], bedIndex: 0, bedNum: '01' };
  const c2 = { ...pool[1], bedIndex: 1, bedNum: '02' };
  return [c1, c2];
}

// ==================== 岗前新手教程专用模拟病例（无死亡风险 · 手把手教学） ====================
export const CASE_TUTORIAL_SIM = {
  caseId: 'er_tutorial_sim_000',
  bedIndex: 0,
  bedNum: '01',
  trueDiagnosisId: 'anaphylaxis',
  isTutorialSim: true,
  patient: {
    name: '林晨（模拟演练）',
    shortName: '模拟演练',
    portraitId: 'su_er',
    age: 24,
    sex: '女',
    occupation: '岗前临床教学模拟病例',
    blindHeader: '主诉：误食花生酱后突发气促咽紧、皮肤瘙痒 10 分钟',
    chiefComplaint:
      '“大夫，我刚才吃外卖不小心吃到花生酱了……现在喉咙发紧喘不上气，脖子和胸口又烫又痒，头也发晕……”',
  },
  baselineVitals: {
    hr: 124, sbp: 84, dbp: 52, spo2: 90, rr: 25, stability: 78,
    consciousness: '【模拟演练】烦躁气促，请按高亮指引完成抢救',
  },
  deteriorationPerSec: { hr: 0.04, sbp: -0.04, spo2: -0.02, stability: -0.06 },
  hasEcgReport: false,
  bedsideExams: {
    auscultation: {
      icon: 'steth',
      soundPattern: 'wheezing',
      label: '听诊器·气道与双肺',
      finding: '【教学线索 · 听诊异常】双肺满布高调哮鸣音、喉部闻及吸气性喉鸣（典型急性过敏引发的气道痉挛与喉头水肿！）。',
      abnormal: true,
      redlineClear: '新手教程：亲手听诊抓出哮鸣音关键体征',
    },
    pupil_skin: {
      icon: 'light',
      label: '瞳孔与皮肤视诊',
      finding: '【教学线索 · 皮肤视诊】口唇轻微水肿，颈胸部大片隆起红斑风团（荨麻疹）——高度指向【严重过敏性休克】！',
      abnormal: true,
    },
    bilateral_bp: {
      icon: 'bp',
      label: '测双侧上肢血压',
      finding: '【教学线索 · 双侧血压】左右对称 84/52 mmHg（偏低休克血压，压差正常，排除主动脉夹层）。',
      abnormal: true,
    },
    finger_glucose: {
      icon: 'drop',
      glucoseVal: '5.6',
      label: '指尖快检血糖',
      finding: '【教学线索 · 指尖血糖】5.6 mmol/L（正常范围，排除低血糖）。',
      abnormal: false,
    },
  },
  workupResults: {
    u_history: { clue: '【现病史】既往明确花生重度过敏史，10 分钟前误食含花生酱拌面后突发喘憋皮疹。', abnormal: true },
    u_ecg: { clue: '【12 导联 ECG】窦性心动过速，无 ST 段抬高（排除心梗）。', abnormal: false },
    u_troponin: { clue: '【肌钙蛋白 cTnI】0.01 ng/mL（阴性正常）。', abnormal: false },
    u_head_ct: { clue: '【头颅 CT】无异常。', abnormal: false },
    u_cta: { clue: '【主动脉 CTA】无异常。', abnormal: false },
  },
};

export const ER_SHIFT_PRESETS = {
  tutorial: [CASE_TUTORIAL_SIM, CASE_ANAPHYLAXIS_SU],
  day1: [CASE_STEMI_CHEN, CASE_ANAPHYLAXIS_SU],
  day4: [CASE_STROKE_ZHAO, CASE_HYPOGLYCEMIA_ZHOU],
  dissection: [CASE_DISSECTION_LI, CASE_STEMI_BED2],
  pneumo_dka: [CASE_PNEUMO_LU, CASE_DKA_CHEN],
  endstage: [CASE_ENDSTAGE_WU, CASE_ANAPHYLAXIS_SU],
};

// ==================== 住院部查房工作台数据（Day 3 心内科 & Day 6 神经内科） ====================
export const WARD_ROUNDS_CASES = {
  day3_chen: {
    id: 'ward_chen_day3',
    dept: '心内科住院部 · 12 号病床',
    patientName: '陈建国（老陈）',
    meta: '男 · 54岁 · 急性前壁心梗急诊 PCI 术后第 2 日',
    portraitId: 'chen_ward',
    trends: [
      { label: '高敏肌钙蛋白 cTnI', before: '1.85', now: '0.42 ng/mL', pct: 32, status: 'good', note: '峰值已过，稳步回落' },
      { label: '血压 NIBP', before: '92/60', now: '122/76 mmHg', pct: 84, status: 'good', note: '循环灌注已彻底平稳' },
      { label: '心电图 ST 段', before: '+0.4mV', now: '回落 >70%', pct: 80, status: 'good', note: '血管再通效果极佳' },
      { label: '患者心理顾虑', before: '平稳', now: '焦虑偏高', pct: 76, status: 'warn', note: '正偷偷收拾包袱想提前出院' },
    ],
    orders: [
      { id: 'w_chen_1', text: '继续规范口服双联抗血小板（阿司匹林+替格瑞洛）防支架内血栓', correct: true },
      { id: 'w_chen_2', text: '联合高强度他汀降脂稳定斑块 + 规范控压护心', correct: true },
      { id: 'w_chen_3', text: '制定出院后严格戒烟计划与心内科 1 个月随访复查', correct: true },
      { id: 'w_chen_bad', text: '胸口不痛了，同意今天立刻停掉所有抗血小板药物省钱', correct: false },
    ],
    dilemmaPrompt: '查房时你发现老陈正偷偷往编织袋里塞换洗衣物：“大夫，我感觉全好了！多住一天多花好几百，干脆今天让我办出院回去跑车吧……”',
    dilemmaChoices: [
      {
        id: 'empathy_stay',
        label: '（温暖共情 + 算清账）“陈叔我懂您心疼钱，但支架刚放 48 小时最怕突发心律失常。我帮您核过医保报销，再住满观察期稳妥出院，才是真对女儿负责。”',
        best: true,
        reply: '老陈愣了一下，红着眼眶慢慢把衣服放回了柜子：“……你说得对，我闺女昨晚哭成那样。行，我听你的，踏实住满疗程！”',
        stats: { xp: 20, stress: -8, money: 40 },
      },
      {
        id: 'cold_waiver',
        label: '（公事公办）“心肌梗死至少住院 5 天是规定，您执意出院就签《自动出院风险告知书》，后果自负。”',
        best: false,
        reply: '老陈脸色一僵，赌气把包放下：“行行行，你们大医院说了算，我住还不行吗……”（依从性偏低，医患距离拉远）',
        stats: { xp: 8, stress: 5, money: 0 },
      },
      {
        id: 'unsafe_discharge',
        label: '（顺从放行）“既然您不疼了，那我今天先给您办提前出院吧。”',
        best: false,
        unsafe: true,
        reply: '⚠ 医疗安全警示：心梗 PCI 术后 48 小时提前出院极易发生支架内血栓与恶性心律失常！上级医师紧急拦下并重新宣教！',
        stats: { xp: 0, stress: 15, money: 0 },
      },
    ],
  },
  day6_zhao: {
    id: 'ward_zhao_day6',
    dept: '神经内科卒中单元 · 3 号病床',
    patientName: '赵文博（赵大爷）',
    meta: '男 · 68岁 · 急性缺血性脑卒中静脉溶栓术后第 2 日',
    portraitId: 'zhao_stroke',
    trends: [
      { label: 'NIHSS 卒中评分', before: '9 分', now: '3 分 ↓', pct: 78, status: 'good', note: '神经功能缺损大幅改善' },
      { label: '右侧上肢肌力', before: '2 级', now: '4 级 ↑', pct: 80, status: 'good', note: '已可抬臂抓握水杯' },
      { label: '复查头颅 CT', before: '未见出血', now: '无出血转化', pct: 95, status: 'good', note: '溶栓安全性极佳' },
      { label: '康复信心指数', before: '焦躁', now: '低落挫败', pct: 35, status: 'warn', note: '因右手握不稳钢笔而自责' },
    ],
    orders: [
      { id: 'w_zhao_1', text: '复查 CT 确认无出血转化后，择期规范启动房颤抗凝预防二次脑栓塞', correct: true },
      { id: 'w_zhao_2', text: '尽早床旁介入神经康复与吞咽/精细动作训练', correct: true },
      { id: 'w_zhao_3', text: '规律监测血压血糖与心房颤动心室率控制', correct: true },
      { id: 'w_zhao_bad', text: '溶栓已经成功，出院后不需要针对房颤做任何抗凝预防', correct: false },
    ],
    dilemmaPrompt: '赵大爷试着用右手写字却抖成一团，猛地把笔摔在被子上：“教了一辈子语文，现在连自己名字都写不端正，活着净给老伴添麻烦，别做啥康复了！”',
    dilemmaChoices: [
      {
        id: 'encourage_rehab',
        label: '（耐心共情 + 给具体希望）“赵老师，您前天右手还完全抬不起来，今天已经能握笔了——这叫神经重塑黄金期！咱一步步练，下个月我还等着您给我写张字呢。”',
        best: true,
        reply: '赵大爷盯着自己的右手看了好一会儿，轻轻叹了口气把钢笔捡起来：“……你这年轻人说话真中听。行，我配合康复师练！”',
        stats: { xp: 22, stress: -10, money: 50 },
      },
      {
        id: 'blunt_reply',
        label: '（生硬说教）“中风哪有两天就全好的，您别发脾气，不练以后真瘫了别怪我们。”',
        best: false,
        reply: '赵大爷别过头沉默不语，情绪更加低落。家属在一旁连连叹气。',
        stats: { xp: 8, stress: 6, money: 0 },
      },
    ],
  },
};

// ==================== 门诊“问诊侦探”病例库（Day 3 上午 A 组 + Day 6 上午 B 组） ====================
export const OUTPATIENT_CASES = [
  // Day 3 病例 1（index 0）
  {
    id: 'clinic_lin_hypoglycemia',
    dayGroup: 3,
    name: '林秀兰（林阿姨）',
    age: 62,
    sex: '女',
    occupation: '退休社区合唱团领队',
    portraitId: 'lin_auntie',
    chiefComplaint:
      '“大夫，我这两周老头晕、心慌冒虚汗，尤其是早上买菜的时候，肯定是颈椎病又犯了！您直接给我开两盒活血化瘀的药就行。”',
    initialTrust: 45,
    hiddenClueThreshold: 65,
    deskEvidence: [
      { id: 'ev_lin_1', icon: 'pill', title: '氨氯地平片', preview: '社区常规降压药', detail: '长效钙拮抗剂降压药，每日1片，与晨起冷汗低血糖无关。', abnormal: false },
      { id: 'ev_lin_2', icon: 'pill', title: '格列本脲片', preview: '正规降糖处方药', detail: '强效磺脲类促胰岛素分泌降糖药（每日2次），空腹未进食极易低血糖！', abnormal: true },
      { id: 'ev_lin_3', icon: 'box', title: '“祖传纯中药稳糖丸”', preview: '塑料袋底的三无偏方', detail: '翻转背面小字曝光：苦瓜粉 + 违规非法添加强效西药【格列本脲】！与正规降糖药双重叠加！', abnormal: true },
    ],
    prescriptionItems: [
      { id: 'rx_lin_1', text: '立即口服葡萄糖水/碳水纠正当前低血糖', correct: true },
      { id: 'rx_lin_2', text: '坚决停用三无“稳糖胶囊”，避免磺脲类重复叠加', correct: true },
      { id: 'rx_lin_3', text: '科普规律吃早餐、随身备糖块并 1 周后内分泌复诊', correct: true },
      { id: 'rx_lin_bad', text: '顺从诉求开具两盒颈椎病活血化瘀药并加量降压药', correct: false },
    ],
    questions: [
      {
        id: 'q_empathy',
        label: '（温和共情）“阿姨别着急，头晕冒冷汗可难受了，咱们先坐下慢慢说，不急着开药。”',
        type: 'empathy',
        trustDelta: 25,
        reply: '“哎哟，还是你这年轻大夫耐心！前面排队的都催着呢。其实我也不想老跑医院，就怕儿子担心我花钱……”',
        clue: '【情绪】林阿姨对看病花钱有顾虑，此前有所隐瞒。',
      },
      {
        id: 'q_timing',
        label: '（追问发作规律）“您头晕心慌一般都在几点发作？吃点东西会不会好转？”',
        type: 'symptom',
        trustDelta: 10,
        reply: '“大多是上午十点多还没吃午饭那会儿！有时候兜里摸块饼干嚼两口，过十几分钟好像真缓过来点……”',
        clue: '【关键规律】空腹/餐前易发作，进食后可自行缓解（典型低血糖 Whipple 三联征线索！）。',
        abnormal: true,
      },
      {
        id: 'q_meds',
        label: '（深挖隐瞒用药）“阿姨，除了医院开的降压药，您最近有没有吃什么保健品或邻居推荐的偏方？”',
        type: 'secret',
        requiresTrust: 65,
        lowTrustReply: '“没……没吃啥乱七八糟的！我平时可注意养生了，你就按颈椎病给我开药吧。”',
        highTrustReply: '“……大夫你别告诉我儿子啊！上个月小区讲座，我买了个‘祖传纯中药稳糖胶囊’，每天早上空腹吃两粒，吃完我就特意少吃早饭想控糖……”',
        clue: '【隐藏真相！】每日空腹偷服无正规批号的“稳糖胶囊”（疑似非法添加磺脲类降糖药）且刻意不吃早饭！',
        abnormal: true,
      },
      {
        id: 'q_test',
        label: '（门诊查体+急查）测指尖血糖 + 坐立位血压 + 神经系统简查',
        type: 'exam',
        trustDelta: 5,
        reply: '（护士迅速完成检测并递上纸质检验条）',
        clue: '【检验危急异常】即刻指尖血糖 2.7 mmol/L（↓↓ 明确低血糖！）；血压 118/72 mmHg，颈椎压顶试验阴性。',
        abnormal: true,
      },
    ],
    diagnoses: [
      {
        id: 'dx_hypo',
        label: '药物性低血糖（非法添加降糖成分保健品 + 节食诱发）',
        plan: '立即口服葡萄糖水纠正，坚决停用三无“稳糖胶囊”，科普低血糖急救并规范内分泌随访',
        correct: true,
        feedback: '精准破案！你没有被“颈椎病”带偏，靠耐心共情撬出了偷吃三无稳糖胶囊的隐情，并用指尖血糖一锤定音！',
      },
      {
        id: 'dx_cervical',
        label: '椎动脉型颈椎病',
        plan: '顺从患者诉求，开具活血化瘀中成药与颈托回家休息',
        correct: false,
        feedback: '误诊警示！忽视了餐前心慌冷汗与血糖 2.7 mmol/L 的典型线索。若继续空腹吃违规降糖药，极可能发生致命低血糖昏迷！',
      },
      {
        id: 'dx_hypertension',
        label: '高血压急症',
        plan: '加量口服降压药观察',
        correct: false,
        feedback: '判断偏差！患者血压平稳（118/72），盲目加降压药反而会加重脑灌注不足与跌倒风险。',
      },
    ],
  },
  // Day 3 病例 2（index 1）
  {
    id: 'clinic_zhang_hyperventilation',
    dayGroup: 3,
    name: '张浩',
    age: 31,
    sex: '男',
    occupation: '互联网后端工程师',
    portraitId: 'zhang_coder',
    chiefComplaint:
      '“医生快救我！我连续加班两周了，刚才突然左胸针扎一样刺痛、呼吸急促、手指发麻僵硬，我是不是马上要心梗猝死了？快给我开冠脉造影！”',
    initialTrust: 40,
    hiddenClueThreshold: 60,
    deskEvidence: [
      { id: 'ev_zh_1', icon: 'phone', title: '手机睡眠监测', preview: '连续 14 天熬夜记录', detail: '近两周日均睡眠仅 3.8 小时，凌晨 3 点仍在回工作群消息。', abnormal: true },
      { id: 'ev_zh_2', icon: 'chart', title: '外卖咖啡订单', preview: '今日饮品消费记录', detail: '上午、下午、傍晚连续点单 3 杯超大杯冰美式（咖啡因严重超标诱发心悸！）。', abnormal: true },
      { id: 'ev_zh_3', icon: 'ecg', title: '急诊初筛 ECG 条', preview: '刚刚拉的 12 导联', detail: '窦性心律，各导联均无 ST 段抬高与病理性 Q 波（客观排除心梗！）。', abnormal: false },
    ],
    prescriptionItems: [
      { id: 'rx_zh_1', text: '展示正常 ECG 消除猝死恐慌，指导“吸4呼6”腹式慢呼吸', correct: true },
      { id: 'rx_zh_2', text: '立即停用过量冰美式，调整作息并局部热敷缓解肋软骨痛', correct: true },
      { id: 'rx_zh_3', text: '必要时预约心身医学科进行焦虑减压随访', correct: true },
      { id: 'rx_zh_bad', text: '直接开具急诊有创冠脉造影术并加用强效抗栓药', correct: false },
    ],
    questions: [
      {
        id: 'q_calm',
        label: '（稳住焦虑）“先跟着我放慢呼吸，吸气 4 秒、呼气 6 秒。你现在已经在医院里很安全，我们一步步排查。”',
        type: 'empathy',
        trustDelta: 25,
        reply: '“呼……呼……好，好多了。不好意思医生，我刷手机看到熬夜猝死新闻，刚才一下心跳爆表，越喘越觉得缺氧，手指都麻得像鸡爪一样……”',
        clue: '【诱因】极度焦虑引发呼吸急促（过度通气）→ 呼出过多 CO₂ 导致呼吸性碱中毒与手足麻木。',
        abnormal: false,
      },
      {
        id: 'q_pain',
        label: '（精准鉴别胸痛性质）“胸口具体怎么疼？是一巴掌压着闷痛，还是指头能点出来的几秒针刺痛？按压会疼吗？”',
        type: 'symptom',
        trustDelta: 15,
        reply: '“就在左乳头下面一点点，能用一根手指指出来！每次像针扎一样闪一两秒，我自己使劲按那根肋骨还会酸痛，上楼梯倒是不加重。”',
        clue: '【胸痛特征】点状针刺痛、持续仅数秒、局部按压可诱发且与劳力无关 —— 明显不支持典型心绞痛/心梗！',
        abnormal: false,
      },
      {
        id: 'q_stress',
        label: '（深挖生活与心理状态）“最近除了加班，睡眠和工作压力怎么样？是不是一到晚上就心慌睡不着？”',
        type: 'secret',
        requiresTrust: 60,
        lowTrustReply: '“别聊压力了医生！我现在怀疑是心脏血管堵了，你别拿焦虑敷衍我！”',
        highTrustReply: '“……实话讲，组里刚裁了一批人，我连着半个月每天只睡四个小时，喝三杯美式撑着。每次一闭眼就怕自己醒不过来……”',
        clue: '【隐藏背景】长期极度睡眠剥夺 + 每日过量咖啡因 + 裁员高压引发惊恐发作与躯体化症状。',
        abnormal: true,
      },
      {
        id: 'q_ecg_check',
        label: '（规范排雷检查）急查门诊 12 导联 ECG + 血氧 + 肌钙蛋白快检',
        type: 'exam',
        trustDelta: 10,
        reply: '（检查结果很快回报，用客观数据彻底排除致命心脏急症！）',
        clue: '【客观排雷结果】12 导联 ECG 呈窦性心律（无 ST-T 抬高）；肌钙蛋白阴性；SpO₂ 99%！局部肋软骨轻压痛。',
        abnormal: false,
      },
    ],
    diagnoses: [
      {
        id: 'dx_hypervent',
        label: '过度通气综合征（焦虑躯体化）合并肋软骨炎',
        plan: '展示正常 ECG 数据消除猝死恐惧，指导腹式慢呼吸、停用过量咖啡因与作息干预，必要时转介心身医学科',
        correct: true,
        feedback: '教科书级门诊鉴别！既没被患者焦虑裹挟滥开有创检查，也规范拉了 ECG 排除器质性心梗，用专业与共情真正接住了他的恐惧。',
      },
      {
        id: 'dx_stemi',
        label: '急性心肌梗死（立即推去导管室造影）',
        plan: '直接启动急诊冠脉造影与双联抗血小板治疗',
        correct: false,
        feedback: '过度医疗警示！胸痛呈点状按压痛、ECG 与肌钙蛋白均正常，盲目行有创造影只会徒增风险与患者恐慌！',
      },
      {
        id: 'dx_dismiss',
        label: '没病装病，直接劝返',
        plan: '口头斥责患者“年轻瞎想”，不做检查直接打发走',
        correct: false,
        feedback: '沟通与安全双失误！未经 ECG 客观排雷贸然打发胸痛患者存在漏诊风险，粗暴否定焦虑痛苦也会摧毁医患信任。',
      },
    ],
  },
  // Day 6 新增病例 3（index 2）：上腹痛伪装胃病的隐匿性下壁心绞痛！
  {
    id: 'clinic_sun_angina',
    dayGroup: 6,
    name: '孙德海（孙大伯）',
    age: 58,
    sex: '男',
    occupation: '小区夜班保安',
    portraitId: 'chen_ward',
    chiefComplaint:
      '“大夫，我这老胃病又犯了，这两天心窝口这儿老闷着发烧发堵，您帮我开两盒奥美拉唑胃药，我赶着回去交班呢！”',
    initialTrust: 45,
    hiddenClueThreshold: 65,
    deskEvidence: [
      { id: 'ev_sun_1', icon: 'pill', title: '空奥美拉唑药盒', preview: '大伯自带的胃药', detail: '自行连服 2 天抑酸胃药毫无缓解 —— 强烈不支持单纯老胃病！', abnormal: true },
      { id: 'ev_sun_2', icon: 'chart', title: '夜班巡逻值勤表', preview: '发作时间对照', detail: '每次都在冷风快走、爬三楼巡逻时心窝发堵伴牙床发酸，歇 5 分钟缓解（典型劳力心绞痛！）。', abnormal: true },
      { id: 'ev_sun_3', icon: 'ecg', title: '门诊 12 导联 ECG', preview: '下壁导联危急条', detail: '下壁 II、III、aVF 导联 ST 段水平压低 0.25mV 伴 T 波倒置！实为心脏下壁缺血！', abnormal: true },
    ],
    prescriptionItems: [
      { id: 'rx_sun_1', text: '严禁仅开胃药放行！当面告知不稳定性心绞痛猝死风险', correct: true },
      { id: 'rx_sun_2', text: '立即绿色通道转入心内科/急诊评估冠脉造影与护心抗栓', correct: true },
      { id: 'rx_sun_3', text: '叮嘱暂停夜班重体力巡逻并严格戒烟控压', correct: true },
      { id: 'rx_sun_bad', text: '按大伯要求开两盒奥美拉唑让他回去继续值夜班', correct: false },
    ],
    questions: [
      {
        id: 'q_sun_empathy',
        label: '（拉近距离）“大伯您值夜班辛苦了！胃不舒服挺折磨人，耽误您三分钟我仔细问两句，免得吃错药白遭罪。”',
        type: 'empathy',
        trustDelta: 22,
        reply: '“嘿，行吧！我看你挺实在，其实我自己吃家里剩的胃药已经两天了，一点用都没有，就是嫌麻烦不想做检查。”',
        clue: '【关键线索】自行服用常规抑酸胃药两天完全无效！不支持单纯胃炎/胃溃疡。',
        abnormal: true,
      },
      {
        id: 'q_sun_trigger',
        label: '（鉴别诱因）“这心窝发堵是饿了/吃完饭疼，还是顶着冷风巡逻、爬楼梯快走时发作？”',
        type: 'symptom',
        trustDelta: 15,
        reply: '“咦，你还真说准了！跟吃饭没啥关系，反倒是昨晚天冷快走巡逻爬三楼的时候堵得最厉害，站那儿歇五分钟又能缓过来，牙床还有点发酸！”',
        clue: '【典型劳力型诱因！】冷风/劳累诱发、休息 5 分钟缓解，伴下颌牙床放射酸痛 —— 极高危不典型心绞痛！',
        abnormal: true,
      },
      {
        id: 'q_sun_secret',
        label: '（深挖高危病史）“大伯，您抽烟喝酒多少年了？平时有高血压或糖尿病吗？”',
        type: 'secret',
        requiresTrust: 65,
        lowTrustReply: '“没啥大毛病，就是老胃病，大夫快给我开药吧！”',
        highTrustReply: '“……瞒不过你，一天两包烟抽了三十年，血压高也没吃药，昨晚其实有阵子心窝堵得直冒冷汗，我硬扛过去了……”',
        clue: '【极高危背景！】30 年重度吸烟 + 未控高血压 + 昨晚曾伴冷汗发作（高度警惕不稳定性心绞痛/下壁心肌缺血！）。',
        abnormal: true,
      },
      {
        id: 'q_sun_ecg',
        label: '（关键防漏诊检查）立刻安排门诊 12 导联 ECG + 急查肌钙蛋白',
        type: 'exam',
        trustDelta: 8,
        reply: '（ECG 报告刚出炉，心电图室立刻打来危急提醒！）',
        clue: '【门诊 ECG 危急异常！】下壁导联 II、III、aVF 显著 ST 段水平压低 0.25mV 伴 T 波倒置！上腹痛实为心脏下壁缺血放射！',
        abnormal: true,
      },
    ],
    diagnoses: [
      {
        id: 'dx_angina',
        label: '不典型冠心病 / 不稳定性心绞痛（下壁心肌缺血伪装“胃痛”）',
        plan: '坚决禁止仅开胃药放行！立即转心内科/急诊进一步评估冠脉造影与规范抗栓护心治疗',
        correct: true,
        feedback: '救命级防漏诊！临床中大量下壁心梗/心绞痛伪装成“胃痛、牙痛”，你识破了胃药无效与劳力诱因，及时拉出 ECG 救了孙大伯一命！',
      },
      {
        id: 'dx_gastritis',
        label: '慢性浅表性胃炎 / 胃食管反流',
        plan: '按患者要求开具奥美拉唑与铝碳酸镁回家继续值夜班',
        correct: false,
        feedback: '致命漏诊警示！下壁心肌缺血常表现为上腹心窝闷痛。若按“老胃病”打发回夜班岗位，孙大伯极可能在冷风中突发猝死！',
      },
      {
        id: 'dx_dental',
        label: '急性牙周炎并发消化不良',
        plan: '转口腔科看牙并口服消炎药',
        correct: false,
        feedback: '严重误诊！劳累诱发的下颌/牙床发酸是经典的冠脉缺血牵涉痛，并非单纯牙病！',
      },
    ],
  },
  // Day 6 新增病例 4（index 3）：产后甲亢被误当“产后抑郁太矫情”！
  {
    id: 'clinic_shen_hyperthyroid',
    dayGroup: 6,
    name: '沈佳',
    age: 29,
    sex: '女',
    occupation: '新手宝妈（产后 3 个月）',
    portraitId: 'chen_daughter',
    chiefComplaint:
      '“医生，我生完孩子三个月了，最近老是心慌得像要跳出来、手抖、晚上睡不着还暴瘦了十二斤……家里人都说我是产后矫情抑郁，是不是真的只是我想太多了？”',
    initialTrust: 42,
    hiddenClueThreshold: 62,
    deskEvidence: [
      { id: 'ev_shen_1', icon: 'ecg', title: '运动手环心率图', preview: '近 30 天静息心率', detail: '即使安静坐着带娃，静息心率仍持续高达 116–122 bpm！', abnormal: true },
      { id: 'ev_shen_2', icon: 'chart', title: '产后体重曲线', preview: '母婴 App 记录', detail: '食量比孕前更大却在 3 个月内异常暴瘦 12 斤（典型高代谢消耗！）。', abnormal: true },
      { id: 'ev_shen_3', icon: 'drop', title: '甲功五项化验单', preview: '内分泌关键指标', detail: 'TSH < 0.01 mIU/L（↓↓↓），FT3/FT4 显著升高（↑↑）—— 铁证甲亢！', abnormal: true },
    ],
    prescriptionItems: [
      { id: 'rx_shen_1', text: '明确告知患者及家属这是器质性甲亢，绝非“矫情抑郁”', correct: true },
      { id: 'rx_shen_2', text: '转内分泌科规范抗甲状腺治疗，必要时小剂量β阻滞剂控心率', correct: true },
      { id: 'rx_shen_3', text: '低碘饮食、注意哺乳期用药安全评估并定期复查甲功', correct: true },
      { id: 'rx_shen_bad', text: '劝说“产后想太多放宽心”，直接开助眠药打发回家', correct: false },
    ],
    questions: [
      {
        id: 'q_shen_empathy',
        label: '（坚定共情）“你一点都不矫情！心慌手抖和暴瘦是实打实的身体求救信号，我们先把躯体疾病一项项查清楚。”',
        type: 'empathy',
        trustDelta: 25,
        reply: '（沈佳眼眶一下子红了）“谢谢您医生……这是这两个月头一回有人认真听我说身体真的难受，而不是叫我‘放宽心’……”',
        clue: '【心理状态】长期被误解承受委屈，其实症状具有鲜明器质性线索。',
      },
      {
        id: 'q_shen_symptom',
        label: '（定向追问代谢症状）“平时是不是特别怕热出汗、吃得不少却一直掉秤，大便次数也比以前多了？”',
        type: 'symptom',
        trustDelta: 15,
        reply: '“对对对！大冬天在屋里别人都穿羽绒服，我穿单衣还一身汗，饭量比孕前还大，可体重秤每周都在往下掉！”',
        clue: '【典型高代谢症候群！】怕热多汗 + 多食消瘦 + 心悸失眠 —— 高度指向甲状腺功能亢进！',
        abnormal: true,
      },
      {
        id: 'q_shen_secret',
        label: '（排查产后特异病史）“家里直系亲属有没有甲状腺病史？脖子前面最近有没有觉得发紧或照镜子略肿？”',
        type: 'secret',
        requiresTrust: 62,
        lowTrustReply: '“我不太清楚……可能真是带娃累的吧……”',
        highTrustReply: '“我想起来了！我妈妈年轻时得过甲亢！而且我这两周扣衬衫领口，确实觉得脖子前面鼓了一点点！”',
        clue: '【家族与体征线索！】母亲有甲亢家族史 + 自觉颈前轻度增粗（甲状腺肿大线索！）。',
        abnormal: true,
      },
      {
        id: 'q_shen_lab',
        label: '（专科查体 + 急查甲功）测静息心率、双手细颤试验 + 查甲功五项（TSH/FT3/FT4）',
        type: 'exam',
        trustDelta: 10,
        reply: '（查体与检验结果清晰呈现！）',
        clue: '【器质性实锤！】静息心率 118 次/分，双手平举见明显细震颤，甲状腺 I 度肿大；TSH < 0.01 mIU/L（↓↓↓），FT3/FT4 显著升高（↑↑）！',
        abnormal: true,
      },
    ],
    diagnoses: [
      {
        id: 'dx_hyperthyroid',
        label: '甲状腺功能亢进症 / 产后甲状腺炎（甲亢期）',
        plan: '明确告知家属这是客观内分泌器质性疾病而非矫情，转内分泌科规范控心率与抗甲状腺/随访治疗',
        correct: true,
        feedback: '温暖而精准的诊断！你没有草率贴上“产后焦虑”标签，用扎实的查体和甲功指标替被误解的新手妈妈找到了真正病因！',
      },
      {
        id: 'dx_depression',
        label: '单纯产后抑郁与神经衰弱',
        plan: '劝她多休息少胡思乱想，无需检查直接开助眠药',
        correct: false,
        feedback: '典型器质性漏诊！心率 118、手细颤、怕热多食消瘦及 TSH 暴降是教科书级甲亢，误当纯心理问题会延误治疗甚至诱发甲亢危象！',
      },
      {
        id: 'dx_anemia',
        label: '产后缺铁性贫血',
        plan: '口服补铁剂与红糖水调理',
        correct: false,
        feedback: '方向偏差！虽然产后贫血也可心慌，但无法解释多食暴瘦、极度怕热与 TSH 显著受抑。',
      },
    ],
  },
  // 新增门诊病例 5（index 4）：极端节食导致的重度缺铁性贫血伪装心脏病
  {
    id: 'clinic_xu_anemia',
    dayGroup: 3,
    name: '许晴',
    age: 27,
    sex: '女',
    occupation: '美甲工作室主理人',
    portraitId: 'su_casual',
    chiefComplaint:
      '“医生，我最近爬两层楼就心慌气短、眼前发黑，同事说我心脏肯定出毛病了！而且我手指甲还变得扁扁平平像小勺子一样，好奇怪呀！”',
    initialTrust: 48,
    hiddenClueThreshold: 64,
    deskEvidence: [
      { id: 'ev_xu_1', icon: 'chart', title: '减肥打卡记录', preview: '连续 4 个月纯水煮菜', detail: '为了拍婚纱照连续 4 个月不吃红肉与主食，每日热量不足 800 大卡！', abnormal: true },
      { id: 'ev_xu_2', icon: 'light', title: '睑结膜与指甲特写', preview: '体格检查所见', detail: '下睑结膜苍白无血色，双手指甲呈典型【反甲 / 匙状甲】—— 经典缺铁体征！', abnormal: true },
      { id: 'ev_xu_3', icon: 'drop', title: '急查血常规报告', preview: 'Hb / MCV 指标', detail: '血红蛋白 Hb 仅 72 g/L（↓↓ 中重度贫血！），MCV 68 fL（小细胞低色素性贫血）！', abnormal: true },
    ],
    prescriptionItems: [
      { id: 'rx_xu_1', text: '规范口服铁剂（如琥珀酸亚铁）联合维生素 C 促进铁吸收', correct: true },
      { id: 'rx_xu_2', text: '立即停止极端节食，均衡补充红肉、动物肝脏与深色蔬菜', correct: true },
      { id: 'rx_xu_3', text: '排查月经过多等慢性失血病因，4 周后复查血常规与铁蛋白', correct: true },
      { id: 'rx_xu_bad', text: '按心脏病直接长期口服强效抗心律失常药，允许继续节食', correct: false },
    ],
    questions: [
      {
        id: 'q_xu_emp',
        label: '（温和安抚）“别被‘心脏病’吓坏了，爬楼心慌除了心脏本身，全身缺血缺氧也会让心脏拼命代偿跳得快。”',
        type: 'empathy',
        trustDelta: 22,
        reply: '“真的吗大夫！我这两天吓得觉都睡不着，以为自己年纪轻轻就心衰了……”',
        clue: '【情绪】患者因心悸极度恐慌，耐心解释后明显放松。',
      },
      {
        id: 'q_xu_diet',
        label: '（追问饮食与月经史）“平时吃红肉多吗？最近有没有刻意节食，或者经期量偏大？”',
        type: 'secret',
        requiresTrust: 64,
        lowTrustReply: '“我平时吃得挺清淡健康的呀，应该跟吃饭没关系吧？”',
        highTrustReply: '“……实话跟您说，下个月拍婚纱照，我四个月没碰一口肉了，每天就啃黄瓜喝冰美式，而且每次生理期都拖七八天量特别大……”',
        clue: '【铁丢失 + 铁摄入双缺口！】长期极端素食节食 + 月经过多，导致体内贮存铁彻底耗竭！',
        abnormal: true,
      },
    ],
    diagnoses: [
      {
        id: 'dx_iron_anemia',
        label: '重度缺铁性贫血（节食 + 慢性失血所致代偿性心悸）',
        plan: '补铁 + 维C + 纠正节食并排查妇科失血源，定期复查血红蛋白与铁蛋白',
        correct: true,
        feedback: '漂亮破案！匙状甲 + 睑结膜苍白 + Hb 72 g/L 小细胞低色素，教科书级缺铁性贫血诊断！',
      },
      {
        id: 'dx_heart_fail',
        label: '青年器质性心力衰竭',
        plan: '按心衰强心利尿处理',
        correct: false,
        feedback: '误诊警示！心悸气短实为重度贫血携氧不足引起的心脏代偿加速，根源在补铁而非心衰！',
      },
    ],
  },
  // 新增门诊病例 6（index 5）：海鲜啤酒诱发急性痛风性关节炎伪装“扭伤感染”
  {
    id: 'clinic_wang_gout',
    dayGroup: 6,
    name: '王建军',
    age: 46,
    sex: '男',
    occupation: '长途冷链货车司机',
    portraitId: 'bbq_qiang',
    chiefComplaint:
      '“大夫快给我开点强效抗生素和活络油！半夜睡得好好的，左脚大拇指根儿突然又红又肿滚烫剧痛，盖床被子碰一下都疼得要命，肯定是前天搬货扭伤发炎了！”',
    initialTrust: 44,
    hiddenClueThreshold: 62,
    deskEvidence: [
      { id: 'ev_w_1', icon: 'chart', title: '昨晚宵夜收银小票', preview: '大排档消费单', detail: '昨晚 23:00 消费：蒜蓉生蚝 1 打 + 小龙虾 2 斤 + 冰镇扎啤 4 大杯（超高嘌呤 + 酒精双核弹！）。', abnormal: true },
      { id: 'ev_w_2', icon: 'light', title: '足部局部视诊', preview: '左足第一跖趾关节', detail: '左足第一跖趾关节显著红肿皮温发烫、压痛剧烈，无皮肤破口与外伤瘀斑！', abnormal: true },
      { id: 'ev_w_3', icon: 'drop', title: '急查血尿酸检验单', preview: '肾功与尿酸', detail: '血尿酸高达 624 μmol/L（↑↑↑ 显著超标！），白细胞仅轻度应激性偏高。', abnormal: true },
    ],
    prescriptionItems: [
      { id: 'rx_w_1', text: '急性期规范予秋水仙碱 / 依托考昔消炎镇痛（严禁急性期盲目立刻大剂量降尿酸！）', correct: true },
      { id: 'rx_w_2', text: '抬高患肢局部冷敷、多饮白水（每日 >2000mL）并严格戒酒禁海鲜内脏', correct: true },
      { id: 'rx_w_3', text: '急性痛风完全缓解 2 周后复诊，再规范启动长期降尿酸达标治疗', correct: true },
      { id: 'rx_w_bad', text: '按细菌感染大剂量静滴抗生素，并让患者回家热敷揉搓患处', correct: false },
    ],
    questions: [
      {
        id: 'q_w_emp',
        label: '（共情接住痛感）“脚趾痛得连被子都盖不住太遭罪了！先别着急挂水，咱们查清楚是真发炎还是晶体结晶作祟。”',
        type: 'empathy',
        trustDelta: 22,
        reply: '“可不是嘛！半夜三点直接把我疼醒了，跟老虎钳子咬着骨头一样！”',
        clue: '【典型起病方式】夜间突发刀割样剧痛，第一跖趾关节受累最具特征性！',
        abnormal: true,
      },
      {
        id: 'q_w_diet',
        label: '（深挖昨晚诱因）“老哥，昨天卸完货是不是喝了不少冰啤酒吃海鲜了？以前体检尿酸高吗？”',
        type: 'secret',
        requiresTrust: 62,
        lowTrustReply: '“没啥事儿，就是平时跑车累的，给我拿点消炎药就行！”',
        highTrustReply: '“……哈哈瞒不过您！昨晚兄弟聚餐炫了两斤小龙虾加四大杯扎啤，前年体检报告确实写了尿酸五百多我没当回事……”',
        clue: '【实锤诱因！】既往高尿酸血症 + 深夜海鲜啤酒暴饮诱发尿酸盐结晶沉积关节腔！',
        abnormal: true,
      },
    ],
    diagnoses: [
      {
        id: 'dx_gout',
        label: '急性痛风性关节炎（第一跖趾关节尿酸盐结晶发作）',
        plan: '急性期抗炎止痛 + 抬高冷敷 + 戒酒限嘌呤，缓解后再启动长期规范降尿酸',
        correct: true,
        feedback: '精准鉴别！没有盲目按“感染”滥用抗生素，也记住了“痛风急性期先抗炎止痛、忌揉搓热敷”的临床要诀！',
      },
      {
        id: 'dx_cellulitis',
        label: '急性外伤合并细菌性蜂窝织炎',
        plan: '大剂量广谱抗生素静滴并热敷揉按',
        correct: false,
        feedback: '误诊警示！无外伤破口 + 深夜第一跖趾关节红肿热痛 + 尿酸 624 μmol/L 是典型痛风，滥用抗生素与热敷只会加重肿痛！',
      },
    ],
  },
];
