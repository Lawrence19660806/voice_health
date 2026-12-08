/** Localized catalogues mirrored from VoiceWarm Android (RoutineCatalog / LocalizedCatalog / UiCopy). */
export const LANGS = [
  { code: "en", suffix: "", displayName: "English", nativeName: "English" },
  { code: "zh", suffix: "_zh", displayName: "Mandarin", nativeName: "普通话" },
  { code: "yue", suffix: "_yue", displayName: "Cantonese", nativeName: "廣東話" },
];

export const SESSION_LENGTHS = [
  { id: "quick", minutes: 3, label: { en: "Quick", zh: "快速", yue: "快速" } },
  { id: "standard", minutes: 5, label: { en: "Standard", zh: "标准", yue: "標準" } },
  { id: "deep", minutes: 10, label: { en: "Deep", zh: "深度", yue: "深度" } },
];

export const BUDGETS = {
  quick: [
    ["breathe", 48],
    ["hum", 38],
    ["trill", 30],
    ["straw", 34],
    ["speak", 30],
  ],
  standard: [
    ["breathe", 62],
    ["hum", 50],
    ["trill", 46],
    ["straw", 42],
    ["glide", 56],
    ["speak", 44],
  ],
  deep: [
    ["breathe", 86],
    ["hum", 82],
    ["trill", 84],
    ["straw", 94],
    ["glide", 112],
    ["speak", 86],
    ["cool_down", 56],
  ],
};

const scenariosEn = [
  {
    id: "teacher",
    title: "Teacher",
    target: "back row",
    lines: [
      "Good morning, everyone. Let's begin.",
      "Eyes up here, please.",
      "Today we are going to explore something new.",
    ],
    tip: "Get attention with a clap, a bell or the lights, not a louder voice. Sip water between classes.",
  },
  {
    id: "lawyer",
    title: "Lawyer",
    target: "back of the court",
    lines: [
      "May it please the court.",
      "Your Honour, if I may.",
      "Members of the jury, thank you for your attention.",
    ],
    tip: "Speak a little slower than feels natural. Let breath carry the room, never throat tension.",
  },
  {
    id: "presenter",
    title: "Presenter",
    target: "last seat",
    lines: [
      "Thank you all for being here.",
      "Let's dive in.",
      "That's a great question.",
    ],
    tip: "Test the microphone first, so you never have to push. Pause at commas and keep water within reach.",
  },
  {
    id: "singer",
    title: "Singer",
    target: "back of the hall",
    lines: [
      "Mee, may, mah, moh, moo.",
      "One, two, three, four, five.",
      "I am ready to sing.",
    ],
    tip: "Keep the whole warm-up easy. No squeezing at the top or bottom of your range.",
  },
  {
    id: "all_day",
    title: "All-day voice",
    target: "end of the line",
    lines: [
      "Thanks for holding. How can I help?",
      "Let me look that up for you.",
      "Is there anything else I can do?",
    ],
    tip: "Take a two-minute voice break every hour, and use a headset instead of raising your voice.",
  },
];

const scenariosZh = [
  {
    id: "teacher",
    title: "教师",
    target: "后排",
    lines: ["同学们早上好，我们开始吧。", "请大家抬头看这里。", "今天我们要探索一些新内容。"],
    tip: "用拍手、铃声或灯光吸引注意，而不是提高音量。课间喝点水。",
  },
  {
    id: "lawyer",
    title: "律师",
    target: "法庭后排",
    lines: ["请法庭允许。", "法官大人，请允许我发言。", "各位陪审员，感谢你们的关注。"],
    tip: "说得比感觉自然的速度稍慢一点。让气息托住全场，不要靠喉部用力。",
  },
  {
    id: "presenter",
    title: "演讲者",
    target: "最后一排",
    lines: ["感谢大家前来。", "我们开始吧。", "这是一个很好的问题。"],
    tip: "先测试麦克风，这样就不必硬推声音。在逗号处停顿，并备好水。",
  },
  {
    id: "singer",
    title: "歌手",
    target: "大厅后排",
    lines: ["咪，咩，妈，摸，木。", "一，二，三，四，五。", "我准备好唱歌了。"],
    tip: "整个热身保持轻松。不要在音域两端硬撑。",
  },
  {
    id: "all_day",
    title: "全天用嗓",
    target: "队伍尽头",
    lines: ["感谢等候。有什么可以帮您？", "让我帮您查一下。", "还有什么可以帮您的吗？"],
    tip: "每小时休息两分钟嗓子，并使用耳机，而不是提高音量。",
  },
];

