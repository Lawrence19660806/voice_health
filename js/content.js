/**
 * Localized catalogues mirrored from VoiceWarm Android (RoutineCatalog / LocalizedCatalog / UiCopy).
 * Mandarin and Hong Kong Cantonese use natural, idiomatic vocal-coaching phrasing.
 */
export const LANGS = [
  { code: "en", suffix: "", displayName: "English", nativeName: "English", subtitle: "English voice coach & interface" },
  { code: "zh", suffix: "_zh", displayName: "Mandarin", nativeName: "普通话", subtitle: "普通话语音引导与中文界面" },
  { code: "yue", suffix: "_yue", displayName: "Cantonese", nativeName: "廣東話", subtitle: "香港廣東話語音引導同繁體介面" },
];

export const SESSION_LENGTHS = [
  { id: "quick", minutes: 3, label: { en: "Quick", zh: "快速", yue: "快速" } },
  { id: "standard", minutes: 5, label: { en: "Standard", zh: "标准", yue: "標準" } },
  { id: "deep", minutes: 10, label: { en: "Deep", zh: "完整", yue: "完整" } },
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
    target: "教室后排",
    lines: [
      "同学们早上好，我们开始上课吧。",
      "请大家把注意力转到前面来。",
      "今天我们要一起学一点新内容。",
    ],
    tip: "想吸引学生注意，可以用拍手、摇铃或开关灯，别靠大声喊。课间记得喝点温水。",
  },
  {
    id: "lawyer",
    title: "律师",
    target: "法庭后排",
    lines: [
      "审判长，请允许我发言。",
      "尊敬的法官，请听我陈述要点。",
      "各位合议庭成员，感谢您的聆听。",
    ],
    tip: "语速比平时稍微放慢一点，让气息把声音稳稳送出去，别靠喉咙发力。",
  },
  {
    id: "presenter",
    title: "演讲者",
    target: "最后一排",
    lines: [
      "谢谢大家来听今天的分享。",
      "我们正式开始吧。",
      "这个问题提得非常好。",
    ],
    tip: "上台前先试好麦克风，就不用硬抬音量。遇到停顿换口气，手边备一杯温水。",
  },
  {
    id: "singer",
    title: "歌手",
    target: "大厅后排",
    lines: [
      "咪，咩，妈，摸，木。",
      "一，二，三，四，五。",
      "我准备好开唱了。",
    ],
    tip: "整个开嗓过程都要保持轻松，高音和低音两端千万别硬挤。",
  },
  {
    id: "all_day",
    title: "全天用嗓",
    target: "话筒另一端",
    lines: [
      "让您久等了，请问有什么可以帮您？",
      "好的，我马上帮您查一下。",
      "请问还有其他需要帮忙的吗？",
    ],
    tip: "每讲一小时就让嗓子歇两分钟；尽量用耳麦通话，不要不自觉地拔高音量。",
  },
];

const scenariosYue = [
  {
    id: "teacher",
    title: "教師",
    target: "課室後排",
    lines: [
      "各位同學早晨，我哋開始上堂啦。",
      "唔該大家望住前面。",
      "今日我哋會學啲新嘢。",
    ],
    tip: "想叫同學留心，可以拍手、搖鈴或者閃吓燈，唔好靠大聲叫。落堂記住飲啖水。",
  },
  {
    id: "lawyer",
    title: "律師",
    target: "法庭後排",
    lines: [
      "法官閣下，請准許我發言。",
      "多謝法官閣下，容許我簡短陳詞。",
      "各位陪審員，多謝你哋專心聆聽。",
    ],
    tip: "講得比平時慢少少，等氣息托住把聲送出去，唔好用喉嚨死谷。",
  },
  {
    id: "presenter",
    title: "演講者",
    target: "最後一排",
    lines: [
      "多謝大家今日嚟到。",
      "我哋而家正式開始啦。",
      "呢個問題問得好好。",
    ],
    tip: "開講前記住試好支咪，咁就唔使夾硬大聲。講到停頓位記得換氣，準備定杯水。",
  },
  {
    id: "singer",
    title: "歌手",
    target: "大廳後排",
    lines: [
      "咪，咩，媽，摸，木。",
      "一，二，三，四，五。",
      "我準備好唱歌喇。",
    ],
    tip: "成個開聲過程記住放輕鬆，高音低音都唔好夾硬逼出嚟。",
  },
  {
    id: "all_day",
    title: "全日用聲",
    target: "電話另一邊",
    lines: [
      "唔好意思要你久等，請問有咩幫到你？",
      "好，等我即刻幫你查一查。",
      "請問仲有冇其他嘢可以幫到你？",
    ],
    tip: "每講一個鐘畀把聲唞兩分鐘，盡量用耳機講電話，唔好唔覺意越講越大聲。",
  },
];

