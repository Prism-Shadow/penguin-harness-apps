/**
 * 像素蛋糕个人版 (PixCake Studio Workbench) — 纯本地人像与旅拍精修引擎
 * 核心能力：
 * 1. 预览与原图无损导出分离：交互预览采用 960px 高速缓冲区，导出时基于原始分辨率图像 (如 2400×1600 / 6000×4000) 按比例缩放滤波半径与网格重新分块渲染，绝不放大低清预览图。
 * 2. 状态持久化与恢复：防抖同步 POST ../api/state，启动时按序恢复保存的样片、配方与滑块参数，绝不用默认预设覆盖用户已调参数；明确区分配方参数持久化与本地隐私照片。
 * 3. 本地自动祛痘检测与候选点确认：支持上传人像自动检测面部痘印/斑点候选区，可开启候选点图层点击排除或使用手动祛痘笔；无皮肤/0候选时明确禁用并提示。
 * 4. 多肤色/多人脸/侧脸置信度检测与保护：支持多肤色人脸检测与多人目标切换；无人像或低置信度侧脸自动锁定五官形变，防止误变形；身体锚点诚实标注手动参考线。
 * 5. 异步切图竞争保护：基于单调递增 loadRequestId 原子化提交画布、标题、关键点与参数，杜绝旧图晚解码覆盖新图。
 */

const PREVIEW_MAX_DIM = 960;
const MAX_IMAGE_AXIS = 8192;
const MAX_EXPORT_PIXELS = 36_000_000; // Supports up to 36MP (including 6000x4000 = 24MP)

const SAMPLE_PHOTOS = [
  {
    id: "sample_1",
    name: "日落旅拍特写",
    tag: "磨皮祛痘 + 瘦脸大眼",
    desc: "含面部痘印、黑眼圈与法令纹，一键体验商业级中性灰磨皮与冷白皮",
    src:
      typeof PIXCAKE_SAMPLE_DATA !== "undefined" && PIXCAKE_SAMPLE_DATA.sample_1
        ? PIXCAKE_SAMPLE_DATA.sample_1
        : "samples/sample_1.jpg",
    recommendedPreset: "pixcake_pro",
    bodyVisible: false,
    landmarks: {
      headCenter: { x: 0.5, y: 0.34, label: "头部中心" },
      forehead: { x: 0.5, y: 0.21, label: "额头/发际线" },
      leftEye: { x: 0.455, y: 0.332, label: "左眼" },
      rightEye: { x: 0.622, y: 0.346, label: "右眼" },
      noseTip: { x: 0.55, y: 0.398, label: "鼻尖" },
      noseWingL: { x: 0.508, y: 0.402, label: "左鼻翼" },
      noseWingR: { x: 0.588, y: 0.406, label: "右鼻翼" },
      mouthCenter: { x: 0.525, y: 0.468, label: "唇部中心" },
      mouthLeft: { x: 0.452, y: 0.456, label: "左嘴角" },
      mouthRight: { x: 0.592, y: 0.472, label: "右嘴角" },
      leftCheek: { x: 0.345, y: 0.415, label: "左脸颊" },
      rightCheek: { x: 0.675, y: 0.43, label: "右脸颊" },
      chin: { x: 0.51, y: 0.538, label: "下巴尖" },
      waistLeft: {
        x: 0.24,
        y: 0.82,
        label: "左腰参考(手动)",
        manualOnly: true,
      },
      waistRight: {
        x: 0.78,
        y: 0.82,
        label: "右腰参考(手动)",
        manualOnly: true,
      },
      hipY: { x: 0.5, y: 0.72, label: "腿部起点(手动)", manualOnly: true },
    },
    blemishes: [
      { id: "b1", x: 0.42, y: 0.25, r: 0.013, enabled: true, source: "preset" },
      { id: "b2", x: 0.55, y: 0.23, r: 0.012, enabled: true, source: "preset" },
      { id: "b3", x: 0.39, y: 0.41, r: 0.014, enabled: true, source: "preset" },
      { id: "b4", x: 0.43, y: 0.45, r: 0.012, enabled: true, source: "preset" },
      { id: "b5", x: 0.6, y: 0.43, r: 0.013, enabled: true, source: "preset" },
      { id: "b6", x: 0.49, y: 0.51, r: 0.012, enabled: true, source: "preset" },
    ],
  },
  {
    id: "sample_2",
    name: "街头半身人像",
    tag: "冷白皮 + 上镜小V脸",
    desc: "自然光街拍，一键提亮冷白皮、收紧下颌线、增加清透氛围感",
    src:
      typeof PIXCAKE_SAMPLE_DATA !== "undefined" && PIXCAKE_SAMPLE_DATA.sample_2
        ? PIXCAKE_SAMPLE_DATA.sample_2
        : "samples/sample_2.jpg",
    recommendedPreset: "cold_white",
    bodyVisible: false,
    landmarks: {
      headCenter: { x: 0.51, y: 0.5, label: "头部中心" },
      forehead: { x: 0.52, y: 0.38, label: "额头/发际线" },
      leftEye: { x: 0.45, y: 0.495, label: "左眼" },
      rightEye: { x: 0.63, y: 0.508, label: "右眼" },
      noseTip: { x: 0.555, y: 0.545, label: "鼻尖" },
      noseWingL: { x: 0.51, y: 0.558, label: "左鼻翼" },
      noseWingR: { x: 0.592, y: 0.562, label: "右鼻翼" },
      mouthCenter: { x: 0.54, y: 0.622, label: "唇部中心" },
      mouthLeft: { x: 0.476, y: 0.624, label: "左嘴角" },
      mouthRight: { x: 0.604, y: 0.632, label: "右嘴角" },
      leftCheek: { x: 0.325, y: 0.595, label: "左脸颊" },
      rightCheek: { x: 0.675, y: 0.605, label: "右脸颊" },
      chin: { x: 0.535, y: 0.702, label: "下巴尖" },
      waistLeft: {
        x: 0.22,
        y: 0.88,
        label: "左腰参考(手动)",
        manualOnly: true,
      },
      waistRight: {
        x: 0.82,
        y: 0.88,
        label: "右腰参考(手动)",
        manualOnly: true,
      },
      hipY: { x: 0.5, y: 0.82, label: "腿部起点(手动)", manualOnly: true },
    },
    blemishes: [
      { id: "b1", x: 0.41, y: 0.52, r: 0.013, enabled: true, source: "preset" },
      { id: "b2", x: 0.45, y: 0.56, r: 0.012, enabled: true, source: "preset" },
      { id: "b3", x: 0.52, y: 0.39, r: 0.012, enabled: true, source: "preset" },
    ],
  },
  {
    id: "sample_3",
    name: "海边全身打卡照",
    tag: "一键大长腿 + 瘦腰美体",
    desc: "经典游客全身打卡照，体验九头身小头、瘦腰收胯与无损拉腿长",
    src:
      typeof PIXCAKE_SAMPLE_DATA !== "undefined" && PIXCAKE_SAMPLE_DATA.sample_3
        ? PIXCAKE_SAMPLE_DATA.sample_3
        : "samples/sample_3.jpg",
    recommendedPreset: "long_legs",
    bodyVisible: true,
    landmarks: {
      headCenter: { x: 0.495, y: 0.105, label: "头部中心" },
      forehead: { x: 0.498, y: 0.068, label: "额头/发际线" },
      leftEye: { x: 0.472, y: 0.095, label: "左眼" },
      rightEye: { x: 0.522, y: 0.1, label: "右眼" },
      noseTip: { x: 0.495, y: 0.11, label: "鼻尖" },
      noseWingL: { x: 0.482, y: 0.112, label: "左鼻翼" },
      noseWingR: { x: 0.508, y: 0.113, label: "右鼻翼" },
      mouthCenter: { x: 0.494, y: 0.128, label: "唇部中心" },
      mouthLeft: { x: 0.478, y: 0.128, label: "左嘴角" },
      mouthRight: { x: 0.51, y: 0.129, label: "右嘴角" },
      leftCheek: { x: 0.452, y: 0.12, label: "左脸颊" },
      rightCheek: { x: 0.54, y: 0.124, label: "右脸颊" },
      chin: { x: 0.492, y: 0.152, label: "下巴尖" },
      waistLeft: { x: 0.412, y: 0.335, label: "左腰侧" },
      waistRight: { x: 0.585, y: 0.335, label: "右腰侧" },
      hipY: { x: 0.5, y: 0.44, label: "腿部拉伸起点" },
    },
    blemishes: [],
  },
  {
    id: "sample_4",
    name: "男士质感肖像",
    tag: "去黑眼圈 + 亮眼美牙",
    desc: "保留男士皮肤毛孔质感，精准淡化黑眼圈、法令纹并美白牙齿",
    src:
      typeof PIXCAKE_SAMPLE_DATA !== "undefined" && PIXCAKE_SAMPLE_DATA.sample_4
        ? PIXCAKE_SAMPLE_DATA.sample_4
        : "samples/sample_4.jpg",
    recommendedPreset: "male_texture",
    bodyVisible: false,
    landmarks: {
      headCenter: { x: 0.475, y: 0.36, label: "头部中心" },
      forehead: { x: 0.475, y: 0.2, label: "额头/发际线" },
      leftEye: { x: 0.372, y: 0.34, label: "左眼" },
      rightEye: { x: 0.562, y: 0.335, label: "右眼" },
      noseTip: { x: 0.472, y: 0.415, label: "鼻尖" },
      noseWingL: { x: 0.415, y: 0.422, label: "左鼻翼" },
      noseWingR: { x: 0.53, y: 0.42, label: "右鼻翼" },
      mouthCenter: { x: 0.475, y: 0.492, label: "唇部/牙齿中心" },
      mouthLeft: { x: 0.382, y: 0.478, label: "左嘴角" },
      mouthRight: { x: 0.568, y: 0.474, label: "右嘴角" },
      leftCheek: { x: 0.265, y: 0.435, label: "左脸颊" },
      rightCheek: { x: 0.665, y: 0.43, label: "右脸颊" },
      chin: { x: 0.478, y: 0.592, label: "下巴尖" },
      waistLeft: {
        x: 0.18,
        y: 0.85,
        label: "左腰参考(手动)",
        manualOnly: true,
      },
      waistRight: {
        x: 0.82,
        y: 0.85,
        label: "右腰参考(手动)",
        manualOnly: true,
      },
      hipY: { x: 0.5, y: 0.78, label: "腿部起点(手动)", manualOnly: true },
    },
    blemishes: [
      { id: "b1", x: 0.44, y: 0.24, r: 0.013, enabled: true, source: "preset" },
      { id: "b2", x: 0.58, y: 0.26, r: 0.013, enabled: true, source: "preset" },
    ],
  },
];

const DEFAULT_PARAMS = {
  blemishAuto: 0,
  skinSmooth: 0,
  skinTexture: 0,
  darkCircle: 0,
  nasolabial: 0,
  skinWhiten: 0,
  skinRosy: 0,
  headSmall: 0,
  faceSlim: 0,
  chinSlim: 0,
  forehead: 0,
  eyeEnlarge: 0,
  eyeDistance: 0,
  noseSlim: 0,
  noseBridge: 0,
  mouthSmile: 0,
  lipPlump: 0,
  eyeBright: 0,
  teethWhiten: 0,
  lipTint: 0,
  blush: 0,
  contour: 0,
  legLength: 0,
  waistSlim: 0,
  hipSlim: 0,
  shoulderRefine: 0,
  lutStyle: "none",
  exposure: 0,
  contrast: 0,
  highlights: 0,
  shadows: 0,
  temp: 0,
  saturation: 0,
  clarity: 0,
  vignette: 0,
};

const FACE_WARP_KEYS = [
  "headSmall",
  "faceSlim",
  "chinSlim",
  "forehead",
  "eyeEnlarge",
  "eyeDistance",
  "noseSlim",
  "mouthSmile",
  "lipPlump",
];

const BODY_WARP_KEYS = ["legLength", "waistSlim", "hipSlim", "shoulderRefine"];

const PRESET_RECIPES = [
  {
    id: "pixcake_pro",
    name: "商业级质感精修（招牌）",
    detail: "中性灰祛痘磨皮 + 去黑眼圈法令纹 + 自然瘦脸大眼",
    badge: "最受欢迎",
    values: {
      blemishAuto: 100,
      skinSmooth: 72,
      skinTexture: 45,
      darkCircle: 78,
      nasolabial: 75,
      skinWhiten: 42,
      skinRosy: 25,
      headSmall: 22,
      faceSlim: 46,
      chinSlim: 32,
      eyeEnlarge: 36,
      noseSlim: 28,
      mouthSmile: 26,
      eyeBright: 62,
      teethWhiten: 45,
      lipTint: 35,
      blush: 28,
      contour: 40,
      lutStyle: "creamy",
      exposure: 8,
      contrast: 10,
      shadows: 18,
      temp: -6,
      clarity: 15,
    },
  },
  {
    id: "cold_white",
    name: "旅拍通透冷白皮",
    detail: "全身肤色提亮去黄 + 清透水光肌 + 上镜小V脸",
    badge: "旅拍热门",
    values: {
      blemishAuto: 100,
      skinSmooth: 76,
      skinTexture: 35,
      darkCircle: 68,
      nasolabial: 62,
      skinWhiten: 78,
      skinRosy: 36,
      headSmall: 30,
      faceSlim: 54,
      chinSlim: 42,
      eyeEnlarge: 40,
      noseSlim: 32,
      mouthSmile: 30,
      lipPlump: 22,
      eyeBright: 65,
      lipTint: 48,
      blush: 38,
      contour: 35,
      lutStyle: "cold_white",
      exposure: 14,
      contrast: 6,
      highlights: -10,
      shadows: 22,
      temp: -18,
      saturation: 6,
    },
  },
  {
    id: "long_legs",
    name: "黄金比例大长腿（全身打卡）",
    detail: "九头身缩头 + 漫画大长腿 + 蚂蚁腰窄胯 + 晴空通透感",
    badge: "全身神器",
    values: {
      blemishAuto: 80,
      skinSmooth: 55,
      skinWhiten: 48,
      headSmall: 48,
      faceSlim: 35,
      eyeEnlarge: 25,
      legLength: 75,
      waistSlim: 62,
      hipSlim: 45,
      shoulderRefine: 40,
      lutStyle: "kamakura",
      exposure: 10,
      contrast: 14,
      saturation: 16,
      clarity: 18,
    },
  },
  {
    id: "v_face_idol",
    name: "立体上镜精修妆",
    detail: "精致骨相微调 + 亮眼眼神光 + 元气腮红唇彩",
    badge: "特写自拍",
    values: {
      blemishAuto: 100,
      skinSmooth: 80,
      skinTexture: 40,
      darkCircle: 82,
      nasolabial: 78,
      skinWhiten: 52,
      skinRosy: 42,
      headSmall: 34,
      faceSlim: 62,
      chinSlim: 50,
      forehead: -18,
      eyeEnlarge: 52,
      eyeDistance: -12,
      noseSlim: 44,
      noseBridge: 48,
      mouthSmile: 42,
      lipPlump: 35,
      eyeBright: 80,
      teethWhiten: 60,
      lipTint: 62,
      blush: 52,
      contour: 58,
      lutStyle: "fuji_cc",
      exposure: 10,
      contrast: 12,
      temp: -8,
    },
  },
  {
    id: "male_texture",
    name: "男士质感去倦容",
    detail: "100%保留毛孔肌理 + 强力去黑眼圈法令纹 + 亮眼白牙",
    badge: "质感肖像",
    values: {
      blemishAuto: 100,
      skinSmooth: 48,
      skinTexture: 75,
      darkCircle: 88,
      nasolabial: 80,
      skinWhiten: 22,
      headSmall: 15,
      faceSlim: 26,
      chinSlim: 18,
      eyeEnlarge: 18,
      noseSlim: 20,
      eyeBright: 72,
      teethWhiten: 82,
      contour: 52,
      lutStyle: "cinema_gold",
      exposure: 6,
      contrast: 18,
      shadows: 14,
      clarity: 28,
      vignette: 18,
    },
  },
  {
    id: "natural_fresh",
    name: "原生伪素颜微调",
    detail: "轻度祛瑕保留原生骨相，看不出P图痕迹的自然提气色",
    badge: "极简自然",
    values: {
      blemishAuto: 100,
      skinSmooth: 45,
      skinTexture: 50,
      darkCircle: 50,
      nasolabial: 45,
      skinWhiten: 28,
      skinRosy: 20,
      faceSlim: 22,
      eyeEnlarge: 18,
      mouthSmile: 18,
      eyeBright: 40,
      teethWhiten: 35,
      lipTint: 24,
      lutStyle: "fuji_cc",
      exposure: 6,
      shadows: 12,
    },
  },
];