const scenariosYue = [
  {
    id: "teacher",
    title: "教師",
    target: "後排",
    lines: ["各位同學早晨，我哋開始啦。", "請大家抬頭望呢度。", "今日我哋會探索啲新內容。"],
    tip: "用拍手、鈴聲或者燈光吸引注意，唔好靠提高聲量。堂與堂之間飲啲水。",
  },
  {
    id: "lawyer",
    title: "律師",
    target: "法庭後排",
    lines: ["請法庭允許。", "法官大人，請允許我發言。", "各位陪審員，多謝你哋嘅關注。"],
    tip: "講得比感覺自然再慢啲。等氣息托住全場，唔好靠喉嚨用力。",
  },
  {
    id: "presenter",
    title: "演講者",
    target: "最後一排",
    lines: ["多謝大家嚟到。", "我哋開始啦。", "呢個問題問得好。"],
    tip: "先試咪，咁就唔使硬推。喺逗號度停一停，同埋備好水。",
  },
  {
    id: "singer",
    title: "歌手",
    target: "大廳後排",
    lines: ["咪，咩，媽，摸，木。", "一，二，三，四，五。", "我準備好唱歌喇。"],
    tip: "成個熱身保持輕鬆。唔好喺音域兩端硬撐。",
  },
  {
    id: "all_day",
    title: "全日用聲",
    target: "隊尾",
    lines: ["多謝等候。有咩可以幫到你？", "等我幫你查一查。", "仲有冇嘢可以幫到你？"],
    tip: "每個鐘休息兩分鐘聲線，同埋用耳機，唔好提高聲量。",
  },
];

const exercisesEn = {
  breathe: {
    type: "breathe",
    title: "Release & breathe",
    shortTitle: "Breathe",
    hint: "Ribs widen · long steady sss",
    how: [
      "Roll your shoulders back and let your jaw hang loose.",
      "Breathe in through your nose: ribs widen to the sides, shoulders stay low.",
      "Breathe out on one long, even sss. Keep your ribs open as long as you can.",
    ],
    why: "Voice runs on steady outgoing air, not on a big gulp in.",
  },
  hum: {
    type: "hum",
    title: "Gentle humming",
    shortTitle: "Hum",
    hint: "Lips closed · easy mmm",
    how: ["Lips together, teeth slightly apart.", "Hum an easy mmm along with the guide voice.", "Feel a tickly buzz in your lips and nose."],
    why: "Humming wakes up resonance with almost no load on the vocal folds.",
  },
  trill: {
    type: "trill",
    title: "Lip trills",
    shortTitle: "Trill",
    hint: "Loose lips · steady air",
    how: ["Let your lips flutter like a motorboat.", "Add your voice and keep the air steady.", "Tricky? Lift your cheeks with your fingertips."],
    why: "A half-closed mouth sends pressure back so the folds vibrate with less effort.",
  },
  straw: {
    type: "straw",
    title: "Straw phonation",
    shortTitle: "Straw",
    hint: "Steady bubbles · soft ooo",
    how: ["Hum softly through a straw, into a little water if you have some.", "Keep the bubbles even.", "No straw? Hum through small, rounded lips."],
    why: "Straw work has strong evidence for lowering the effort needed to start the voice.",
  },
  glide: {
    type: "glide",
    title: "Pitch glides",
    shortTitle: "Glide",
    hint: "Slide up and down · stay easy",
    how: ["Slide your voice up, then back down, on an easy ooo.", "Then take five easy steps up and back.", "Stay inside your comfortable range."],
    why: "Gentle range work stretches the vocal folds before you ask more of them.",
  },
  speak: {
    type: "speak",
    title: "Speak your scene",
    shortTitle: "Speak",
    hint: "Stand tall · breath, not push",
    how: ["Stand tall, shoulders down.", "Breathe in, then say each line aloud at a calm pace.", "Send the sound to the back of the room with breath, not with your throat."],
    why: "Finishing with real speech carries the easy, warmed-up voice into what you are about to do.",
  },
  cool_down: {
    type: "cool_down",
    title: "Cool down",
    shortTitle: "Cool",
    hint: "Quiet hum · let it settle",
    how: ["A quiet, low, easy hum.", "Let each one be softer than the last.", "Afterwards, sip some water."],
    why: "A soft hum lets the voice settle after work. Whispering is not rest.",
  },
};

