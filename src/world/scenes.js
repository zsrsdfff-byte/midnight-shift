// v0.9 320×180 纯正元气骑士像素网格场景拓扑（16×16 地砖对齐 + 交互浮标精准锚定）
export const VIEW_W = 320;
export const VIEW_H = 180;
export const WORLD_W = VIEW_W;
export const WORLD_H = VIEW_H;

export const SCENES = {
  er: {
    id: 'er',
    width: 320,
    plaque: { x: 196, y: 16, text: '市一院 · 急诊抢救室（双床分诊）', cls: 'er' },
    spawn: { x: 88, y: 132 },
    bounds: { minX: 24, maxX: 296, minY: 64, maxY: 162 },
    obstacles: [
      { x: 22, y: 60, w: 62, h: 28 },   // 急诊指挥台
      { x: 118, y: 62, w: 64, h: 36 },  // 1号抢救床
      { x: 192, y: 68, w: 22, h: 28 },  // 红色抢救车
      { x: 222, y: 62, w: 64, h: 36 },  // 2号抢救床
    ],
    interactables: [
      { id: 'er_bed_1', x: 150, y: 108, promptX: 150, promptY: 46, radius: 34, label: '1 号抢救床', type: 'patient_bed' },
      { id: 'er_bed_2', x: 254, y: 108, promptX: 254, promptY: 46, radius: 34, label: '2 号抢救床', type: 'patient_bed' },
      { id: 'er_senior', x: 66, y: 106, promptX: 54, promptY: 54, radius: 32, label: '向周二线汇报请教', type: 'npc' },
      { id: 'er_exit_door', x: 160, y: 162, promptX: 160, promptY: 156, radius: 30, label: '离开急诊大楼（下夜班）', type: 'door' },
    ],
  },

  clinic: {
    id: 'clinic',
    width: 320,
    plaque: { x: 176, y: 18, text: '综合门诊 · 3 号专家诊室', cls: '' },
    spawn: { x: 76, y: 132 },
    bounds: { minX: 24, maxX: 296, minY: 64, maxY: 162 },
    obstacles: [
      { x: 20, y: 46, w: 66, h: 20 },   // 医学书柜 + 洗手池
      { x: 104, y: 72, w: 72, h: 28 },  // 2.5D 像素实木诊桌
      { x: 212, y: 66, w: 64, h: 36 },  // 像素诊室查体床
      { x: 274, y: 118, w: 22, h: 34 }, // 咖啡自动贩卖机
    ],
    interactables: [
      { id: 'clinic_desk', x: 140, y: 114, promptX: 140, promptY: 66, radius: 36, label: '叫号接诊门诊患者', type: 'clinic' },
      { id: 'clinic_exit_to_ward', x: 160, y: 162, promptX: 160, promptY: 156, radius: 30, label: '前往病房查房', type: 'door' },
    ],
  },

  ward: {
    id: 'ward',
    width: 320,
    plaque: { x: 160, y: 18, text: '心内科住院部 · 12 号病房', cls: '' },
    spawn: { x: 76, y: 132 },
    bounds: { minX: 24, maxX: 296, minY: 64, maxY: 162 },
    obstacles: [
      { x: 20, y: 46, w: 66, h: 20 },
      { x: 174, y: 64, w: 66, h: 36 },
      { x: 246, y: 70, w: 20, h: 24 },
    ],
    interactables: [
      { id: 'ward_bed_12', x: 206, y: 110, promptX: 206, promptY: 46, radius: 36, label: '查房探望患者', type: 'ward_bed' },
      { id: 'ward_exit_door', x: 160, y: 162, promptX: 160, promptY: 156, radius: 30, label: '下班走出医院', type: 'door' },
    ],
  },

  street: {
    id: 'street',
    width: 540,
    plaque: null,
    spawn: { x: 64, y: 116 },
    bounds: { minX: 16, maxX: 522, minY: 96, maxY: 164 },
    obstacles: [
      { x: 108, y: 92, w: 12, h: 10 },
      { x: 266, y: 92, w: 12, h: 10 },
      { x: 400, y: 92, w: 12, h: 10 },
    ],
    interactables: [
      { id: 'street_hospital_gate', x: 54, y: 102, promptX: 54, promptY: 82, radius: 30, label: '市一院急诊大门', type: 'door' },
      { id: 'street_noodle_shop', x: 152, y: 102, promptX: 152, promptY: 82, radius: 32, label: '老周深夜面馆', type: 'shop' },
      { id: 'street_cafe', x: 236, y: 102, promptX: 236, promptY: 82, radius: 30, label: '晨光街角咖啡馆', type: 'shop' },
      { id: 'street_heimlich', x: 320, y: 122, promptX: 320, promptY: 96, radius: 34, label: '⚠ 路人卡喉窒息！紧急施救', type: 'emergency' },
      { id: 'street_bbq_bar', x: 350, y: 102, promptX: 350, promptY: 82, radius: 32, label: '阿强烧烤 · 精酿小馆', type: 'shop' },
      { id: 'street_apartment', x: 468, y: 102, promptX: 468, promptY: 82, radius: 34, label: '安和公寓 402（回家/软装）', type: 'home' },
    ],
  },
};