const SLIDER_SCHEMA = {
  skin: [
    {
      group: "商业级中性灰磨皮与祛瑕",
      items: [
        {
          key: "blemishAuto",
          label: "AI 祛痘祛斑（候选点自动修复）",
          min: 0,
          max: 100,
          unit: "%",
        },
        {
          key: "skinSmooth",
          label: "中性灰质感磨皮",
          min: 0,
          max: 100,
          unit: "%",
        },
        {
          key: "skinTexture",
          label: "原生皮肤纹理保留",
          min: 0,
          max: 100,
          unit: "%",
        },
        {
          key: "darkCircle",
          label: "淡化黑眼圈/眼袋",
          min: 0,
          max: 100,
          unit: "%",
        },
        {
          key: "nasolabial",
          label: "平复法令纹/木偶纹",
          min: 0,
          max: 100,
          unit: "%",
        },
      ],
    },
    {
      group: "肤色通透与美白",
      items: [
        {
          key: "skinWhiten",
          label: "通透冷白皮（仅作用于皮肤）",
          min: 0,
          max: 100,
          unit: "%",
        },
        { key: "skinRosy", label: "红润好气色", min: 0, max: 100, unit: "%" },
      ],
    },
  ],
  face: [
    {
      group: "面部轮廓重塑（骨骼级液化）",
      items: [
        {
          key: "headSmall",
          label: "小头（九头身比例）",
          min: 0,
          max: 100,
          unit: "%",
        },
        {
          key: "faceSlim",
          label: "瘦脸（下颌线收紧）",
          min: 0,
          max: 100,
          unit: "%",
        },
        {
          key: "chinSlim",
          label: "V脸 / 削下巴",
          min: -50,
          max: 100,
          unit: "",
        },
        {
          key: "forehead",
          label: "发际线 / 额头高度",
          min: -60,
          max: 60,
          unit: "",
        },
      ],
    },
    {
      group: "五官精雕微调",
      items: [
        { key: "eyeEnlarge", label: "大眼", min: 0, max: 100, unit: "%" },
        { key: "eyeDistance", label: "眼距调节", min: -60, max: 60, unit: "" },
        { key: "noseSlim", label: "瘦鼻翼", min: 0, max: 100, unit: "%" },
        {
          key: "noseBridge",
          label: "高挺山根 / 鼻梁立体",
          min: 0,
          max: 100,
          unit: "%",
        },
        {
          key: "mouthSmile",
          label: "微笑嘴角上扬",
          min: 0,
          max: 100,
          unit: "%",
        },
        {
          key: "lipPlump",
          label: "丰唇 / 饱满唇形",
          min: -40,
          max: 100,
          unit: "",
        },
      ],
    },
  ],
  makeup: [
    {
      group: "五官神采增强",
      items: [
        {
          key: "eyeBright",
          label: "亮眼 + 环形眼神光",
          min: 0,
          max: 100,
          unit: "%",
        },
        {
          key: "teethWhiten",
          label: "亮白牙齿去黄",
          min: 0,
          max: 100,
          unit: "%",
        },
      ],
    },
    {
      group: "原生感贴合彩妆",
      items: [
        { key: "lipTint", label: "水光唇色增强", min: 0, max: 100, unit: "%" },
        { key: "blush", label: "苹果肌元气腮红", min: 0, max: 100, unit: "%" },
        {
          key: "contour",
          label: "面部T区高光与修容",
          min: 0,
          max: 100,
          unit: "%",
        },
      ],
    },
  ],
  body: [
    {
      group: "全身旅拍身材管理",
      items: [
        {
          key: "legLength",
          label: "一键无损拉腿长",
          min: 0,
          max: 100,
          unit: "%",
        },
        {
          key: "waistSlim",
          label: "瘦腰 / 收紧腰线",
          min: 0,
          max: 100,
          unit: "%",
        },
        {
          key: "hipSlim",
          label: "窄胯 / 臀线修饰",
          min: 0,
          max: 100,
          unit: "%",
        },
        {
          key: "shoulderRefine",
          label: "天鹅颈 / 直角肩微调",
          min: 0,
          max: 100,
          unit: "%",
        },
      ],
    },
  ],
  color: [
    {
      group: "基础光影与氛围",
      items: [
        { key: "exposure", label: "曝光度", min: -60, max: 60, unit: "" },
        { key: "contrast", label: "对比度", min: -60, max: 60, unit: "" },
        {
          key: "highlights",
          label: "高光压制/提亮",
          min: -60,
          max: 60,
          unit: "",
        },
        { key: "shadows", label: "暗部细节提亮", min: -60, max: 60, unit: "" },
        {
          key: "temp",
          label: "色温（冷蓝 ← → 暖黄）",
          min: -60,
          max: 60,
          unit: "",
        },
        { key: "saturation", label: "自然饱和度", min: -60, max: 60, unit: "" },
        { key: "clarity", label: "清晰度 / 锐化", min: 0, max: 100, unit: "%" },
        { key: "vignette", label: "氛围感暗角", min: 0, max: 100, unit: "%" },
      ],
    },
  ],
};

const LUT_STYLES = [
  { id: "none", name: "原片直出" },
  { id: "cold_white", name: "通透冷白皮" },
  { id: "creamy", name: "奶油肌胶片" },
  { id: "fuji_cc", name: "富士胶片 CC" },
  { id: "kamakura", name: "日系镰仓清透" },
  { id: "cinema_gold", name: "质感黑金肖像" },
];

// ==========================================
// Application State & Offscreen Preview Buffers
// ==========================================
const state = {
  currentSampleId: "sample_1",
  photoTitle: "日落旅拍特写",
  activePresetId: "pixcake_pro",
  exportScale: "original", // 'original' | '2400' | '1600' | 'preview'
  activeCategory: "skin",
  activeTool: "view", // 'view' | 'liquify' | 'spot'
  showAnchors: false,
  showBlemishCandidates: false,
  splitMode: true,
  splitPos: 0.48,
  holdingOriginal: false,
  brushSize: 58,
  brushStrength: 60,
  params: { ...DEFAULT_PARAMS },
  stateRev: 0,
  updatedAt: 0,
  syncedRev: 0,
  preserveParamsOnUpload: false,
  customPresets: [],
  landmarks: JSON.parse(JSON.stringify(SAMPLE_PHOTOS[0].landmarks)),
  autoBlemishes: JSON.parse(JSON.stringify(SAMPLE_PHOTOS[0].blemishes)),
  manualActions: [],
  // Source image & resolution separation
  sourceImage: null,
  origWidth: 1000,
  origHeight: 1498,
  // Async load concurrency token
  loadRequestId: 0,
  activeLoadPromise: Promise.resolve(),
  isExporting: false,
  // Face detection confidence & multi-face support
  faceStatus: "high_confidence", // 'high_confidence' | 'low_confidence' | 'none'
  faceConfidence: 0.96,
  warpLocked: false,
  bodyVisible: false,
  detectedFaces: [],
  activeFaceIndex: 0,
  // Pointer interaction state
  draggingSplit: false,
  draggingAnchorKey: null,
  draggingLiquify: false,
  lastPointer: null,
};

const mainCanvas = document.getElementById("mainCanvas");
const mainCtx = mainCanvas.getContext("2d", { willReadFrequently: true });

// Preview-size offscreen canvases (max 960px for fast interactive dragging)
const rawCanvas = document.createElement("canvas");
const rawCtx = rawCanvas.getContext("2d", { willReadFrequently: true });

const blurSmallCanvas = document.createElement("canvas");
const blurSmallCtx = blurSmallCanvas.getContext("2d", {
  willReadFrequently: true,
});

const blurMedCanvas = document.createElement("canvas");
const blurMedCtx = blurMedCanvas.getContext("2d", { willReadFrequently: true });

const skinProcessedCanvas = document.createElement("canvas");
const skinProcessedCtx = skinProcessedCanvas.getContext("2d", {
  willReadFrequently: true,
});

const warpedCanvas = document.createElement("canvas");
const warpedCtx = warpedCanvas.getContext("2d", { willReadFrequently: true });

let cachedRawData = null;
let cachedBlurSmallData = null;
let cachedBlurMedData = null;
let cachedSkinData = null;
let renderPending = false;

function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}

function yieldToMain() {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

function showToast(msg) {
  const container = document.getElementById("toastContainer");
  if (!container) return;
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = msg;
  container.appendChild(el);
  setTimeout(() => {
    el.remove();
  }, 3400);
}

function showDetectionNotice(msg, showUnlockBtn = false) {
  const bar = document.getElementById("detectionNoticeBar");
  const txt = document.getElementById("detectionNoticeText");
  const unlockBtn = document.getElementById("btnUnlockWarp");
  if (!bar || !txt) return;
  if (!msg) {
    bar.toggleAttribute("hidden", true);
    return;
  }
  txt.textContent = msg;
  bar.toggleAttribute("hidden", false);
  if (unlockBtn) {
    unlockBtn.toggleAttribute("hidden", !showUnlockBtn);
  }
}

// ==========================================
// State Persistence (Versioned Debounced POST ../api/state + Local Mirror)
// ==========================================
let saveStateTimer = null;
let lastSavePromise = Promise.resolve();
let lastAckedParamsSnapshot = null;
let lastAckedMetaSnapshot = null;

function buildPersistedPayload() {
  const currentParams = { ...state.params };
  const changedParams = {};
  if (lastAckedParamsSnapshot) {
    for (const [k, v] of Object.entries(currentParams)) {
      if (lastAckedParamsSnapshot[k] !== v) {
        changedParams[k] = v;
      }
    }
  } else {
    Object.assign(changedParams, currentParams);
  }
  const changedMeta = {};
  if (lastAckedMetaSnapshot) {
    if (lastAckedMetaSnapshot.currentSampleId !== state.currentSampleId) {
      changedMeta.currentSampleId = state.currentSampleId;
    }
    if (lastAckedMetaSnapshot.activePresetId !== state.activePresetId) {
      changedMeta.activePresetId = state.activePresetId;
    }
    if (lastAckedMetaSnapshot.exportScale !== state.exportScale) {
      changedMeta.exportScale = state.exportScale;
    }
  } else {
    changedMeta.currentSampleId = state.currentSampleId;
    changedMeta.activePresetId = state.activePresetId;
    changedMeta.exportScale = state.exportScale;
  }
  return {
    currentSampleId: state.currentSampleId,
    activePresetId: state.activePresetId,
    exportScale: state.exportScale,
    changedMeta,
    params: currentParams,
    changedParams,
    stateRev: state.stateRev || 0,
    updatedAt: state.updatedAt || Date.now(),
    syncedRev: state.syncedRev || 0,
  };
}

function writeLocalMirror(payload) {
  try {
    localStorage.setItem("pixcake_workbench_state_v2", JSON.stringify(payload));
  } catch {
    // ignore storage quota
  }
}

function syncMemoryAndUIFromServerState(serverState, inFlightSentPayload) {
  if (!serverState || typeof serverState !== "object") return;
  const inFlightSentParams =
    inFlightSentPayload &&
    inFlightSentPayload.params &&
    typeof inFlightSentPayload.params === "object"
      ? inFlightSentPayload.params
      : inFlightSentPayload;

  const serverParams = {
    ...DEFAULT_PARAMS,
    ...(serverState.params || {}),
  };

  // Preserve any local parameter edits the user made AFTER the in-flight request was sent
  if (inFlightSentParams && typeof inFlightSentParams === "object") {
    for (const [k, curVal] of Object.entries(state.params || {})) {
      if (inFlightSentParams[k] !== curVal) {
        serverParams[k] = curVal;
      }
    }
  }

  state.params = serverParams;
  lastAckedParamsSnapshot = {
    ...DEFAULT_PARAMS,
    ...(serverState.params || {}),
  };

  const didChangePresetInFlight =
    inFlightSentPayload &&
    "activePresetId" in inFlightSentPayload &&
    state.activePresetId !== inFlightSentPayload.activePresetId;
  if (
    !didChangePresetInFlight &&
    (typeof serverState.activePresetId === "string" ||
      serverState.activePresetId === null)
  ) {
    state.activePresetId = serverState.activePresetId;
  }

  const didChangeScaleInFlight =
    inFlightSentPayload &&
    typeof inFlightSentPayload.exportScale === "string" &&
    state.exportScale !== inFlightSentPayload.exportScale;
  if (
    !didChangeScaleInFlight &&
    typeof serverState.exportScale === "string" &&
    serverState.exportScale
  ) {
    state.exportScale = serverState.exportScale;
    const expScaleSel = document.getElementById("exportScaleSelect");
    if (expScaleSel) expScaleSel.value = state.exportScale;
  }

  const didChangeSampleInFlight =
    inFlightSentPayload &&
    typeof inFlightSentPayload.currentSampleId === "string" &&
    state.currentSampleId !== inFlightSentPayload.currentSampleId;
  if (
    !didChangeSampleInFlight &&
    typeof serverState.currentSampleId === "string" &&
    serverState.currentSampleId &&
    serverState.currentSampleId !== state.currentSampleId &&
    serverState.currentSampleId !== "custom"
  ) {
    state.currentSampleId = serverState.currentSampleId;
    void loadSamplePhoto(serverState.currentSampleId, false, true);
  }

  lastAckedMetaSnapshot = {
    currentSampleId:
      typeof serverState.currentSampleId === "string" &&
      serverState.currentSampleId
        ? serverState.currentSampleId
        : state.currentSampleId,
    activePresetId:
      typeof serverState.activePresetId === "string" ||
      serverState.activePresetId === null
        ? serverState.activePresetId
        : state.activePresetId,
    exportScale:
      typeof serverState.exportScale === "string" && serverState.exportScale
        ? serverState.exportScale
        : state.exportScale,
  };

  renderSampleList();
  renderPresetList();
  renderSlidersPanel();
  scheduleFullRender();
}

function bumpStateRevision() {
  state.stateRev = (state.stateRev || 0) + 1;
  state.updatedAt = Math.max(Date.now(), (state.updatedAt || 0) + 1);
  writeLocalMirror(buildPersistedPayload());
}

function persistStateNow(keepalive = false) {
  if (saveStateTimer) {
    clearTimeout(saveStateTimer);
    saveStateTimer = null;
  }
  if (!state.stateRev) {
    bumpStateRevision();
  }
  const payload = buildPersistedPayload();
  const sentPayloadSnapshot = {
    currentSampleId: payload.currentSampleId,
    activePresetId: payload.activePresetId,
    exportScale: payload.exportScale,
    params: { ...payload.params },
  };
  writeLocalMirror(payload);

  const sentRev = payload.stateRev;
  lastSavePromise = fetch("../api/state", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    keepalive: Boolean(keepalive),
  })
    .then(async (res) => {
      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        showToast(
          errBody.error || `状态保存失败 (${res.status})，已保留在本地缓存`,
        );
        return res;
      }
      const data = await res.json().catch(() => null);
      const serverState = data && data.state ? data.state : null;
      const serverRev =
        serverState && typeof serverState.stateRev === "number"
          ? serverState.stateRev
          : sentRev;
      const serverUpdatedAt =
        serverState && typeof serverState.updatedAt === "number"
          ? serverState.updatedAt
          : payload.updatedAt;
      state.syncedRev = Math.max(state.syncedRev || 0, sentRev, serverRev);
      if (state.stateRev < state.syncedRev) {
        state.stateRev = state.syncedRev;
      }
      if ((state.updatedAt || 0) < serverUpdatedAt) {
        state.updatedAt = serverUpdatedAt;
      }
      if (data && data.staleIgnored && !data.duplicateIgnored && serverState) {
        const hadNewerLocalEditsWhileInFlight = state.stateRev > sentRev;
        syncMemoryAndUIFromServerState(serverState, sentPayloadSnapshot);
        state.stateRev = Math.max(state.stateRev, serverRev);
        state.updatedAt = Math.max(state.updatedAt || 0, serverUpdatedAt);
        writeLocalMirror(buildPersistedPayload());
        if (hadNewerLocalEditsWhileInFlight) {
          scheduleSaveWorkbenchState();
        }
        return res;
      }
      if (serverState && serverState.params) {
        syncMemoryAndUIFromServerState(serverState, sentPayloadSnapshot);
      } else {
        lastAckedParamsSnapshot = sentPayloadSnapshot.params;
        lastAckedMetaSnapshot = {
          currentSampleId: sentPayloadSnapshot.currentSampleId,
          activePresetId: sentPayloadSnapshot.activePresetId,
          exportScale: sentPayloadSnapshot.exportScale,
        };
      }
      writeLocalMirror(buildPersistedPayload());
      return res;
    })
    .catch(() => {
      // Offline or aborted during reload: localStorage retains the newer stateRev > syncedRev
      return null;
    });
  return lastSavePromise;
}

function scheduleSaveWorkbenchState(immediate = false) {
  if (saveStateTimer) {
    clearTimeout(saveStateTimer);
    saveStateTimer = null;
  }
  bumpStateRevision();
  if (immediate) {
    return persistStateNow(false);
  }
  saveStateTimer = setTimeout(() => {
    saveStateTimer = null;
    void persistStateNow(false);
  }, 180);
  return lastSavePromise;
}

// ==========================================
// Multi-Tone Skin & Facial Structure / Confidence Detector
// ==========================================
function isSkinPixelMultiTone(r, g, b) {
  const maxC = Math.max(r, g, b);
  const minC = Math.min(r, g, b);
  const chroma = maxC - minC;
  const lum = 0.299 * r + 0.587 * g + 0.114 * b;
  if (lum < 22 || lum > 250 || chroma < 8) return 0;

  // YCbCr conversion for broad skin-tone coverage (fair, East Asian ivory, olive, and dark brown skin)
  const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
  const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;

  // Reject vegetation green, cyan/sky blue, or pure saturated magenta/yellow
  if (g > r + 6 || b > r + 8) return 0;
  if (cb < 72 || cb > 136 || cr < 126 || cr > 178) return 0;

  // Distance from elliptic skin cluster center in Cb-Cr plane
  const dCb = (cb - 106) / 26;
  const dCr = (cr - 148) / 24;
  const dist2 = dCb * dCb + dCr * dCr;
  if (dist2 > 1.35) return 0;

  return clamp(1 - dist2 * 0.65, 0.15, 1.0);
}

function buildLandmarksFromBox(box, w, h, eyeL, eyeR, mouthPt, bodyVisible) {
  const cx = box.cx;
  const cy = box.cy;
  const fw = clamp(box.w, 0.08, 0.68);
  const fh = clamp(box.h, 0.1, 0.72);

  const lEx = eyeL ? eyeL.x : clamp(cx - fw * 0.22, 0.05, 0.95);
  const lEy = eyeL ? eyeL.y : clamp(cy - fh * 0.1, 0.05, 0.95);
  const rEx = eyeR ? eyeR.x : clamp(cx + fw * 0.22, 0.05, 0.95);
  const rEy = eyeR ? eyeR.y : clamp(cy - fh * 0.1, 0.05, 0.95);
  const midEx = (lEx + rEx) * 0.5;
  const midEy = (lEy + rEy) * 0.5;
  const eyeSpanX = Math.max(0.04, Math.abs(rEx - lEx));

  const mX = mouthPt ? mouthPt.x : midEx;
  const mY = mouthPt ? mouthPt.y : clamp(midEy + fh * 0.36, 0.08, 0.94);
  const nX = (midEx + mX) * 0.5;
  const nY = midEy + (mY - midEy) * 0.54;
  const chinY = clamp(mY + (mY - midEy) * 0.62, 0.1, 0.96);

  return {
    headCenter: { x: midEx, y: cy, label: "头部中心" },
    forehead: {
      x: midEx,
      y: clamp(midEy - fh * 0.32, 0.04, 0.92),
      label: "额头/发际线",
    },
    leftEye: { x: lEx, y: lEy, label: "左眼" },
    rightEye: { x: rEx, y: rEy, label: "右眼" },
    noseTip: { x: nX, y: nY, label: "鼻尖" },
    noseWingL: { x: nX - eyeSpanX * 0.24, y: nY + fh * 0.02, label: "左鼻翼" },
    noseWingR: { x: nX + eyeSpanX * 0.24, y: nY + fh * 0.02, label: "右鼻翼" },
    mouthCenter: { x: mX, y: mY, label: "唇部中心" },
    mouthLeft: { x: mX - eyeSpanX * 0.36, y: mY - fh * 0.01, label: "左嘴角" },
    mouthRight: { x: mX + eyeSpanX * 0.36, y: mY - fh * 0.01, label: "右嘴角" },
    leftCheek: {
      x: clamp(midEx - fw * 0.45, 0.04, 0.96),
      y: (nY + mY) * 0.5,
      label: "左脸颊",
    },
    rightCheek: {
      x: clamp(midEx + fw * 0.45, 0.04, 0.96),
      y: (nY + mY) * 0.5,
      label: "右脸颊",
    },
    chin: { x: mX, y: chinY, label: "下巴尖" },
    waistLeft: {
      x: clamp(midEx - fw * 0.72, 0.08, 0.92),
      y: bodyVisible ? clamp(chinY + fh * 1.45, 0.25, 0.75) : 0.8,
      label: bodyVisible ? "左腰侧" : "左腰参考(手动)",
      manualOnly: !bodyVisible,
    },
    waistRight: {
      x: clamp(midEx + fw * 0.72, 0.08, 0.92),
      y: bodyVisible ? clamp(chinY + fh * 1.45, 0.25, 0.75) : 0.8,
      label: bodyVisible ? "右腰侧" : "右腰参考(手动)",
      manualOnly: !bodyVisible,
    },
    hipY: {
      x: midEx,
      y: bodyVisible ? clamp(chinY + fh * 2.1, 0.35, 0.78) : 0.74,
      label: bodyVisible ? "腿部拉伸起点" : "腿部起点(手动)",
      manualOnly: !bodyVisible,
    },
  };
}