const exercisesZh = {
  breathe: {
    type: "breathe",
    title: "放松与呼吸",
    shortTitle: "呼吸",
    hint: "肋骨打开 · 长而稳的嘶声",
    how: ["肩膀向后转动，下巴自然放松。", "用鼻子吸气：肋骨向两侧打开，肩膀放低。", "用长而均匀的嘶声呼气。尽量保持肋骨打开。"],
    why: "嗓音靠稳定的呼出气流，而不是猛吸一口气。",
  },
  hum: {
    type: "hum",
    title: "轻柔哼鸣",
    shortTitle: "哼鸣",
    hint: "嘴唇合上 · 轻松哼鸣",
    how: ["嘴唇合上，牙齿稍微分开。", "跟着示范轻松地哼鸣。", "感受嘴唇和鼻子的轻微震动。"],
    why: "哼鸣几乎不给声带加压，就能唤醒共鸣。",
  },
  trill: {
    type: "trill",
    title: "唇颤音",
    shortTitle: "唇颤",
    hint: "嘴唇放松 · 气流平稳",
    how: ["让嘴唇像小马达一样颤动。", "加上声音，保持气流平稳。", "不好做？用指尖轻轻托起脸颊。"],
    why: "半闭合的口型把气压送回声带，让振动更省力。",
  },
  straw: {
    type: "straw",
    title: "吸管发声",
    shortTitle: "吸管",
    hint: "气泡均匀 · 轻柔呜音",
    how: ["轻轻通过吸管哼鸣，有水更好。", "保持气泡均匀。", "没有吸管？用小小的圆唇哼鸣。"],
    why: "吸管练习在降低起声用力方面证据最强。",
  },
  glide: {
    type: "glide",
    title: "音高滑音",
    shortTitle: "滑音",
    hint: "上下滑动 · 保持轻松",
    how: ["用轻松的呜音，把声音滑上去再滑下来。", "然后轻松向上五步再下来。", "待在舒适音域。不要硬撑两端。"],
    why: "温和的音域练习在更高要求之前先舒展声带。",
  },
  speak: {
    type: "speak",
    title: "说出你的场景",
    shortTitle: "说话",
    hint: "站直 · 用气息，别硬推",
    how: ["站直，肩膀下沉。", "吸气，然后以平静节奏大声说出每一句。", "用气息把声音送到房间后排，不要用喉咙硬推。"],
    why: "以真实话语收尾，把热身后的轻松嗓音带入接下来要做的事。",
  },
  cool_down: {
    type: "cool_down",
    title: "放松收尾",
    shortTitle: "收尾",
    hint: "轻哼 · 让嗓子安定",
    how: ["轻轻、低而轻松地哼鸣。", "一次比一次更轻。", "之后喝一点水。"],
    why: "轻柔哼鸣让嗓子在用功后安定下来。耳语不是休息。",
  },
};