const exercisesEn = {
  breathe: {
    type: "breathe",
    title: "Release & breathe",
    shortTitle: "Breath",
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
    shortTitle: "Rest",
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
    hint: "肋骨打开 · 稳稳呼出「嘶」音",
    how: [
      "肩膀慢慢向后绕圈，自然垂下，下巴也松开。",
      "用鼻子吸气：感觉肋骨往两侧打开，肩膀保持放低。",
      "轻轻发一声长而稳的「嘶」音呼气，尽量稳住肋骨不马上塌下来。",
    ],
    why: "发声靠的是平稳呼出的气流，而不是猛吸一大口气。这一步先帮气息稳下来。",
  },
  hum: {
    type: "hum",
    title: "轻柔哼鸣",
    shortTitle: "哼鸣",
    hint: "嘴唇轻闭 · 轻松哼出来",
    how: [
      "嘴唇轻轻闭上，上下牙齿稍微留一点缝。",
      "跟着示范轻松地哼出「嗯」的声音。",
      "感受嘴唇和鼻梁一带轻微的酥麻震动。",
    ],
    why: "轻柔哼鸣几乎不给声带增加负担，却能很快把面部共鸣唤醒。",
  },
  trill: {
    type: "trill",
    title: "唇颤音",
    shortTitle: "唇颤",
    hint: "嘴唇放软 · 气流平稳不断",
    how: [
      "放松双唇，吹气让嘴唇像小马达一样轻快颤动。",
      "稳住气流，轻轻带上声音跟着示范滑动。",
      "一时颤不起来？用指尖轻轻托起两边脸颊试试。",
    ],
    why: "半闭合的口型会产生柔和的回压，帮声带更省力地振动起来。",
  },
  straw: {
    type: "straw",
    title: "吸管发声",
    shortTitle: "吸管",
    hint: "气泡均匀 · 轻柔发「呜」",
    how: [
      "含住吸管轻轻哼鸣，如果插在半杯水里效果更好。",
      "尽量让水面的气泡均匀稳定——气泡稳，气息就稳。",
      "手边没有吸管？噘起小小的圆嘴轻轻哼也一样有效。",
    ],
    why: "吸管发声是目前研究证据最充分的护嗓开嗓法，能明显降低发声用力感。",
  },
  glide: {
    type: "glide",
    title: "轻柔滑音",
    shortTitle: "滑音",
    hint: "上下滑动 · 留在舒适音域",
    how: [
      "用轻松的「呜」音，把声音平滑地滑上去，再落下来。",
      "接着做五步音阶，轻松往上走再落回来。",
      "全程留在自己舒服的音域里，高低音两端都别硬撑。",
    ],
    why: "柔和的滑音就像给声带做拉伸，在正式用嗓前让它更灵活有弹性。",
  },
  speak: {
    type: "speak",
    title: "实景开口",
    shortTitle: "开口",
    hint: "站直放低肩 · 用气息别硬喊",
    how: [
      "站直身体，肩膀自然下沉。",
      "先吸一口气，再用平稳从容的语速把每一句说出来。",
      "想象用气息把声音送到教室或房间后排，而不是用喉咙硬挤。",
    ],
    why: "用真实工作场景的句子收尾，才能把刚练好的轻松状态带进接下来的表达里。",
  },
  cool_down: {
    type: "cool_down",
    title: "声带放松",
    shortTitle: "放松",
    hint: "轻柔低哼 · 让嗓子静下来",
    how: [
      "发出很轻、偏低、不费力的哼鸣。",
      "一次比一次更轻柔，让声带慢慢收松。",
      "结束后喝几口温水，让喉咙保持湿润。",
    ],
    why: "用嗓后的轻柔低哼能帮声带舒缓疲劳。记住，说悄悄话其实更费嗓子，不算休息。",
  },
};