function detectFacesAndLandmarks(imgData, w, h) {
  const data = imgData.data;
  const gw = 120;
  const gh = Math.max(60, Math.round((h / w) * gw));
  const skinGrid = new Float32Array(gw * gh);
  const lumGrid = new Float32Array(gw * gh);
  const lipGrid = new Float32Array(gw * gh);

  for (let gy = 0; gy < gh; gy++) {
    const py = Math.min(h - 1, Math.floor(((gy + 0.5) / gh) * h));
    for (let gx = 0; gx < gw; gx++) {
      const px = Math.min(w - 1, Math.floor(((gx + 0.5) / gw) * w));
      const idx = (py * w + px) * 4;
      const r = data[idx],
        g = data[idx + 1],
        b = data[idx + 2];
      const sw = isSkinPixelMultiTone(r, g, b);
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      const gIdx = gy * gw + gx;
      skinGrid[gIdx] = sw;
      lumGrid[gIdx] = lum;
      lipGrid[gIdx] =
        sw > 0.15 ? Math.max(0, (r - g) * 1.2 - Math.abs(g - b) * 0.3) : 0;
    }
  }

  // Connected-components BFS on skinGrid to support single or multiple faces
  const visited = new Uint8Array(gw * gh);
  const components = [];

  for (let gy = Math.floor(gh * 0.03); gy < Math.floor(gh * 0.88); gy++) {
    for (let gx = Math.floor(gw * 0.04); gx < Math.floor(gw * 0.96); gx++) {
      const startIdx = gy * gw + gx;
      if (visited[startIdx] || skinGrid[startIdx] < 0.38) continue;

      const queue = [startIdx];
      visited[startIdx] = 1;
      let minX = gx,
        maxX = gx,
        minY = gy,
        maxY = gy;
      let sumX = 0,
        sumY = 0,
        weightSum = 0,
        count = 0;

      while (queue.length > 0) {
        const curr = queue.pop();
        const cy = (curr / gw) | 0;
        const cx = curr - cy * gw;
        const sw = skinGrid[curr];
        count++;
        weightSum += sw;
        sumX += cx * sw;
        sumY += cy * sw;
        if (cx < minX) minX = cx;
        if (cx > maxX) maxX = cx;
        if (cy < minY) minY = cy;
        if (cy > maxY) maxY = cy;

        const neighbors = [
          cy > 0 ? curr - gw : -1,
          cy + 1 < gh ? curr + gw : -1,
          cx > 0 ? curr - 1 : -1,
          cx + 1 < gw ? curr + 1 : -1,
        ];
        for (const nb of neighbors) {
          if (nb >= 0 && !visited[nb] && skinGrid[nb] >= 0.32) {
            visited[nb] = 1;
            queue.push(nb);
          }
        }
      }

      const bw = (maxX - minX + 1) / gw;
      const bh = (maxY - minY + 1) / gh;
      const areaRatio = count / (gw * gh);
      if (count >= 18 && bw >= 0.06 && bh >= 0.07 && areaRatio < 0.78) {
        components.push({
          minX,
          maxX,
          minY,
          maxY,
          cx: sumX / weightSum / gw,
          cy: sumY / weightSum / gh,
          w: bw,
          h: bh,
          areaRatio,
          count,
        });
      }
    }
  }

  // Evaluate facial structure confidence for each component (eyes dark valleys + mouth feature + symmetry)
  const detectedFaces = [];
  for (const comp of components) {
    // If component is very tall (head + neck + chest), crop face box to upper head region
    const headMaxY = Math.min(
      comp.maxY,
      Math.round(comp.minY + (comp.maxX - comp.minX + 1) * 1.95),
    );
    const boxW = comp.maxX - comp.minX + 1;
    const boxH = headMaxY - comp.minY + 1;
    if (boxW < 7 || boxH < 8) continue;

    const aspect = boxH / gh / (boxW / gw);
    if (aspect < 0.55 || aspect > 2.3) continue;

    // Search left and right upper-middle quadrants for dark eye/eyebrow valleys surrounded by skin
    const eyeY0 = Math.max(0, Math.round(comp.minY + boxH * 0.2));
    const eyeY1 = Math.min(gh - 1, Math.round(comp.minY + boxH * 0.54));
    const midX = Math.round((comp.minX + comp.maxX) * 0.5);

    let meanFaceLum = 0,
      facePix = 0;
    for (let y = comp.minY; y <= headMaxY; y++) {
      for (let x = comp.minX; x <= comp.maxX; x++) {
        meanFaceLum += lumGrid[y * gw + x];
        facePix++;
      }
    }
    meanFaceLum = facePix > 0 ? meanFaceLum / facePix : 128;

    let bestLEye = null,
      bestLDip = -999;
    for (let y = eyeY0; y <= eyeY1; y++) {
      for (
        let x = comp.minX + Math.round(boxW * 0.12);
        x < midX - Math.max(1, Math.round(boxW * 0.05));
        x++
      ) {
        const dip = meanFaceLum - lumGrid[y * gw + x];
        if (dip > bestLDip) {
          bestLDip = dip;
          bestLEye = { x: (x + 0.5) / gw, y: (y + 0.5) / gh, dip };
        }
      }
    }

    let bestREye = null,
      bestRDip = -999;
    for (let y = eyeY0; y <= eyeY1; y++) {
      for (
        let x = midX + Math.max(1, Math.round(boxW * 0.05));
        x <= comp.maxX - Math.round(boxW * 0.12);
        x++
      ) {
        const dip = meanFaceLum - lumGrid[y * gw + x];
        if (dip > bestRDip) {
          bestRDip = dip;
          bestREye = { x: (x + 0.5) / gw, y: (y + 0.5) / gh, dip };
        }
      }
    }

    // Search lower half for mouth center (dark valley or lip redness)
    const mY0 = Math.min(gh - 1, Math.round(comp.minY + boxH * 0.56));
    const mY1 = Math.min(gh - 1, Math.round(comp.minY + boxH * 0.86));
    let bestMouth = null,
      bestMScore = -999;
    for (let y = mY0; y <= mY1; y++) {
      for (
        let x = comp.minX + Math.round(boxW * 0.24);
        x <= comp.maxX - Math.round(boxW * 0.24);
        x++
      ) {
        const idx = y * gw + x;
        const mScore = (meanFaceLum - lumGrid[idx]) * 0.7 + lipGrid[idx] * 0.9;
        if (mScore > bestMScore) {
          bestMScore = mScore;
          bestMouth = { x: (x + 0.5) / gw, y: (y + 0.5) / gh };
        }
      }
    }

    const hasBothEyes = bestLEye && bestREye && bestLDip > 12 && bestRDip > 12;
    const hasOneEye =
      (bestLEye && bestLDip > 14) || (bestREye && bestRDip > 14);
    const eyeTilt =
      bestLEye && bestREye
        ? Math.abs(bestLEye.y - bestREye.y) /
          Math.max(0.03, Math.abs(bestREye.x - bestLEye.x))
        : 1.0;
    const eyeSymmetry =
      bestLEye && bestREye
        ? 1 -
          Math.abs(bestLDip - bestRDip) /
            Math.max(25, Math.max(bestLDip, bestRDip))
        : 0.25;

    // Calculate structural confidence (0..1)
    let confidence = 0.15;
    if (hasBothEyes && eyeTilt < 0.38) {
      confidence += 0.45 * clamp(eyeSymmetry, 0.3, 1.0);
    } else if (hasOneEye) {
      confidence += 0.24; // Likely side profile or occluded face
    }
    if (bestMouth && bestMScore > 10) {
      confidence += 0.22;
    }
    if (aspect >= 0.75 && aspect <= 1.65) {
      confidence += 0.14;
    }

    // Reject uniform flat skin-colored walls/objects that lack any eye/mouth contrast
    if (bestLDip < 9 && bestRDip < 9) {
      confidence = Math.min(confidence, 0.22);
    }

    // Check yaw/profile asymmetry (if one eye is much closer to face box edge or missing)
    const boxLeftX = comp.minX / gw;
    const boxRightX = comp.maxX / gw;
    const leftMargin = bestLEye ? (bestLEye.x - boxLeftX) / comp.w : 0.5;
    const rightMargin = bestREye ? (boxRightX - bestREye.x) / comp.w : 0.5;
    const yawAsymmetry = Math.abs(leftMargin - rightMargin);
    if (yawAsymmetry > 0.24) {
      confidence = Math.min(confidence, 0.56); // Mark as side-profile / low-confidence
    }

    if (confidence >= 0.38) {
      const normBox = {
        x0: boxLeftX,
        y0: comp.minY / gh,
        x1: boxRightX,
        y1: headMaxY / gh,
        cx: (boxLeftX + boxRightX) * 0.5,
        cy: ((comp.minY + headMaxY) * 0.5) / gh,
        w: boxW / gw,
        h: boxH / gh,
      };
      const bodyVisible = normBox.h < 0.24 && normBox.y1 < 0.36;
      const landmarks = buildLandmarksFromBox(
        normBox,
        w,
        h,
        bestLEye,
        bestREye,
        bestMouth,
        bodyVisible,
      );
      detectedFaces.push({
        bbox: normBox,
        confidence: Number(clamp(confidence, 0, 0.98).toFixed(2)),
        isProfile: yawAsymmetry > 0.22 || !hasBothEyes,
        bodyVisible,
        landmarks,
      });
    }
  }

  // Sort faces left-to-right (or by size/confidence)
  detectedFaces.sort(
    (a, b) => b.confidence * b.bbox.w - a.confidence * a.bbox.w,
  );

  if (detectedFaces.length === 0) {
    const fallbackBox = { cx: 0.5, cy: 0.38, w: 0.3, h: 0.34 };
    return {
      faceStatus: "none",
      confidence: 0,
      bodyVisible: false,
      faces: [],
      landmarks: buildLandmarksFromBox(
        fallbackBox,
        w,
        h,
        null,
        null,
        null,
        false,
      ),
    };
  }

  const primary = detectedFaces[0];
  const status =
    primary.confidence >= 0.64 && !primary.isProfile
      ? "high_confidence"
      : "low_confidence";

  return {
    faceStatus: status,
    confidence: primary.confidence,
    bodyVisible: primary.bodyVisible,
    faces: detectedFaces,
    landmarks: primary.landmarks,
  };
}

// ==========================================
// Local Automatic Skin Blemish Detector (Uploaded & Sample Photos)
// ==========================================
function detectSkinBlemishes(imgData, w, h, landmarks, faceStatus) {
  if (faceStatus === "none" || !landmarks) return [];
  const data = imgData.data;

  // Define safe facial skin search bounding box from landmarks
  const lEx = landmarks.leftEye.x,
    lEy = landmarks.leftEye.y;
  const rEx = landmarks.rightEye.x,
    rEy = landmarks.rightEye.y;
  const eyeDist = Math.hypot(rEx - lEx, rEy - lEy) || 0.16;
  const fhx = landmarks.forehead.x,
    fhy = landmarks.forehead.y;
  const chinX = landmarks.chin.x,
    chinY = landmarks.chin.y;
  const noseX = landmarks.noseTip.x,
    noseY = landmarks.noseTip.y;
  const mouthX = landmarks.mouthCenter.x,
    mouthY = landmarks.mouthCenter.y;

  const minX = Math.max(
    8,
    Math.floor((Math.min(landmarks.leftCheek.x, lEx) - eyeDist * 0.18) * w),
  );
  const maxX = Math.min(
    w - 9,
    Math.ceil((Math.max(landmarks.rightCheek.x, rEx) + eyeDist * 0.18) * w),
  );
  const minY = Math.max(8, Math.floor((fhy - eyeDist * 0.32) * h));
  const maxY = Math.min(h - 9, Math.ceil((chinY + eyeDist * 0.08) * h));

  if (maxX - minX < 30 || maxY - minY < 30) return [];

  const step = Math.max(2, Math.round(Math.max(w, h) / 380));
  const ringR = Math.max(4, Math.round(w * 0.009));
  const candidates = [];

  for (let y = minY; y <= maxY; y += step) {
    const ny = y / h;
    for (let x = minX; x <= maxX; x += step) {
      const nx = x / w;

      // Exclude eyes, eyebrows, nostrils, and mouth/lips from blemish detection
      const dLEye = Math.hypot(nx - lEx, (ny - lEy) * (h / w));
      const dREye = Math.hypot(nx - rEx, (ny - rEy) * (h / w));
      if (dLEye < eyeDist * 0.38 || dREye < eyeDist * 0.38) continue;

      const dNose = Math.hypot(nx - noseX, (ny - noseY) * (h / w));
      if (dNose < eyeDist * 0.22) continue;

      const dMouth = Math.hypot((nx - mouthX) * 0.78, (ny - mouthY) * (h / w));
      if (dMouth < eyeDist * 0.24) continue;

      const cIdx = (y * w + x) * 4;
      const cr = data[cIdx],
        cg = data[cIdx + 1],
        cb = data[cIdx + 2];
      const cLum = 0.299 * cr + 0.587 * cg + 0.114 * cb;
      const cRedness = cr - cg * 0.65 - cb * 0.35;

      // Sample 8-point inner ring (ringR) and 8-point outer ring (1.6 * ringR) to strictly require uniform surrounding skin
      let sumLum = 0,
        sumRed = 0,
        skinCount = 0,
        outerSkinCount = 0;
      let minRingLum = 255,
        maxRingLum = 0;
      const rDiag = Math.max(2, Math.round(ringR * 0.707));
      const dirs = [
        [ringR, 0],
        [-ringR, 0],
        [0, ringR],
        [0, -ringR],
        [rDiag, rDiag],
        [-rDiag, rDiag],
        [rDiag, -rDiag],
        [-rDiag, -rDiag],
      ];
      for (const [dx, dy] of dirs) {
        const sx = clamp(x + dx, 0, w - 1);
        const sy = clamp(y + dy, 0, h - 1);
        const sIdx = (sy * w + sx) * 4;
        const sr = data[sIdx],
          sg = data[sIdx + 1],
          sb = data[sIdx + 2];
        if (isSkinPixelMultiTone(sr, sg, sb) > 0.38) skinCount++;
        const sLum = 0.299 * sr + 0.587 * sg + 0.114 * sb;
        sumLum += sLum;
        sumRed += sr - sg * 0.65 - sb * 0.35;
        if (sLum < minRingLum) minRingLum = sLum;
        if (sLum > maxRingLum) maxRingLum = sLum;

        const ox = clamp(x + Math.round(dx * 1.6), 0, w - 1);
        const oy = clamp(y + Math.round(dy * 1.6), 0, h - 1);
        const oIdx = (oy * w + ox) * 4;
        if (
          isSkinPixelMultiTone(data[oIdx], data[oIdx + 1], data[oIdx + 2]) >
          0.38
        ) {
          outerSkinCount++;
        }
      }

      // Must be an isolated spot surrounded by skin (rejects hair strands & shadow edges)
      if (skinCount < 7 || outerSkinCount < 6 || maxRingLum - minRingLum > 34)
        continue;

      const ringLum = sumLum / 8;
      const ringRed = sumRed / 8;
      const lumDip = ringLum - cLum;
      const redSpike = cRedness - ringRed;

      // Blemish criterion: localized reddish acne/pimple or dark mole/spot inside uniform skin
      const score = Math.max(0, redSpike) * 1.75 + Math.max(0, lumDip) * 0.75;
      if ((redSpike > 5.0 && lumDip > 2.5) || (lumDip > 10.5 && score > 13.5)) {
        candidates.push({
          x: nx,
          y: ny,
          r: 0.015,
          score,
        });
      }
    }
  }

  // Non-Maximum Suppression (NMS) so each blemish produces a single clean circle
  candidates.sort((a, b) => b.score - a.score);
  const selected = [];
  const minSep = 0.024;
  for (const cand of candidates) {
    if (selected.length >= 16) break;
    const tooClose = selected.some(
      (s) => Math.hypot(s.x - cand.x, (s.y - cand.y) * (h / w)) < minSep,
    );
    if (!tooClose) {
      selected.push({
        id: `auto_${selected.length + 1}`,
        x: Number(cand.x.toFixed(4)),
        y: Number(cand.y.toFixed(4)),
        r: cand.r,
        score: Number(cand.score.toFixed(1)),
        enabled: true,
        source: "auto",
      });
    }
  }
  return selected;
}

// ==========================================
// Preview Buffers Preparation (Retains Untouched Full-Res Source Image!)
// ==========================================
function preparePreviewBuffers(img) {
  const origW = img.naturalWidth || img.width;
  const origH = img.naturalHeight || img.height;
  state.sourceImage = img;
  state.origWidth = origW;
  state.origHeight = origH;

  let w = origW;
  let h = origH;
  if (Math.max(w, h) > PREVIEW_MAX_DIM) {
    const scale = PREVIEW_MAX_DIM / Math.max(w, h);
    w = Math.max(1, Math.round(w * scale));
    h = Math.max(1, Math.round(h * scale));
  }

  [
    mainCanvas,
    rawCanvas,
    blurSmallCanvas,
    blurMedCanvas,
    skinProcessedCanvas,
    warpedCanvas,
  ].forEach((c) => {
    c.width = w;
    c.height = h;
  });

  rawCtx.clearRect(0, 0, w, h);
  rawCtx.drawImage(img, 0, 0, w, h);
  cachedRawData = rawCtx.getImageData(0, 0, w, h);

  blurSmallCtx.filter = "blur(2.2px)";
  blurSmallCtx.drawImage(rawCanvas, 0, 0, w, h);
  blurSmallCtx.filter = "none";
  cachedBlurSmallData = blurSmallCtx.getImageData(0, 0, w, h);

  blurMedCtx.filter = "blur(8.5px)";
  blurMedCtx.drawImage(rawCanvas, 0, 0, w, h);
  blurMedCtx.filter = "none";
  cachedBlurMedData = blurMedCtx.getImageData(0, 0, w, h);

  const resEl = document.getElementById("statusResolution");
  if (resEl) {
    if (origW !== w || origH !== h) {
      resEl.textContent = `原图 ${origW} × ${origH} px (预览 ${w} × ${h})`;
    } else {
      resEl.textContent = `${origW} × ${origH} px`;
    }
  }
}