const exercisesYue = {
  breathe: {
    type: "breathe",
    title: "放鬆同呼吸",
    shortTitle: "呼吸",
    hint: "肋骨打開 · 長而穩嘅嘶聲",
    how: ["膊頭向後轉，下巴自然放鬆。", "用鼻吸氣：肋骨向兩邊打開，膊頭放低。", "用長而均勻嘅嘶聲呼氣。盡量保持肋骨打開。"],
    why: "聲線靠穩定嘅呼出氣流，唔係猛吸一口氣。",
  },
  hum: {
    type: "hum",
    title: "輕柔哼鳴",
    shortTitle: "哼鳴",
    hint: "嘴唇合埋 · 輕鬆哼鳴",
    how: ["嘴唇合埋，牙齒稍微分開。", "跟住示範輕鬆咁哼鳴。", "感受嘴唇同鼻嘅輕微震動。"],
    why: "哼鳴幾乎唔畀聲帶加壓，就能喚醒共鳴。",
  },
  trill: {
    type: "trill",
    title: "唇顫音",
    shortTitle: "唇顫",
    hint: "嘴唇放鬆 · 氣流平穩",
    how: ["等嘴唇好似摩打噉震。", "加埋聲，保持氣流平穩。", "難做？用指尖輕輕托高面頰。"],
    why: "半閉合嘅口型將氣壓送返聲帶，令振動更慳力。",
  },
  straw: {
    type: "straw",
    title: "飲管發聲",
    shortTitle: "飲管",
    hint: "氣泡均勻 · 輕柔嗚音",
    how: ["輕輕通過飲管哼鳴，有水更好。", "保持氣泡均勻。", "冇飲管？用細細圓圓嘅嘴唇哼鳴。"],
    why: "飲管練習喺降低起聲用力方面證據最強。",
  },
  glide: {
    type: "glide",
    title: "音高滑音",
    shortTitle: "滑音",
    hint: "上下滑動 · 保持輕鬆",
    how: ["用輕鬆嘅嗚音，將聲音滑上去再滑落嚟。", "然後輕鬆向上五步再落嚟。", "留喺舒適音域。唔好硬撐兩端。"],
    why: "溫和嘅音域練習喺更高要求之前先舒展聲帶。",
  },
  speak: {
    type: "speak",
    title: "講出你嘅場景",
    shortTitle: "說話",
    hint: "企直 · 用氣息，唔好硬推",
    how: ["企直，膊頭下沉。", "吸氣，然後以平靜節奏大聲講出每一句。", "用氣息將聲音送到房後排，唔好用喉嚨硬推。"],
    why: "以真實說話收尾，將熱身後嘅輕鬆聲線帶入跟住要做嘅事。",
  },
  cool_down: {
    type: "cool_down",
    title: "放鬆收尾",
    shortTitle: "收尾",
    hint: "輕哼 · 等聲線安定",
    how: ["輕輕、低而輕鬆咁哼鳴。", "一次比一次更輕。", "之後飲啲水。"],
    why: "輕柔哼鳴等聲線喺用功後安定落嚟。耳語唔係休息。",
  },
};

const careTips = {
  en: [
    "Easy effort only. If it hurts or feels scratchy, stop and rest.",
    "Whispering is not rest. Use a soft, easy voice instead.",
    "Hoarse for more than two weeks? See an ENT doctor.",
    "Sip water through the day. A moist voice works with less effort.",
    "Need to clear your throat? Try a sip of water or a swallow.",
    "Take voice breaks between classes, calls or sessions.",
  ],
  zh: [
    "请保持轻松。如果疼痛或不适，就停下休息。",
    "耳语不是休息。请用轻柔自然的嗓音。",
    "嘶哑超过两周？请看耳鼻喉科医生。",
    "白天多喝水。湿润的嗓子更省力。",
    "想清嗓？试试喝口水或吞咽。",
    "课间、通话或会议之间给嗓子休息。",
  ],
  yue: [
    "請保持輕鬆。如果痛或者唔舒服，就停低休息。",
    "耳語唔係休息。請用輕柔自然嘅聲線。",
    "沙啞超過兩星期？請睇耳鼻喉科醫生。",
    "日頭多飲水。濕潤嘅聲線更慳力。",
    "想清喉？試吓飲口水或者吞嚥。",
    "堂與堂、通話或者會議之間畀聲線休息。",
  ],
};

export const PALETTES = {
  breathe: { top: "#2F7FF2", bottom: "#7CCBFF", accent: "#FFE27A", deep: "#1F5FC4" },
  hum: { top: "#FF8A2A", bottom: "#FFCB52", accent: "#FFFFFF", deep: "#C25A00" },
  trill: { top: "#F2466E", bottom: "#FF9B7A", accent: "#FFE27A", deep: "#C0264C" },
  straw: { top: "#0B9A9F", bottom: "#5BE0C4", accent: "#FFE27A", deep: "#07757A" },
  glide: { top: "#5B3DF0", bottom: "#B190FF", accent: "#FFD76B", deep: "#4326C4" },
  speak: { top: "#12996A", bottom: "#8ADB6A", accent: "#FFE27A", deep: "#0B7550" },
  cool_down: { top: "#1D1F6B", bottom: "#6B5BD0", accent: "#FFE9A8", deep: "#1D1F6B" },
};

export function scenarios(lang) {
  if (lang === "zh") return scenariosZh;
  if (lang === "yue") return scenariosYue;
  return scenariosEn;
}

export function scenario(lang, id) {
  return scenarios(lang).find((s) => s.id === id) || scenarios(lang)[0];
}