const exercisesYue = {
  breathe: {
    type: "breathe",
    title: "放鬆同呼吸",
    shortTitle: "呼吸",
    hint: "肋骨打開 · 長而穩呼出「嘶」聲",
    how: [
      "膊頭慢慢向後打圈再放低，下巴同牙關自然放鬆。",
      "用鼻慢慢吸氣：感覺肋骨向兩邊撐開，膊頭唔好聳高。",
      "輕輕發出長而平穩嘅「嘶」聲呼氣，盡量保持肋骨撐開。",
    ],
    why: "講嘢靠嘅係穩定呼出嘅氣流，而唔係猛吸一大啖氣。呢一步先將道氣穩住。",
  },
  hum: {
    type: "hum",
    title: "輕柔哼鳴",
    shortTitle: "哼鳴",
    hint: "嘴唇合埋 · 輕鬆哼出聲",
    how: [
      "嘴唇輕輕合埋，上下牙齒留少少罅。",
      "跟住示範輕鬆咁哼出聲，唔好用力逼。",
      "留意嘴唇同鼻樑附近係咪有輕微嘅震動感。",
    ],
    why: "輕輕哼鳴幾乎唔會令聲帶受壓，但好快就可以喚醒面部共鳴。",
  },
  trill: {
    type: "trill",
    title: "唇顫音",
    shortTitle: "唇顫",
    hint: "嘴唇放軟 · 氣流平穩唔斷",
    how: [
      "嘴唇完全放鬆，吹氣令嘴唇好似摩打咁震。",
      "穩住道氣，輕輕加把聲落去跟住示範做。",
      "震唔到？試吓用手指輕輕托高兩邊面頰。",
    ],
    why: "半合起嘅口型會帶嚟柔和嘅回壓，幫聲帶更慳力咁振動。",
  },
  straw: {
    type: "straw",
    title: "飲管發聲",
    shortTitle: "飲管",
    hint: "氣泡均勻 · 輕柔發「嗚」",
    how: [
      "含住飲管輕輕哼，如果插落少少水度吹效果仲好。",
      "留意水面嘅氣泡，保持均勻穩定——氣泡穩，道氣就穩。",
      "手頭冇飲管？嘴仔嘟圓輕輕哼一樣得。",
    ],
    why: "飲管發聲係目前研究證據最強嘅開聲練習，可以明顯減低發聲嘅費力感。",
  },
  glide: {
    type: "glide",
    title: "輕柔滑音",
    shortTitle: "滑音",
    hint: "上下滑動 · 留喺舒適音域",
    how: [
      "用輕鬆嘅「嗚」音，將把聲順滑咁滑上去再落返嚟。",
      "跟住做五步音階，輕鬆上五步再落返嚟。",
      "全程留喺自己舒服嘅音域，高音低音都唔好夾硬撐。",
    ],
    why: "溫和嘅滑音就好似幫聲帶做拉筋，等佢喺正式用聲之前更加靈活有彈性。",
  },
  speak: {
    type: "speak",
    title: "實景開聲",
    shortTitle: "開聲",
    hint: "企直放低膊頭 · 用氣唔好硬谷",
    how: [
      "企直個人，膊頭自然放低。",
      "先吸一口氣，再用平靜從容嘅節奏講出每一句。",
      "想像用氣息將把聲自然送到後排，唔好用喉嚨夾硬推。",
    ],
    why: "用真實場合嘅對白收尾，幫你將啱啱練好嘅輕鬆狀態帶入之後要講嘅嘢。",
  },
  cool_down: {
    type: "cool_down",
    title: "聲帶放鬆",
    shortTitle: "放鬆",
    hint: "輕柔低哼 · 等聲帶慢慢靜落嚟",
    how: [
      "輕輕、低低哋咁哼幾下，完全唔好用力。",
      "一次比一次更輕柔，等把聲慢慢鬆落嚟。",
      "完咗記住飲幾啖暖水潤一潤喉。",
    ],
    why: "用完聲輕輕低哼可以幫聲帶紓緩疲勞。記住，用氣聲細細聲講嘢唔係休息嚟㗎。",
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
    "全程放轻松。要是喉咙发痛或发干发痒，立刻停下休息。",
    "说悄悄话其实更费嗓子，不算休息；不如用柔和、轻松的轻声。",
    "声音嘶哑超过两周，请及时去看耳鼻喉科医生。",
    "平时少量多次喝温水，喉咙湿润了，说话会省力很多。",
    "总想清嗓子？试试喝口水，或者轻轻咽一下口水。",
    "课间、通话或开会间隙，记得给嗓子留两分钟安静休息。",
  ],
  yue: [
    "全程放輕鬆。如果覺得喉嚨痛或者痕，即刻停低唞吓。",
    "用氣聲細細聲講嘢其實仲傷聲，唔係休息；改用輕柔自然嘅聲量會好啲。",
    "聲沙超過兩個禮拜？記住去睇耳鼻喉科醫生。",
    "平時記住多飲水，喉嚨夠滋潤，講嘢會慳力好多。",
    "成日想清喉嚨？試吓飲啖水，或者輕輕吞一吞口水。",
    "落堂、講完電話或者開完會，記住畀把聲唞一唞。",
  ],
};