// ==========================================
// Stage 1: Pixel-Level Skin, Makeup & Color Pipeline (Preview & Full-Res Export)
// ==========================================
function processPixelRows(
  src,
  lowSmall,
  lowMed,
  dst,
  w,
  h,
  yStart,
  yEnd,
  snap,
) {
  const ctxState = snap || state;
  const p = ctxState.params || DEFAULT_PARAMS;
  const lm = ctxState.landmarks || state.landmarks;

  const lEyeX = lm.leftEye.x * w,
    lEyeY = lm.leftEye.y * h;
  const rEyeX = lm.rightEye.x * w,
    rEyeY = lm.rightEye.y * h;
  const eyeDist = Math.hypot(rEyeX - lEyeX, rEyeY - lEyeY) || w * 0.16;
  const noseX = lm.noseTip.x * w,
    noseY = lm.noseTip.y * h;
  const mouthX = lm.mouthCenter.x * w,
    mouthY = lm.mouthCenter.y * h;
  const fhx = lm.forehead.x * w,
    fhy = lm.forehead.y * h;
  const chinX = lm.chin.x * w,
    chinY = lm.chin.y * h;

  const faceActive = ctxState.faceStatus !== "none" || !ctxState.warpLocked;
  const smoothAmt = (p.skinSmooth / 100) * 0.86;
  const textureBoost = (p.skinTexture / 100) * 1.15;
  const whitenAmt = (p.skinWhiten / 100) * 0.42;
  const rosyAmt = (p.skinRosy / 100) * 0.28;
  const darkCircleAmt = faceActive ? (p.darkCircle / 100) * 0.65 : 0;
  const nasoAmt = faceActive ? (p.nasolabial / 100) * 0.68 : 0;
  const eyeBrightAmt = faceActive ? p.eyeBright / 100 : 0;
  const teethAmt = faceActive ? p.teethWhiten / 100 : 0;
  const lipAmt = faceActive ? (p.lipTint / 100) * 0.42 : 0;
  const blushAmt = faceActive ? (p.blush / 100) * 0.34 : 0;
  const contourAmt = faceActive ? (p.contour / 100) * 0.35 : 0;
  const noseBridgeAmt = faceActive ? (p.noseBridge / 100) * 0.35 : 0;

  const expFactor = Math.pow(2, p.exposure / 65);
  const contrastFactor = 1 + p.contrast / 100;
  const highAmt = p.highlights / 100;
  const shadAmt = p.shadows / 100;
  const tempAmt = p.temp * 0.38;
  const satFactor = 1 + p.saturation / 85;
  const clarityAmt = (p.clarity / 100) * 0.65;
  const vigAmt = (p.vignette / 100) * 0.55;
  const lut = p.lutStyle;

  const invW = 1 / w,
    invH = 1 / h;
  const eyeR2 = (eyeDist * 0.32) ** 2;
  const underEyeRx = eyeDist * 0.34,
    underEyeRy = eyeDist * 0.16;
  const nasoRx = eyeDist * 0.16,
    nasoRy = eyeDist * 0.26;
  const lipRx = eyeDist * 0.36,
    lipRy = eyeDist * 0.19;
  const blushRx = eyeDist * 0.38,
    blushRy = eyeDist * 0.28;

  const faceMinX = Math.max(0, Math.min(lEyeX, rEyeX, mouthX) - eyeDist * 1.15);
  const faceMaxX = Math.min(w, Math.max(lEyeX, rEyeX, mouthX) + eyeDist * 1.15);
  const faceMinY = Math.max(0, Math.min(fhy, lEyeY, rEyeY) - eyeDist * 0.75);
  const faceMaxY = Math.min(h, Math.max(chinY, mouthY) + eyeDist * 0.55);

  for (let y = yStart; y < yEnd; y++) {
    const ny = y * invH;
    const rowOff = y * w * 4;
    const inFaceY = faceActive && y >= faceMinY && y <= faceMaxY;
    for (let x = 0; x < w; x++) {
      const idx = rowOff + x * 4;
      let r = dst[idx];
      let g = dst[idx + 1];
      let b = dst[idx + 2];
      const inFaceBox = inFaceY && x >= faceMinX && x <= faceMaxX;

      const maxC = Math.max(r, g, b);
      const minC = Math.min(r, g, b);
      const chroma = maxC - minC;
      let skinWeight = 0;
      if (
        r > 50 &&
        g > 30 &&
        b > 16 &&
        r >= g * 0.94 &&
        g >= b * 0.8 &&
        chroma > 10
      ) {
        skinWeight =
          clamp((chroma - 10) / 32, 0, 1) * clamp((r - b) / 26, 0, 1);
      }

      const dlEye2 = (x - lEyeX) ** 2 + (y - lEyeY) ** 2;
      const drEye2 = (x - rEyeX) ** 2 + (y - rEyeY) ** 2;
      if (inFaceBox && (dlEye2 < eyeR2 * 0.55 || drEye2 < eyeR2 * 0.55)) {
        skinWeight *= 0.15;
      }

      if (skinWeight > 0.01 && (smoothAmt > 0 || textureBoost > 0)) {
        const lsR = lowSmall[idx],
          lsG = lowSmall[idx + 1],
          lsB = lowSmall[idx + 2];
        const lmR = lowMed[idx],
          lmG = lowMed[idx + 1],
          lmB = lowMed[idx + 2];
        const edgeDiff =
          (Math.abs(lsR - lmR) + Math.abs(lsG - lmG) + Math.abs(lsB - lmB)) / 3;
        const edgeKeep = clamp(1 - edgeDiff / 38, 0.12, 1);
        const effSmooth = smoothAmt * skinWeight * edgeKeep;
        const hfR = r - lsR,
          hfG = g - lsG,
          hfB = b - lsB;
        const poreScale = 0.35 + textureBoost * 0.85;
        r = r * (1 - effSmooth) + lmR * effSmooth + hfR * effSmooth * poreScale;
        g = g * (1 - effSmooth) + lmG * effSmooth + hfG * effSmooth * poreScale;
        b = b * (1 - effSmooth) + lmB * effSmooth + hfB * effSmooth * poreScale;
      }

      if (inFaceBox && darkCircleAmt > 0) {
        const uly = lEyeY + eyeDist * 0.16,
          ury = rEyeY + eyeDist * 0.16;
        const dMin = Math.min(
          ((x - lEyeX) / underEyeRx) ** 2 + ((y - uly) / underEyeRy) ** 2,
          ((x - rEyeX) / underEyeRx) ** 2 + ((y - ury) / underEyeRy) ** 2,
        );
        if (dMin < 2.2) {
          const wMask = Math.exp(-dMin * 1.4) * darkCircleAmt * 0.55;
          r = r * (1 - wMask) + (lowMed[idx] + 18) * wMask;
          g = g * (1 - wMask) + (lowMed[idx + 1] + 16) * wMask;
          b = b * (1 - wMask) + (lowMed[idx + 2] + 15) * wMask;
        }
      }

      if (inFaceBox && nasoAmt > 0) {
        const nlx = noseX - eyeDist * 0.25,
          nrx = noseX + eyeDist * 0.25;
        const nyMid = (noseY + mouthY) * 0.5;
        const dMin = Math.min(
          ((x - nlx) / nasoRx) ** 2 + ((y - nyMid) / nasoRy) ** 2,
          ((x - nrx) / nasoRx) ** 2 + ((y - nyMid) / nasoRy) ** 2,
        );
        if (dMin < 2.2) {
          const nMask = Math.exp(-dMin * 1.5) * nasoAmt * 0.65;
          r = r * (1 - nMask) + (lowMed[idx] + 14) * nMask;
          g = g * (1 - nMask) + (lowMed[idx + 1] + 13) * nMask;
          b = b * (1 - nMask) + (lowMed[idx + 2] + 13) * nMask;
        }
      }

      if (skinWeight > 0.02 && (whitenAmt > 0 || rosyAmt > 0)) {
        if (whitenAmt > 0) {
          const lift = whitenAmt * skinWeight;
          r += (255 - r) * lift * 0.38;
          g += (255 - g) * lift * 0.42;
          b += (255 - b) * lift * 0.52;
        }
        if (rosyAmt > 0) {
          const rw = rosyAmt * skinWeight;
          r += 18 * rw;
          g -= 3 * rw;
          b += 4 * rw;
        }
      }

      if (inFaceBox && eyeBrightAmt > 0 && (dlEye2 < eyeR2 || drEye2 < eyeR2)) {
        const d2 = Math.min(dlEye2, drEye2);
        const eMask = Math.exp(-d2 / (eyeR2 * 0.45)) * eyeBrightAmt;
        r += (r - lowSmall[idx]) * eMask * 1.2 + 12 * eMask;
        g += (g - lowSmall[idx + 1]) * eMask * 1.2 + 12 * eMask;
        b += (b - lowSmall[idx + 2]) * eMask * 1.2 + 14 * eMask;
        const clLx = lEyeX + eyeDist * 0.032,
          clLy = lEyeY - eyeDist * 0.028;
        const clRx = rEyeX + eyeDist * 0.032,
          clRy = rEyeY - eyeDist * 0.028;
        const cd2 = Math.min(
          (x - clLx) ** 2 + (y - clLy) ** 2,
          (x - clRx) ** 2 + (y - clRy) ** 2,
        );
        const catchR2 = (eyeDist * 0.026) ** 2;
        if (cd2 < catchR2) {
          const cBoost = Math.exp(-cd2 / (catchR2 * 0.45)) * eyeBrightAmt * 115;
          r += cBoost;
          g += cBoost;
          b += cBoost;
        }
      }

      if (inFaceBox && (teethAmt > 0 || lipAmt > 0)) {
        const dMouth =
          ((x - mouthX) / lipRx) ** 2 + ((y - mouthY) / lipRy) ** 2;
        if (dMouth < 1.8) {
          const mMask = Math.exp(-dMouth * 1.4);
          const lum = 0.299 * r + 0.587 * g + 0.114 * b;
          const isTeeth = lum > 115 && r - g < 38 && Math.abs(g - b) < 35;
          if (teethAmt > 0 && isTeeth) {
            const tw = mMask * teethAmt;
            r += (255 - r) * tw * 0.35;
            g += (255 - g) * tw * 0.42;
            b += (255 - b) * tw * 0.55;
          } else if (lipAmt > 0 && !isTeeth) {
            const lw = mMask * lipAmt * 0.35;
            r = r * (1 - lw) + 215 * lw;
            g = g * (1 - lw) + 68 * lw;
            b = b * (1 - lw) + 82 * lw;
          }
        }
      }

      if (inFaceBox && blushAmt > 0) {
        const blx = lEyeX - eyeDist * 0.06,
          bly = lEyeY + eyeDist * 0.38;
        const brx = rEyeX + eyeDist * 0.06,
          bry = rEyeY + eyeDist * 0.38;
        const dbMin = Math.min(
          ((x - blx) / blushRx) ** 2 + ((y - bly) / blushRy) ** 2,
          ((x - brx) / blushRx) ** 2 + ((y - bry) / blushRy) ** 2,
        );
        if (dbMin < 2.2) {
          const bMask = Math.exp(-dbMin * 1.3) * blushAmt * skinWeight;
          r += 26 * bMask;
          g -= 6 * bMask;
          b += 4 * bMask;
        }
      }

      if (inFaceBox && (noseBridgeAmt > 0 || contourAmt > 0)) {
        const midEyeX = (lEyeX + rEyeX) * 0.5,
          midEyeY = (lEyeY + rEyeY) * 0.5;
        const vx = noseX - midEyeX,
          vy = noseY - midEyeY;
        const len2 = vx * vx + vy * vy || 1;
        const t = clamp(((x - midEyeX) * vx + (y - midEyeY) * vy) / len2, 0, 1);
        const dBridge2 =
          (x - (midEyeX + t * vx)) ** 2 + (y - (midEyeY + t * vy)) ** 2;
        const bridgeW2 = (eyeDist * 0.085) ** 2;
        if (dBridge2 < bridgeW2 * 2.2) {
          const nbBoost =
            Math.exp(-dBridge2 / bridgeW2) *
            (noseBridgeAmt + contourAmt * 0.6) *
            26;
          r += nbBoost;
          g += nbBoost;
          b += nbBoost;
        }
        if (contourAmt > 0) {
          const dFh2 =
            ((x - fhx) ** 2 + (y - fhy) ** 2) / (eyeDist * 0.42) ** 2;
          const dCh2 =
            ((x - chinX) ** 2 + (y - (chinY - eyeDist * 0.14)) ** 2) /
            (eyeDist * 0.25) ** 2;
          if (dFh2 < 2.0) {
            const fb = Math.exp(-dFh2 * 1.2) * contourAmt * 18;
            r += fb;
            g += fb;
            b += fb;
          }
          if (dCh2 < 2.0) {
            const cb = Math.exp(-dCh2 * 1.2) * contourAmt * 16;
            r += cb;
            g += cb;
            b += cb;
          }
        }
      }

      if (clarityAmt > 0) {
        r += (r - lowSmall[idx]) * clarityAmt;
        g += (g - lowSmall[idx + 1]) * clarityAmt;
        b += (b - lowSmall[idx + 2]) * clarityAmt;
      }

      r = r * expFactor + tempAmt;
      g = g * expFactor;
      b = b * expFactor - tempAmt;

      const lum = (r + g + b) * 0.3333;
      if (shadAmt !== 0) {
        const sDelta = shadAmt * 48 * Math.pow(1 - clamp(lum / 255, 0, 1), 1.6);
        r += sDelta;
        g += sDelta;
        b += sDelta;
      }
      if (highAmt !== 0) {
        const hDelta = highAmt * 42 * Math.pow(clamp(lum / 255, 0, 1), 1.6);
        r += hDelta;
        g += hDelta;
        b += hDelta;
      }
      if (contrastFactor !== 1) {
        r = (r - 128) * contrastFactor + 128;
        g = (g - 128) * contrastFactor + 128;
        b = (b - 128) * contrastFactor + 128;
      }

      if (lut === "cold_white") {
        r = r * 1.02 + 4;
        g = g * 1.03 + 5;
        b = b * 1.08 + 10;
      } else if (lut === "creamy") {
        r = r * 1.04 + 6;
        g = g * 1.02 + 4;
        b = b * 0.98 + 6;
      } else if (lut === "fuji_cc") {
        r = r * 0.98 + 6;
        g = g * 1.02 + 7;
        b = b * 1.01 + 8;
      } else if (lut === "kamakura") {
        r = r * 1.01 + 5;
        g = g * 1.05 + 8;
        b = b * 1.1 + 12;
      } else if (lut === "cinema_gold") {
        const lNorm = clamp(lum / 255, 0, 1);
        r += lNorm * 12 - (1 - lNorm) * 4;
        g += lNorm * 6 - (1 - lNorm) * 2;
        b -= lNorm * 8 + (1 - lNorm) * 4;
      }

      if (satFactor !== 1) {
        const gray = 0.299 * r + 0.587 * g + 0.114 * b;
        r = gray + (r - gray) * satFactor;
        g = gray + (g - gray) * satFactor;
        b = gray + (b - gray) * satFactor;
      }
      if (vigAmt > 0) {
        const dx = x * invW - 0.5,
          dy = ny - 0.5;
        const vFactor =
          1 - clamp((dx * dx + dy * dy - 0.12) * 2.2, 0, 1) * vigAmt;
        r *= vFactor;
        g *= vFactor;
        b *= vFactor;
      }

      dst[idx] = clamp(r, 0, 255);
      dst[idx + 1] = clamp(g, 0, 255);
      dst[idx + 2] = clamp(b, 0, 255);
      dst[idx + 3] = 255;
    }
  }
}

function applySpotHealingToBuffer(src, lowSmall, dst, w, h, snap) {
  const ctxState = snap || state;
  const p = ctxState.params || DEFAULT_PARAMS;
  const blemishes = ctxState.autoBlemishes || [];
  const actions = ctxState.manualActions || [];
  const spotList = [];
  if (p.blemishAuto > 0 && blemishes.length > 0) {
    const strength = p.blemishAuto / 100;
    for (const b of blemishes) {
      if (b.enabled !== false) {
        spotList.push({ x: b.x * w, y: b.y * h, r: b.r * w, strength });
      }
    }
  }
  for (const act of actions) {
    if (act.type === "spot") {
      spotList.push({
        x: act.x * w,
        y: act.y * h,
        r: act.r * w,
        strength: 1.0,
      });
    }
  }

  for (const sp of spotList) {
    const x0 = Math.max(0, Math.floor(sp.x - sp.r));
    const x1 = Math.min(w - 1, Math.ceil(sp.x + sp.r));
    const y0 = Math.max(0, Math.floor(sp.y - sp.r));
    const y1 = Math.min(h - 1, Math.ceil(sp.y + sp.r));
    const ringR = sp.r * 1.15;

    let sr = 0,
      sg = 0,
      sb = 0,
      sc = 0;
    for (let a = 0; a < 12; a++) {
      const ang = (a / 12) * Math.PI * 2;
      const rx = clamp(Math.round(sp.x + Math.cos(ang) * ringR), 0, w - 1);
      const ry = clamp(Math.round(sp.y + Math.sin(ang) * ringR), 0, h - 1);
      const idx = (ry * w + rx) * 4;
      sr += lowSmall[idx];
      sg += lowSmall[idx + 1];
      sb += lowSmall[idx + 2];
      sc++;
    }
    sr /= sc;
    sg /= sc;
    sb /= sc;

    const r2 = sp.r * sp.r;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d2 = (x - sp.x) ** 2 + (y - sp.y) ** 2;
        if (d2 < r2) {
          const falloff = Math.exp(-d2 / (r2 * 0.45)) * sp.strength;
          const idx = (y * w + x) * 4;
          const grain = (src[idx] - lowSmall[idx]) * 0.25;
          dst[idx] = dst[idx] * (1 - falloff) + (sr + grain) * falloff;
          dst[idx + 1] = dst[idx + 1] * (1 - falloff) + (sg + grain) * falloff;
          dst[idx + 2] = dst[idx + 2] * (1 - falloff) + (sb + grain) * falloff;
        }
      }
    }
  }
}