export function exercises(lang) {
  if (lang === "zh") return exercisesZh;
  if (lang === "yue") return exercisesYue;
  return exercisesEn;
}

export function exercise(lang, type) {
  return exercises(lang)[type];
}

export function tips(lang) {
  return careTips[lang] || careTips.en;
}

export function easyNote(lang) {
  if (lang === "zh") return "请保持轻松。如果感到疼痛或不适，就停下休息。";
  if (lang === "yue") return "請保持輕鬆。如果覺得痛或者唔舒服，就停低休息。";
  return "Easy effort only. If anything feels sore or scratchy, stop and rest.";
}

export const ui = {
  homeTagline: { en: "A short, easy warm-up before you use your voice.", zh: "用嗓前的一段短而轻松的热身。", yue: "用聲前嘅一段短而輕鬆熱身。" },
  yourScene: { en: "Your scene", zh: "你的场景", yue: "你嘅場景" },
  howLong: { en: "How long", zh: "时长", yue: "時長" },
  todaysWarmup: { en: "Today's warm-up", zh: "今日热身", yue: "今日熱身" },
  startWarmup: { en: (m) => `Start warm-up · ${m} min`, zh: (m) => `开始热身 · ${m} 分钟`, yue: (m) => `開始熱身 · ${m} 分鐘` },
  language: { en: "Language", zh: "语言", yue: "語言" },
  paused: { en: "Paused", zh: "已暂停", yue: "已暫停" },
  pause: { en: "Pause", zh: "暂停", yue: "暫停" },
  resume: { en: "Resume", zh: "继续", yue: "繼續" },
  done: { en: "Done", zh: "完成", yue: "完成" },
  allWarmedUp: { en: "All warmed up", zh: "热身完成", yue: "熱身完成" },
  youreReady: { en: "You're ready!", zh: "准备好了！", yue: "準備好喇！" },
  leftSeconds: {
    en: (i, t, s) => `${i}/${t} · ${s}s left`,
    zh: (i, t, s) => `${i}/${t} · 剩余 ${s} 秒`,
    yue: (i, t, s) => `${i}/${t} · 剩餘 ${s} 秒`,
  },
  standTall: { en: "Stand tall", zh: "站直", yue: "企直" },
  shouldersDown: { en: "Shoulders down", zh: "肩膀下沉", yue: "膊頭下沉" },
  breathNotPush: { en: "Breath, not push", zh: "用气息，别硬推", yue: "用氣息，唔好硬推" },
  getReady: { en: "Get ready", zh: "准备", yue: "準備" },
  breatheIn: { en: "Breathe in", zh: "吸气", yue: "吸氣" },
  sayItOutLoud: { en: "Say it out loud", zh: "大声说出来", yue: "大聲講出嚟" },
  itCarried: { en: "It carried!", zh: "送到了！", yue: "送到喇！" },
  lineOf: { en: (n, t) => `${n} of ${t}`, zh: (n, t) => `${n} / ${t}`, yue: (n, t) => `${n} / ${t}` },
  againSlower: {
    en: (n, t) => `Again, slower · ${n} of ${t}`,
    zh: (n, t) => `再来，稍慢 · ${n} / ${t}`,
    yue: (n, t) => `再嚟，慢啲 · ${n} / ${t}`,
  },
  follow: { en: "Follow", zh: "跟着做", yue: "跟住做" },
  skip: { en: "Skip", zh: "跳过", yue: "跳過" },
  back: { en: "Back", zh: "返回", yue: "返回" },
  home: { en: "Home", zh: "主页", yue: "主頁" },
  mute: { en: "Mute", zh: "静音", yue: "靜音" },
  unmute: { en: "Sound on", zh: "开声音", yue: "開聲音" },
  exit: { en: "Exit", zh: "退出", yue: "退出" },
  warmVoice: { en: "VoiceWarm", zh: "VoiceWarm", yue: "VoiceWarm" },
  pickerTitle: "Choose your language",
  pickerSubtitle: "Coach cues and exercise text will use this language.",
  continue: { en: "Continue", zh: "继续", yue: "繼續" },
  tipLabel: { en: "Voice care", zh: "嗓音护理", yue: "聲線護理" },
};

export function t(map, lang, ...args) {
  const v = map[lang] ?? map.en;
  return typeof v === "function" ? v(...args) : v;
}