/** Deep 3-stop luminous studio worlds matching Android Color.kt */
export const PALETTES = {
  breathe: { top: "#0C2236", mid: "#184966", bottom: "#2F7D94", accent: "#F8D878", glow: "#69D4EA", deep: "#1B5B7D" },
  hum: { top: "#2C1616", mid: "#6E2F26", bottom: "#C46F3D", accent: "#FFE599", glow: "#FFA55C", deep: "#B34C24" },
  trill: { top: "#2B1222", mid: "#702443", bottom: "#C45B64", accent: "#FFE09E", glow: "#FF8AA0", deep: "#A82C54" },
  straw: { top: "#09232C", mid: "#114F5C", bottom: "#278D8B", accent: "#FAE28B", glow: "#73F0E4", deep: "#0E6C73" },
  glide: { top: "#151233", mid: "#332775", bottom: "#6855B8", accent: "#FCD97B", glow: "#B59CFF", deep: "#4734A6" },
  speak: { top: "#0B241E", mid: "#174F41", bottom: "#36856A", accent: "#F8DF8A", glow: "#7EE6B5", deep: "#146B53" },
  cool_down: { top: "#0B0F26", mid: "#1C214D", bottom: "#3E3F7D", accent: "#F7E4B0", glow: "#9EA8FF", deep: "#2B2E6E" },
  complete: { top: "#231830", mid: "#7B353B", bottom: "#D97D48", accent: "#FFE59E", glow: "#FFB26B", deep: "#B94022" },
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
  if (lang === "zh") return "全程放轻松，不要硬撑。要是喉咙发痛或发痒，就停下来歇一歇。";
  if (lang === "yue") return "全程放輕鬆，唔好夾硬撐。如果覺得喉嚨痛或者痕，即刻停低唞吓。";
  return "Easy effort only. If anything feels sore or scratchy, stop and rest.";
}