function runPixelPipeline() {
  if (!cachedRawData) return;
  const w = rawCanvas.width,
    h = rawCanvas.height;
  const outImg = skinProcessedCtx.createImageData(w, h);
  outImg.data.set(cachedRawData.data);
  applySpotHealingToBuffer(
    cachedRawData.data,
    cachedBlurSmallData.data,
    outImg.data,
    w,
    h,
  );
  processPixelRows(
    cachedRawData.data,
    cachedBlurSmallData.data,
    cachedBlurMedData.data,
    outImg.data,
    w,
    h,
    0,
    h,
  );
  cachedSkinData = outImg;
  skinProcessedCtx.putImageData(outImg, 0, 0);
}

// ==========================================
// Stage 2: 2D Mesh Warping (Supports Preview & Full-Resolution Export)
// ==========================================
function applyRadialScale(pt, center, radius, scaleAmt) {
  const dx = pt.x - center.x;
  const dy = pt.y - center.y;
  const d2 = dx * dx + dy * dy;
  const r2 = radius * radius;
  if (d2 >= r2 || d2 < 1e-6) return;
  const factor = Math.pow(1 - Math.sqrt(d2) / radius, 1.8) * scaleAmt;
  pt.x -= dx * factor;
  pt.y -= dy * factor;
}

function applyPushVector(pt, origin, vecX, vecY, radius) {
  const dx = pt.x - origin.x;
  const dy = pt.y - origin.y;
  const d2 = dx * dx + dy * dy;
  const r2 = radius * radius;
  if (d2 >= r2) return;
  const w = Math.pow(1 - d2 / r2, 1.8);
  pt.x -= vecX * w;
  pt.y -= vecY * w;
}

function buildInverseWarpGrid(w, h, cols, rows, snap) {
  const ctxState = snap || state;
  const p = ctxState.params || DEFAULT_PARAMS;
  const lm = ctxState.landmarks || state.landmarks;
  const allowAutoFaceWarp = !ctxState.warpLocked;
  const actions = ctxState.manualActions || [];

  const hasAutoWarp =
    allowAutoFaceWarp &&
    (p.headSmall !== 0 ||
      p.faceSlim !== 0 ||
      p.chinSlim !== 0 ||
      p.forehead !== 0 ||
      p.eyeEnlarge !== 0 ||
      p.eyeDistance !== 0 ||
      p.noseSlim !== 0 ||
      p.mouthSmile !== 0 ||
      p.lipPlump !== 0 ||
      p.legLength !== 0 ||
      p.waistSlim !== 0 ||
      p.hipSlim !== 0 ||
      p.shoulderRefine !== 0);
  const hasManualLiquify = actions.some((a) => a.type === "liquify");

  if (!hasAutoWarp && !hasManualLiquify) {
    return null;
  }

  const stride = cols + 1;
  const gridU = new Float32Array((rows + 1) * stride);
  const gridV = new Float32Array((rows + 1) * stride);

  const lEye = { x: lm.leftEye.x * w, y: lm.leftEye.y * h };
  const rEye = { x: lm.rightEye.x * w, y: lm.rightEye.y * h };
  const eyeSpan = Math.hypot(rEye.x - lEye.x, rEye.y - lEye.y) || w * 0.16;
  const headC = { x: lm.headCenter.x * w, y: lm.headCenter.y * h };
  const fhead = { x: lm.forehead.x * w, y: lm.forehead.y * h };
  const lCheek = { x: lm.leftCheek.x * w, y: lm.leftCheek.y * h };
  const rCheek = { x: lm.rightCheek.x * w, y: lm.rightCheek.y * h };
  const chin = { x: lm.chin.x * w, y: lm.chin.y * h };
  const noseL = { x: lm.noseWingL.x * w, y: lm.noseWingL.y * h };
  const noseR = { x: lm.noseWingR.x * w, y: lm.noseWingR.y * h };
  const noseTip = { x: lm.noseTip.x * w, y: lm.noseTip.y * h };
  const mouthC = { x: lm.mouthCenter.x * w, y: lm.mouthCenter.y * h };
  const mouthL = { x: lm.mouthLeft.x * w, y: lm.mouthLeft.y * h };
  const mouthR = { x: lm.mouthRight.x * w, y: lm.mouthRight.y * h };
  const waistL = { x: lm.waistLeft.x * w, y: lm.waistLeft.y * h };
  const waistR = { x: lm.waistRight.x * w, y: lm.waistRight.y * h };
  const hipStartY = lm.hipY.y * h;

  for (let r = 0; r <= rows; r++) {
    const dstY = (r / rows) * h;
    for (let c = 0; c <= cols; c++) {
      const dstX = (c / cols) * w;
      const pt = { x: dstX, y: dstY };
      const isBorder = c === 0 || c === cols || r === 0 || r === rows;

      if (!isBorder) {
        if (allowAutoFaceWarp) {
          if (p.headSmall > 0) {
            applyRadialScale(
              pt,
              headC,
              eyeSpan * 2.35,
              -(p.headSmall / 100) * 0.17,
            );
          }
          if (p.faceSlim > 0) {
            const slimAmt = (p.faceSlim / 100) * eyeSpan * 0.24;
            const midJawX = (lCheek.x + rCheek.x) * 0.5;
            const lDirX = midJawX - lCheek.x;
            const rDirX = midJawX - rCheek.x;
            const nLenL = Math.abs(lDirX) || 1;
            const nLenR = Math.abs(rDirX) || 1;
            applyPushVector(
              pt,
              lCheek,
              (lDirX / nLenL) * slimAmt,
              -slimAmt * 0.18,
              eyeSpan * 1.15,
            );
            applyPushVector(
              pt,
              rCheek,
              (rDirX / nLenR) * slimAmt,
              -slimAmt * 0.18,
              eyeSpan * 1.15,
            );
          }
          if (p.chinSlim !== 0) {
            const chinAmt = (p.chinSlim / 100) * eyeSpan * 0.18;
            applyPushVector(pt, chin, 0, -chinAmt, eyeSpan * 0.92);
            const chinL = {
              x: chin.x - eyeSpan * 0.35,
              y: chin.y - eyeSpan * 0.12,
            };
            const chinR = {
              x: chin.x + eyeSpan * 0.35,
              y: chin.y - eyeSpan * 0.12,
            };
            applyPushVector(
              pt,
              chinL,
              chinAmt * 0.55,
              -chinAmt * 0.2,
              eyeSpan * 0.65,
            );
            applyPushVector(
              pt,
              chinR,
              -chinAmt * 0.55,
              -chinAmt * 0.2,
              eyeSpan * 0.65,
            );
          }
          if (p.forehead !== 0) {
            const fhAmt = (p.forehead / 100) * eyeSpan * 0.22;
            applyPushVector(pt, fhead, 0, fhAmt, eyeSpan * 1.1);
          }
          if (p.eyeEnlarge > 0) {
            const eyeScale = (p.eyeEnlarge / 100) * 0.34;
            applyRadialScale(pt, lEye, eyeSpan * 0.44, eyeScale);
            applyRadialScale(pt, rEye, eyeSpan * 0.44, eyeScale);
          }
          if (p.eyeDistance !== 0) {
            const distAmt = (p.eyeDistance / 100) * eyeSpan * 0.14;
            applyPushVector(pt, lEye, -distAmt, 0, eyeSpan * 0.42);
            applyPushVector(pt, rEye, distAmt, 0, eyeSpan * 0.42);
          }
          if (p.noseSlim > 0) {
            const nAmt = (p.noseSlim / 100) * eyeSpan * 0.12;
            applyPushVector(pt, noseL, nAmt, 0, eyeSpan * 0.34);
            applyPushVector(pt, noseR, -nAmt, 0, eyeSpan * 0.34);
            applyRadialScale(
              pt,
              noseTip,
              eyeSpan * 0.32,
              -(p.noseSlim / 100) * 0.12,
            );
          }
          if (p.mouthSmile > 0) {
            const sAmt = (p.mouthSmile / 100) * eyeSpan * 0.14;
            applyPushVector(pt, mouthL, -sAmt * 0.22, -sAmt, eyeSpan * 0.32);
            applyPushVector(pt, mouthR, sAmt * 0.22, -sAmt, eyeSpan * 0.32);
          }
          if (p.lipPlump !== 0) {
            applyRadialScale(
              pt,
              mouthC,
              eyeSpan * 0.4,
              (p.lipPlump / 100) * 0.26,
            );
          }
          if (p.waistSlim > 0) {
            const wSpan = Math.abs(waistR.x - waistL.x) || w * 0.35;
            const wAmt = (p.waistSlim / 100) * wSpan * 0.16;
            applyPushVector(pt, waistL, wAmt, 0, wSpan * 0.65);
            applyPushVector(pt, waistR, -wAmt, 0, wSpan * 0.65);
          }
          if (p.hipSlim > 0) {
            const wSpan = Math.abs(waistR.x - waistL.x) || w * 0.35;
            const hipL = {
              x: waistL.x - wSpan * 0.08,
              y: hipStartY + h * 0.05,
            };
            const hipR = {
              x: waistR.x + wSpan * 0.08,
              y: hipStartY + h * 0.05,
            };
            const hAmt = (p.hipSlim / 100) * wSpan * 0.14;
            applyPushVector(pt, hipL, hAmt, -hAmt * 0.25, wSpan * 0.65);
            applyPushVector(pt, hipR, -hAmt, -hAmt * 0.25, wSpan * 0.65);
          }
          if (p.shoulderRefine > 0) {
            const neckL = {
              x: chin.x - eyeSpan * 0.72,
              y: chin.y + eyeSpan * 0.52,
            };
            const neckR = {
              x: chin.x + eyeSpan * 0.72,
              y: chin.y + eyeSpan * 0.52,
            };
            const shAmt = (p.shoulderRefine / 100) * eyeSpan * 0.16;
            applyPushVector(
              pt,
              neckL,
              shAmt * 0.6,
              shAmt * 0.8,
              eyeSpan * 0.75,
            );
            applyPushVector(
              pt,
              neckR,
              -shAmt * 0.6,
              shAmt * 0.8,
              eyeSpan * 0.75,
            );
          }
          if (p.legLength > 0 && pt.y > hipStartY * 0.85) {
            const t = clamp(
              (pt.y - hipStartY * 0.85) / (h - hipStartY * 0.85),
              0,
              1,
            );
            const stretch =
              Math.sin(t * Math.PI) * (p.legLength / 100) * (h * 0.075);
            pt.y = clamp(pt.y - stretch, 0, h - 1);
          }
        }

        for (const act of actions) {
          if (act.type === "liquify") {
            const origin = { x: act.x0 * w, y: act.y0 * h };
            applyPushVector(pt, origin, act.dx * w, act.dy * h, act.r * w);
          }
        }
      }

      const gIdx = r * stride + c;
      gridU[gIdx] = clamp(pt.x, 0, w - 1.001);
      gridV[gIdx] = clamp(pt.y, 0, h - 1.001);
    }
  }

  return { gridU, gridV, cols, rows, stride };
}

function sampleWarpRows(srcPixels, dstPixels, w, h, gridInfo, yStart, yEnd) {
  const { gridU, gridV, cols, rows, stride } = gridInfo;
  const invCellW = cols / w;
  const invCellH = rows / h;

  for (let y = yStart; y < yEnd; y++) {
    const gy = y * invCellH;
    const r0 = Math.min(rows - 1, gy | 0);
    const ty = gy - r0;
    const rowBase0 = r0 * stride;
    const rowBase1 = (r0 + 1) * stride;
    const dstRowOff = y * w * 4;

    for (let x = 0; x < w; x++) {
      const gx = x * invCellW;
      const c0 = Math.min(cols - 1, gx | 0);
      const tx = gx - c0;

      const i00 = rowBase0 + c0;
      const i10 = i00 + 1;
      const i01 = rowBase1 + c0;
      const i11 = i01 + 1;

      const uTop = gridU[i00] + (gridU[i10] - gridU[i00]) * tx;
      const uBot = gridU[i01] + (gridU[i11] - gridU[i01]) * tx;
      const srcX = uTop + (uBot - uTop) * ty;

      const vTop = gridV[i00] + (gridV[i10] - gridV[i00]) * tx;
      const vBot = gridV[i01] + (gridV[i11] - gridV[i01]) * tx;
      const srcY = vTop + (vBot - vTop) * ty;

      const sx0 = srcX | 0;
      const sy0 = srcY | 0;
      const fx = srcX - sx0;
      const fy = srcY - sy0;
      const sx1 = sx0 + 1 < w ? sx0 + 1 : sx0;
      const sy1 = sy0 + 1 < h ? sy0 + 1 : sy0;

      const p00 = (sy0 * w + sx0) * 4;
      const p10 = (sy0 * w + sx1) * 4;
      const p01 = (sy1 * w + sx0) * 4;
      const p11 = (sy1 * w + sx1) * 4;

      const w00 = (1 - fx) * (1 - fy);
      const w10 = fx * (1 - fy);
      const w01 = (1 - fx) * fy;
      const w11 = fx * fy;

      const dIdx = dstRowOff + x * 4;
      dstPixels[dIdx] =
        srcPixels[p00] * w00 +
        srcPixels[p10] * w10 +
        srcPixels[p01] * w01 +
        srcPixels[p11] * w11;
      dstPixels[dIdx + 1] =
        srcPixels[p00 + 1] * w00 +
        srcPixels[p10 + 1] * w10 +
        srcPixels[p01 + 1] * w01 +
        srcPixels[p11 + 1] * w11;
      dstPixels[dIdx + 2] =
        srcPixels[p00 + 2] * w00 +
        srcPixels[p10 + 2] * w10 +
        srcPixels[p01 + 2] * w01 +
        srcPixels[p11 + 2] * w11;
      dstPixels[dIdx + 3] = 255;
    }
  }
}

function runMeshWarpStage() {
  const w = rawCanvas.width;
  const h = rawCanvas.height;
  const gridInfo = buildInverseWarpGrid(w, h, 40, 52);
  if (!gridInfo || !cachedSkinData) {
    warpedCtx.drawImage(skinProcessedCanvas, 0, 0);
    return;
  }
  const outImg = warpedCtx.createImageData(w, h);
  sampleWarpRows(cachedSkinData.data, outImg.data, w, h, gridInfo, 0, h);
  warpedCtx.putImageData(outImg, 0, 0);
}

// ==========================================
// Full-Resolution Export Engine (Never Upsamples Low-Res Preview!)
// ==========================================
function getTargetExportDimensions(snap) {
  const ctxState = snap || state;
  const origW = ctxState.origWidth || rawCanvas.width;
  const origH = ctxState.origHeight || rawCanvas.height;
  const scaleOpt = ctxState.exportScale || "original";

  if (scaleOpt === "preview") {
    return { w: rawCanvas.width, h: rawCanvas.height };
  }
  if (scaleOpt === "2400" || scaleOpt === "1600") {
    const targetMax = Number(scaleOpt);
    const maxAxis = Math.max(origW, origH);
    if (maxAxis > targetMax) {
      const ratio = targetMax / maxAxis;
      return {
        w: Math.max(1, Math.round(origW * ratio)),
        h: Math.max(1, Math.round(origH * ratio)),
      };
    }
  }
  return { w: origW, h: origH };
}

function captureImmutableExportSnapshot(srcState) {
  const s = srcState || state;
  const cloneObj = (obj) => (obj ? JSON.parse(JSON.stringify(obj)) : obj);
  return {
    photoTitle: String(s.photoTitle || "精修成片"),
    currentSampleId: String(s.currentSampleId || "sample_1"),
    exportScale: String(s.exportScale || "original"),
    origWidth: s.origWidth || rawCanvas.width,
    origHeight: s.origHeight || rawCanvas.height,
    sourceImage: s.sourceImage || rawCanvas,
    faceStatus: s.faceStatus || "high_confidence",
    warpLocked: Boolean(s.warpLocked),
    bodyVisible: Boolean(s.bodyVisible),
    params: cloneObj(s.params || DEFAULT_PARAMS),
    landmarks: cloneObj(s.landmarks),
    autoBlemishes: cloneObj(s.autoBlemishes || []),
    manualActions: cloneObj(s.manualActions || []),
  };
}

async function renderExportCanvasAtResolution(onProgress, explicitSnapshot) {
  // Wait for any in-flight image decode/load first, then immediately freeze an immutable export snapshot
  await state.activeLoadPromise;
  const exportSnap = explicitSnapshot || captureImmutableExportSnapshot(state);

  const { w, h } = getTargetExportDimensions(exportSnap);
  if (w > MAX_IMAGE_AXIS || h > MAX_IMAGE_AXIS || w * h > MAX_EXPORT_PIXELS) {
    throw new Error(
      `导出分辨率 (${w}×${h}) 超出安全上限 (${MAX_IMAGE_AXIS}px / 36MP)，请切换至 2400px 档位导出`,
    );
  }

  const srcImg = exportSnap.sourceImage || rawCanvas;
  const scaleRatio = Math.max(w, h) / PREVIEW_MAX_DIM;
  const smallBlurPx = Number(Math.max(1.2, 2.2 * scaleRatio).toFixed(2));
  const medBlurPx = Number(Math.max(4.0, 8.5 * scaleRatio).toFixed(2));

  const expRaw = document.createElement("canvas");
  expRaw.width = w;
  expRaw.height = h;
  const expRawCtx = expRaw.getContext("2d", { willReadFrequently: true });
  expRawCtx.drawImage(srcImg, 0, 0, w, h);
  const rawData = expRawCtx.getImageData(0, 0, w, h);

  if (onProgress) onProgress(15);
  await yieldToMain();

  const expSmall = document.createElement("canvas");
  expSmall.width = w;
  expSmall.height = h;
  const expSmallCtx = expSmall.getContext("2d", { willReadFrequently: true });
  expSmallCtx.filter = `blur(${smallBlurPx}px)`;
  expSmallCtx.drawImage(expRaw, 0, 0, w, h);
  expSmallCtx.filter = "none";
  const smallData = expSmallCtx.getImageData(0, 0, w, h);

  if (onProgress) onProgress(30);
  await yieldToMain();

  const expMed = document.createElement("canvas");
  expMed.width = w;
  expMed.height = h;
  const expMedCtx = expMed.getContext("2d", { willReadFrequently: true });
  expMedCtx.filter = `blur(${medBlurPx}px)`;
  expMedCtx.drawImage(expRaw, 0, 0, w, h);
  expMedCtx.filter = "none";
  const medData = expMedCtx.getImageData(0, 0, w, h);

  const skinOut = expRawCtx.createImageData(w, h);
  skinOut.data.set(rawData.data);
  applySpotHealingToBuffer(
    rawData.data,
    smallData.data,
    skinOut.data,
    w,
    h,
    exportSnap,
  );

  // Process pixel rows in chunks using the immutable exportSnap so mid-export UI edits never tear or mix state
  const chunkRows = w * h > 2_000_000 ? 250 : h;
  for (let y0 = 0; y0 < h; y0 += chunkRows) {
    const y1 = Math.min(h, y0 + chunkRows);
    processPixelRows(
      rawData.data,
      smallData.data,
      medData.data,
      skinOut.data,
      w,
      h,
      y0,
      y1,
      exportSnap,
    );
    if (chunkRows < h) {
      if (onProgress) onProgress(30 + Math.round((y1 / h) * 35));
      await yieldToMain();
    }
  }

  const outCanvas = document.createElement("canvas");
  outCanvas.width = w;
  outCanvas.height = h;
  const outCtx = outCanvas.getContext("2d");

  const gridInfo = buildInverseWarpGrid(w, h, 48, 64, exportSnap);
  if (!gridInfo) {
    outCtx.putImageData(skinOut, 0, 0);
    if (onProgress) onProgress(100);
    return outCanvas;
  }

  const finalOut = outCtx.createImageData(w, h);
  for (let y0 = 0; y0 < h; y0 += chunkRows) {
    const y1 = Math.min(h, y0 + chunkRows);
    sampleWarpRows(skinOut.data, finalOut.data, w, h, gridInfo, y0, y1);
    if (chunkRows < h) {
      if (onProgress) onProgress(65 + Math.round((y1 / h) * 30));
      await yieldToMain();
    }
  }
  outCtx.putImageData(finalOut, 0, 0);
  if (onProgress) onProgress(100);
  return outCanvas;
}

// ==========================================
// Stage 3: Final Composite (Split Curtain, Blemish Candidates & Landmark Overlay)
// ==========================================
function drawFinalComposite() {
  const w = mainCanvas.width;
  const h = mainCanvas.height;
  mainCtx.clearRect(0, 0, w, h);

  if (state.holdingOriginal) {
    mainCtx.drawImage(rawCanvas, 0, 0);
  } else if (state.splitMode) {
    const splitX = Math.round(clamp(state.splitPos, 0.02, 0.98) * w);
    mainCtx.drawImage(warpedCanvas, 0, 0);
    mainCtx.save();
    mainCtx.beginPath();
    mainCtx.rect(0, 0, splitX, h);
    mainCtx.clip();
    mainCtx.drawImage(rawCanvas, 0, 0);
    mainCtx.restore();

    mainCtx.save();
    mainCtx.strokeStyle = "#ffffff";
    mainCtx.lineWidth = 2;
    mainCtx.beginPath();
    mainCtx.moveTo(splitX, 0);
    mainCtx.lineTo(splitX, h);
    mainCtx.stroke();

    const cy = h * 0.5;
    mainCtx.fillStyle = "#111827";
    mainCtx.beginPath();
    mainCtx.arc(splitX, cy, 18, 0, Math.PI * 2);
    mainCtx.fill();
    mainCtx.strokeStyle = "#ffffff";
    mainCtx.lineWidth = 2;
    mainCtx.stroke();

    mainCtx.fillStyle = "#ffffff";
    mainCtx.beginPath();
    mainCtx.moveTo(splitX - 9, cy);
    mainCtx.lineTo(splitX - 3, cy - 5);
    mainCtx.lineTo(splitX - 3, cy + 5);
    mainCtx.closePath();
    mainCtx.fill();

    mainCtx.beginPath();
    mainCtx.moveTo(splitX + 9, cy);
    mainCtx.lineTo(splitX + 3, cy - 5);
    mainCtx.lineTo(splitX + 3, cy + 5);
    mainCtx.closePath();
    mainCtx.fill();
    mainCtx.restore();
  } else {
    mainCtx.drawImage(warpedCanvas, 0, 0);
  }

  const badgeL = document.getElementById("splitBadgeLeft");
  const badgeR = document.getElementById("splitBadgeRight");
  if (state.holdingOriginal) {
    badgeL.textContent = "原片 BEFORE（对比中）";
    badgeL.toggleAttribute("hidden", false);
    badgeR.toggleAttribute("hidden", true);
  } else if (state.splitMode) {
    badgeL.textContent = "原片 BEFORE";
    badgeL.toggleAttribute("hidden", false);
    badgeR.toggleAttribute("hidden", false);
  } else {
    badgeL.toggleAttribute("hidden", true);
    badgeR.toggleAttribute("hidden", false);
  }

  // Draw Blemish Candidate Overlay when toggled ON
  if (state.showBlemishCandidates && state.autoBlemishes.length > 0) {
    mainCtx.save();
    state.autoBlemishes.forEach((b, idx) => {
      const px = b.x * w;
      const py = b.y * h;
      const pr = Math.max(8, b.r * w);
      mainCtx.strokeStyle = b.enabled !== false ? "#22d3ee" : "#9ca3af";
      mainCtx.lineWidth = 2;
      mainCtx.beginPath();
      mainCtx.arc(px, py, pr, 0, Math.PI * 2);
      mainCtx.stroke();
      mainCtx.fillStyle =
        b.enabled !== false
          ? "rgba(34,211,238,0.18)"
          : "rgba(156,163,175,0.15)";
      mainCtx.fill();
      mainCtx.font = "600 10px ui-monospace, monospace";
      mainCtx.fillStyle = "#ffffff";
      mainCtx.fillText(
        b.enabled !== false ? `#${idx + 1}` : `#${idx + 1}(忽略)`,
        px + pr + 3,
        py + 3,
      );
    });
    mainCtx.restore();
  }

  // Draw Multi-Face Bounding Boxes if more than 1 face detected & anchors shown
  if (state.showAnchors && state.detectedFaces.length > 1) {
    mainCtx.save();
    state.detectedFaces.forEach((f, idx) => {
      const bx = f.bbox.x0 * w,
        by = f.bbox.y0 * h;
      const bw = f.bbox.w * w,
        bh = f.bbox.h * h;
      const isSelected = idx === state.activeFaceIndex;
      mainCtx.strokeStyle = isSelected ? "#22c55e" : "rgba(255,255,255,0.5)";
      mainCtx.lineWidth = isSelected ? 2 : 1.5;
      mainCtx.strokeRect(bx, by, bw, bh);
      mainCtx.fillStyle = isSelected ? "#22c55e" : "#9ca3af";
      mainCtx.font = "600 11px ui-sans-serif, system-ui, sans-serif";
      mainCtx.fillText(
        `人脸 ${idx + 1} (${Math.round(f.confidence * 100)}%)`,
        bx + 4,
        Math.max(14, by - 5),
      );
    });
    mainCtx.restore();
  }

  // Draw Facial & Body Landmark Anchors if toggled ON
  if (state.showAnchors) {
    mainCtx.save();
    const lm = state.landmarks;
    mainCtx.strokeStyle = "rgba(138, 180, 248, 0.55)";
    mainCtx.lineWidth = 1.5;
    mainCtx.setLineDash([4, 4]);
    mainCtx.beginPath();
    mainCtx.moveTo(lm.leftEye.x * w, lm.leftEye.y * h);
    mainCtx.lineTo(lm.rightEye.x * w, lm.rightEye.y * h);
    mainCtx.moveTo(lm.forehead.x * w, lm.forehead.y * h);
    mainCtx.lineTo(lm.noseTip.x * w, lm.noseTip.y * h);
    mainCtx.lineTo(lm.mouthCenter.x * w, lm.mouthCenter.y * h);
    mainCtx.lineTo(lm.chin.x * w, lm.chin.y * h);
    mainCtx.moveTo(lm.leftCheek.x * w, lm.leftCheek.y * h);
    mainCtx.lineTo(lm.chin.x * w, lm.chin.y * h);
    mainCtx.lineTo(lm.rightCheek.x * w, lm.rightCheek.y * h);
    mainCtx.stroke();
    mainCtx.setLineDash([]);

    Object.entries(lm).forEach(([key, pt]) => {
      const px = pt.x * w;
      const py = pt.y * h;
      const isManualRef = Boolean(pt.manualOnly);
      mainCtx.fillStyle =
        key === state.draggingAnchorKey
          ? "#f59e0b"
          : isManualRef
            ? "#6b7280"
            : "#1a73e8";
      mainCtx.strokeStyle = "#ffffff";
      mainCtx.lineWidth = 2;
      mainCtx.beginPath();
      mainCtx.arc(px, py, 6, 0, Math.PI * 2);
      mainCtx.fill();
      mainCtx.stroke();

      mainCtx.font =
        "600 11px ui-sans-serif, system-ui, -apple-system, sans-serif";
      mainCtx.fillStyle = "#ffffff";
      mainCtx.shadowColor = "rgba(0,0,0,0.85)";
      mainCtx.shadowBlur = 4;
      mainCtx.fillText(pt.label, px + 9, py + 4);
    });
    mainCtx.restore();
  }
}

function scheduleFullRender() {
  if (renderPending) return;
  renderPending = true;
  requestAnimationFrame(() => {
    renderPending = false;
    const t0 = performance.now();
    runPixelPipeline();
    runMeshWarpStage();
    drawFinalComposite();
    const dt = Math.round(performance.now() - t0);
    updateStatusSummary(dt);
  });
}

function updateStatusSummary(dtMs) {
  const p = state.params;
  const activeTags = [];
  const enabledBlemishes = state.autoBlemishes.filter(
    (b) => b.enabled !== false,
  ).length;
  if (
    (p.blemishAuto > 0 && enabledBlemishes > 0) ||
    p.skinSmooth > 0 ||
    p.darkCircle > 0 ||
    p.nasolabial > 0
  ) {
    activeTags.push("高低频磨皮祛瑕");
  }
  if (p.skinWhiten > 0 || p.skinRosy > 0) activeTags.push("冷白皮提亮");
  if (
    !state.warpLocked &&
    (p.headSmall > 0 ||
      p.faceSlim > 0 ||
      p.chinSlim !== 0 ||
      p.eyeEnlarge > 0 ||
      p.noseSlim > 0 ||
      p.mouthSmile > 0)
  ) {
    activeTags.push("骨骼五官重塑");
  }
  if (p.eyeBright > 0 || p.teethWhiten > 0 || p.lipTint > 0 || p.blush > 0)
    activeTags.push("眼神光与美妆");
  if (
    !state.warpLocked &&
    (p.legLength > 0 || p.waistSlim > 0 || p.hipSlim > 0)
  )
    activeTags.push("全身美型长腿");
  if (p.lutStyle !== "none" || p.exposure !== 0 || p.contrast !== 0)
    activeTags.push("胶片氛围调色");
  if (state.manualActions.length > 0)
    activeTags.push(`手动画笔(${state.manualActions.length}步)`);

  document.getElementById("statusActiveSummary").textContent =
    activeTags.length > 0
      ? `已启用：${activeTags.join(" + ")}`
      : "当前为未修原片状态";
  if (typeof dtMs === "number") {
    document.getElementById("statusRenderTime").textContent =
      `本地实时渲染耗时 ${dtMs} ms · 导出尺寸：${state.exportScale === "original" ? "原图无损" : state.exportScale}`;
  }
}

// ==========================================
// UI Rendering, Sliders, Presets & Atomic Async Image Loader
// ==========================================
function getAllPresets() {
  return [...(state.customPresets || []), ...PRESET_RECIPES];
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function updateBlemishBadgeAndControls() {
  const enabledCount = state.autoBlemishes.filter(
    (b) => b.enabled !== false,
  ).length;
  const totalCount = state.autoBlemishes.length;
  const badge = document.getElementById("blemishCountBadge");
  if (badge) {
    badge.textContent = totalCount > 0 ? `${enabledCount}/${totalCount}` : "0";
  }
}

function updateFaceSelectorUI() {
  const sel = document.getElementById("faceTargetSelect");
  if (!sel) return;
  if (state.detectedFaces.length > 1) {
    sel.toggleAttribute("hidden", false);
    sel.innerHTML = state.detectedFaces
      .map(
        (f, idx) =>
          `<option value="${idx}" ${idx === state.activeFaceIndex ? "selected" : ""}>目标人脸 ${idx + 1}/${state.detectedFaces.length} (${Math.round(f.confidence * 100)}%)</option>`,
      )
      .join("");
  } else {
    sel.toggleAttribute("hidden", true);
    sel.innerHTML = "";
  }
}

function renderSampleList() {
  const container = document.getElementById("sampleListContainer");
  document.getElementById("sampleCountLabel").textContent =
    `${SAMPLE_PHOTOS.length} 张样片`;
  container.innerHTML = SAMPLE_PHOTOS.map(
    (s) => `
    <button type="button" class="sample-card ${state.currentSampleId === s.id ? "active" : ""}" data-sample-id="${s.id}" ${state.isExporting ? "disabled" : ""}>
      <div class="sample-thumb-wrap">
        <img class="sample-thumb" src="${s.src}" alt="${s.name}" loading="lazy">
        <span class="sample-tag">${s.tag}</span>
      </div>
      <div class="sample-name">${s.name}</div>
      <div class="sample-desc">${s.desc}</div>
    </button>
  `,
  ).join("");

  container.querySelectorAll(".sample-card").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (state.isExporting) return;
      const sId = btn.getAttribute("data-sample-id");
      void loadSamplePhoto(sId, true);
    });
  });
}

function renderPresetList() {
  const container = document.getElementById("presetListContainer");
  const allPresets = getAllPresets();
  document.getElementById("presetCountLabel").textContent =
    `${allPresets.length} 套配方`;
  container.innerHTML = allPresets
    .map((pr) => {
      const isCustom = String(pr.id).startsWith("custom_");
      return `
      <div style="display: flex; align-items: stretch; gap: 4px;">
        <button type="button" class="preset-btn ${state.activePresetId === pr.id ? "active" : ""}" data-preset-id="${escapeHtml(pr.id)}" style="flex: 1;" ${state.isExporting ? "disabled" : ""}>
          <div class="preset-info">
            <span class="preset-name">${escapeHtml(pr.name)}</span>
            <span class="preset-detail">${escapeHtml(pr.detail)}</span>
          </div>
          <span class="preset-badge">${escapeHtml(pr.badge)}</span>
        </button>
        ${isCustom ? `<button type="button" class="btn btn-icon" data-del-preset="${escapeHtml(pr.id)}" aria-label="删除自定义配方" title="删除该自定义配方" style="min-width: 30px; padding: 0 6px;" ${state.isExporting ? "disabled" : ""}>×</button>` : ""}
      </div>
    `;
    })
    .join("");

  container.querySelectorAll(".preset-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (state.isExporting) return;
      const pId = btn.getAttribute("data-preset-id");
      applyPresetById(pId);
    });
  });

  container.querySelectorAll("[data-del-preset]").forEach((btn) => {
    btn.addEventListener("click", async (evt) => {
      evt.stopPropagation();
      const delId = btn.getAttribute("data-del-preset");
      try {
        const res = await fetch(`../api/presets/${encodeURIComponent(delId)}`, {
          method: "DELETE",
        });
        if (res.ok) {
          const data = await res.json();
          state.customPresets = (data.state && data.state.customPresets) || [];
          renderPresetList();
          showToast("已删除自定义配方");
        }
      } catch {
        // ignore offline
      }
    });
  });
}

function renderSlidersPanel() {
  const container = document.getElementById("slidersContainer");
  const cat = state.activeCategory;
  const groups = SLIDER_SCHEMA[cat] || [];
  const enabledBlemishes = state.autoBlemishes.filter(
    (b) => b.enabled !== false,
  ).length;

  let html = "";
  if (cat === "face" && state.warpLocked) {
    html += `
      <div style="margin-bottom: 14px; padding: 10px 12px; border-radius: 8px; border: 1px solid var(--border); background: var(--surface-subtle); font-size: 12px; color: var(--fg-muted);">
        当前画面未检测到高置信度正脸，五官自动捏脸已保护性锁定（避免背景误变形）。您可以点击上方「五官锚点」手动对位后解锁。
      </div>
    `;
  }
  if (cat === "body" && !state.bodyVisible) {
    html += `
      <div style="margin-bottom: 14px; padding: 10px 12px; border-radius: 8px; border: 1px solid var(--border); background: var(--surface-subtle); font-size: 12px; color: var(--fg-muted);">
        当前照片为半身/特写人像，腰线与腿部锚点为手动参考线（未伪装自动骨骼检测）。拖动下方滑块将按参考线位置拉伸。
      </div>
    `;
  }
  if (cat === "color") {
    html += `
      <div class="slider-group">
        <div class="slider-group-header">
          <span class="slider-group-title">一键旅拍胶片滤镜 (LUT)</span>
        </div>
        <div class="lut-grid">
          ${LUT_STYLES.map(
            (l) => `
            <button type="button" class="lut-chip ${state.params.lutStyle === l.id ? "active" : ""}" data-lut="${l.id}">
              ${l.name}
            </button>
          `,
          ).join("")}
        </div>
      </div>
    `;
  }

  for (const grp of groups) {
    html += `
      <div class="slider-group">
        <div class="slider-group-header">
          <span class="slider-group-title">${grp.group}</span>
        </div>
        ${grp.items
          .map((item) => {
            const val = state.params[item.key] || 0;
            const isMod = val !== DEFAULT_PARAMS[item.key];
            const isBlemishSlider = item.key === "blemishAuto";
            const isDisabled =
              state.isExporting ||
              (isBlemishSlider && enabledBlemishes === 0) ||
              (state.warpLocked &&
                (FACE_WARP_KEYS.includes(item.key) ||
                  BODY_WARP_KEYS.includes(item.key)));
            const extraHint = isBlemishSlider
              ? enabledBlemishes > 0
                ? `<span style="font-size:11px; color:var(--brand-600);">已检出 ${enabledBlemishes} 处候选点</span>`
                : `<span style="font-size:11px; color:var(--fg-faint);">0 处候选（请用上方祛痘修复笔点选）</span>`
              : "";
            return `
            <div class="slider-row" style="${isDisabled ? "opacity: 0.55;" : ""}">
              <div class="slider-label-row">
                <label class="slider-label" for="slider_${item.key}">${item.label} ${extraHint}</label>
                <span class="slider-val mono ${isMod ? "modified" : ""}" data-reset-key="${item.key}" title="双击恢复默认值">
                  ${val > 0 && item.min < 0 ? "+" + val : val}${item.unit}
                </span>
              </div>
              <input
                type="range"
                id="slider_${item.key}"
                data-param-key="${item.key}"
                data-unit="${item.unit}"
                data-min="${item.min}"
                min="${item.min}"
                max="${item.max}"
                value="${val}"
                ${isDisabled ? "disabled" : ""}
              >
            </div>
          `;
          })
          .join("")}
      </div>
    `;
  }

  container.innerHTML = html;

  container.querySelectorAll(".lut-chip").forEach((chip) => {
    chip.disabled = Boolean(state.isExporting);
    chip.addEventListener("click", () => {
      if (state.isExporting) return;
      state.params.lutStyle = chip.getAttribute("data-lut");
      state.activePresetId = null;
      state.preserveParamsOnUpload = true;
      renderPresetList();
      renderSlidersPanel();
      scheduleFullRender();
      scheduleSaveWorkbenchState();
    });
  });

  container
    .querySelectorAll('input[type="range"][data-param-key]')
    .forEach((input) => {
      input.addEventListener("input", () => {
        if (state.isExporting) return;
        const key = input.getAttribute("data-param-key");
        const unit = input.getAttribute("data-unit") || "";
        const minVal = Number(input.getAttribute("data-min"));
        const num = Number(input.value);
        state.params[key] = num;
        state.activePresetId = null;
        state.preserveParamsOnUpload = true;

        const labelSpan = container.querySelector(
          `.slider-val[data-reset-key="${key}"]`,
        );
        if (labelSpan) {
          labelSpan.textContent = `${num > 0 && minVal < 0 ? "+" + num : num}${unit}`;
          labelSpan.classList.toggle("modified", num !== DEFAULT_PARAMS[key]);
        }
        renderPresetList();
        scheduleFullRender();
        scheduleSaveWorkbenchState();
      });

      input.addEventListener("dblclick", () => {
        if (state.isExporting) return;
        const key = input.getAttribute("data-param-key");
        state.params[key] = DEFAULT_PARAMS[key];
        renderSlidersPanel();
        scheduleFullRender();
        scheduleSaveWorkbenchState();
      });
    });

  container.querySelectorAll(".slider-val[data-reset-key]").forEach((span) => {
    span.addEventListener("dblclick", () => {
      if (state.isExporting) return;
      const key = span.getAttribute("data-reset-key");
      state.params[key] = DEFAULT_PARAMS[key];
      renderSlidersPanel();
      scheduleFullRender();
      scheduleSaveWorkbenchState();
    });
  });
}