export const ui = {
  homeTagline: {
    en: "A calm, guided warm-up before you use your voice.",
    zh: "开口前，用几分钟轻松开嗓。",
    yue: "用聲前，幾分鐘輕鬆開聲。",
  },
  yourScene: { en: "Your scene", zh: "用嗓场景", yue: "用聲場合" },
  howLong: { en: "Session length", zh: "练习时长", yue: "練習時長" },
  todaysWarmup: { en: "Warm-up sequence", zh: "本次热身流程", yue: "今次開聲步驟" },
  startWarmup: {
    en: (m) => `Begin warm-up · ${m} min`,
    zh: (m) => `开始开嗓 · ${m} 分钟`,
    yue: (m) => `開始開聲 · ${m} 分鐘`,
  },
  minutesUnit: {
    en: (m) => `${m} min`,
    zh: (m) => `${m} 分钟`,
    yue: (m) => `${m} 分鐘`,
  },
  language: { en: "Language", zh: "语言", yue: "語言" },
  paused: { en: "Paused", zh: "已暂停", yue: "已暫停" },
  pause: { en: "Pause", zh: "暂停", yue: "暫停" },
  resume: { en: "Resume", zh: "继续", yue: "繼續" },
  done: { en: "Done", zh: "完成", yue: "完成" },
  allWarmedUp: { en: "All warmed up", zh: "开嗓完成", yue: "開聲完成" },
  youreReady: { en: "Your voice is ready", zh: "声音准备好了", yue: "把聲準備好喇" },
  leftSeconds: {
    en: (i, tot, s) => `${i}/${tot} · ${s}s left`,
    zh: (i, tot, s) => `第 ${i}/${tot} 步 · 剩 ${s} 秒`,
    yue: (i, tot, s) => `第 ${i}/${tot} 步 · 剩 ${s} 秒`,
  },
  standTall: { en: "Stand tall", zh: "站直放松", yue: "企直放鬆" },
  shouldersDown: { en: "Shoulders down", zh: "肩膀放低", yue: "膊頭放低" },
  breathNotPush: { en: "Breath, not push", zh: "用气息，别硬喊", yue: "用氣，唔好硬谷" },
  getReady: { en: "Get ready", zh: "准备", yue: "準備" },
  breatheIn: { en: "Breathe in", zh: "慢慢吸气", yue: "慢慢吸氣" },
  sssOut: { en: "Sss… out", zh: "「嘶——」呼气", yue: "「嘶——」呼氣" },
  ribsWiden: { en: "Ribs widen", zh: "肋骨打开", yue: "肋骨撐開" },
  ribsStayOpen: { en: "Ribs stay open", zh: "肋骨撑住", yue: "肋骨保持撐開" },
  diaphragmDrops: { en: "Diaphragm drops", zh: "横膈膜下降", yue: "橫膈膜落低" },
  longSteadySss: { en: "Long, steady sss", zh: "长而稳的「嘶」音", yue: "長而穩「嘶」聲" },
  releaseShoulders: { en: "Roll shoulders back", zh: "双肩向后绕圈", yue: "膊頭向後打圈" },
  loosenJaw: { en: "Unclench jaw", zh: "放松下巴", yue: "牙關放鬆" },
  sayItOutLoud: { en: "Say it out loud", zh: "开口说出来", yue: "開口講出嚟" },
  itCarried: { en: "It carried!", zh: "送到了！", yue: "送到喇！" },
  lineOf: { en: (n, tot) => `${n} of ${tot}`, zh: (n, tot) => `${n} / ${tot}`, yue: (n, tot) => `${n} / ${tot}` },
  againSlower: {
    en: (n, tot) => `Again, slower · ${n} of ${tot}`,
    zh: (n, tot) => `再来一遍，慢一点 · ${n} / ${tot}`,
    yue: (n, tot) => `再嚟一次，慢少少 · ${n} / ${tot}`,
  },
  follow: { en: "Follow", zh: "跟着做", yue: "跟住做" },
  lovely: { en: "Lovely", zh: "很好", yue: "好好" },
  humUnit: { en: "Hum", zh: "轻哼", yue: "輕哼" },
  trillUnit: { en: "Trill", zh: "唇颤", yue: "唇顫" },
  throughTheStraw: { en: "Through the straw", zh: "吸管轻哼", yue: "飲管輕哼" },
  glideUnit: { en: "Glide", zh: "滑音", yue: "滑音" },
  fiveSteps: { en: "Five steps", zh: "五步音阶", yue: "五步音階" },
  skip: { en: "Skip", zh: "跳过", yue: "跳過" },
  back: { en: "Back", zh: "返回", yue: "返回" },
  home: { en: "Done", zh: "完成", yue: "完成" },
  mute: { en: "Mute", zh: "静音", yue: "靜音" },
  unmute: { en: "Sound on", zh: "开启声音", yue: "開啟聲音" },
  exit: { en: "Exit", zh: "退出", yue: "退出" },
  exitConfirm: { en: "End this warm-up?", zh: "结束本次开嗓吗？", yue: "結束今次開聲？" },
  warmVoice: { en: "VoiceWarm", zh: "VoiceWarm", yue: "VoiceWarm" },
  pickerTitle: "Choose your language",
  pickerSubtitle: "选择语言 · 選擇語言",
  continue: { en: "Continue", zh: "继续", yue: "繼續" },
  tipLabel: { en: "Voice care", zh: "护嗓小贴士", yue: "護聲小貼士" },
  loadingAudio: { en: "Preparing studio audio…", zh: "正在准备语音……", yue: "準備緊語音……" },
};

export function t(map, lang, ...args) {
  const v = map[lang] ?? map.en;
  return typeof v === "function" ? v(...args) : v;
}