function applyPresetById(presetId, silent = false, skipSave = false) {
  if (state.isExporting) return;
  const recipe = getAllPresets().find((r) => r.id === presetId);
  if (!recipe) return;
  const nextParams = { ...DEFAULT_PARAMS, ...recipe.values };
  if (state.warpLocked) {
    FACE_WARP_KEYS.forEach((k) => {
      nextParams[k] = 0;
    });
    BODY_WARP_KEYS.forEach((k) => {
      nextParams[k] = 0;
    });
  }
  state.params = nextParams;
  lastAckedParamsSnapshot = null;
  state.activePresetId = presetId;
  renderPresetList();
  renderSlidersPanel();
  scheduleFullRender();
  if (!skipSave) {
    scheduleSaveWorkbenchState();
  }
  if (!silent) {
    showToast(
      state.warpLocked
        ? `已应用「${recipe.name}」（无高置信度正脸，已跳过自动五官形变）`
        : `已应用「${recipe.name}」一键精修配方`,
    );
  }
}

// Atomic Async Sample Loader (Protected by loadRequestId against out-of-order race conditions)
function loadSamplePhoto(
  sampleId,
  autoApplyRecommended = true,
  skipSave = false,
) {
  if (state.isExporting) {
    return Promise.resolve(false);
  }
  const sample =
    SAMPLE_PHOTOS.find((s) => s.id === sampleId) || SAMPLE_PHOTOS[0];
  const reqToken = ++state.loadRequestId;

  const p = new Promise((resolve) => {
    const img = new Image();
    img.onload = async () => {
      // Optional test hook to simulate slow image decode for race condition regression tests
      const delayMap = window.__PIXCAKE_TEST_DECODE_DELAY_MS;
      if (
        delayMap &&
        typeof delayMap[sample.id] === "number" &&
        delayMap[sample.id] > 0
      ) {
        await new Promise((r) => setTimeout(r, delayMap[sample.id]));
      }
      // Discard stale image load if a newer request was initiated while decoding!
      if (reqToken !== state.loadRequestId) {
        resolve(false);
        return;
      }

      // Atomic commit of sample image, title, landmarks, blemishes, and buffers
      state.currentSampleId = sample.id;
      state.photoTitle = sample.name;
      state.faceStatus = "high_confidence";
      state.faceConfidence = 0.96;
      state.warpLocked = false;
      state.bodyVisible = Boolean(sample.bodyVisible);
      state.detectedFaces = [
        {
          bbox: { x0: 0.25, y0: 0.12, x1: 0.75, y1: 0.65, w: 0.5, h: 0.53 },
          confidence: 0.96,
          isProfile: false,
          bodyVisible: Boolean(sample.bodyVisible),
          landmarks: JSON.parse(JSON.stringify(sample.landmarks)),
        },
      ];
      state.activeFaceIndex = 0;
      state.landmarks = JSON.parse(JSON.stringify(sample.landmarks));
      state.manualActions = [];

      preparePreviewBuffers(img);

      // Combine preset blemishes or run auto-detector if empty
      if (sample.blemishes && sample.blemishes.length > 0) {
        state.autoBlemishes = JSON.parse(JSON.stringify(sample.blemishes));
      } else {
        state.autoBlemishes = detectSkinBlemishes(
          cachedRawData,
          rawCanvas.width,
          rawCanvas.height,
          state.landmarks,
          state.faceStatus,
        );
      }

      document.getElementById("statusPhotoTitle").textContent = sample.name;
      updateUndoButton();
      updateBlemishBadgeAndControls();
      updateFaceSelectorUI();
      showDetectionNotice("");
      renderSampleList();

      if (autoApplyRecommended && sample.recommendedPreset) {
        if (sample.id === "sample_3") {
          setActiveCategory("body");
        } else if (sample.id === "sample_2") {
          setActiveCategory("face");
        } else {
          setActiveCategory("skin");
        }
        applyPresetById(sample.recommendedPreset, true, skipSave);
        showToast(`已载入「${sample.name}」并一键开启推荐精修对比`);
      } else {
        renderPresetList();
        renderSlidersPanel();
        scheduleFullRender();
        if (!skipSave) {
          scheduleSaveWorkbenchState();
        }
      }
      resolve(true);
    };
    img.onerror = () => {
      if (reqToken === state.loadRequestId) {
        showToast("样片加载失败，请检查本地资源路径");
      }
      resolve(false);
    };
    img.src = sample.src;
  });

  state.activeLoadPromise = p;
  return p;
}

function loadCustomUploadedImage(
  dataUrl,
  rawTitle,
  applyDefaultRecipe = !state.preserveParamsOnUpload,
) {
  if (state.isExporting) {
    return Promise.resolve(false);
  }
  const reqToken = ++state.loadRequestId;
  const p = new Promise((resolve) => {
    const img = new Image();
    img.onload = async () => {
      const delayMap = window.__PIXCAKE_TEST_DECODE_DELAY_MS;
      if (
        delayMap &&
        typeof delayMap.custom === "number" &&
        delayMap.custom > 0
      ) {
        await new Promise((r) => setTimeout(r, delayMap.custom));
      }
      if (reqToken !== state.loadRequestId) {
        resolve(false);
        return;
      }

      const w = img.naturalWidth || img.width;
      const h = img.naturalHeight || img.height;
      if (
        w > MAX_IMAGE_AXIS ||
        h > MAX_IMAGE_AXIS ||
        w * h > MAX_EXPORT_PIXELS
      ) {
        showToast(
          `图片尺寸 (${w}×${h}) 超出最大限制 (${MAX_IMAGE_AXIS}px / 36MP)，请裁剪后重试`,
        );
        resolve(false);
        return;
      }

      state.currentSampleId = "custom";
      state.photoTitle = (rawTitle || "上传照片").replace(/\.[^.]+$/, "");
      state.manualActions = [];
      preparePreviewBuffers(img);

      // Run multi-tone face & landmark detector on preview buffer
      const det = detectFacesAndLandmarks(
        cachedRawData,
        rawCanvas.width,
        rawCanvas.height,
      );
      state.faceStatus = det.faceStatus;
      state.faceConfidence = det.confidence;
      state.bodyVisible = det.bodyVisible;
      state.detectedFaces = det.faces;
      state.activeFaceIndex = 0;
      state.landmarks = det.landmarks;
      state.warpLocked = det.faceStatus !== "high_confidence";

      // Run local automatic skin blemish detector on uploaded photo
      state.autoBlemishes = detectSkinBlemishes(
        cachedRawData,
        rawCanvas.width,
        rawCanvas.height,
        state.landmarks,
        state.faceStatus,
      );

      document.getElementById("statusPhotoTitle").textContent =
        state.photoTitle;
      updateUndoButton();
      updateBlemishBadgeAndControls();
      updateFaceSelectorUI();
      renderSampleList();

      if (state.faceStatus === "none") {
        showDetectionNotice(
          `未检测到有效人像（置信度 0%）：已自动禁用五官与身材自动形变，仅保留全局调色与手动画笔。`,
          true,
        );
      } else if (state.faceStatus === "low_confidence") {
        showDetectionNotice(
          `检测到侧脸或低置信度人脸（置信度 ${Math.round(state.faceConfidence * 100)}%）：为避免五官错位，已暂停自动捏脸，可开启「五官锚点」核对后点击右侧按钮启用。`,
          true,
        );
      } else {
        const bCount = state.autoBlemishes.length;
        const faceMsg =
          state.detectedFaces.length > 1
            ? `已识别 ${state.detectedFaces.length} 张人脸（可通过顶部下拉框切换目标）`
            : `已识别人像五官（置信度 ${Math.round(state.faceConfidence * 100)}%）`;
        showDetectionNotice(
          `${faceMsg} · 自动检出 ${bCount} 处面部瑕疵候选点（可点「瑕疵候选」查看或微调）`,
          false,
        );
      }

      if (applyDefaultRecipe) {
        applyPresetById("pixcake_pro", true, false);
      } else {
        state.preserveParamsOnUpload = true;
        renderPresetList();
        renderSlidersPanel();
        scheduleFullRender();
        scheduleSaveWorkbenchState();
      }
      resolve(true);
    };
    img.onerror = () => {
      if (reqToken === state.loadRequestId) {
        showToast("图片解析失败，请选择有效的 JPG/PNG/WebP 图片");
      }
      resolve(false);
    };
    img.src = dataUrl;
  });
  state.activeLoadPromise = p;
  return p;
}

function setActiveCategory(cat) {
  state.activeCategory = cat;
  document.querySelectorAll(".cat-tab").forEach((btn) => {
    const isAct = btn.getAttribute("data-cat") === cat;
    btn.classList.toggle("active", isAct);
    btn.setAttribute("aria-selected", isAct ? "true" : "false");
  });
  renderSlidersPanel();
}

function setActiveTool(tool) {
  state.activeTool = tool;
  ["View", "Liquify", "Spot"].forEach((name) => {
    const btn = document.getElementById("toolBtn" + name);
    if (btn) {
      btn.classList.toggle(
        "btn-active",
        btn.getAttribute("data-tool") === tool,
      );
    }
  });

  const brushBar = document.getElementById("brushSettingsBar");
  const hint = document.getElementById("brushHintText");
  const strengthWrap = document.getElementById("brushStrengthWrap");
  const cursor = document.getElementById("brushCursor");

  if (tool === "liquify") {
    brushBar.toggleAttribute("hidden", false);
    strengthWrap.toggleAttribute("hidden", false);
    hint.textContent =
      "手动推脸液化笔：在脸颊、手臂或腰线边缘按住鼠标拖动即可局部塑形";
    mainCanvas.style.cursor = "crosshair";
  } else if (tool === "spot") {
    brushBar.toggleAttribute("hidden", false);
    strengthWrap.toggleAttribute("hidden", true);
    hint.textContent =
      "祛痘修复笔：直接点击画面上的痘印、痣或微小瑕疵即可无痕消除";
    mainCanvas.style.cursor = "crosshair";
  } else {
    brushBar.toggleAttribute("hidden", true);
    cursor.toggleAttribute("hidden", true);
    mainCanvas.style.cursor = "default";
  }
}

function updateUndoButton() {
  const btn = document.getElementById("btnUndoBrush");
  const badge = document.getElementById("brushCountBadge");
  badge.textContent = String(state.manualActions.length);
  btn.disabled = state.isExporting || state.manualActions.length === 0;
}

function getCanvasNormalizedCoords(evt) {
  const rect = mainCanvas.getBoundingClientRect();
  const x = clamp((evt.clientX - rect.left) / rect.width, 0, 1);
  const y = clamp((evt.clientY - rect.top) / rect.height, 0, 1);
  return { x, y, rect };
}

function initCanvasInteractions() {
  const cursorEl = document.getElementById("brushCursor");

  mainCanvas.addEventListener("pointerdown", (evt) => {
    if (state.isExporting) return;
    const { x, y } = getCanvasNormalizedCoords(evt);

    // 1. Clicking a Blemish Candidate circle toggles its enabled status
    if (state.showBlemishCandidates && state.autoBlemishes.length > 0) {
      for (const b of state.autoBlemishes) {
        const d = Math.hypot(x - b.x, y - b.y);
        if (d <= Math.max(0.022, b.r * 1.4)) {
          b.enabled = b.enabled === false;
          updateBlemishBadgeAndControls();
          renderSlidersPanel();
          scheduleFullRender();
          showToast(
            b.enabled ? "已启用该处自动祛痘候选点" : "已排除该处祛痘候选点",
          );
          return;
        }
      }
    }

    // 2. Dragging a Facial/Body Landmark Anchor
    if (state.showAnchors) {
      let closestKey = null;
      let minDist = 0.032;
      for (const [k, pt] of Object.entries(state.landmarks)) {
        const d = Math.hypot(x - pt.x, y - pt.y);
        if (d < minDist) {
          minDist = d;
          closestKey = k;
        }
      }
      if (closestKey) {
        state.draggingAnchorKey = closestKey;
        // Dragging any anchor manually unlocks warp if it was locked
        if (state.warpLocked) {
          state.warpLocked = false;
          renderSlidersPanel();
        }
        mainCanvas.setPointerCapture(evt.pointerId);
        drawFinalComposite();
        return;
      }
    }

    // 3. Spot Heal Brush mode
    if (state.activeTool === "spot") {
      const rNorm = (state.brushSize / 900) * 0.42;
      state.manualActions.push({
        type: "spot",
        x,
        y,
        r: clamp(rNorm, 0.008, 0.05),
      });
      updateUndoButton();
      scheduleFullRender();
      showToast("已消除点选处瑕疵");
      return;
    }

    // 4. Liquify Push Brush mode
    if (state.activeTool === "liquify") {
      state.draggingLiquify = true;
      state.lastPointer = { x, y };
      mainCanvas.setPointerCapture(evt.pointerId);
      return;
    }

    // 5. Split Comparison Curtain drag
    if (state.splitMode) {
      state.draggingSplit = true;
      state.splitPos = x;
      mainCanvas.setPointerCapture(evt.pointerId);
      drawFinalComposite();
    }
  });

  mainCanvas.addEventListener("pointermove", (evt) => {
    const { x, y, rect } = getCanvasNormalizedCoords(evt);

    if (state.activeTool === "liquify" || state.activeTool === "spot") {
      cursorEl.toggleAttribute("hidden", false);
      const displayScale = rect.width / (mainCanvas.width || 800);
      const sizePx =
        state.activeTool === "spot"
          ? Math.max(14, state.brushSize * 0.45 * displayScale)
          : Math.max(24, state.brushSize * 1.4 * displayScale);
      cursorEl.style.width = `${sizePx}px`;
      cursorEl.style.height = `${sizePx}px`;
      cursorEl.style.left = `${evt.clientX - rect.left}px`;
      cursorEl.style.top = `${evt.clientY - rect.top}px`;
    } else {
      cursorEl.toggleAttribute("hidden", true);
    }

    if (state.draggingAnchorKey) {
      state.landmarks[state.draggingAnchorKey].x = clamp(x, 0.03, 0.97);
      state.landmarks[state.draggingAnchorKey].y = clamp(y, 0.03, 0.97);
      state.landmarks[state.draggingAnchorKey].manualOnly = false;
      scheduleFullRender();
      return;
    }

    if (state.draggingLiquify && state.lastPointer) {
      const dx = x - state.lastPointer.x;
      const dy = y - state.lastPointer.y;
      if (Math.hypot(dx, dy) > 0.003) {
        const strength = (state.brushStrength / 100) * 0.85;
        const rNorm = (state.brushSize / 600) * 0.55;
        state.manualActions.push({
          type: "liquify",
          x0: state.lastPointer.x,
          y0: state.lastPointer.y,
          dx: dx * strength,
          dy: dy * strength,
          r: clamp(rNorm, 0.03, 0.22),
        });
        state.lastPointer = { x, y };
        updateUndoButton();
        runMeshWarpStage();
        drawFinalComposite();
      }
      return;
    }

    if (state.draggingSplit && state.splitMode) {
      state.splitPos = clamp(x, 0.02, 0.98);
      drawFinalComposite();
    }
  });

  const endPointer = () => {
    state.draggingSplit = false;
    state.draggingAnchorKey = null;
    state.draggingLiquify = false;
    state.lastPointer = null;
  };
  mainCanvas.addEventListener("pointerup", endPointer);
  mainCanvas.addEventListener("pointercancel", endPointer);
  mainCanvas.addEventListener("pointerleave", () => {
    cursorEl.toggleAttribute("hidden", true);
  });
}

function initTheme() {
  const saved = localStorage.getItem("pixcake_personal_theme");
  const isDark = saved ? saved === "dark" : true;
  document.documentElement.classList.toggle("dark", isDark);
  updateThemeIcons(isDark);

  document.getElementById("btnThemeToggle").addEventListener("click", () => {
    const nowDark = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", nowDark);
    localStorage.setItem("pixcake_personal_theme", nowDark ? "dark" : "light");
    updateThemeIcons(nowDark);
  });
}

function updateThemeIcons(isDark) {
  const sun = document.getElementById("iconSun");
  const moon = document.getElementById("iconMoon");
  if (sun && moon) {
    sun.toggleAttribute("hidden", !isDark);
    moon.toggleAttribute("hidden", isDark);
  }
}

function setExportInteractiveLock(locked) {
  const selectors = [
    ".sample-card",
    ".preset-btn",
    "[data-del-preset]",
    ".lut-chip",
    'input[type="range"][data-param-key]',
    "#btnOneClickMagic",
    "#btnSavePreset",
    "#btnResetAll",
    "#exportScaleSelect",
    "#btnExportImg",
    "#fileUploadInput",
    "#faceTargetSelect",
    "#btnClearBrushes",
    "#btnUnlockWarp",
  ];
  selectors.forEach((sel) => {
    document.querySelectorAll(sel).forEach((el) => {
      el.disabled = Boolean(locked);
    });
  });
  if (!locked) {
    renderSampleList();
    renderPresetList();
    renderSlidersPanel();
    updateUndoButton();
  }
}

async function performFullExport() {
  if (state.isExporting) return null;
  state.isExporting = true;
  const btn = document.getElementById("btnExportImg");
  const label = document.getElementById("btnExportLabel");
  const origLabel = label ? label.textContent : "导出高清成片";
  setExportInteractiveLock(true);

  try {
    await state.activeLoadPromise;
    const exportSnap = captureImmutableExportSnapshot(state);
    const exportCanvas = await renderExportCanvasAtResolution((pct) => {
      if (label) label.textContent = `渲染原图 ${pct}%...`;
    }, exportSnap);
    const expW = exportCanvas.width;
    const expH = exportCanvas.height;
    const expTitle = exportSnap.photoTitle;
    const dataUrl = exportCanvas.toDataURL("image/jpeg", 0.94);

    try {
      const res = await fetch(
        `../api/export?title=${encodeURIComponent(expTitle)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ dataUrl, width: expW, height: expH }),
        },
      );
      if (res.ok) {
        const payload = await res.json();
        if (payload && payload.downloadUrl) {
          const link = document.createElement("a");
          link.href = payload.downloadUrl;
          link.download = payload.fileName || `${expTitle}_${expW}x${expH}.jpg`;
          document.body.appendChild(link);
          link.click();
          link.remove();
          showToast(`已导出成片 (${expW} × ${expH} px)`);
          return {
            width: expW,
            height: expH,
            title: expTitle,
            fileName: payload.fileName,
            downloadUrl: payload.downloadUrl,
          };
        }
      }
    } catch {
      // Standalone fallback
    }

    const link = document.createElement("a");
    link.download = `${expTitle}_${expW}x${expH}.jpg`;
    link.href = dataUrl;
    document.body.appendChild(link);
    link.click();
    link.remove();
    showToast(`已导出高清精修成片 (${expW} × ${expH} px)`);
    return { width: expW, height: expH, title: expTitle, dataUrl };
  } catch (err) {
    showToast(err instanceof Error ? err.message : "导出失败");
    return null;
  } finally {
    state.isExporting = false;
    setExportInteractiveLock(false);
    if (btn) btn.disabled = false;
    if (label) label.textContent = origLabel;
  }
}

function initGlobalControls() {
  document.querySelectorAll(".cat-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      setActiveCategory(tab.getAttribute("data-cat"));
    });
  });

  ["View", "Liquify", "Spot"].forEach((name) => {
    const btn = document.getElementById("toolBtn" + name);
    if (btn) {
      btn.addEventListener("click", () => {
        setActiveTool(btn.getAttribute("data-tool"));
      });
    }
  });

  const bSize = document.getElementById("brushSizeInput");
  const bStrength = document.getElementById("brushStrengthInput");
  bSize.addEventListener("input", () => {
    state.brushSize = Number(bSize.value);
    document.getElementById("brushSizeVal").textContent =
      `${state.brushSize}px`;
  });
  bStrength.addEventListener("input", () => {
    state.brushStrength = Number(bStrength.value);
    document.getElementById("brushStrengthVal").textContent =
      `${state.brushStrength}%`;
  });

  document.getElementById("btnClearBrushes").addEventListener("click", () => {
    state.manualActions = [];
    updateUndoButton();
    scheduleFullRender();
    showToast("已清空所有手动画笔痕迹");
  });

  document.getElementById("btnUndoBrush").addEventListener("click", () => {
    if (state.manualActions.length > 0) {
      state.manualActions.pop();
      updateUndoButton();
      scheduleFullRender();
    }
  });

  const btnAnchors = document.getElementById("btnToggleAnchors");
  btnAnchors.addEventListener("click", () => {
    state.showAnchors = !state.showAnchors;
    btnAnchors.classList.toggle("btn-active", state.showAnchors);
    drawFinalComposite();
    if (state.showAnchors) {
      showToast("已开启五官与身材锚点，拖动锚点可校准并解锁五官形变");
    }
  });

  const btnBlemishCand = document.getElementById("btnToggleBlemishCandidates");
  if (btnBlemishCand) {
    btnBlemishCand.addEventListener("click", () => {
      state.showBlemishCandidates = !state.showBlemishCandidates;
      btnBlemishCand.classList.toggle(
        "btn-active",
        state.showBlemishCandidates,
      );
      drawFinalComposite();
      if (state.showBlemishCandidates) {
        showToast(
          state.autoBlemishes.length > 0
            ? `已显示 ${state.autoBlemishes.length} 处瑕疵候选圆圈，点击圆圈可切换启用/忽略`
            : "当前画面未检出自动瑕疵候选点，可使用「祛痘修复笔」手动点选",
        );
      }
    });
  }

  const faceSel = document.getElementById("faceTargetSelect");
  if (faceSel) {
    faceSel.addEventListener("change", () => {
      const idx = Number(faceSel.value);
      const target = state.detectedFaces[idx];
      if (!target) return;
      state.activeFaceIndex = idx;
      state.landmarks = JSON.parse(JSON.stringify(target.landmarks));
      state.faceConfidence = target.confidence;
      state.faceStatus =
        target.confidence >= 0.64 && !target.isProfile
          ? "high_confidence"
          : "low_confidence";
      state.warpLocked = state.faceStatus !== "high_confidence";
      state.autoBlemishes = detectSkinBlemishes(
        cachedRawData,
        rawCanvas.width,
        rawCanvas.height,
        state.landmarks,
        state.faceStatus,
      );
      updateBlemishBadgeAndControls();
      renderSlidersPanel();
      scheduleFullRender();
      showToast(`已切换至目标人脸 ${idx + 1}/${state.detectedFaces.length}`);
    });
  }

  const btnUnlockWarp = document.getElementById("btnUnlockWarp");
  if (btnUnlockWarp) {
    btnUnlockWarp.addEventListener("click", () => {
      state.warpLocked = false;
      state.showAnchors = true;
      document.getElementById("btnToggleAnchors").classList.add("btn-active");
      btnUnlockWarp.toggleAttribute("hidden", true);
      renderSlidersPanel();
      scheduleFullRender();
      showToast("已解锁五官与身材形变，请核对画布锚点位置");
    });
  }

  const btnDismissNotice = document.getElementById("btnDismissNotice");
  if (btnDismissNotice) {
    btnDismissNotice.addEventListener("click", () => {
      showDetectionNotice("");
    });
  }

  const btnSplit = document.getElementById("btnToggleSplit");
  btnSplit.addEventListener("click", () => {
    state.splitMode = !state.splitMode;
    btnSplit.classList.toggle("btn-active", state.splitMode);
    drawFinalComposite();
  });

  const btnHold = document.getElementById("btnHoldOriginal");
  const startHold = () => {
    state.holdingOriginal = true;
    btnHold.classList.add("btn-active");
    drawFinalComposite();
  };
  const endHold = () => {
    if (!state.holdingOriginal) return;
    state.holdingOriginal = false;
    btnHold.classList.remove("btn-active");
    drawFinalComposite();
  };
  btnHold.addEventListener("pointerdown", startHold);
  window.addEventListener("pointerup", endHold);

  window.addEventListener("keydown", (evt) => {
    if (evt.isComposing || evt.keyCode === 229) return;
    const tag = (evt.target && evt.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

    if (evt.code === "Space" && !state.holdingOriginal) {
      evt.preventDefault();
      startHold();
    } else if ((evt.metaKey || evt.ctrlKey) && evt.key.toLowerCase() === "z") {
      if (state.manualActions.length > 0) {
        evt.preventDefault();
        state.manualActions.pop();
        updateUndoButton();
        scheduleFullRender();
      }
    }
  });
  window.addEventListener("keyup", (evt) => {
    if (evt.code === "Space") {
      endHold();
    }
  });

  document.getElementById("btnOneClickMagic").addEventListener("click", () => {
    const sample = SAMPLE_PHOTOS.find((s) => s.id === state.currentSampleId);
    const targetPreset = (sample && sample.recommendedPreset) || "pixcake_pro";
    applyPresetById(targetPreset, false, false);
  });

  document.getElementById("btnResetAll").addEventListener("click", () => {
    state.params = { ...DEFAULT_PARAMS };
    lastAckedParamsSnapshot = null;
    state.manualActions = [];
    state.activePresetId = null;
    updateUndoButton();
    renderPresetList();
    renderSlidersPanel();
    scheduleFullRender();
    scheduleSaveWorkbenchState(true);
    showToast("已重置全部美颜与调色参数为未修原片");
  });

  const expScaleSel = document.getElementById("exportScaleSelect");
  if (expScaleSel) {
    expScaleSel.addEventListener("change", () => {
      state.exportScale = expScaleSel.value;
      scheduleSaveWorkbenchState(true);
      updateStatusSummary(0);
    });
  }

  const fileInput = document.getElementById("fileUploadInput");
  fileInput.addEventListener("change", (evt) => {
    const file = evt.target.files && evt.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      void loadCustomUploadedImage(
        e.target.result,
        file.name,
        !state.preserveParamsOnUpload,
      );
    };
    reader.readAsDataURL(file);
  });

  document.getElementById("btnExportImg").addEventListener("click", () => {
    void performFullExport();
  });

  const btnFillApp = document.getElementById("btnFillApp");
  if (btnFillApp) {
    btnFillApp.addEventListener("click", () => {
      window.parent.postMessage({ type: "penguin:fill-app" }, "*");
    });
  }

  const dialog = document.getElementById("savePresetDialog");
  const btnSavePreset = document.getElementById("btnSavePreset");
  const btnCloseDialog = document.getElementById("btnClosePresetDialog");
  const btnCancelDialog = document.getElementById("btnCancelPresetDialog");
  const form = document.getElementById("savePresetForm");
  const nameInput = document.getElementById("presetNameInput");
  const detailInput = document.getElementById("presetDetailInput");

  if (dialog && btnSavePreset && form) {
    let pointerDownOutside = false;
    btnSavePreset.addEventListener("click", () => {
      dialog.showModal();
      nameInput.focus();
    });

    const closeDialog = () => {
      dialog.close();
      btnSavePreset.focus();
    };
    btnCloseDialog.addEventListener("click", closeDialog);
    btnCancelDialog.addEventListener("click", closeDialog);

    dialog.addEventListener("pointerdown", (e) => {
      const r = dialog.getBoundingClientRect();
      pointerDownOutside =
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom;
    });
    dialog.addEventListener("pointerup", (e) => {
      const r = dialog.getBoundingClientRect();
      const upOutside =
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom;
      if (pointerDownOutside && upOutside) {
        closeDialog();
      }
      pointerDownOutside = false;
    });

    [nameInput, detailInput].forEach((inp) => {
      inp.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && (e.isComposing || e.keyCode === 229)) {
          e.preventDefault();
        }
      });
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = nameInput.value.trim();
      if (!name) return;
      const detail = detailInput.value.trim() || "个人自定义精修参数配方";
      try {
        const res = await fetch("../api/presets", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, detail, values: state.params }),
        });
        if (res.ok) {
          const data = await res.json();
          state.customPresets = (data.state && data.state.customPresets) || [];
          state.activePresetId = data.preset
            ? data.preset.id
            : state.activePresetId;
          renderPresetList();
          nameInput.value = "";
          detailInput.value = "";
          closeDialog();
          showToast(`已保存自定义配方「${name}」`);
        } else {
          const err = await res.json().catch(() => ({}));
          showToast(err.error || "保存配方失败");
        }
      } catch {
        showToast("保存失败，请检查工作台服务连接");
      }
    });
  }
}

// ==========================================
// Ordered Startup State Restore (Reconciles Server vs. Local Revision!)
// ==========================================
async function restoreInitialWorkbenchSession() {
  let serverState = null;
  let localState = null;

  try {
    const localRaw = localStorage.getItem("pixcake_workbench_state_v2");
    if (localRaw) {
      const parsed = JSON.parse(localRaw);
      if (parsed && typeof parsed === "object") {
        localState = parsed;
      }
    }
  } catch {
    // ignore malformed localStorage
  }

  try {
    const res = await fetch("../api/state");
    if (res.ok) {
      const data = await res.json();
      if (data && data.state) {
        serverState = data.state;
      }
    }
  } catch {
    // Fallback to localStorage mirror in standalone preview mode
  }

  if (serverState && Array.isArray(serverState.customPresets)) {
    state.customPresets = serverState.customPresets;
  }

  const serverHasParams = Boolean(
    serverState &&
    serverState.params &&
    Object.keys(serverState.params).length > 0,
  );
  const localHasParams = Boolean(
    localState &&
    localState.params &&
    Object.keys(localState.params).length > 0,
  );

  const serverRev =
    serverState && typeof serverState.stateRev === "number"
      ? serverState.stateRev
      : 0;
  const localRev =
    localState && typeof localState.stateRev === "number"
      ? localState.stateRev
      : 0;
  const serverTime =
    serverState && typeof serverState.updatedAt === "number"
      ? serverState.updatedAt
      : 0;
  const localTime =
    localState && typeof localState.updatedAt === "number"
      ? localState.updatedAt
      : 0;

  let chosen = null;
  let chosenSource = "none";

  if (localHasParams && !serverHasParams) {
    chosen = localState;
    chosenSource = "local";
  } else if (serverHasParams && !localHasParams) {
    chosen = serverState;
    chosenSource = "server";
  } else if (localHasParams && serverHasParams) {
    // Lexicographical (stateRev, updatedAt) comparison: prefer localState only when its revision is higher, or same revision with newer timestamp
    const localIsNewer =
      localRev > serverRev ||
      (localRev === serverRev && localTime > serverTime);
    if (localIsNewer) {
      chosen = localState;
      chosenSource = "local";
    } else {
      chosen = serverState;
      chosenSource = "server";
    }
  } else {
    chosen = serverState || localState;
  }

  const maxRev = Math.max(serverRev, localRev);
  const maxTime = Math.max(serverTime, localTime);
  state.stateRev = maxRev;
  state.updatedAt = maxTime;
  state.syncedRev = serverRev;

  if (chosen && chosen.exportScale) {
    state.exportScale = chosen.exportScale;
    const expScaleSel = document.getElementById("exportScaleSelect");
    if (expScaleSel) expScaleSel.value = state.exportScale;
  }

  const hasSavedParams = Boolean(
    chosen && chosen.params && Object.keys(chosen.params).length > 0,
  );
  const targetSample = (chosen && chosen.currentSampleId) || "sample_1";

  if (hasSavedParams) {
    state.params = { ...DEFAULT_PARAMS, ...chosen.params };
    lastAckedParamsSnapshot = {
      ...DEFAULT_PARAMS,
      ...((serverState && serverState.params) || chosen.params),
    };
    state.activePresetId =
      chosen.activePresetId !== undefined ? chosen.activePresetId : null;
    lastAckedMetaSnapshot = {
      currentSampleId:
        (serverState && serverState.currentSampleId) || targetSample,
      activePresetId:
        serverState && serverState.activePresetId !== undefined
          ? serverState.activePresetId
          : state.activePresetId,
      exportScale:
        (serverState && serverState.exportScale) || state.exportScale,
    };
    state.preserveParamsOnUpload = true;

    if (targetSample === "custom") {
      await loadSamplePhoto("sample_1", false, true);
      state.currentSampleId = "custom";
      renderSampleList();
      showDetectionNotice(
        "已恢复您上次调整的精修滑块参数；本地上传照片与手动画笔出于隐私不自动驻留服务端，请重新上传照片以应用当前参数。",
        false,
      );
    } else {
      await loadSamplePhoto(targetSample, false, true);
    }

    // If localStorage had newer unsynced edits than the server (e.g. immediate refresh before debounce finished), sync them to server now
    if (
      chosenSource === "local" &&
      (localRev > serverRev ||
        (localRev === serverRev && localTime > serverTime) ||
        !serverHasParams)
    ) {
      state.stateRev = Math.max(serverRev, localRev);
      state.updatedAt = Math.max(serverTime + 1, localTime);
      void persistStateNow(false);
    } else {
      writeLocalMirror(buildPersistedPayload());
    }
  } else {
    state.preserveParamsOnUpload = false;
    await loadSamplePhoto(
      targetSample === "custom" ? "sample_1" : targetSample,
      true,
      true,
    );
    lastAckedParamsSnapshot = { ...DEFAULT_PARAMS, ...state.params };
    lastAckedMetaSnapshot = {
      currentSampleId: state.currentSampleId,
      activePresetId: state.activePresetId,
      exportScale: state.exportScale,
    };
  }
}

function flushPendingStateOnUnload() {
  if (
    saveStateTimer !== null ||
    (state.stateRev || 0) > (state.syncedRev || 0)
  ) {
    void persistStateNow(true);
  }
}

// Expose deterministic testing & inspection API
window.pixcakeApp = {
  getState: () => state,
  loadSamplePhoto,
  loadCustomUploadedImage,
  applyPresetById(presetId, silent, skipSave) {
    return applyPresetById(presetId, silent, skipSave);
  },
  setParamValue(key, value, immediateSave = false) {
    if (!(key in DEFAULT_PARAMS)) return;
    state.params[key] = value;
    state.activePresetId = null;
    state.preserveParamsOnUpload = true;
    renderPresetList();
    renderSlidersPanel();
    scheduleFullRender();
    return scheduleSaveWorkbenchState(Boolean(immediateSave));
  },
  restoreInitialWorkbenchSession,
  captureImmutableExportSnapshot,
  renderExportCanvasAtResolution,
  performFullExport,
  flushStateSave: () => persistStateNow(false),
  detectFacesAndLandmarks,
  detectSkinBlemishes,
};

window.addEventListener("pagehide", flushPendingStateOnUnload);
window.addEventListener("beforeunload", flushPendingStateOnUnload);

window.addEventListener("DOMContentLoaded", () => {
  initTheme();
  renderSampleList();
  renderPresetList();
  renderSlidersPanel();
  initCanvasInteractions();
  initGlobalControls();
  void restoreInitialWorkbenchSession();
});
