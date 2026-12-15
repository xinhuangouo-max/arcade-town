// ============================================================================
// 櫻花村學園物語 - CSV 題庫隨機抽題 × 提示小幫手精靈 × 四大試煉 × 四階段魔王
// 適用對象：11～14 歲（國小高年級至國中二年級）跨領域素養學習
// ============================================================================

// === 0. CSV 題庫載入與備援題庫系統 ===
let rawCsvLines = [];
let questionBank = [];

const FALLBACK_QUESTIONS = [
  { question: "日本傳統點心「三色糰子」通常不包含哪一種顏色？", options: ["A. 櫻花粉紅", "B. 純潔雪白", "C. 艾草綠色", "D. 靛青藍色"], answer: 3, hint: "想想春天櫻花、白雪與嫩綠新芽的三種代表色彩喔！" },
  { question: "「謝謝」的日文平假名正確寫法是哪一個？", options: ["A. ありがとう", "B. さようなら", "C. おはよう", "D. すみません"], answer: 0, hint: "「ありがとう (Arigatou)」是表達感謝，「さようなら」是再見喔！" },
  { question: "在 p5.js 程式設計中，每秒重複執行畫面更新的是哪一個函式？", options: ["A. setup()", "B. draw()", "C. preload()", "D. mousePressed()"], answer: 1, hint: "setup() 只會在開場執行一次，負責持續「畫出」每一幀動畫的是 draw()！" },
  { question: "下列哪一項習慣最有助於保護眼睛與維持學習專注力？", options: ["A. 關燈在被窩滑手機", "B. 每用眼30分鐘休息10分鐘", "C. 連續打電動4小時不休息", "D. 把螢幕亮度調到最高"], answer: 1, hint: "遵守「3010護眼法則」，讓眼睛定時看遠方放鬆最有幫助！" },
  { question: "下列哪一種日常行為最能減少碳足跡、愛護地球？", options: ["A. 每天獨自開車上下學", "B. 自備環保杯與環保餐具", "C. 購買過度塑膠包裝的商品", "D. 隨手丟棄可回收紙張"], answer: 1, hint: "減少使用一次性免洗餐具與塑膠杯，就能大幅降低垃圾與碳排放！" },
  { question: "收到來路不明的「恭喜中獎」簡訊連結時，應該怎麼做？", options: ["A. 立刻點擊並輸入銀行密碼", "B. 轉傳給所有同學一起領獎", "C. 保持警覺不點擊並直接刪除", "D. 打電話給陌生號碼詢問"], answer: 2, hint: "不明短網址常藏有釣魚詐騙陷阱，不點擊、不輸入個資最安全！" },
  { question: "1個草莓馬卡龍賣 15 金幣，買 4 個付 100 金幣應找回多少？", options: ["A. 30 金幣", "B. 40 金幣", "C. 50 金幣", "D. 60 金幣"], answer: 1, hint: "先算 15 × 4 = 60 金幣，再用 100 減去 60 就知道答案囉！" },
  { question: "純水在標準一大氣壓下，攝氏幾度會沸騰變成水蒸氣？", options: ["A. 50 度", "B. 80 度", "C. 100 度", "D. 150 度"], answer: 2, hint: "水在 0 度結冰，在 100 度達到沸點並開始劇烈汽化！" },
  { question: "成語「畫蛇添足」主要用來比喻什麼樣的行為？", options: ["A. 畫畫技巧非常高超", "B. 做了多餘的事反而弄巧成拙", "C. 做事非常有耐心", "D. 團隊合作無間"], answer: 1, hint: "蛇本來就沒有腳，替它加上腳反而多此一舉、失去原本的好處。" },
  { question: "三角形的三個內角加起來，總和一定是幾度？", options: ["A. 90 度", "B. 180 度", "C. 270 度", "D. 360 度"], answer: 1, hint: "無論是正三角形或直角三角形，內角和永遠等於半圓的角度（180度）！" },
  { question: "植物行「光合作用」製造養分時，必須吸收空氣中的哪種氣體？", options: ["A. 氧氣", "B. 氮氣", "C. 二氧化碳", "D. 氫氣"], answer: 2, hint: "植物會吸收我們呼出的二氧化碳，並在陽光下釋放出新鮮氧氣！" },
  { question: "密碼設定時，下列哪一種密碼組合最不容易被駭客猜中？", options: ["A. 12345678", "B. password", "C. 20120520", "D. Sakura#92!mK"], answer: 3, hint: "混合大小寫英文字母、數字與特殊符號的長密碼安全性最高！" }
];

function preload() {
  rawCsvLines = loadStrings(
    "data/questions.csv",
    () => {},
    () => { rawCsvLines = []; }
  );
}

function parseQuestionsFromCSV() {
  let parsed = [];
  if (rawCsvLines && rawCsvLines.length > 1) {
    for (let i = 1; i < rawCsvLines.length; i++) {
      let line = rawCsvLines[i].trim();
      if (!line) continue;
      let cols = line.split(",");
      if (cols.length >= 7) {
        let ansChar = cols[5].trim().toUpperCase();
        let ansIdx = ["A", "B", "C", "D"].indexOf(ansChar);
        if (ansIdx === -1) ansIdx = 0;
        parsed.push({
          question: cols[0].trim(),
          options: [
            `A. ${cols[1].trim()}`,
            `B. ${cols[2].trim()}`,
            `C. ${cols[3].trim()}`,
            `D. ${cols[4].trim()}`
          ],
          answer: ansIdx,
          hint: cols.slice(6).join(",").trim()
        });
      }
    }
  }
  questionBank = parsed.length >= 10 ? parsed : [...FALLBACK_QUESTIONS];
}

// === 1. 原創多風格晶片 BGM 與音效合成引擎 (零外部音檔依賴) ===
const AudioEngine = {
  ctx: null,
  bgmEnabled: true,
  sfxEnabled: true,
  volume: 0.35,
  currentTrack: "",
  stepIndex: 0,
  timerId: null,

  tracks: {
    lolita: {
      tempo: 260, wave: "sine", bassWave: "triangle",
      notes: [659.25, 783.99, 1046.5, 987.77, 783.99, 659.25, 587.33, 659.25, 880, 783.99, 659.25, 523.25],
      bass:  [261.63, 329.63, 392.00, 329.63, 220.00, 261.63, 349.23, 392.00]
    },
    knight: {
      tempo: 280, wave: "square", bassWave: "sawtooth",
      notes: [392.00, 523.25, 523.25, 659.25, 587.33, 523.25, 493.88, 523.25, 659.25, 783.99, 659.25, 523.25],
      bass:  [130.81, 196.00, 130.81, 196.00, 146.83, 196.00, 130.81, 196.00]
    },
    mage: {
      tempo: 310, wave: "triangle", bassWave: "sine",
      notes: [440.00, 523.25, 659.25, 830.61, 987.77, 830.61, 659.25, 523.25, 493.88, 587.33, 739.99, 880.00],
      bass:  [110.00, 164.81, 130.81, 196.00, 123.47, 185.00, 110.00, 164.81]
    },
    healer: {
      tempo: 380, wave: "sine", bassWave: "sine",
      notes: [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880.00, 698.46, 523.25, 587.33, 659.25, 523.25],
      bass:  [130.81, 196.00, 174.61, 220.00, 146.83, 220.00, 130.81, 196.00]
    },
    archer: {
      tempo: 250, wave: "triangle", bassWave: "triangle",
      notes: [587.33, 659.25, 880.00, 987.77, 1174.66, 987.77, 880.00, 659.25, 587.33, 440.00, 587.33, 659.25],
      bass:  [146.83, 220.00, 196.00, 220.00, 146.83, 220.00, 164.81, 220.00]
    },
    thief: {
      tempo: 220, wave: "square", bassWave: "triangle",
      notes: [329.63, 392.00, 493.88, 523.25, 493.88, 392.00, 369.99, 329.63, 493.88, 587.33, 659.25, 493.88],
      bass:  [82.41, 123.47, 98.00, 123.47, 82.41, 123.47, 92.50, 123.47]
    },
    princess: {
      tempo: 300, wave: "sine", bassWave: "triangle",
      notes: [783.99, 659.25, 523.25, 880.00, 783.99, 659.25, 987.77, 880.00, 783.99, 1046.50, 987.77, 783.99],
      bass:  [261.63, 329.63, 392.00, 349.23, 440.00, 523.25, 392.00, 493.88]
    },
    alchemist: {
      tempo: 230, wave: "triangle", bassWave: "square",
      notes: [523.25, 622.25, 783.99, 622.25, 587.33, 739.99, 880.00, 739.99, 523.25, 783.99, 1046.50, 783.99],
      bass:  [130.81, 196.00, 146.83, 220.00, 130.81, 196.00, 155.56, 196.00]
    },
    boss: {
      tempo: 185, wave: "sawtooth", bassWave: "sawtooth",
      notes: [293.66, 311.13, 440.00, 466.16, 440.00, 349.23, 311.13, 293.66, 587.33, 554.37, 466.16, 440.00],
      bass:  [73.42, 73.42, 87.31, 77.78, 73.42, 73.42, 110.00, 77.78]
    }
  },

  init() {
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === "suspended") this.ctx.resume();
    } catch (e) {}
  },

  setTrack(trackName) {
    if (!this.tracks[trackName]) trackName = "lolita";
    if (this.currentTrack === trackName && this.timerId) return;
    this.currentTrack = trackName;
    this.stepIndex = 0;
    if (this.timerId) clearInterval(this.timerId);

    const tr = this.tracks[trackName];
    this.timerId = setInterval(() => {
      if (!this.bgmEnabled || this.volume <= 0.01) return;
      this.init();
      if (!this.ctx) return;
      const note = tr.notes[this.stepIndex % tr.notes.length];
      const bass = tr.bass[this.stepIndex % tr.bass.length];
      this.playNote(note, tr.wave, (tr.tempo / 1000) * 0.85, this.volume * 0.14);
      if (this.stepIndex % 2 === 0) {
        this.playNote(bass, tr.bassWave, (tr.tempo / 1000) * 1.4, this.volume * 0.12);
      }
      this.stepIndex++;
    }, tr.tempo);
  },

  playNote(freq, type, duration, vol) {
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(max(0.001, vol), t);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + duration);
    } catch (e) {}
  },

  sfx(freq, type, duration, delay = 0, volScale = 0.22) {
    if (!this.sfxEnabled || this.volume <= 0.01) return;
    this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(max(0.001, this.volume * volScale), t);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + duration);
    } catch (e) {}
  },

  click() { this.sfx(680, "square", 0.07); },
  step() { this.sfx(155, "triangle", 0.04, 0, 0.1); },
  door() { this.sfx(392, "triangle", 0.08, 0); this.sfx(523.25, "triangle", 0.12, 0.07); },
  jump() { this.sfx(320, "square", 0.08, 0); this.sfx(540, "square", 0.12, 0.06); },
  talk() { this.sfx(440, "square", 0.07, 0); this.sfx(587, "square", 0.09, 0.07); },
  hintSummon() {
    this.sfx(659.25, "sine", 0.10, 0, 0.26);
    this.sfx(880.00, "sine", 0.12, 0.07, 0.26);
    this.sfx(1318.5, "triangle", 0.22, 0.14, 0.24);
  },
  petHappy() { this.sfx(587.3, "sine", 0.09, 0); this.sfx(783.99, "sine", 0.11, 0.08); this.sfx(1046.5, "sine", 0.16, 0.16); },
  collect() { this.sfx(587.3, "square", 0.08, 0); this.sfx(880, "square", 0.08, 0.07); this.sfx(1174.6, "square", 0.22, 0.14); },
  heal() { [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((n, i) => this.sfx(n, "sine", 0.18, i * 0.08, 0.25)); },
  laser() { this.sfx(880, "sawtooth", 0.12, 0); this.sfx(220, "sawtooth", 0.25, 0.08); },
  purifyBeam() {
    [261.63, 329.63, 392.00, 523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98].forEach((n, i) => {
      this.sfx(n, "sine", 0.65, i * 0.08, 0.26);
      this.sfx(n * 1.5, "triangle", 0.55, i * 0.08, 0.14);
    });
  },
  hurt() { this.sfx(196, "sawtooth", 0.14, 0); this.sfx(130.8, "sawtooth", 0.22, 0.12); },
  victory() { [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5].forEach((n, i) => this.sfx(n, "square", 0.16, i * 0.13)); },
  gacha() { [392, 440, 494, 523, 587, 659, 784, 1046].forEach((n, idx) => this.sfx(n, "square", 0.07, idx * 0.05)); }
};

// === 2. 鍵盤與手機觸控狀態監聽器 ===
const keysHeld = {};
window.addEventListener("keydown", (e) => {
  const blockKeys = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"];
  if (blockKeys.includes(e.code) || blockKeys.includes(e.key)) {
    if (document.activeElement && document.activeElement.tagName === "INPUT") return;
    e.preventDefault();
  }
  keysHeld[e.code] = true;
  if (e.key) keysHeld[e.key.toLowerCase()] = true;
}, { passive: false });

window.addEventListener("keyup", (e) => {
  keysHeld[e.code] = false;
  if (e.key) keysHeld[e.key.toLowerCase()] = false;
});

window.addEventListener("blur", () => {
  for (let k in keysHeld) keysHeld[k] = false;
});

// 手機虛擬搖桿狀態
const touchJoy = {
  active: false,
  touchId: null,
  baseX: 90,
  baseY: 0,
  dx: 0,
  dy: 0,
  maxR: 46
};

let pressStartPos = { x: 0, y: 0, moved: false };

// === 3. 拼豆偶像像素繪圖引擎 ===
const P = 4;

function drawPixelGrid(matrix, palette, centerX, bottomY, scaleUnit = P, flipX = 1) {
  noStroke();
  const rows = matrix.length;
  const cols = matrix[0].length;
  const startX = Math.round(centerX - (cols * scaleUnit) / 2);
  const startY = Math.round(bottomY - rows * scaleUnit);

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const key = matrix[r][c];
      if (key === "." || !palette[key]) continue;
      fill(palette[key]);
      const drawCol = flipX === 1 ? c : (cols - 1 - c);
      rect(
        startX + drawCol * scaleUnit,
        startY + r * scaleUnit,
        scaleUnit,
        scaleUnit
      );
    }
  }
}

const BEAD_LOLITA_IDLE = [
  "....OO....OO....",
  "...ORRO..ORRO...",
  "..OORRRROOOORRO.",
  ".OOHLLLLLLLLHOO.",
  ".OHHHLLLLLLHHHO.",
  "OHHSSSSSSSSSSHHO",
  "OHHSSESSSSESHHHO",
  "OHHSSESSSSESHHHO",
  "OHHSBBSSSSBBSHHO",
  ".OHHSSSSSSSSHHHO",
  "OHH.OOWRRWOO.HHO",
  "OH.OSCCCCCCSO.HO",
  "OH.OCCCCCCCCO.HO",
  ".OOCCCCCCCCCCOO.",
  "..OAAWWWWWWAAO..",
  "..OCCCCCCCCCCO..",
  "...OOWW..WWOO...",
  "...OOKK..KKOO...",
  "....OO....OO...."
];

const BEAD_LOLITA_WALK = [
  "....OO....OO....",
  "...ORRO..ORRO...",
  "..OORRRROOOORRO.",
  ".OOHLLLLLLLLHOO.",
  ".OHHHLLLLLLHHHO.",
  "OHHSSSSSSSSSSHHO",
  "OHHSSESSSSESHHHO",
  "OHHSSESSSSESHHHO",
  "OHHSBBSSSSBBSHHO",
  ".OHHSSSSSSSSHHHO",
  "OHH.OOWRRWOO.HHO",
  "OH.OSCCCCCCSO.HO",
  "OH.OCCCCCCCCO.HO",
  ".OOCCCCCCCCCCOO.",
  "..OAAWWWWWWAAO..",
  "..OCCCCCCCCCCO..",
  "..OOWW....WWOO..",
  "..OOKK....KKOO..",
  "...OO......OO..."
];

const BEAD_LOLITA_SIT = [
  "....OO....OO....",
  "...ORRO..ORRO...",
  "..OORRRROOOORRO.",
  ".OOHLLLLLLLLHOO.",
  ".OHHHLLLLLLHHHO.",
  "OHHSSSSSSSSSSHHO",
  "OHHSSESSSSESHHHO",
  "OHHSSESSSSESHHHO",
  "OHHSBBSSSSBBSHHO",
  ".OHHSSSSSSSSHHHO",
  "OHH.OOWRRWOO.HHO",
  "OH.OSCCCCCCSO.HO",
  ".OOCCCCCCCCCCOO.",
  ".OAAWWWWWWWWAAO.",
  ".OCCCCCCCCCCCCO.",
  "..OOWW.OO.WWOO..",
  "..OOKK.OO.KKOO.."
];

const BEAD_RUBY = [
  "....OOOOOOOO....",
  "..OOHLLLLLLHOO..",
  ".ORROHHHHHHHHOO.",
  "ORRRHHHHHHHHHHHO",
  "OHHHSSSSSSSSHHHO",
  "OHHSSESSSSESHHHO",
  "OHHSSESSSSESHHHO",
  "OHHSBBSSSSBBSHHO",
  ".OHHSSSSSSSSHHHO",
  "..OOCCCCCCCCOO..",
  ".OSCCCCCCCCCCSO.",
  ".OAAWWWWWWWWAAO.",
  ".OCCCCCCCCCCCCO.",
  "..OARRAWWWRRAO..",
  "...OOWW..WWOO...",
  "...OOKK..KKOO...",
  "....OO....OO...."
];

const BEAD_PRINCESS = [
  "..OOO......OOO..",
  ".ORROOOOOOOORRO.",
  "ORRRHLLLLLLHRRRO",
  "OHHHLLLLLLLLHHHO",
  "OHHHSSSSSSSSHHHO",
  "OHHSSESSSSESHHHO",
  "OHHSSESSSSESHHHO",
  "OHHSBBSSSSBBSHHO",
  ".OHHSSSSSSSSHHHO",
  "OHH.OOWRRWOO.HHO",
  "OH.OSCCCCCCSO.HO",
  "..OCCCCCCCCCCO..",
  "..OAAWWWWWWAAO..",
  "..OCCCCCCCCCCO..",
  "...OOWW..WWOO...",
  "...OOKK..KKOO...",
  "....OO....OO...."
];

const BEAD_MAGE = [
  ".....OOOOOO.....",
  "...OOHHYYHHOO...",
  "..OOHLLLLLLHOO..",
  ".OOHHHHHHHHHHOO.",
  ".OHHSSSSSSSSHHHO",
  "OHHSSESSSSESHHHO",
  "OHHSSESSSSESHHHO",
  "OHHSBBSSSSBBSHHO",
  "OHHHSSSSSSSSHHHO",
  "OHH.OOWRRWOO.HHO",
  "OH.OSCCCCCCSO.HO",
  "OH.OCCCCCCCCO.HO",
  ".OOAAWWWWWWAAOO.",
  "..OCCCCCCCCCCO..",
  "...OOWW..WWOO...",
  "...OOKK..KKOO...",
  "....OO....OO...."
];

const BEAD_HEALER = [
  ".OOOO......OOOO.",
  "OHLLHOOOOOOHLLHO",
  "OHHYYHHHHHHYYHHO",
  ".OHHHLLLLLLHHHO.",
  ".OHHSSSSSSSSHHHO",
  ".OHSSESSSSESSSHO",
  ".OHSSESSSSESSSHO",
  ".OHSBBSSSSBBSSHO",
  "..OHSSSSSSSSSHO.",
  "...OOWWRRWWOO...",
  "..OSCCCCCCCCSO..",
  "..OAAWWWWWWAAO..",
  "..OCCCCCCCCCCO..",
  "...OOWW..WWOO...",
  "...OOKK..KKOO...",
  "....OO....OO...."
];

const BEAD_ARCHER = [
  ".....OOOOOO.....",
  "...OOHLLLLHOO...",
  "..OOHHHHHHHHHOO.",
  ".OOHYYHHHHHHHOO.",
  ".OHHSSSSSSSSHHHO",
  ".OHSSESSSSESSSHO",
  ".OHSSESSSSESSSHO",
  ".OHSBBSSSSBBSSHO",
  "..OHSSSSSSSSSHO.",
  "...OOCCCCCCOO...",
  "..OSCCCCCCCCSO..",
  "..OAAWWWWWWAAO..",
  "..OCCCCCCCCCCO..",
  "...OOWW..WWOO...",
  "...OOKK..KKOO...",
  "....OO....OO...."
];

const BEAD_KNIGHT = [
  "....OOOOOO.OOO..",
  "..OOHLLLLHOORRO.",
  ".OOHHHHHHHHOOHO.",
  ".OHHSSSSSSSSHHHO",
  ".OHSSESSSSESSSHO",
  ".OHSSESSSSESSSHO",
  ".OHSBBSSSSBBSSHO",
  "..OHSSSSSSSSSHO.",
  "...OOWWRRWWOO...",
  "..OSCCCCCCCCSO..",
  "..OAAWWWWWWAAO..",
  "..OCCCCCCCCCCO..",
  "...OOWW..WWOO...",
  "...OOKK..KKOO...",
  "....OO....OO...."
];

const BEAD_THIEF = [
  "....OOOOOOOO....",
  "..OOHLLLLLLHOO..",
  ".OOHHHHHHHHHHOO.",
  ".OHHSSSSSSSSHHHO",
  ".OHSSESSSSESSSHO",
  ".OHSSESSSSESSSHO",
  "OHHSBBSSSSBBSHHO",
  "OHHHSSSSSSSSHHHO",
  "OHH.OOWRRWOO.HHO",
  "OH.OSCCCCCCSO.HO",
  "..OAAWWWWWWAAO..",
  "..OCCCCCCCCCCO..",
  "...OOWW..WWOO...",
  "...OOKK..KKOO...",
  "....OO....OO...."
];

const SPRITE_ROSALIA = [
  "........PP..RR..PP............",
  "......PPPP.RRRR.PPPP..........",
  ".....PPP..RRRRRR..PPP......YY.",
  "....PP..SSSSSSSSSS..PP....YRRY",
  "...PP..SSSSSSSSSSSS..PP...YYYY",
  "..PP..SSSSHHHHHHSSSS..PP...YY.",
  "..P..SSSSHHHHHHHHSSSS..P...GG.",
  ".PP..SSSHHEESSSSEEHSSS..PP.GG.",
  ".P..SSSSHHESSSSSSEHSSSS..P.GG.",
  ".P..SSSSBBSSSSSSSSBBSSS..P.GG.",
  ".P..SSSSSHHHHHHHHHSSSSS..P.GG.",
  "PP..SSSSSS..KKKK..SSSSSS.PPGG.",
  "P..SSSSSS..KKYYKK..SSSSSS.PGG.",
  "P..SSSSS..SKKRRKKS..SSSSS.PGG.",
  "P..SSSS..KKKKKKKKKK..SSSS.PGG.",
  "P..SSSS.KKKYYYYYYKKK.SSSS.PGG.",
  "P..PPP..RRRRRRRRRRRR..PPP..GG.",
  "P..PPP.KKRRRRRRRRRRKK.PPP..GG.",
  "..PPPP.WWWWWWWWWWWWWW.PPPP.GG.",
  "..PPP.KKKKKKKKKKKKKKKK.PPP.GG.",
  "..PPP.RRRRYYYYYYYYRRRR.PPP.GG.",
  ".PPPP.KKKKRRRRRRRRKKKK.PPPPGG.",
  ".PPP.WWWWWWWWWWWWWWWWWW.PPPGG.",
  ".PPP.KKKKKKKKKKKKKKKKKK.PPPGG.",
  ".PP..RRRRRRRRRRRRRRRRRR..PPGG.",
  ".....YYYY..........YYYY....GG."
];

const SPRITE_HAT_CROWN = ["...O..OO..O...", "..OYYYYYYYYO..", "..OOOOOOOOOO.."];
const SPRITE_HAT_FOX = ["..OO......OO..", ".ORRO....ORRO.", "OWWWWWWWWWWWWO", "OWWRWWRRWWRWWO", ".OOOOOOOOOOOO."];
const SPRITE_HAT_WITCH = ["......OO......", ".....OPPO.....", "....OPPPPO....", "...OPPYYPPO...", "..OOOOOOOOOO.."];

const SPRITE_SHIBA = ["..O......O..", ".OOO....OOO.", ".OOOOOOOOOO.", ".OOEOOOEOOO.", ".OOWOOOOOWO.", ".OOCCCCCCOO.", "..CCCNNCCC..", "...OOOOOO...", "..OOOOOOOO..", "..OOOOOOOO..", "..OO.OO.OO..", "..CC....CC.."];
const SPRITE_CAT = ["..W......W..", ".WPW....WPW.", ".WWWWWWWWWW.", ".WWEWWWWEWW.", ".WWWWYYWWWW.", ".WWBWWWWBWW.", "..WWWWWWWW..", "..RRRRRRRR..", "..WWWYYWWW..", "..WWWWWWWW..", "..WW.WW.WW..", "..WW....WW.."];
const SPRITE_FAIRY = ["..CC....CC..", ".CCCC..CCCC.", ".CC.YYYY.CC.", "...YYYYYY...", "...YEWWEY...", "....YYYY....", ".....YY....."];
const SPRITE_BUNNY = ["..PP....PP..", ".PWPP..PPWP.", ".PWWP..PWWP.", "..WWWWWWWW..", ".WWEWWWWWEWW", ".WWBWWWWWBWW", "..WWWWPWWWW.", "...RRRRRR...", "..WWWWWWWW..", "..WW.WW.WW..", "..PP....PP.."];
const SPRITE_LAMB = ["..CCCCCCCC..", ".CWWWWWWWWC.", "CWWCCCCCCWWC", "CWCEWWWWECWC", "CWWBWWWWBWWC", ".CWWWWWWWWC.", "..CCCCCCCC..", ".CWWWWWWWWC.", "..CCCCCCCC..", "..KK....KK.."];
const SPRITE_UNICORN = [".....YY.....", "....YYYY....", "..PPWWWWPP..", ".PWWEOOEWWP.", ".WWWWWWWWWW.", "..WWBWWBWW..", "...WWWWWW...", "..PPPPPPPP..", "..WWWWWWWW..", "..WW.WW.WW..", "..YY....YY.."];

const SPRITE_CHEST = [
  "..OOOOOOOO..",
  ".OTTTTTTTTO.",
  "OTTTTTTTTTTO",
  "OYYYYYYYYYYO",
  "OTTTTYYTTTTO",
  "OTTTTTTTTTTO",
  ".OOOOOOOOOO."
];

const BUILDING_PAGODA_CASTLE = [
  "...........OO...........",
  "..........OYYO..........",
  "........OORRRROO........",
  "......OORRRRRRRROO......",
  "....OORRRRRRRRRRRROO....",
  "..OOYYYYYYYYYYYYYYYYOO..",
  "....OOWWWWWWWWWWWWOO....",
  "....OOWBBWWYYWWBBWOO....",
  "..OORRRRRRRRRRRRRRRROO..",
  "OOYYYYYYYYYYYYYYYYYYYYOO",
  "..OOWWWWWWWWWWWWWWWWOO..",
  "..OOWBBWWWDDDDWWWBBWOO..",
  "..OOWWWWWWDDDDWWWWWWOO..",
  "..OOOOOOOOOOOOOOOOOOOO.."
];

const BUILDING_TOWN_HOUSE = [
  ".......OOOOOOOOOO.......",
  ".....OORRRRRRRRRROO.....",
  "...OORRRRRRRRRRRRRROO...",
  ".OOYYYYYYYYYYYYYYYYYYOO.",
  "..OOWWWWWWWWWWWWWWWWOO..",
  "..OOWBBWWWWWWWWWWBBWOO..",
  "..OOWWWWWWDDDDWWWWWWOO..",
  "..OOWWWWWWDDDDWWWWWWOO..",
  "..OOOOOOOOOOOOOOOOOOOO.."
];

const BUILDING_MAGIC_TOWER = [
  ".........OO.........",
  "........OYYO........",
  ".......OPPPPO.......",
  "......OPPPPPPO......",
  ".....OPPPPPPPPO.....",
  "....OOYYYYYYYYOO....",
  ".....OOWWWWWWOO.....",
  ".....OOWYYYYWOO.....",
  ".....OOWWWWWWOO.....",
  "....OOWWDDDDWWOO....",
  "....OOWWDDDDWWOO....",
  "....OOOOOOOOOOOO...."
];

const PIXEL_ROUND_TREE = [
  "....OOOOOO....",
  "..OOGGLLGGOO..",
  ".OOGGLLLLGGOO.",
  "OOGGGGGGGGGGOO",
  "OOGGGGGGGGGGOO",
  ".OODDDDDDDDOO.",
  "..OOOOOOOOOO..",
  ".....OTTO.....",
  ".....OTTO.....",
  "....OOOOOO...."
];

// === 4. 互動粒子與浮動跳字特效引擎 ===
let fxParticles = [];
let floatingTexts = [];

function spawnParticles(x, y, count, colors, opts = {}) {
  const speedMin = opts.speedMin ?? 1.2;
  const speedMax = opts.speedMax ?? 4.5;
  const size = opts.size ?? 6;
  const life = opts.life ?? 36;
  const gravity = opts.gravity ?? 0.08;
  const shape = opts.shape ?? "square";
  const space = opts.space ?? "WORLD";

  if (shape === "ring") {
    fxParticles.push({
      x, y, vx: 0, vy: 0,
      size: opts.startR ?? 16,
      maxR: opts.maxR ?? 90,
      color: random(colors),
      life, maxLife: life,
      gravity: 0, shape: "ring", space
    });
    return;
  }

  for (let i = 0; i < count; i++) {
    let ang = random(TWO_PI);
    let spd = random(speedMin, speedMax);
    fxParticles.push({
      x: x + random(-6, 6),
      y: y + random(-6, 6),
      vx: cos(ang) * spd,
      vy: sin(ang) * spd - (opts.upBias ?? 1.2),
      size: random([size, size + 2]),
      color: random(colors),
      life: life + floor(random(-6, 8)),
      maxLife: life,
      gravity,
      shape,
      space
    });
  }
}

function spawnFloatingText(x, y, msg, color = "#ffd166", space = "WORLD") {
  floatingTexts.push({
    x, y, msg, color, space,
    vy: -1.3,
    life: 65,
    maxLife: 65
  });
}

function updateAndDrawFX(targetSpace) {
  noStroke();
  for (let i = fxParticles.length - 1; i >= 0; i--) {
    let p = fxParticles[i];
    if (p.space !== targetSpace) continue;

    p.life--;
    if (p.life <= 0) {
      fxParticles.splice(i, 1);
      continue;
    }

    let alpha = map(p.life, 0, p.maxLife, 0, 255);
    let c = color(p.color);
    c.setAlpha(alpha);

    if (p.shape === "ring") {
      p.size = lerp(p.size, p.maxR, 0.16);
      stroke(c);
      strokeWeight(4);
      noFill();
      rect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      noStroke();
    } else if (p.shape === "heart") {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity * 0.4;
      fill(c);
      textAlign(CENTER, CENTER);
      textSize(p.size + 6);
      text("♥", p.x, p.y);
    } else if (p.shape === "star") {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      fill(c);
      let px = floor(p.x / 4) * 4;
      let py = floor(p.y / 4) * 4;
      rect(px - p.size / 2, py, p.size, 4);
      rect(px, py - p.size / 2, 4, p.size);
    } else {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      fill(c);
      rect(floor(p.x / 4) * 4, floor(p.y / 4) * 4, p.size, p.size);
    }
  }

  for (let i = floatingTexts.length - 1; i >= 0; i--) {
    let ft = floatingTexts[i];
    if (ft.space !== targetSpace) continue;

    ft.life--;
    if (ft.life <= 0) {
      floatingTexts.splice(i, 1);
      continue;
    }
    ft.y += ft.vy;
    let alpha = map(ft.life, 0, ft.maxLife, 0, 255);

    textAlign(CENTER, CENTER);
    textSize(14);
    fill(28, 24, 36, alpha * 0.85);
    text(ft.msg, ft.x + 2, ft.y + 2);
    let tc = color(ft.color);
    tc.setAlpha(alpha);
    fill(tc);
    text(ft.msg, ft.x, ft.y);
  }
}

function drawInteractHalo(x, y, col = "#ffd166", w = 72, h = 28) {
  let pulse = sin(frameCount * 0.14) * 6;
  let c = color(col);
  c.setAlpha(95 + sin(frameCount * 0.14) * 45);
  noStroke();
  fill(c);
  rect(x - (w + pulse) / 2, y - (h + pulse * 0.4) / 2, w + pulse, h + pulse * 0.4);
  stroke(col);
  strokeWeight(2);
  noFill();
  rect(x - (w + pulse) / 2, y - (h + pulse * 0.4) / 2, w + pulse, h + pulse * 0.4);
  noStroke();
}

// === 5. 全域遊戲狀態、寵物樂園資料、四大野外試煉與提示小幫手狀態 ===
const WORLD_W = 3200;
const WORLD_H = 2400;

let gameState = "TITLE";
let playerName = "小櫻";
let nameInput;

let score = 0;
let coins = 150;
let maxHp = 5;
let hp = 5;
let invulnTimer = 0;
let speedBoostTimer = 0;
let stepSoundTimer = 0;
let waterSplashTimer = 0;

let gameMinutes = 8 * 60;
let timePhase = "MORNING";

let player = {
  id: "hero_lolita",
  role: "粉紅雙馬尾蘿莉塔少女",
  x: 1600, y: 1200, z: 0, vz: 0,
  baseSpeed: 5.2,
  facing: 1,
  isMoving: false,
  walkCycle: 0,
  hat: "none",
  outfit: "lolita",
  pet: "shiba",
  sittingSpot: null
};

const petCatalog = [
  { id: "shiba", name: "跟班小柴犬", trait: "忠心護主・散步尋找金幣", skillName: "汪汪尋寶術", desc: "元氣滿滿的赤柴夥伴，最喜歡被摸頭與吃肉乾。" },
  { id: "cat", name: "幸運招財貓", trait: "金運加持・揮手招來財富", skillName: "金鈴招財舞", desc: "繫著金鈴鐺的白貓夥伴，搖鈴時會掉落幸運星光。" },
  { id: "fairy", name: "櫻花光精靈", trait: "花瓣治癒・散發溫暖光暈", skillName: "櫻吹雪治癒", desc: "飛舞在肩頭的迷你精靈，能溫柔回復冒險者體力。" },
  { id: "bunny", name: "垂耳粉紅兔", trait: "甜蜜跳躍・步履輕盈加速", skillName: "草莓跳跳樂", desc: "戴著蝴蝶結的粉白垂耳兔，喜歡草莓大福與跳躍。" },
  { id: "lamb", name: "棉花糖小羊", trait: "軟綿守護・平靜安神光環", skillName: "雲朵軟綿綿", desc: "像雲朵般蓬鬆的小綿羊，靠在身邊就覺得好放鬆。" },
  { id: "unicorn", name: "皇家獨角獸", trait: "星辰奇蹟・釋放彩虹星光", skillName: "彩虹星塵雨", desc: "額頭閃耀金角的夢幻小獨角獸，能召喚夢幻星雨。" }
];
let petStats = {};
let petPos = { x: 1550, y: 1200 };
let petAnim = { jumpTimer: 0, spinTimer: 0, heartTimer: 0, emoteMsg: "" };

let cam = {
  x: 1600, y: 1200,
  targetX: 1600, targetY: 1200,
  zoom: 1.0, targetZoom: 1.0,
  angle: 0, targetAngle: 0,
  isDragging: false,
  dragStartX: 0, dragStartY: 0,
  camStartX: 0, camStartY: 0,
  freePanMode: false,
  viewPreset: "CLOSE"
};

let buildings = [];
let territoryProps = [];
let activeBuilding = null;
let indoorPlayer = { x: 400, y: 460 };
let returnOutdoorPos = { x: 1600, y: 1200 };

// 四大野外試煉關卡系統
let fieldTrials = [];
let activeTrial = null;
let sprintTrialState = {
  active: false,
  timer: 0,
  maxTime: 18 * 60,
  flowers: [],
  collected: 0
};
let memoryTrialState = {
  sequence: [],
  playerInput: [],
  showingStep: 0,
  showTimer: 0,
  phase: "SHOW"
};

let npcs = [];
let relics = [];
let relicUnlockPopup = { active: false, timer: 0, relic: null };
let portalUnlocked = false;
let portalAnimTimer = 0;
let relicAwakenAnimTimer = 0;

let outdoorTrees = [];
let streetLamps = [];
let worldCoins = [];
let sheepList = [];

const gachaPool = [
  { id: "princess", name: "銀白雙馬尾女僕裝", type: "outfit", desc: "銀白雙馬尾搭配藍色雙蝴蝶結禮服" },
  { id: "healer", name: "焦糖團子聖光裝", type: "outfit", desc: "可愛雙團子頭與金絲帶純白洋裝" },
  { id: "mage", name: "紫羅蘭星辰長捲髮", type: "outfit", desc: "夢幻紫大波浪捲髮與星光法袍" },
  { id: "crown", name: "純金小皇冠", type: "hat", desc: "閃耀著童話光芒的迷你皇冠" },
  { id: "foxMask", name: "祭典白狐面具", type: "hat", desc: "和風神社祭典白狐面具" },
  { id: "witchHat", name: "星星魔法帽", type: "hat", desc: "綴有金色星星的紫色尖帽" },
  { id: "cat", name: "幸運招財貓", type: "pet", desc: "繫著金鈴鐺的白貓夥伴" },
  { id: "fairy", name: "櫻花光精靈", type: "pet", desc: "散發溫暖光芒的迷你精靈" },
  { id: "lamb", name: "棉花糖小羊", type: "pet", desc: "像雲朵般蓬鬆的小綿羊夥伴" },
  { id: "unicorn", name: "皇家獨角獸", type: "pet", desc: "閃耀金色獨角的夢幻小獨角獸" },
  { id: "potion", name: "生命回復藥水", type: "item", desc: "飲用後立刻回復 2 顆愛心" },
  { id: "dango", name: "加速三色糰子", type: "item", desc: "食用後移動速度提升 15 秒" }
];
let inventory = [];
let activeNPC = null;
let quizHintVisible = false; // 提示小幫手「櫻花知識精靈・小咲」召喚狀態
let quizFeedback = { text: "", color: "#ffd166", timer: 0 };
let shopTab = "GACHA";
let systemMsg = "花費 50 金幣抽一次和風轉蛋！";

let healAnimTimer = 0;
let purifyAnimTimer = 0;
let boss = {
  x: 0, y: 0,
  phase: 1,
  phaseTimer: 0,
  vulnerable: false,
  lasers: [],
  vines: [],
  safeZones: [],
  runes: [],
  gemOrder: [],
  gemStep: 0,
  gemTimeLimit: 1500,
  gemTimer: 1500,
  pillars: [],
  orbs: [],
  dualCores: []
};

let endingTimer = 0;
let confetti = [];
let transition = { active: false, alpha: 0, targetState: "PLAYING" };

let worldPetals = [];
let titlePetals = [];
let flowers = [];
let butterflies = [];
let fireflies = [];

// === 6. 初始化八大領地、四大試煉、題庫洗牌分配（每人 2 題） ===
function initWorldData() {
  parseQuestionsFromCSV();
  let shuffledPool = shuffle([...questionBank]);
  let poolCursor = 0;
  const drawTwoQuestions = () => {
    let qs = [];
    for (let k = 0; k < 2; k++) {
      if (poolCursor >= shuffledPool.length) {
        shuffledPool = shuffle([...questionBank]);
        poolCursor = 0;
      }
      qs.push(shuffledPool[poolCursor++]);
    }
    return qs;
  };
  const drawOneQuestion = () => {
    if (poolCursor >= shuffledPool.length) {
      shuffledPool = shuffle([...questionBank]);
      poolCursor = 0;
    }
    return shuffledPool[poolCursor++];
  };

  buildings = [
    {
      id: "b_lolita", name: "粉紅蘿莉塔領地", buildingName: "粉紅薔薇城堡", track: "lolita",
      gateSide: "NORTH",
      territoryX: 1300, territoryY: 1320, territoryW: 720, territoryH: 500,
      grassA: "#a3d977", grassB: "#92cc66", wallColor: "#f8bbd0", roofColor: "#ff758f",
      signPos: { x: 1660, y: 1320 },
      x: 1660, y: 1620, scale: 8,
      colBox: { x: 1564, y: 1530, w: 192, h: 90 },
      door: { x: 1660, y: 1502 },
      indoorTheme: { wall: "#59384d", floor: "#f7cad0", carpet: "#ff4d6d", accent: "#ffdf6b" },
      chest: { x: 590, y: 235, opened: false, rewardCoins: 80, label: "草莓馬卡龍禮盒" },
      indoorProps: [
        { id: "in_cake", x: 215, y: 315, label: "三層草莓鮮奶油塔", hint: "品嚐一口草莓塔 (+1 HP)", msg: "香甜的草莓鮮奶油在口中化開！回復 1 顆愛心 ♥", effect: "HEAL" },
        { id: "in_sofa", x: 585, y: 385, label: "蕾絲愛心雙人沙發", hint: "坐下享受蕾絲午茶", msg: "軟綿綿的粉紅絲絨沙發，心情變得好愉快 ✨", effect: "HAPPY" }
      ],
      npcId: "npc_lolita_friend"
    },
    {
      id: "b_knight", name: "騎士領地", buildingName: "銀白騎士堡壘", track: "knight",
      gateSide: "NORTH",
      territoryX: 200, territoryY: 1320, territoryW: 680, territoryH: 540,
      grassA: "#8ecae6", grassB: "#7ab8d9", wallColor: "#e5e9f0", roofColor: "#3b6ea5",
      signPos: { x: 540, y: 1320 },
      x: 540, y: 1620, scale: 8,
      colBox: { x: 444, y: 1550, w: 192, h: 70 },
      door: { x: 540, y: 1522 },
      indoorTheme: { wall: "#2e3440", floor: "#81a1c1", carpet: "#3b6ea5", accent: "#e5e9f0" },
      chest: { x: 590, y: 245, opened: false, rewardCoins: 80, label: "騎士團補給箱" },
      indoorProps: [
        { id: "in_rack", x: 210, y: 295, label: "銀白騎士武器架", hint: "擦亮聖劍與盾牌", msg: "劍身閃耀著守護之光！勇氣分數 +25 ⚔️", effect: "SCORE" },
        { id: "in_map", x: 585, y: 385, label: "王國戰術沙盤桌", hint: "研讀防禦陣型圖", msg: "掌握了薔薇女王的攻擊節奏！", effect: "HAPPY" }
      ],
      npcId: "npc_knight"
    },
    {
      id: "b_alchemist", name: "藥劑師領地", buildingName: "大型鍊金工房", track: "alchemist",
      gateSide: "NORTH",
      territoryX: 2410, territoryY: 1320, territoryW: 660, territoryH: 560,
      grassA: "#90e0ef", grassB: "#72d6e8", wallColor: "#f8f9fa", roofColor: "#ff70a6",
      signPos: { x: 2740, y: 1320 },
      x: 2740, y: 1620, scale: 8,
      colBox: { x: 2660, y: 1550, w: 160, h: 70 },
      door: { x: 2740, y: 1522 },
      indoorTheme: { wall: "#2b3a42", floor: "#8d99ae", carpet: "#74c69d", accent: "#ff70a6" },
      chest: { x: 590, y: 245, opened: false, rewardCoins: 90, label: "鍊金術師秘寶箱" },
      indoorProps: [
        { id: "in_pot", x: 210, y: 310, label: "發光彩虹鍊金大釜", hint: "試飲一匙星光藥水", msg: "喝下星光藥水，腳步變得超輕盈！移動速度 UP ⚡", effect: "SPEED" },
        { id: "in_desk", x: 585, y: 390, label: "玻璃蒸餾實驗桌", hint: "觀察七彩試管反應", msg: "試管冒出愛心形狀的粉色泡泡！", effect: "HAPPY" }
      ],
      npcId: "npc_alchemist"
    },
    {
      id: "b_thief", name: "盜賊領地", buildingName: "暗影寶藏神殿", track: "thief",
      gateSide: "NORTH",
      territoryX: 1250, territoryY: 1910, territoryW: 740, territoryH: 450,
      grassA: "#cdb4db", grassB: "#bda0cc", wallColor: "#e5e9f0", roofColor: "#5a3d7a",
      signPos: { x: 1620, y: 1910 },
      x: 1620, y: 2210, scale: 8,
      colBox: { x: 1524, y: 2120, w: 192, h: 90 },
      door: { x: 1620, y: 2092 },
      indoorTheme: { wall: "#16161d", floor: "#333344", carpet: "#5a3d7a", accent: "#ffdf6b" },
      chest: { x: 215, y: 235, opened: false, rewardCoins: 100, label: "暗影公會密庫" },
      indoorProps: [
        { id: "in_gold", x: 585, y: 310, label: "閃亮金幣珠寶堆", hint: "翻找遺落的零錢", msg: "在金幣山角落撿到了 +15 金幣！💰", effect: "COIN" },
        { id: "in_clue", x: 215, y: 385, label: "神秘藏寶圖木桌", hint: "解讀暗影密碼卷軸", msg: "卷軸上寫著：集齊八件聖物即可喚醒中央紫星陣！", effect: "HAPPY" }
      ],
      npcId: "npc_thief"
    },
    {
      id: "b_princess", name: "公主領地", buildingName: "皇家玫瑰宮殿", track: "princess",
      gateSide: "SOUTH",
      territoryX: 200, territoryY: 220, territoryW: 680, territoryH: 580,
      grassA: "#99d98c", grassB: "#84cc78", wallColor: "#fff3b0", roofColor: "#ff8fab",
      signPos: { x: 540, y: 745 },
      x: 540, y: 470, scale: 8,
      colBox: { x: 444, y: 380, w: 192, h: 90 },
      door: { x: 540, y: 485 },
      indoorTheme: { wall: "#4a3b52", floor: "#f4e1d2", carpet: "#ff8fab", accent: "#ffd166" },
      chest: { x: 215, y: 235, opened: false, rewardCoins: 90, label: "王室金幣寶箱" },
      indoorProps: [
        { id: "in_harp", x: 585, y: 305, label: "純金天使豎琴", hint: "輕撥一段皇家旋律", msg: "悠揚的琴聲迴盪在宮殿大廳，心靈完全治癒 ♥", effect: "HEAL" },
        { id: "in_tea", x: 215, y: 385, label: "玫瑰花茶點心車", hint: "享用皇家玫瑰花茶", msg: "芬芳的玫瑰花茶令人神清氣爽 ✨", effect: "HAPPY" }
      ],
      npcId: "npc_princess"
    },
    {
      id: "b_mage", name: "魔法師領地", buildingName: "星辰魔法高塔", track: "mage",
      gateSide: "SOUTH",
      territoryX: 930, territoryY: 180, territoryW: 580, territoryH: 560,
      grassA: "#b8c0ff", grassB: "#a3adfa", wallColor: "#e0aaff", roofColor: "#7b5294",
      signPos: { x: 1220, y: 690 },
      x: 1220, y: 420, scale: 8,
      colBox: { x: 1156, y: 330, w: 128, h: 90 },
      door: { x: 1220, y: 435 },
      indoorTheme: { wall: "#1f1b38", floor: "#3b3355", carpet: "#7b5294", accent: "#ffdf6b" },
      chest: { x: 215, y: 235, opened: false, rewardCoins: 90, label: "星光魔導寶箱" },
      indoorProps: [
        { id: "in_globe", x: 585, y: 310, label: "懸浮星象儀", hint: "轉動星辰軌道", msg: "星盤閃耀出紫金色光芒！魔法分數 +25 ✨", effect: "SCORE" },
        { id: "in_shelf", x: 215, y: 385, label: "古老魔導書櫃", hint: "翻閱星辰咒語書", msg: "書頁自動翻動並飄出金色星塵！", effect: "HAPPY" }
      ],
      npcId: "npc_mage"
    },
    {
      id: "b_healer", name: "治療師領地", buildingName: "聖光白色聖堂", track: "healer",
      gateSide: "SOUTH",
      territoryX: 1730, territoryY: 180, territoryW: 600, territoryH: 560,
      grassA: "#b5e48c", grassB: "#99d98c", wallColor: "#ffffff", roofColor: "#ffd166",
      signPos: { x: 2030, y: 690 },
      x: 2030, y: 420, scale: 8,
      colBox: { x: 1950, y: 335, w: 160, h: 85 },
      door: { x: 2030, y: 435 },
      indoorTheme: { wall: "#5c6b73", floor: "#f8f9fa", carpet: "#f5d77f", accent: "#a3be8c" },
      chest: { x: 590, y: 235, opened: false, rewardCoins: 80, label: "聖堂祝福藥箱" },
      indoorProps: [
        { id: "in_pew", x: 215, y: 320, label: "聖光祈禱長椅", hint: "坐下靜心祈禱回血", msg: "溫暖的聖光籠罩全身！HP 完全恢復 ♥", effect: "FULL_HEAL" },
        { id: "in_herb", x: 585, y: 385, label: "新鮮薄荷藥草籃", hint: "聞一聞清香藥草", msg: "清新的草本香氣讓人充滿活力！", effect: "HAPPY" }
      ],
      npcId: "npc_healer"
    },
    {
      id: "b_archer", name: "弓箭手領地", buildingName: "翡翠精靈木屋", track: "archer",
      gateSide: "SOUTH",
      territoryX: 2410, territoryY: 260, territoryW: 660, territoryH: 670,
      grassA: "#76c893", grassB: "#52b69a", wallColor: "#f4e1d2", roofColor: "#2d6a4f",
      signPos: { x: 2740, y: 880 },
      x: 2740, y: 540, scale: 8,
      colBox: { x: 2660, y: 455, w: 160, h: 85 },
      door: { x: 2740, y: 555 },
      indoorTheme: { wall: "#2d4a36", floor: "#a3b18a", carpet: "#588157", accent: "#ffdf6b" },
      chest: { x: 215, y: 245, opened: false, rewardCoins: 80, label: "精靈樹洞寶箱" },
      indoorProps: [
        { id: "in_bow", x: 585, y: 310, label: "翡翠精靈長弓架", hint: "拉動精靈弓弦", msg: "弓弦發出清脆風鳴，疾風祝福加持！速度 UP ⚡", effect: "SPEED" },
        { id: "in_spring", x: 215, y: 385, label: "林間晨露小花圃", hint: "觸摸發光森林花朵", msg: "花朵綻放出柔和的翠綠星光 ✨", effect: "HAPPY" }
      ],
      npcId: "npc_archer"
    }
  ];

  // 四大野外試煉石碑關卡（第 III、IV 關直接從 questions.csv 動態抽題）
  let qTrial3 = drawOneQuestion();
  let qTrial4 = drawOneQuestion();

  fieldTrials = [
    {
      id: "trial_sprint",
      type: "SPRINT",
      name: "關卡 I：櫻花敏捷衝刺",
      subtitle: "限時 18 秒內收集 5 朵光之櫻花！",
      x: 920, y: 1150,
      color: "#ff758f",
      rewardCoins: 60,
      cleared: false
    },
    {
      id: "trial_memory",
      type: "MEMORY",
      name: "關卡 II：星辰符文記憶",
      subtitle: "記住發光寶石順序並依序重現！",
      x: 2280, y: 1150,
      color: "#c77dff",
      rewardCoins: 70,
      cleared: false
    },
    {
      id: "trial_math",
      type: "QUIZ_STAGE",
      name: "關卡 III：學園知識試煉碑",
      subtitle: "回答古碑上的素養謎題（可按 [H] 召喚小咲提示）",
      x: 1600, y: 890,
      color: "#4ea8de",
      rewardCoins: 65,
      cleared: false,
      questions: [qTrial3],
      qIndex: 0
    },
    {
      id: "trial_riddle",
      type: "QUIZ_STAGE",
      name: "關卡 IV：精靈智慧試煉碑",
      subtitle: "回答森林精靈留下的挑戰題（可按 [H] 召喚小咲提示）",
      x: 1140, y: 1620,
      color: "#52b788",
      rewardCoins: 65,
      cleared: false,
      questions: [qTrial4],
      qIndex: 0
    }
  ];

  territoryProps = [
    { id: "prop_swing", type: "SWING", label: "粉紅夢幻鞦韆", hint: "坐上鞦韆搖擺", x: 1410, y: 1530, animTimer: 0 },
    { id: "prop_tea_table", type: "SIT_BENCH", label: "草莓下午茶座", hint: "坐下享用甜點回血", x: 1905, y: 1680, animTimer: 0 },
    { id: "prop_plaza_bench", type: "SIT_BENCH", label: "中央星光長椅", hint: "坐下休息賞櫻", x: 1252, y: 1072, animTimer: 0 },
    { id: "prop_picnic", type: "SIT_PICNIC", label: "野餐格子布墊", hint: "坐下野餐回血", x: 1875, y: 985, animTimer: 0 },
    { id: "prop_fountain", type: "FOUNTAIN", label: "皇家許願噴泉", hint: "投幣許願 (5金幣)", x: 323, y: 624, animTimer: 0 },
    { id: "prop_dummy", type: "DUMMY", label: "騎士練劍木人樁", hint: "揮劍連擊試煉", x: 314, y: 1685, animTimer: 0 },
    { id: "prop_crystal", type: "CRYSTAL", label: "星象占卜水晶球", hint: "占卜今日幸運星象", x: 1117, y: 545, animTimer: 0 },
    { id: "prop_altar", type: "ALTAR", label: "聖光祈禱祭壇", hint: "祈禱並補滿 HP", x: 1836, y: 568, animTimer: 0 },
    { id: "prop_target", type: "TARGET", label: "精靈練習標靶", hint: "拉弓射箭挑戰", x: 2926, y: 656, animTimer: 0 },
    { id: "prop_cauldron", type: "CAULDRON", label: "冒泡彩虹大釜", hint: "攪拌魔藥獲加速祝福", x: 2907, y: 1755, animTimer: 0 },
    { id: "prop_gamble", type: "TREASURE_SPIN", label: "暗影幸運轉盤箱", hint: "轉動機關抽金幣", x: 1435, y: 2285, animTimer: 0 }
  ];

  outdoorTrees = [
    { x: 110, y: 220, pink: true }, { x: 115, y: 420, pink: false }, { x: 110, y: 650, pink: true },
    { x: 120, y: 920, pink: false }, { x: 260, y: 940, pink: true }, { x: 420, y: 910, pink: false },
    { x: 820, y: 920, pink: true }, { x: 960, y: 880, pink: false }, { x: 1120, y: 910, pink: true },
    { x: 1350, y: 890, pink: true }, { x: 1850, y: 890, pink: true }, { x: 2080, y: 910, pink: false },
    { x: 2240, y: 880, pink: true }, { x: 3110, y: 380, pink: true }, { x: 3110, y: 740, pink: false },
    { x: 110, y: 1320, pink: false }, { x: 115, y: 1680, pink: true }, { x: 120, y: 2080, pink: false },
    { x: 340, y: 2120, pink: true }, { x: 640, y: 2140, pink: false }, { x: 860, y: 2100, pink: true },
    { x: 1000, y: 1720, pink: false }, { x: 1000, y: 1940, pink: true },
    { x: 2240, y: 1620, pink: true }, { x: 2240, y: 1820, pink: false }, { x: 2240, y: 2080, pink: true },
    { x: 2480, y: 2140, pink: false }, { x: 2820, y: 2120, pink: true }, { x: 3110, y: 1520, pink: true },
    { x: 3110, y: 1880, pink: false }
  ];

  streetLamps = [
    { x: 660, y: 1110 }, { x: 980, y: 1110 }, { x: 1320, y: 1110 },
    { x: 1880, y: 1110 }, { x: 2220, y: 1110 }, { x: 2560, y: 1110 },
    { x: 1554, y: 820 }, { x: 1554, y: 960 },
    { x: 480, y: 890 }, { x: 480, y: 1250 },
    { x: 2680, y: 1010 }, { x: 2680, y: 1250 }
  ];

  worldCoins = [
    { x: 320, y: 1060, taken: false }, { x: 780, y: 1060, taken: false },
    { x: 1180, y: 980, taken: false }, { x: 1980, y: 980, taken: false },
    { x: 2380, y: 1060, taken: false }, { x: 2920, y: 1140, taken: false },
    { x: 1248, y: 1620, taken: false }, { x: 1248, y: 1865, taken: false },
    { x: 2120, y: 1620, taken: false }, { x: 2120, y: 1940, taken: false },
    { x: 480, y: 2160, taken: false }, { x: 860, y: 2160, taken: false },
    { x: 2420, y: 2160, taken: false }, { x: 2940, y: 2160, taken: false },
    { x: 1600, y: 860, taken: false }
  ];

  sheepList = [
    { baseX: 340, baseY: 1010, phase: 0.4 },
    { baseX: 430, baseY: 1030, phase: 2.1 },
    { baseX: 520, baseY: 995, phase: 4.0 }
  ];

  relics = [
    { id: "r_lolita", owner: "粉紅蘿莉塔少女", name: "永恆薔薇胸針", color: "#ff758f", desc: "由粉色寶石與純白玫瑰交織而成的華麗胸針，散發溫暖花香。", collected: false },
    { id: "r_knight", owner: "銀白盔甲騎士", name: "誓約之盾", color: "#88c0d0", desc: "象徵無畏勇氣與守護信念的神聖銀藍盾牌。", collected: false },
    { id: "r_mage", owner: "紫袍魔法師", name: "星月魔法書", color: "#b48ead", desc: "記載著古老星辰與夜空奧秘的紫色魔導書。", collected: false },
    { id: "r_healer", owner: "聖光治療師", name: "生命之淚", color: "#eceff4", desc: "蘊含純淨治癒力量的透明聖光寶石。", collected: false },
    { id: "r_archer", owner: "森林弓箭手", name: "精靈之弦", color: "#a3be8c", desc: "凝聚翡翠森林風精靈祝福的神秘長弓弦。", collected: false },
    { id: "r_thief", owner: "黑兜帽盜賊", name: "幻影之鑰", color: "#ebcb8b", desc: "能夠開啟世界一切隱藏寶庫與結界的黃金秘鑰。", collected: false },
    { id: "r_princess", owner: "王國童話公主", name: "王冠之心", color: "#ff8fab", desc: "象徵王國榮耀與愛民之心的粉金色鑽石。", collected: false },
    { id: "r_alchemist", owner: "實驗藥劑師", name: "永恆藥劑", color: "#74c69d", desc: "在鍊金爐中歷經千次調配而成的七彩發光魔藥。", collected: false }
  ];

  // 8 位提問守護者：每人從 questions.csv 抽取 2 道題目 (questions[0], questions[1])
  npcs = [
    {
      id: "npc_lolita_friend", name: "甜點師露比", role: "蘿莉塔甜點師",
      buildingId: "b_lolita", relicId: "r_lolita",
      sprite: BEAD_RUBY,
      palette: { O: "#2c1e26", H: "#ff85a1", L: "#ffc2d1", S: "#ffe8d6", E: "#2c1e26", B: "#ff9ebb", W: "#ffffff", R: "#e04868", C: "#2d6a4f", A: "#ff758f", K: "#4a2c2a" },
      indoorX: 400, indoorY: 220,
      outdoorSchedule: {
        MORNING: { x: 1490, y: 1660, chat: "早安！趁著早晨陽光，我正在粉紅花園採集新鮮薔薇花露呢！" },
        NOON:    { x: 1810, y: 1640, chat: "中午茶會時間到了！快進粉紅城堡裡面接受我的兩道甜點考驗吧！" },
        DUSK:    { x: 1510, y: 1700, chat: "黃昏的粉橘色天空跟草莓馬卡龍最配了～" },
        NIGHT:   { x: 1810, y: 1660, chat: "夜晚的城堡點亮了暖暖的燈火，進去室內聊聊吧！" }
      },
      story: "我是守護粉紅薔薇城堡的甜點師露比。連續答對我的 2 道考驗，「永恆薔薇胸針」就託付給你！",
      questions: drawTwoQuestions(),
      qIndex: 0,
      reward: 60, solved: false
    },
    {
      id: "npc_knight", name: "亞瑟騎士", role: "銀白盔甲騎士",
      buildingId: "b_knight", relicId: "r_knight",
      sprite: BEAD_KNIGHT,
      palette: { O: "#1d263b", H: "#274c77", L: "#6096ba", S: "#ffe8d6", E: "#1d263b", B: "#ff9ebb", W: "#ffffff", R: "#ffdf6b", C: "#4ea8de", A: "#bde0fe", K: "#2b2d42" },
      indoorX: 400, indoorY: 220,
      outdoorSchedule: {
        MORNING: { x: 690, y: 1650, chat: "早晨最適合揮劍鍛鍊！想接受騎士兩道試煉的話請進入堡壘！" },
        NOON:    { x: 400, y: 1690, chat: "正午太陽正烈，我在巡視騎士堡壘的防線。" },
        DUSK:    { x: 690, y: 1710, chat: "夕陽西下，守護村莊的使命一刻也不能鬆懈。" },
        NIGHT:   { x: 690, y: 1680, chat: "深夜由我來守夜，進入堡壘內可以向我挑戰聖物試煉。" }
      },
      story: "身為銀白騎士團長，我立誓守護櫻花村的和平。通過我的 2 道勇氣考驗，這面「誓約之盾」就是你的了！",
      questions: drawTwoQuestions(),
      qIndex: 0,
      reward: 60, solved: false
    },
    {
      id: "npc_mage", name: "星辰梅林", role: "紫袍魔法師",
      buildingId: "b_mage", relicId: "r_mage",
      sprite: BEAD_MAGE,
      palette: { O: "#241734", H: "#7b2cbf", L: "#c77dff", S: "#ffe8d6", E: "#241734", B: "#ff9ebb", W: "#ffffff", R: "#e04868", Y: "#ffdf6b", C: "#ff4d6d", A: "#ffccd5", K: "#4a1c40" },
      indoorX: 400, indoorY: 220,
      outdoorSchedule: {
        MORNING: { x: 1060, y: 480, chat: "早安冒險者，星辰魔法塔內收藏著古老的魔法知識。" },
        NOON:    { x: 1370, y: 480, chat: "白天的星象雖然隱沒，但魔力依然在塔內流動。" },
        DUSK:    { x: 1090, y: 520, chat: "黃昏是晝夜交替的魔力時刻，進去塔裡看看吧！" },
        NIGHT:   { x: 1370, y: 540, chat: "看這片璀璨星空！夜晚正是星月魔法書力量最強的時候！" }
      },
      story: "我世代研讀星象與知識奧秘。解開我準備的 2 道謎題，「星月魔法書」就能指引你找到薔薇女王！",
      questions: drawTwoQuestions(),
      qIndex: 0,
      reward: 70, solved: false
    },
    {
      id: "npc_healer", name: "聖女愛麗絲", role: "聖光治療師",
      buildingId: "b_healer", relicId: "r_healer",
      sprite: BEAD_HEALER,
      palette: { O: "#3d2616", H: "#9c6644", L: "#ddb892", S: "#ffe8d6", E: "#3d2616", B: "#ff9ebb", W: "#ffffff", Y: "#ffd166", R: "#ff9f1c", C: "#fff3b0", A: "#ffd166", K: "#582f0e" },
      indoorX: 400, indoorY: 220,
      outdoorSchedule: {
        MORNING: { x: 1870, y: 500, chat: "早晨的露水最適合灌溉藥草田了，願聖光祝福你。" },
        NOON:    { x: 2180, y: 480, chat: "如果旅途疲累了，隨時歡迎進入白色聖堂休息。" },
        DUSK:    { x: 1900, y: 520, chat: "黃昏的微風好溫柔，聖堂內的「生命之淚」正在發光呢。" },
        NIGHT:   { x: 2180, y: 490, chat: "夜晚的螢火蟲與聖堂燭光一樣溫暖人心。" }
      },
      story: "白色聖堂永遠為旅人敞開大門。完成我的 2 道智慧問答，「生命之淚」便能助你淨化詛咒！",
      questions: drawTwoQuestions(),
      qIndex: 0,
      reward: 60, solved: false
    },
    {
      id: "npc_archer", name: "精靈羅賓", role: "森林弓箭手",
      buildingId: "b_archer", relicId: "r_archer",
      sprite: BEAD_ARCHER,
      palette: { O: "#2b1922", H: "#a4133c", L: "#ff4d6d", S: "#ffe8d6", E: "#2b1922", B: "#ff9ebb", W: "#ffffff", Y: "#ffdf6b", C: "#ff8500", A: "#ffb703", K: "#4a2c2a" },
      indoorX: 400, indoorY: 220,
      outdoorSchedule: {
        MORNING: { x: 2580, y: 660, chat: "清晨的森林充滿鳥鳴與花香，精靈的箭矢從不偏離目標！" },
        NOON:    { x: 2890, y: 660, chat: "正午陽光穿過樹葉灑下光斑，進精靈木屋看看我的收藏吧。" },
        DUSK:    { x: 2600, y: 720, chat: "黃昏時林間起霧了，小心別迷路喔。" },
        NIGHT:   { x: 2890, y: 620, chat: "夜晚的翡翠森林有螢火蟲引路，木屋裡也點著溫暖燈火。" }
      },
      story: "我與翡翠森林的精靈一同守護這片淨土。答對 2 道試煉題，「精靈之弦」就會為你帶來疾風祝福！",
      questions: drawTwoQuestions(),
      qIndex: 0,
      reward: 60, solved: false
    },
    {
      id: "npc_thief", name: "暗影傑克", role: "黑兜帽盜賊",
      buildingId: "b_thief", relicId: "r_thief",
      sprite: BEAD_THIEF,
      palette: { O: "#241422", H: "#590d22", L: "#a4133c", S: "#ffe8d6", E: "#241422", B: "#ff9ebb", W: "#ffffff", R: "#ff4d6d", C: "#9d4edd", A: "#e0aaff", K: "#241422" },
      indoorX: 400, indoorY: 220,
      outdoorSchedule: {
        MORNING: { x: 1450, y: 2210, chat: "呼啊…大白天的陽光太刺眼了，我還是比較喜歡神殿裡。" },
        NOON:    { x: 1780, y: 2210, chat: "噓！我正在檢查寶藏庫的機關，想拿聖物就進神殿找我。" },
        DUSK:    { x: 1470, y: 2240, chat: "黃昏正是暗影行動的好時機…" },
        NIGHT:   { x: 1790, y: 2240, chat: "嘿嘿，夜晚才是我的主場！我發現了開啟最終封印的線索喔！" }
      },
      story: "別看我一身黑兜帽，我只從邪惡勢力手中奪回寶物。破解我的 2 道情報測驗，就送你「幻影之鑰」！",
      questions: drawTwoQuestions(),
      qIndex: 0,
      reward: 80, solved: false
    },
    {
      id: "npc_princess", name: "芙蘿拉公主", role: "王國童話公主",
      buildingId: "b_princess", relicId: "r_princess",
      sprite: BEAD_PRINCESS,
      palette: { O: "#1d263b", H: "#adb5bd", L: "#f8f9fa", S: "#ffe8d6", E: "#1d263b", B: "#ff9ebb", W: "#ffffff", R: "#3a86ff", C: "#2b2d42", A: "#ffffff", K: "#1d263b" },
      indoorX: 400, indoorY: 220,
      outdoorSchedule: {
        MORNING: { x: 680, y: 560, chat: "早安！我最喜歡早晨在玫瑰噴泉庭園散步了。" },
        NOON:    { x: 400, y: 560, chat: "宮殿大廳裡準備了皇家下午茶，進來坐坐吧！" },
        DUSK:    { x: 660, y: 600, chat: "黃昏的晚霞把白牆染成粉金色，真像童話故事呢。" },
        NIGHT:   { x: 680, y: 550, chat: "夜晚的星光好美，希望薔薇女王也能早日恢復往日的溫柔。" }
      },
      story: "薔薇女王曾經是我最敬愛的姊姊，卻被暗影魔力蒙蔽了雙眼。請通過 2 道王室考驗並帶上「王冠之心」喚醒她！",
      questions: drawTwoQuestions(),
      qIndex: 0,
      reward: 70, solved: false
    },
    {
      id: "npc_alchemist", name: "鍊金蘇菲", role: "實驗藥劑師",
      buildingId: "b_alchemist", relicId: "r_alchemist",
      sprite: BEAD_RUBY,
      palette: { O: "#1b3a2b", H: "#52b788", L: "#b7e4c7", S: "#ffe8d6", E: "#1b3a2b", B: "#ff9ebb", W: "#ffffff", R: "#ff70a6", C: "#4ea8de", A: "#ffdf6b", K: "#3d2616" },
      indoorX: 400, indoorY: 220,
      outdoorSchedule: {
        MORNING: { x: 2560, y: 1680, chat: "早安！剛調配好一鍋會發光的彩虹藥水，要進工房看看嗎？" },
        NOON:    { x: 2890, y: 1680, chat: "正午溫度最適合提煉賢者之石了！" },
        DUSK:    { x: 2580, y: 1740, chat: "夕陽照在玻璃燒瓶上折射出好漂亮的顏色！" },
        NIGHT:   { x: 2890, y: 1690, chat: "夜晚的實驗室最安靜，正好進行「永恆藥劑」的最後測試！" }
      },
      story: "經過無數次實驗，我終於煉成了這瓶「永恆藥劑」！答對我的 2 道知識測驗就把它交給你！",
      questions: drawTwoQuestions(),
      qIndex: 0,
      reward: 70, solved: false
    }
  ];
}

// === 7. 初始化與完全重置 ===
function setup() {
  let cnv = createCanvas(windowWidth, windowHeight);
  cnv.style("touch-action", "none");
  noSmooth();
  textFont("monospace");

  nameInput = createInput(playerName);
  nameInput.attribute("maxlength", "10");
  nameInput.style("font-family", "monospace");
  nameInput.style("font-size", "16px");
  nameInput.style("text-align", "center");
  nameInput.style("background-color", "#2e273d");
  nameInput.style("color", "#fae6ec");
  nameInput.style("border", "3px solid #f4b8c8");
  nameInput.style("outline", "none");

  const flowerColors = ["#ff758f", "#ffd166", "#ffffff", "#c77dff", "#ff8fab"];
  for (let i = 0; i < 240; i++) {
    flowers.push({
      x: floor(random(60, WORLD_W - 60) / 4) * 4,
      y: floor(random(60, WORLD_H - 60) / 4) * 4,
      color: random(flowerColors)
    });
  }

  for (let i = 0; i < 42; i++) {
    butterflies.push({
      x: random(200, WORLD_W - 200),
      y: random(200, WORLD_H - 200),
      color: random(["#ffdf6b", "#ff758f", "#a8e6cf", "#ffffff"]),
      phase: random(TWO_PI)
    });
  }

  for (let i = 0; i < 75; i++) {
    fireflies.push({
      x: random(100, WORLD_W - 100),
      y: random(100, WORLD_H - 100),
      phase: random(TWO_PI)
    });
  }

  for (let i = 0; i < 65; i++) {
    titlePetals.push({
      x: random(width), y: random(height),
      size: random([4, 8]), speedY: random(1, 2.2),
      speedX: random(-0.8, 0.8), angle: random(TWO_PI)
    });
  }

  for (let i = 0; i < 120; i++) {
    worldPetals.push({
      x: random(WORLD_W), y: random(WORLD_H),
      size: random([4, 8]), speedY: random(0.8, 1.8),
      speedX: random(-0.6, 0.6), angle: random(TWO_PI)
    });
  }

  resetFullGame();
}

function resetFullGame() {
  score = 0;
  coins = 150;
  hp = maxHp;
  invulnTimer = 0;
  speedBoostTimer = 0;
  waterSplashTimer = 0;
  portalUnlocked = false;
  portalAnimTimer = 0;
  relicAwakenAnimTimer = 0;
  purifyAnimTimer = 0;
  gameMinutes = 8 * 60;
  timePhase = "MORNING";
  fxParticles = [];
  floatingTexts = [];

  sprintTrialState.active = false;
  sprintTrialState.flowers = [];
  activeTrial = null;

  player.x = 1600;
  player.y = 1200;
  player.z = 0;
  player.vz = 0;
  player.facing = 1;
  player.hat = "none";
  player.outfit = "lolita";
  player.pet = "shiba";
  player.sittingSpot = null;
  petPos = { x: 1550, y: 1200 };
  petAnim = { jumpTimer: 0, spinTimer: 0, heartTimer: 0, emoteMsg: "" };

  petCatalog.forEach(p => {
    petStats[p.id] = { hunger: 80, affection: 1, exp: 0 };
  });

  cam.x = 1600;
  cam.y = 1200;
  cam.targetX = 1600;
  cam.targetY = 1200;
  cam.zoom = 1.0;
  cam.targetZoom = 1.0;
  cam.angle = 0;
  cam.targetAngle = 0;
  cam.freePanMode = false;
  cam.viewPreset = "CLOSE";

  activeBuilding = null;
  activeNPC = null;
  quizHintVisible = false;
  quizFeedback = { text: "", color: "#ffd166", timer: 0 };
  relicUnlockPopup = { active: false, timer: 0, relic: null };

  inventory = [
    { id: "lolita", name: "金粉長捲髮蝴蝶結裝", type: "outfit", desc: "金髮大紅蝴蝶結與粉白蕾絲蓬蓬裙" },
    { id: "shiba", name: "跟班小柴犬", type: "pet", desc: "忠心可愛的赤柴夥伴" },
    { id: "bunny", name: "垂耳粉紅兔", type: "pet", desc: "戴著蝴蝶結的粉白垂耳兔" }
  ];
  systemMsg = "花費 50 金幣抽一次和風轉蛋！";
  initWorldData();
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

// === 8. 主繪圖迴圈與轉場控制 ===
function draw() {
  if (quizFeedback.timer > 0) quizFeedback.timer--;

  if (gameState === "TITLE") {
    nameInput.show();
    nameInput.position(width / 2 - 110, height * 0.64);
    nameInput.size(220, 36);
    drawTitleScreen();
  } else {
    nameInput.hide();
    if (gameState === "PLAYING") {
      updateGameTime();
      updatePlaying();
      drawPlayingScreen();
    } else if (gameState === "INDOOR") {
      updateGameTime();
      updateIndoor();
      drawIndoorScreen();
    } else if (gameState === "QUIZ") {
      if (activeBuilding) drawIndoorScreen();
      else drawPlayingScreen();
      drawQuizModal();
    } else if (gameState === "TRIAL_MEMORY") {
      updateMemoryTrial();
      drawPlayingScreen();
      drawMemoryTrialModal();
    } else if (gameState === "WARDROBE") {
      if (activeBuilding) drawIndoorScreen();
      else drawPlayingScreen();
      drawWardrobeModal();
    } else if (gameState === "PET_PANEL") {
      if (activeBuilding) drawIndoorScreen();
      else drawPlayingScreen();
      drawPetPanelModal();
    } else if (gameState === "RELIC_AWAKEN") {
      updateRelicAwaken();
      drawRelicAwakenScreen();
    } else if (gameState === "BOSS_HEAL") {
      updateBossHeal();
      drawBossHealScreen();
    } else if (gameState === "BOSS_FIGHT") {
      updateBossFight();
      drawBossFightScreen();
    } else if (gameState === "BOSS_PURIFY") {
      updateBossPurify();
      drawBossPurifyScreen();
    } else if (gameState === "GAMEOVER") {
      drawGameOverScreen();
    } else if (gameState === "ENDING") {
      updateEnding();
      drawEndingScreen();
    }
  }

  if (["PLAYING", "INDOOR", "BOSS_FIGHT"].includes(gameState)) {
    drawMobileTouchControls();
  }

  if (relicUnlockPopup.active) {
    relicUnlockPopup.timer--;
    drawRelicUnlockBanner(relicUnlockPopup.relic);
    if (relicUnlockPopup.timer <= 0) relicUnlockPopup.active = false;
  }

  if (transition.active) {
    transition.alpha += 12;
    fill(255, 224, 236, min(255, transition.alpha));
    noStroke();
    rect(0, 0, width, height);
    for (let i = 0; i < 25; i++) {
      fill(random(["#ff758f", "#ffdf6b", "#a8e6cf", "#b48ead"]));
      rect(random(width), random(height), 8, 8);
    }
    if (transition.alpha >= 255) {
      resetFullGame();
      gameState = transition.targetState;
      AudioEngine.setTrack("lolita");
      transition.active = false;
      transition.alpha = 0;
    }
  }
}

// === 9. 遊戲內時間系統 ===
function updateGameTime() {
  if (frameCount % 6 === 0) {
    gameMinutes = (gameMinutes + 1) % (24 * 60);
  }
  let hour = floor(gameMinutes / 60);
  if (hour >= 5 && hour < 11) timePhase = "MORNING";
  else if (hour >= 11 && hour < 16) timePhase = "NOON";
  else if (hour >= 16 && hour < 19) timePhase = "DUSK";
  else timePhase = "NIGHT";
}

function getFormattedTime() {
  let h = nf(floor(gameMinutes / 60), 2);
  let m = nf(gameMinutes % 60, 2);
  const labels = {
    MORNING: "🌅 早晨",
    NOON:    "☀️ 中午",
    DUSK:    "🌇 黃昏",
    NIGHT:   "🌙 夜晚"
  };
  return `${labels[timePhase]} ${h}:${m}`;
}

// === 10. 復古 16-bit 飄櫻主畫面 ===
function drawTitleScreen() {
  background("#7cc6fe");
  noStroke();

  fill("#ffffff");
  rect(width * 0.15, height * 0.16, 90, 28); rect(width * 0.17, height * 0.14, 50, 14);
  rect(width * 0.72, height * 0.20, 110, 32); rect(width * 0.75, height * 0.18, 60, 14);

  fill("#95d5b2"); rect(0, height * 0.65, width, height * 0.35);
  fill("#74c69d"); rect(0, height * 0.72, width, height * 0.28);

  fill("#e5e9f0"); rect(width * 0.25, height * 0.61, width * 0.5, 24);
  drawPixelGrid(BUILDING_PAGODA_CASTLE, { O: "#2c1e26", Y: "#ffd166", R: "#ff758f", W: "#ffffff", B: "#8ecae6", D: "#5c3a21" }, width * 0.5, height * 0.67, 8);
  drawPixelGrid(PIXEL_ROUND_TREE, { O: "#2c1e26", G: "#52b788", L: "#95d5b2", D: "#2d6a4f", T: "#8c5832" }, width * 0.22, height * 0.67, 7);
  drawPixelGrid(PIXEL_ROUND_TREE, { O: "#2c1e26", G: "#52b788", L: "#95d5b2", D: "#2d6a4f", T: "#8c5832" }, width * 0.78, height * 0.67, 7);

  drawPlayerAvatar(width * 0.5, height * 0.61, 4, 1, false);
  drawPetById("shiba", width * 0.5 - 52, height * 0.61, 4, 1);

  for (let p of titlePetals) {
    p.y += p.speedY;
    p.x += sin(p.angle) * 0.8 + p.speedX;
    p.angle += 0.03;
    if (p.y > height) { p.y = -8; p.x = random(width); }
    if (p.x < 0) p.x = width;
    if (p.x > width) p.x = 0;

    fill("#ffc2d1");
    rect(floor(p.x / 4) * 4, floor(p.y / 4) * 4, p.size, p.size);
  }

  let titleW = min(width * 0.90, 620), titleH = 124;
  let titleX = width / 2 - titleW / 2, titleY = height * 0.07;
  fill("#2c1e26");
  rect(titleX, titleY, titleW, titleH);
  stroke("#ffd166");
  strokeWeight(4);
  noFill();
  rect(titleX + 6, titleY + 6, titleW - 12, titleH - 12);

  noStroke();
  textAlign(CENTER, CENTER);
  fill("#fff5f7");
  textSize(min(width * 0.055, 34));
  text("櫻花村學園物語", width / 2, titleY + 38);
  fill("#ffd166");
  textSize(12);
  text(`📚 適用對象：11～14 歲（國小高年級～國中）｜題庫共 ${questionBank.length} 題隨機抽題`, width / 2, titleY + 74);
  fill("#a8e6cf");
  textSize(11);
  text("💡 遇難題可隨時召喚「櫻花知識精靈・小咲 [H]」提供解題線索！", width / 2, titleY + 98);

  fill("#2c1e26");
  textSize(14);
  text("請輸入冒險者暱稱：", width / 2, height * 0.64 - 18);

  let btnW = 240, btnH = 52;
  let btnX = width / 2 - btnW / 2, btnY = height * 0.76;
  let isHover = mouseX > btnX && mouseX < btnX + btnW && mouseY > btnY && mouseY < btnY + btnH;

  fill("#2c1e26");
  rect(btnX + 4, btnY + 4, btnW, btnH);
  fill(isHover ? "#ff8fab" : "#ff4d6d");
  rect(btnX, btnY, btnW, btnH);
  stroke("#ffffff");
  strokeWeight(4);
  noFill();
  rect(btnX, btnY, btnW, btnH);

  noStroke();
  fill("#ffffff");
  textSize(19);
  text("▶ PRESS START", width / 2, btnY + btnH / 2);
}

// === 11. 統一輸入向量（鍵盤與手機虛擬搖桿） ===
function getMoveInputVector() {
  let moveX = 0, moveY = 0;
  if (keyIsDown(LEFT_ARROW) || keyIsDown(65) || keysHeld["ArrowLeft"] || keysHeld["KeyA"] || keysHeld["a"]) moveX -= 1;
  if (keyIsDown(RIGHT_ARROW) || keyIsDown(68) || keysHeld["ArrowRight"] || keysHeld["KeyD"] || keysHeld["d"]) moveX += 1;
  if (keyIsDown(UP_ARROW) || keyIsDown(87) || keysHeld["ArrowUp"] || keysHeld["KeyW"] || keysHeld["w"]) moveY -= 1;
  if (keyIsDown(DOWN_ARROW) || keyIsDown(83) || keysHeld["ArrowDown"] || keysHeld["KeyS"] || keysHeld["s"]) moveY += 1;

  if (moveX !== 0 || moveY !== 0) {
    return { x: moveX, y: moveY };
  }

  if (touchJoy.active && (abs(touchJoy.dx) > 6 || abs(touchJoy.dy) > 6)) {
    return { x: touchJoy.dx / touchJoy.maxR, y: touchJoy.dy / touchJoy.maxR };
  }

  return { x: 0, y: 0 };
}

function rectsOverlap(ax, ay, aw, ah, bx, by, bw, bh) {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

function isCollidingOutdoor(px, py) {
  const fx = px - 14;
  const fy = py + 12;
  const fw = 28;
  const fh = 18;

  for (let b of buildings) {
    let cb = b.colBox;
    if (rectsOverlap(fx, fy, fw, fh, cb.x, cb.y, cb.w, cb.h)) {
      return true;
    }

    let wx = b.territoryX;
    let wy = b.territoryY;
    let ww = b.territoryW;
    let wh = b.territoryH;
    let gateCenter = b.door.x;
    let gateHalf = 100;
    let wallThick = 14;

    if (rectsOverlap(fx, fy, fw, fh, wx, wy, wallThick, wh)) return true;
    if (rectsOverlap(fx, fy, fw, fh, wx + ww - wallThick, wy, wallThick, wh)) return true;

    let leftWallW = max(0, (gateCenter - gateHalf) - wx);
    let rightWallX = gateCenter + gateHalf;
    let rightWallW = max(0, (wx + ww) - rightWallX);

    if (b.gateSide === "NORTH") {
      if (leftWallW > 0 && rectsOverlap(fx, fy, fw, fh, wx, wy, leftWallW, wallThick)) return true;
      if (rightWallW > 0 && rectsOverlap(fx, fy, fw, fh, rightWallX, wy, rightWallW, wallThick)) return true;
      if (rectsOverlap(fx, fy, fw, fh, wx, wy + wh - wallThick, ww, wallThick)) return true;
    } else {
      if (rectsOverlap(fx, fy, fw, fh, wx, wy, ww, wallThick)) return true;
      if (leftWallW > 0 && rectsOverlap(fx, fy, fw, fh, wx, wy + wh - wallThick, leftWallW, wallThick)) return true;
      if (rightWallW > 0 && rectsOverlap(fx, fy, fw, fh, rightWallX, wy + wh - wallThick, rightWallW, wallThick)) return true;
    }
  }
  return false;
}

function checkOutdoorWaterHazard() {
  let footX = player.x;
  let footY = player.y + 18;

  let onPier = (footX >= 1030 && footX <= 1074 && footY >= 1310 && footY <= 1430);
  if (onPier) return;

  let inWestLake = (footX > 922 && footX < 1192 && footY > 1350 && footY < 1590);
  let inEastPond = (footX > 2052 && footX < 2322 && footY > 1350 && footY < 1546);

  if (inWestLake || inEastPond) {
    if (invulnTimer === 0) {
      hp = max(1, hp - 1);
      invulnTimer = 55;
      waterSplashTimer = 70;
      AudioEngine.hurt();
      spawnParticles(player.x, player.y + 20, 14, ["#ffffff", "#90e0ef", "#4ea8de"], { speedMax: 4, life: 32 });
      spawnFloatingText(player.x, player.y - 50, "-1 HP", "#ff4d6d");
    }
    if (inWestLake) {
      let dTop = abs(footY - 1350), dBot = abs(1590 - footY);
      let dLeft = abs(footX - 922), dRight = abs(1192 - footX);
      let m = min(dTop, dBot, dLeft, dRight);
      if (m === dTop) player.y = 1320;
      else if (m === dBot) player.y = 1595;
      else if (m === dLeft) player.x = 895;
      else player.x = 1205;
    } else if (inEastPond) {
      let dTop = abs(footY - 1350), dBot = abs(1546 - footY);
      let dLeft = abs(footX - 2052), dRight = abs(2322 - footX);
      let m = min(dTop, dBot, dLeft, dRight);
      if (m === dTop) player.y = 1320;
      else if (m === dBot) player.y = 1555;
      else if (m === dLeft) player.x = 2025;
      else player.x = 2335;
    }
  }
}

function updateOutdoorBGM() {
  for (let b of buildings) {
    if (
      player.x >= b.territoryX && player.x <= b.territoryX + b.territoryW &&
      player.y >= b.territoryY && player.y <= b.territoryY + b.territoryH
    ) {
      AudioEngine.setTrack(b.track);
      return;
    }
  }
  AudioEngine.setTrack("lolita");
}

function updatePlaying() {
  if (invulnTimer > 0) invulnTimer--;
  if (waterSplashTimer > 0) waterSplashTimer--;
  if (portalAnimTimer > 0) portalAnimTimer--;
  if (petAnim.jumpTimer > 0) petAnim.jumpTimer--;
  if (petAnim.spinTimer > 0) petAnim.spinTimer--;
  if (petAnim.heartTimer > 0) petAnim.heartTimer--;

  for (let pr of territoryProps) {
    if (pr.animTimer > 0) pr.animTimer--;
  }

  if (sprintTrialState.active) {
    sprintTrialState.timer--;
    for (let fl of sprintTrialState.flowers) {
      if (!fl.taken && dist(player.x, player.y, fl.x, fl.y) < 42) {
        fl.taken = true;
        sprintTrialState.collected++;
        AudioEngine.collect();
        spawnParticles(fl.x, fl.y, 16, ["#ff758f", "#ffd166", "#ffffff"], { speedMax: 4.5, life: 34, shape: "star" });
        spawnFloatingText(fl.x, fl.y - 20, `光之花 (${sprintTrialState.collected}/5) 🌸`, "#ff8fab");
      }
    }
    if (sprintTrialState.collected >= 5) {
      sprintTrialState.active = false;
      let tr = fieldTrials.find(t => t.id === "trial_sprint");
      if (tr && !tr.cleared) {
        tr.cleared = true;
        coins += tr.rewardCoins;
        score += 120;
        AudioEngine.victory();
        spawnParticles(player.x, player.y - 20, 30, ["#ffd166", "#ff758f", "#ffffff"], { speedMax: 6, life: 50, shape: "star" });
        spawnFloatingText(player.x, player.y - 54, `🎉 通過關卡 I！獲得 +${tr.rewardCoins} 金幣！`, "#ffd166");
      }
    } else if (sprintTrialState.timer <= 0) {
      sprintTrialState.active = false;
      sprintTrialState.flowers = [];
      AudioEngine.hurt();
      spawnFloatingText(player.x, player.y - 48, "⏰ 時間到！可回石碑重新挑戰關卡 I", "#ff4d6d");
    }
  }

  updateOutdoorBGM();

  if (frameCount % 5 === 0) {
    let pColors = portalUnlocked
      ? ["#c77dff", "#e0aaff", "#9d4edd", "#ffd166", "#ffffff"]
      : ["#b8c0ff", "#c77dff", "#9d4edd"];
    let rx = 1600 + random(-64, 64);
    let ry = 1120 + random(-64, 64);
    spawnParticles(rx, ry, portalUnlocked ? 2 : 1, pColors, {
      speedMin: 0.2,
      speedMax: portalUnlocked ? 1.2 : 0.6,
      size: 6,
      life: 48,
      gravity: -0.02,
      upBias: 0.9,
      shape: "star"
    });
  }

  let currentSpeed = player.baseSpeed;
  if (speedBoostTimer > 0) {
    currentSpeed *= 1.5;
    speedBoostTimer--;
    if (frameCount % 4 === 0) {
      spawnParticles(player.x, player.y + 10, 1, ["#ffd166", "#ff758f", "#a8e6cf"], { speedMax: 1.5, life: 20, gravity: 0 });
    }
  }

  let inputVec = getMoveInputVector();
  player.isMoving = (inputVec.x !== 0 || inputVec.y !== 0);

  if (player.isMoving) {
    if (player.sittingSpot) {
      player.sittingSpot = null;
    }
    cam.freePanMode = false;
    let cosA = cos(-cam.angle);
    let sinA = sin(-cam.angle);
    let worldDX = inputVec.x * cosA - inputVec.y * sinA;
    let worldDY = inputVec.x * sinA + inputVec.y * cosA;
    let mag = Math.hypot(worldDX, worldDY) || 1;
    let stepX = (worldDX / mag) * currentSpeed;
    let stepY = (worldDY / mag) * currentSpeed;

    let nextX = constrain(player.x + stepX, 70, WORLD_W - 70);
    if (!isCollidingOutdoor(nextX, player.y)) player.x = nextX;

    let nextY = constrain(player.y + stepY, 70, WORLD_H - 70);
    if (!isCollidingOutdoor(player.x, nextY)) player.y = nextY;

    if (inputVec.x < -0.1) player.facing = -1;
    if (inputVec.x > 0.1) player.facing = 1;

    player.walkCycle += 0.32;
    stepSoundTimer++;
    if (stepSoundTimer % 12 === 0) {
      spawnParticles(player.x, player.y + 32, 2, ["#ffffff", "#ffc2d1"], { speedMin: 0.3, speedMax: 1.2, size: 4, life: 18, gravity: -0.02, upBias: 0.3 });
    }
    if (stepSoundTimer % 16 === 0) AudioEngine.step();
  } else {
    player.walkCycle = 0;
  }

  if (player.sittingSpot) {
    player.x = player.sittingSpot.x;
    player.y = player.sittingSpot.y;
    if (frameCount % 30 === 0) {
      spawnParticles(player.x, player.y - 24, 1, ["#ff758f", "#ffc2d1"], { speedMax: 1.2, life: 36, shape: "heart" });
    }
    if (frameCount % 120 === 0 && hp < maxHp) {
      hp = min(maxHp, hp + 1);
      AudioEngine.heal();
      spawnFloatingText(player.x, player.y - 44, "休憩回復 +1 HP ♥", "#ff8fab");
    }
  }

  checkOutdoorWaterHazard();

  for (let wc of worldCoins) {
    if (!wc.taken && dist(player.x, player.y, wc.x, wc.y) < 38) {
      wc.taken = true;
      coins += 15;
      score += 30;
      AudioEngine.collect();
      spawnParticles(wc.x, wc.y, 14, ["#ffd166", "#ffffff", "#ffdf6b"], { speedMax: 4.5, life: 32, shape: "star" });
      spawnFloatingText(wc.x, wc.y - 16, "+15 金幣 ✨", "#ffd166");
    }
  }

  if (keyIsDown(219) || keysHeld["BracketLeft"]) cam.targetAngle -= 0.025;
  if (keyIsDown(221) || keysHeld["BracketRight"]) cam.targetAngle += 0.025;

  if (!cam.freePanMode) {
    cam.targetX = player.x;
    cam.targetY = player.y;
  }
  cam.x = lerp(cam.x, cam.targetX, 0.14);
  cam.y = lerp(cam.y, cam.targetY, 0.14);
  cam.zoom = lerp(cam.zoom, cam.targetZoom, 0.12);
  cam.angle = lerp(cam.angle, cam.targetAngle, 0.14);

  petPos.x = lerp(petPos.x, player.x - 48 * player.facing, 0.09);
  petPos.y = lerp(petPos.y, player.y + 12, 0.09);

  let collectedCount = relics.filter(r => r.collected).length;
  if (collectedCount === relics.length && !portalUnlocked) {
    portalUnlocked = true;
    relicAwakenAnimTimer = 190;
    gameState = "RELIC_AWAKEN";
    AudioEngine.purifyBeam();
    spawnParticles(1600, 1120, 45, ["#c77dff", "#e0aaff", "#ff758f", "#ffd166", "#ffffff"], { speedMax: 7, life: 60, shape: "star" });
  }

  for (let wp of worldPetals) {
    wp.y += wp.speedY;
    wp.x += sin(wp.angle) * 0.7 + wp.speedX;
    wp.angle += 0.025;
    if (wp.y > WORLD_H) { wp.y = 0; wp.x = random(WORLD_W); }
    if (wp.x < 0) wp.x = WORLD_W;
    if (wp.x > WORLD_W) wp.x = 0;
  }
}

function drawNonTerritoryWorldDetails() {
  noStroke();

  const bgTile = 96;
  fill(255, 255, 255, 18);
  for (let gx = 0; gx < WORLD_W; gx += bgTile) {
    for (let gy = 0; gy < WORLD_H; gy += bgTile) {
      if ((floor(gx / bgTile) + floor(gy / bgTile)) % 2 === 0) {
        rect(gx, gy, bgTile, bgTile);
      }
    }
  }

  fill("#f4e1d2"); rect(912, 1340, 290, 260);
  fill("#4ea8de"); rect(920, 1348, 274, 244);
  fill("#90e0ef"); rect(936, 1364, 242, 212);
  fill("#8c5832"); rect(1030, 1318, 44, 110);
  fill("#b07d4f"); rect(1034, 1318, 36, 106);
  let duckX = 1090 + sin(frameCount * 0.03) * 24;
  fill("#ffd166"); rect(duckX, 1460, 16, 12); rect(duckX + 10, 1452, 8, 8);
  fill("#ff8500"); rect(duckX + 18, 1455, 4, 4);

  fill("#f4e1d2"); rect(2042, 1340, 290, 216);
  fill("#4ea8de"); rect(2050, 1348, 274, 200);
  fill("#90e0ef"); rect(2066, 1364, 242, 168);
  fill("#52b788"); rect(2130, 1418, 24, 20); rect(2220, 1458, 24, 20);
  fill("#ff8fab"); rect(2138, 1422, 8, 8);

  const drawRoadH = (x1, x2, cy, w = 68) => {
    let lx = min(x1, x2), rx = max(x1, x2);
    fill("#adb5bd"); rect(lx, cy - w / 2 - 5, rx - lx, w + 10);
    fill("#e9ecef"); rect(lx, cy - w / 2, rx - lx, w);
    fill("#dee2e6");
    for (let sx = lx + 16; sx < rx - 20; sx += 44) rect(sx, cy - 3, 22, 6);
  };
  const drawRoadV = (cx, y1, y2, w = 64) => {
    let ty = min(y1, y2), by = max(y1, y2);
    fill("#adb5bd"); rect(cx - w / 2 - 5, ty, w + 10, by - ty);
    fill("#e9ecef"); rect(cx - w / 2, ty, w, by - ty);
    fill("#dee2e6");
    for (let sy = ty + 16; sy < by - 20; sy += 44) rect(cx - 3, sy, 6, 22);
  };

  drawRoadH(540, 2740, 1150, 72);
  drawRoadH(1220, 2030, 840, 62);
  drawRoadV(1220, 740, 840, 60);
  drawRoadV(2030, 740, 840, 60);
  drawRoadV(1600, 840, 1020, 68);
  drawRoadV(540, 800, 1320, 64);
  drawRoadV(2740, 930, 1320, 64);
  drawRoadV(1600, 1240, 1280, 68);
  drawRoadH(1600, 1660, 1280, 62);
  drawRoadV(1660, 1280, 1320, 62);
  drawRoadV(1248, 1150, 1865, 58);
  drawRoadH(1248, 1620, 1865, 58);
  drawRoadV(1620, 1865, 1910, 62);

  fill("#ff758f"); rect(1820, 950, 110, 84);
  fill("#ffffff");
  for (let px = 1820; px < 1930; px += 22) {
    for (let py = 950; py < 1034; py += 21) {
      if ((floor(px / 22) + floor(py / 21)) % 2 === 0) rect(px, py, 11, 10);
    }
  }
  fill("#8c5832"); rect(1862, 976, 26, 20);
  fill("#ffd166"); rect(1842, 996, 12, 12);
  fill("#ff4d6d"); rect(1896, 984, 12, 12);

  fill("#8c5832"); rect(1450, 1085, 8, 28);
  fill("#f4e1d2"); rect(1434, 1072, 42, 16);
  fill("#2c1e26"); rect(1440, 1078, 30, 4);

  fill("#8c5832"); rect(1220, 1086, 64, 18); rect(1980, 1086, 64, 18);
  fill("#5c3a21"); rect(1220, 1078, 64, 8); rect(1980, 1078, 64, 8);

  fill("#ffffff");
  rect(280, 950, 220, 6); rect(280, 1065, 220, 6);
  for (let fx = 280; fx <= 500; fx += 44) {
    rect(fx, 944, 8, 24);
    rect(fx, 1058, 8, 24);
  }
  for (let sh of sheepList) {
    let sx = sh.baseX + sin(frameCount * 0.02 + sh.phase) * 14;
    let sy = sh.baseY + cos(frameCount * 0.015 + sh.phase) * 6;
    fill("#2c1e26"); rect(sx - 12, sy - 10, 28, 20);
    fill("#ffffff"); rect(sx - 10, sy - 8, 24, 16);
    fill("#2c1e26"); rect(sx + 10, sy - 6, 10, 10);
    rect(sx - 8, sy + 8, 4, 6); rect(sx + 4, sy + 8, 4, 6);
  }

  const greenTreePal = { O: "#2c1e26", G: "#52b788", L: "#95d5b2", D: "#2d6a4f", T: "#8c5832" };
  const sakuraTreePal = { O: "#2c1e26", G: "#ff8fab", L: "#ffc2d1", D: "#e04868", T: "#6f4e37" };
  for (let tr of outdoorTrees) {
    drawPixelGrid(PIXEL_ROUND_TREE, tr.pink ? sakuraTreePal : greenTreePal, tr.x, tr.y, 4.5);
  }

  for (let lp of streetLamps) {
    fill("#2c1e26"); rect(lp.x - 3, lp.y - 36, 6, 36);
    fill("#4a4e69"); rect(lp.x - 8, lp.y - 44, 16, 10);
    if (timePhase === "NIGHT" || timePhase === "DUSK") {
      fill(255, 223, 107, 65);
      ellipse(lp.x, lp.y - 38, 76, 76);
      fill("#ffd166");
    } else {
      fill("#fff3b0");
    }
    rect(lp.x - 5, lp.y - 42, 10, 8);
  }

  let coinBob = sin(frameCount * 0.1) * 4;
  for (let wc of worldCoins) {
    if (wc.taken) continue;
    fill("#2c1e26"); rect(wc.x - 9, wc.y - 11 + coinBob, 18, 22);
    fill("#ffd166"); rect(wc.x - 7, wc.y - 9 + coinBob, 14, 18);
    fill("#ffffff"); rect(wc.x - 3, wc.y - 5 + coinBob, 4, 10);
  }
}

function drawFieldTrials() {
  for (let tr of fieldTrials) {
    let isNear = dist(player.x, player.y, tr.x, tr.y) < 76;
    if (isNear) {
      drawInteractHalo(tr.x, tr.y + 10, tr.color, 76, 32);
    }

    fill("#2c1e26"); rect(tr.x - 24, tr.y - 4, 48, 20);
    fill("#4a4e69"); rect(tr.x - 18, tr.y - 42, 36, 42);
    stroke(tr.cleared ? "#a3be8c" : tr.color); strokeWeight(3); noFill();
    rect(tr.x - 18, tr.y - 42, 36, 42); noStroke();

    let gemFloat = sin(frameCount * 0.1 + tr.x) * 4;
    fill(tr.cleared ? "#a3be8c" : tr.color);
    rect(tr.x - 10, tr.y - 62 + gemFloat, 20, 20);
    fill("#ffffff");
    rect(tr.x - 4, tr.y - 56 + gemFloat, 8, 8);

    fill("#1c1824"); rect(tr.x - 76, tr.y - 90, 152, 22);
    fill(tr.cleared ? "#a3be8c" : "#ffd166");
    textAlign(CENTER, CENTER); textSize(11);
    text(tr.cleared ? `✔ ${tr.name}` : `★ ${tr.name}`, tr.x, tr.y - 79);

    if (isNear) {
      fill("#ff4d6d"); rect(tr.x - 70, tr.y - 116, 140, 22);
      fill("#ffffff"); textSize(11);
      text(tr.cleared ? "按 [E] 再次體驗關卡" : "按 [E] 開始試煉挑戰", tr.x, tr.y - 105);
    }
  }

  if (sprintTrialState.active) {
    let pulse = sin(frameCount * 0.2) * 5;
    for (let fl of sprintTrialState.flowers) {
      if (fl.taken) continue;
      fill(255, 117, 143, 90);
      ellipse(fl.x, fl.y, 44 + pulse, 44 + pulse);
      fill("#ff758f");
      rect(fl.x - 12, fl.y - 12, 24, 24);
      fill("#ffd166");
      rect(fl.x - 5, fl.y - 5, 10, 10);
    }
  }
}

function startFieldTrial(tr) {
  AudioEngine.talk();
  if (tr.type === "SPRINT") {
    sprintTrialState.active = true;
    sprintTrialState.timer = sprintTrialState.maxTime;
    sprintTrialState.collected = 0;
    sprintTrialState.flowers = [
      { x: 760, y: 1150, taken: false },
      { x: 640, y: 1030, taken: false },
      { x: 840, y: 980, taken: false },
      { x: 1060, y: 1040, taken: false },
      { x: 1150, y: 1160, taken: false }
    ];
    speedBoostTimer = max(speedBoostTimer, 300);
    spawnParticles(tr.x, tr.y - 20, 20, ["#ff758f", "#ffd166", "#ffffff"], { speedMax: 5, life: 40, shape: "star" });
    spawnFloatingText(tr.x, tr.y - 60, "🌸 衝刺開始！18秒內收集5朵光之花！", "#ff8fab");
  } else if (tr.type === "MEMORY") {
    activeTrial = tr;
    memoryTrialState.sequence = [floor(random(4)), floor(random(4)), floor(random(4)), floor(random(4))];
    memoryTrialState.playerInput = [];
    memoryTrialState.showingStep = 0;
    memoryTrialState.showTimer = 45;
    memoryTrialState.phase = "SHOW";
    gameState = "TRIAL_MEMORY";
  } else if (tr.type === "QUIZ_STAGE") {
    quizHintVisible = false;
    quizFeedback = { text: "", color: "#ffd166", timer: 0 };
    activeNPC = {
      name: tr.name,
      role: "櫻花村試煉古碑",
      story: tr.subtitle,
      questions: tr.questions,
      qIndex: 0,
      reward: tr.rewardCoins,
      solved: tr.cleared,
      trialRef: tr
    };
    gameState = "QUIZ";
  }
}

function updateMemoryTrial() {
  if (memoryTrialState.phase === "SHOW") {
    memoryTrialState.showTimer--;
    if (memoryTrialState.showTimer <= 0) {
      memoryTrialState.showingStep++;
      if (memoryTrialState.showingStep >= memoryTrialState.sequence.length) {
        memoryTrialState.phase = "INPUT";
      } else {
        memoryTrialState.showTimer = 42;
        const tones = [523.25, 659.25, 783.99, 1046.5];
        AudioEngine.sfx(tones[memoryTrialState.sequence[memoryTrialState.showingStep]], "sine", 0.25);
      }
    }
  }
}

function drawMemoryTrialModal() {
  fill(0, 0, 0, 175); rect(0, 0, width, height);
  let boxW = min(width * 0.88, 520), boxH = 340;
  let boxX = width / 2 - boxW / 2, boxY = height / 2 - boxH / 2;

  fill("#1c1824"); rect(boxX, boxY, boxW, boxH);
  stroke("#c77dff"); strokeWeight(4); noFill(); rect(boxX, boxY, boxW, boxH); noStroke();

  textAlign(CENTER, CENTER);
  fill("#ffd166"); textSize(17);
  text("✨ 關卡 II：星辰符文記憶試煉 ✨", width / 2, boxY + 34);

  fill("#fae6ec"); textSize(13);
  if (memoryTrialState.phase === "SHOW") {
    text(`請仔細記住發光順序 (${memoryTrialState.showingStep + 1}/4)...`, width / 2, boxY + 68);
  } else {
    text(`請依序點擊剛剛發光的寶石 (${memoryTrialState.playerInput.length}/4)！`, width / 2, boxY + 68);
  }

  const gems = [
    { name: "紅薔薇", col: "#ff4d6d", tone: 523.25 },
    { name: "金太陽", col: "#ffd166", tone: 659.25 },
    { name: "翠精靈", col: "#52b788", tone: 783.99 },
    { name: "紫星辰", col: "#c77dff", tone: 1046.5 }
  ];

  let litIdx = (memoryTrialState.phase === "SHOW" && memoryTrialState.showTimer > 12)
    ? memoryTrialState.sequence[memoryTrialState.showingStep]
    : -1;

  for (let i = 0; i < 4; i++) {
    let gx = boxX + 55 + i * ((boxW - 110) / 3);
    let gy = boxY + 170;
    let isLit = (litIdx === i);

    fill(isLit ? "#ffffff" : gems[i].col);
    rect(gx - 34, gy - 34, 68, 68);
    stroke(isLit ? "#ffd166" : "#ffffff"); strokeWeight(isLit ? 5 : 2); noFill();
    rect(gx - 34, gy - 34, 68, 68); noStroke();

    fill("#fae6ec"); textSize(12);
    text(gems[i].name, gx, gy + 52);
  }

  fill("#5c4d73"); rect(width / 2 - 70, boxY + boxH - 52, 140, 34);
  fill("#ffffff"); textSize(12);
  text("放棄返回 [ESC]", width / 2, boxY + boxH - 35);
}

function drawCleanTownTerritories() {
  noStroke();
  const tileSize = 48;

  for (let b of buildings) {
    for (let tx = b.territoryX; tx < b.territoryX + b.territoryW; tx += tileSize) {
      for (let ty = b.territoryY; ty < b.territoryY + b.territoryH; ty += tileSize) {
        let isEven = ((floor(tx / tileSize) + floor(ty / tileSize)) % 2 === 0);
        fill(isEven ? b.grassA : b.grassB);
        rect(tx, ty, min(tileSize, b.territoryX + b.territoryW - tx), min(tileSize, b.territoryY + b.territoryH - ty));
      }
    }

    let wx = b.territoryX, wy = b.territoryY, ww = b.territoryW, wh = b.territoryH;
    let gateCenter = b.door.x;
    let gateHalf = 100;
    let leftWallW = max(0, (gateCenter - gateHalf) - wx);
    let rightWallX = gateCenter + gateHalf;
    let rightWallW = max(0, (wx + ww) - rightWallX);

    fill("#ffffff");
    rect(wx, wy, 14, wh);
    rect(wx + ww - 14, wy, 14, wh);

    if (b.gateSide === "NORTH") {
      fill("#ffffff");
      if (leftWallW > 0) rect(wx, wy, leftWallW, 14);
      if (rightWallW > 0) rect(rightWallX, wy, rightWallW, 14);
      rect(wx, wy + wh - 14, ww, 14);

      fill("#ced4da");
      if (leftWallW > 0) rect(wx, wy + 10, leftWallW, 4);
      if (rightWallW > 0) rect(rightWallX, wy + 10, rightWallW, 4);
      rect(wx, wy + wh - 4, ww, 4);

      fill("#f4e1d2");
      rect(gateCenter - 32, wy - 4, 64, b.door.y - wy + 12);

      fill("#ffffff");
      rect(gateCenter - gateHalf - 16, wy - 14, 24, 34);
      rect(gateCenter + gateHalf - 8, wy - 14, 24, 34);
      fill(b.roofColor);
      rect(gateCenter - gateHalf - 18, wy - 20, 28, 8);
      rect(gateCenter + gateHalf - 10, wy - 20, 28, 8);
    } else {
      fill("#ffffff");
      rect(wx, wy, ww, 14);
      if (leftWallW > 0) rect(wx, wy + wh - 14, leftWallW, 14);
      if (rightWallW > 0) rect(rightWallX, wy + wh - 14, rightWallW, 14);

      fill("#ced4da");
      rect(wx, wy + 10, ww, 4);
      if (leftWallW > 0) rect(wx, wy + wh - 4, leftWallW, 4);
      if (rightWallW > 0) rect(rightWallX, wy + wh - 4, rightWallW, 4);

      fill("#f4e1d2");
      rect(gateCenter - 32, b.door.y + 4, 64, (wy + wh) - b.door.y + 10);

      fill("#ffffff");
      rect(gateCenter - gateHalf - 16, wy + wh - 32, 24, 34);
      rect(gateCenter + gateHalf - 8, wy + wh - 32, 24, 34);
      fill(b.roofColor);
      rect(gateCenter - gateHalf - 18, wy + wh - 38, 28, 8);
      rect(gateCenter + gateHalf - 10, wy + wh - 38, 28, 8);
    }

    const treePal = { O: "#2c1e26", G: "#52b788", L: "#95d5b2", D: "#2d6a4f", T: "#8c5832" };
    drawPixelGrid(PIXEL_ROUND_TREE, treePal, wx + 44, wy + 70, 4);
    drawPixelGrid(PIXEL_ROUND_TREE, treePal, wx + ww - 44, wy + 70, 4);
  }
}

function drawTerritoryEntranceDecor() {
  noStroke();

  fill("#ffffff"); rect(1355, 1660, 110, 66);
  fill("#90e0ef"); rect(1363, 1668, 94, 50);
  fill("#ff8fab"); rect(1390, 1678, 40, 26);
  fill("#ffffff"); rect(1402, 1668, 16, 12);
  fill("#ff4d6d"); rect(1406, 1660, 8, 8);

  let swingOffset = (player.sittingSpot && player.sittingSpot.id === "prop_swing")
    ? sin(frameCount * 0.14) * 14
    : sin(frameCount * 0.04) * 4;
  fill("#8c5832");
  rect(1382, 1480, 6, 56);
  rect(1432, 1480, 6, 56);
  fill("#ff4d6d");
  rect(1376, 1476, 68, 8);
  stroke("#ffd166"); strokeWeight(2);
  line(1396, 1484, 1396 + swingOffset, 1522);
  line(1424, 1484, 1424 + swingOffset, 1522);
  noStroke();
  fill("#ff8fab");
  rect(1390 + swingOffset, 1520, 40, 8);

  let bunnyHop = abs(sin(frameCount * 0.1)) * 6;
  fill("#ffffff"); rect(1485, 1690 - bunnyHop, 14, 12); rect(1487, 1682 - bunnyHop, 4, 8); rect(1493, 1682 - bunnyHop, 4, 8);

  fill("#8c5832"); rect(1850, 1670, 112, 48);
  fill("#ff758f"); rect(1844, 1652, 124, 18);
  fill("#ffffff"); rect(1858, 1652, 16, 18); rect(1890, 1652, 16, 18); rect(1922, 1652, 16, 18);
  fill("#ffd166"); rect(1866, 1682, 14, 10); fill("#a8e6cf"); rect(1892, 1682, 14, 10); fill("#ff8fab"); rect(1918, 1682, 14, 10);

  fill("#ffffff"); rect(275, 595, 96, 58);
  fill("#90e0ef"); rect(283, 603, 80, 42);
  fill("#ffffff"); rect(315, 585, 16, 30);
  fill("#ffd166"); rect(319, 577, 8, 8);

  fill("#e04868"); rect(516, 510, 48, 160);
  fill("#ffd166"); rect(512, 510, 4, 160); rect(564, 510, 4, 160);
  fill("#ffffff"); rect(496, 595, 12, 48); rect(572, 595, 12, 48);
  fill("#ff8fab"); rect(492, 583, 96, 14);
  fill("#ff4d6d"); rect(510, 585, 10, 10); rect(535, 585, 10, 10); rect(560, 585, 10, 10);

  let dummyProp = territoryProps.find(p => p.id === "prop_dummy");
  let dummyShake = (dummyProp && dummyProp.animTimer > 0) ? sin(frameCount * 0.9) * 6 : 0;
  fill("#4ea8de"); rect(250, 1765, 160, 34); rect(670, 1765, 160, 34);
  fill("#8c5832"); rect(305 + dummyShake, 1660, 18, 52); rect(290 + dummyShake, 1676, 48, 12);
  fill("#ffd166"); rect(365, 1670, 34, 38);
  fill("#e04868"); rect(373, 1678, 18, 18);
  fill("#ffffff"); rect(378, 1683, 8, 8);

  fill("#2c1e26"); rect(685, 1615, 6, 65); rect(795, 1615, 6, 65);
  fill("#3b6ea5"); rect(691, 1618, 28, 20); rect(801, 1618, 28, 20);
  fill("#ffd166"); rect(698, 1624, 12, 8); rect(808, 1624, 12, 8);

  stroke("#7b2cbf"); strokeWeight(3); noFill();
  ellipse(1220, 580, 124, 60);
  stroke("#ffd166"); strokeWeight(2);
  ellipse(1220, 580, 76, 36);
  noStroke();

  fill("#7b2cbf"); rect(1000, 550, 18, 42); rect(1022, 564, 14, 28); rect(984, 568, 14, 24);
  fill("#e0aaff"); rect(1004, 554, 6, 18); rect(1025, 568, 4, 12);

  let bookY = sin(frameCount * 0.07) * 6;
  fill("#7b5294"); rect(1105, 535 + bookY, 24, 18); fill("#ffd166"); rect(1109, 539 + bookY, 16, 10);

  fill("#ffffff"); rect(1795, 540, 82, 56);
  fill("#90e0ef"); rect(1803, 548, 66, 40);
  fill("#ffd166"); rect(1832, 554, 8, 28); rect(1822, 564, 28, 8);

  fill("#8c5832"); rect(1790, 615, 96, 54);
  fill("#5c3a21"); rect(1796, 621, 84, 42);
  fill("#52b788"); rect(1804, 627, 14, 12); rect(1828, 627, 14, 12); rect(1852, 627, 14, 12);

  for (let i = 0; i < 3; i++) {
    let tx = 2910 + i * 44;
    let ty = 640 + i * 36;
    fill("#8c5832"); rect(tx + 12, ty + 28, 8, 16);
    fill("#ffffff"); rect(tx, ty, 32, 32);
    fill("#e04868"); rect(tx + 6, ty + 6, 20, 20);
    fill("#ffd166"); rect(tx + 12, ty + 12, 8, 8);
  }

  fill("#8c5832"); rect(2510, 650, 44, 14);
  let fireFlicker = (floor(frameCount / 6) % 2 === 0) ? 16 : 12;
  fill("#ff8500"); rect(2520, 650 - fireFlicker, 24, fireFlicker);
  fill("#ffd166"); rect(2526, 650 - fireFlicker + 4, 12, fireFlicker - 4);

  fill("#5c3a21"); rect(2480, 1710, 110, 64);
  fill("#ff70a6"); rect(2492, 1722, 12, 18);
  fill("#90e0ef"); rect(2514, 1722, 12, 18);
  fill("#a8e6cf"); rect(2536, 1722, 12, 18);
  fill("#ffd166"); rect(2558, 1722, 14, 18);

  fill("#2b2d42"); rect(2870, 1735, 74, 52);
  fill("#8c5832"); rect(2880, 1787, 54, 10);
  fill("#74c69d"); rect(2878, 1727, 58, 12);
  let bubbleY1 = (frameCount * 1.6) % 44;
  let bubbleY2 = ((frameCount + 20) * 1.4) % 44;
  fill("#ff70a6"); rect(2890, 1722 - bubbleY1, 10, 10);
  fill("#ffd166"); rect(2916, 1722 - bubbleY2, 8, 8);

  fill("#2c1e26"); rect(1480, 2240, 16, 20); rect(1744, 2240, 16, 20);
  fill("#9d4edd"); rect(1482, 2228, 12, 12); rect(1746, 2228, 12, 12);

  fill("#ffd166"); rect(1330, 2260, 74, 34); rect(1346, 2244, 42, 16);
  drawPixelGrid(SPRITE_CHEST, { O: "#2c1e26", T: "#8c5832", Y: "#ffd166" }, 1435, 2295, 4);
}

function drawTerritoryPropsPrompts() {
  for (let pr of territoryProps) {
    let isNear = dist(player.x, player.y, pr.x, pr.y) < 68;
    let isSittingHere = (player.sittingSpot && player.sittingSpot.id === pr.id);
    if (isNear && !isSittingHere) {
      drawInteractHalo(pr.x, pr.y, "#a8e6cf", 76, 30);
      fill("#2c1e26");
      rect(pr.x - 86, pr.y - 54, 172, 24);
      stroke("#a8e6cf"); strokeWeight(2); noFill();
      rect(pr.x - 86, pr.y - 54, 172, 24); noStroke();
      fill("#a8e6cf");
      textAlign(CENTER, CENTER);
      textSize(11);
      text(`按 [E] ${pr.hint}`, pr.x, pr.y - 42);
    } else if (isSittingHere) {
      fill("#2c1e26");
      rect(pr.x - 86, pr.y - 78, 172, 22);
      fill("#ff8fab");
      textAlign(CENTER, CENTER);
      textSize(11);
      text("休憩中 (方向鍵起身)", pr.x, pr.y - 67);
    }
  }
}

function interactWithTerritoryProp(pr) {
  pr.animTimer = 60;
  if (pr.type === "SIT_BENCH" || pr.type === "SIT_PICNIC" || pr.type === "SWING") {
    player.sittingSpot = pr;
    player.x = pr.x;
    player.y = pr.y;
    AudioEngine.petHappy();
    spawnParticles(pr.x, pr.y - 20, 14, ["#ff758f", "#ffc2d1", "#ffd166"], { speedMax: 3, life: 40, shape: "heart" });
    spawnFloatingText(pr.x, pr.y - 46, `${pr.label}・悠閒休憩中 ♥`, "#ff8fab");
  } else if (pr.type === "FOUNTAIN") {
    if (coins >= 5) {
      coins -= 5;
      AudioEngine.collect();
      let winBonus = random([0, 15, 30, 50]);
      coins += winBonus;
      spawnParticles(pr.x, pr.y - 16, 26, ["#90e0ef", "#ffd166", "#ffffff", "#ff8fab"], { speedMax: 5.5, life: 50, shape: "star" });
      spawnParticles(pr.x, pr.y, 1, ["#90e0ef"], { shape: "ring", maxR: 120, life: 26 });
      spawnFloatingText(pr.x, pr.y - 48, winBonus > 0 ? `噴泉祝福！獲得 +${winBonus} 金幣 ✨` : "水花閃耀・心靈平靜 ✨", "#ffd166");
    } else {
      AudioEngine.hurt();
      spawnFloatingText(pr.x, pr.y - 40, "金幣不足 5 枚！", "#ff4d6d");
    }
  } else if (pr.type === "DUMMY") {
    score += 20;
    AudioEngine.jump();
    spawnParticles(pr.x, pr.y - 20, 18, ["#ffd166", "#ffffff", "#4ea8de"], { speedMax: 5, life: 32, shape: "star" });
    spawnFloatingText(pr.x, pr.y - 52, "劍術連擊！+20 分 ⚔️", "#bde0fe");
  } else if (pr.type === "CRYSTAL") {
    AudioEngine.heal();
    const fortunes = ["★ 大吉：今日財運與星光同在！", "★ 星輝：聖物共鳴力大幅提升！", "★ 幸運：薔薇花神正微笑看著你！"];
    spawnParticles(pr.x, pr.y - 20, 24, ["#c77dff", "#e0aaff", "#ffd166"], { speedMax: 4.5, life: 48, shape: "star" });
    spawnFloatingText(pr.x, pr.y - 52, random(fortunes), "#e0aaff");
  } else if (pr.type === "ALTAR") {
    hp = maxHp;
    AudioEngine.heal();
    spawnParticles(pr.x, pr.y - 24, 28, ["#ffd166", "#ffffff", "#a8e6cf"], { speedMax: 5, life: 52, shape: "heart" });
    spawnParticles(pr.x, pr.y, 1, ["#ffd166"], { shape: "ring", maxR: 130, life: 28 });
    spawnFloatingText(pr.x, pr.y - 52, "聖光洗禮！HP 完全恢復 ♥", "#ffd166");
  } else if (pr.type === "TARGET") {
    coins += 5;
    score += 25;
    AudioEngine.collect();
    spawnParticles(pr.x, pr.y - 10, 20, ["#ff4d6d", "#ffd166", "#a3be8c"], { speedMax: 5, life: 38, shape: "star" });
    spawnFloatingText(pr.x, pr.y - 48, "正中紅心！+5 金幣 🎯", "#a3be8c");
  } else if (pr.type === "CAULDRON") {
    speedBoostTimer = 600;
    AudioEngine.gacha();
    spawnParticles(pr.x, pr.y - 20, 26, ["#ff70a6", "#74c69d", "#ffd166", "#90e0ef"], { speedMax: 5, life: 48, shape: "heart" });
    spawnFloatingText(pr.x, pr.y - 52, "喝下彩虹魔藥！移動速度 UP ⚡", "#ff70a6");
  } else if (pr.type === "TREASURE_SPIN") {
    let prize = random([10, 20, 35]);
    coins += prize;
    AudioEngine.collect();
    spawnParticles(pr.x, pr.y - 16, 22, ["#ffd166", "#9d4edd", "#ffffff"], { speedMax: 5, life: 42, shape: "star" });
    spawnFloatingText(pr.x, pr.y - 48, `幸運轉盤開出 +${prize} 金幣 🎲`, "#ffd166");
  }
}

function drawFairyTaleTerritorySign(b) {
  let sx = b.signPos.x;
  let sy = b.signPos.y;
  let w = 236;
  let h = 38;

  noStroke();
  fill("#e04868");
  rect(sx - w / 2 - 18, sy - 12, 22, 24);
  rect(sx + w / 2 - 4, sy - 12, 22, 24);
  fill("#ff8fab");
  rect(sx - w / 2 - 14, sy - 8, 14, 16);
  rect(sx + w / 2, sy - 8, 14, 16);

  fill("#2c1e26");
  rect(sx - w / 2, sy - h / 2, w, h);
  stroke("#ffd166");
  strokeWeight(3);
  noFill();
  rect(sx - w / 2, sy - h / 2, w, h);
  stroke("#ff8fab");
  strokeWeight(1);
  rect(sx - w / 2 + 4, sy - h / 2 + 4, w - 8, h - 8);
  noStroke();

  fill("#ffd166");
  rect(sx - 6, sy - h / 2 - 6, 12, 6);
  fill("#ff758f");
  rect(sx - w / 2 + 12, sy - 4, 8, 8);
  rect(sx + w / 2 - 20, sy - 4, 8, 8);

  fill("#fff5f7");
  textAlign(CENTER, CENTER);
  textSize(14);
  text(`✦ ${b.name} ✦`, sx, sy + 1);
}

function drawPlayingScreen() {
  const skyColors = {
    MORNING: "#80ed99",
    NOON:    "#72df8b",
    DUSK:    "#b5838d",
    NIGHT:   "#2b2d42"
  };
  background(portalUnlocked ? "#592e53" : skyColors[timePhase]);

  push();
  translate(width / 2, height / 2);
  scale(cam.zoom);
  rotate(cam.angle);
  translate(-cam.x, -cam.y);

  noStroke();

  drawNonTerritoryWorldDetails();
  drawCleanTownTerritories();
  drawCentralPlaza();

  for (let f of flowers) {
    fill(f.color);
    rect(f.x, f.y, 4, 4);
    rect(f.x + 4, f.y + 4, 4, 4);
  }

  drawFieldTrials();
  drawTerritoryEntranceDecor();
  drawAllBuildingsComplete();
  drawTerritoryPropsPrompts();

  for (let npc of npcs) {
    let sched = npc.outdoorSchedule[timePhase];
    let isNear = dist(player.x, player.y, sched.x, sched.y) < 80;
    if (isNear) {
      drawInteractHalo(sched.x, sched.y + 28, "#ff8fab", 68, 26);
    }

    drawPixelGrid(npc.sprite, npc.palette, sched.x, sched.y + 34, P, 1);

    textAlign(CENTER, CENTER);
    textSize(11);
    fill("#2c1e26");
    rect(sched.x - 56, sched.y - 62, 112, 20);
    fill(npc.solved ? "#a3be8c" : "#ffd166");
    text(npc.solved ? "✔ 聖物已託付" : `${npc.role} (${npc.qIndex}/2)`, sched.x, sched.y - 52);

    fill("#2c1e26");
    rect(sched.x - 42, sched.y + 38, 84, 18);
    fill("#ffffff");
    text(npc.name, sched.x, sched.y + 47);

    if (isNear) {
      fill("#ff4d6d");
      rect(sched.x - 62, sched.y - 88, 124, 22);
      fill("#ffffff");
      text("按 [E] 聊天打聽", sched.x, sched.y - 77);
    }
  }

  if (player.pet !== "none") {
    let petBounce = player.isMoving ? floor(abs(sin(player.walkCycle)) * 2) * P : 0;
    if (petAnim.jumpTimer > 0) petBounce += abs(sin(petAnim.jumpTimer * 0.35)) * 18;
    let petFlip = (petAnim.spinTimer > 0 && floor(petAnim.spinTimer / 4) % 2 === 0) ? -player.facing : player.facing;
    drawPetById(player.pet, petPos.x, petPos.y + 24 - petBounce, P, petFlip);

    let nearPet = dist(player.x, player.y, petPos.x, petPos.y) < 75;
    if (nearPet && !player.isMoving) {
      fill("#2c1e26");
      rect(petPos.x - 54, petPos.y - 42, 108, 20);
      fill("#ffd166");
      textAlign(CENTER, CENTER);
      textSize(10);
      text("按 [F] 摸摸寵物 ♥", petPos.x, petPos.y - 32);
    }
    if (petAnim.heartTimer > 0 && petAnim.emoteMsg) {
      fill("#ff4d6d");
      rect(petPos.x - 58, petPos.y - 66, 116, 20);
      fill("#ffffff");
      textAlign(CENTER, CENTER);
      textSize(10);
      text(petAnim.emoteMsg, petPos.x, petPos.y - 56);
    }
  }

  let swingSway = (player.sittingSpot && player.sittingSpot.id === "prop_swing") ? sin(frameCount * 0.14) * 14 : 0;
  let walkOffset = player.isMoving ? floor(abs(sin(player.walkCycle)) * 2) * P : 0;
  let drawPX = player.x + swingSway;
  let drawPY = player.y + 36 - walkOffset - (player.sittingSpot ? 6 : 0);

  if (invulnTimer === 0 || floor(invulnTimer / 4) % 2 === 0) {
    drawPlayerAvatar(drawPX, drawPY, P, player.facing, player.isMoving, Boolean(player.sittingSpot));
  }

  if (waterSplashTimer > 0) {
    fill("#2c1e26");
    rect(player.x - 84, player.y - 96, 168, 22);
    fill("#ff758f");
    textAlign(CENTER, CENTER);
    textSize(12);
    text("💦 掉進深水區 -1 HP！", player.x, player.y - 85);
  }

  fill("#2c1e26");
  let tagW = max(64, playerName.length * 14 + 16);
  rect(drawPX - tagW / 2, drawPY - 104, tagW, 18);
  fill("#ffc2d1");
  textAlign(CENTER, CENTER);
  textSize(11);
  text(playerName, drawPX, drawPY - 95);

  for (let b of buildings) {
    drawFairyTaleTerritorySign(b);
  }

  updateAndDrawFX("WORLD");

  if (timePhase === "MORNING" || timePhase === "NOON") {
    for (let bf of butterflies) {
      bf.x += cos(frameCount * 0.05 + bf.phase) * 1.2;
      bf.y += sin(frameCount * 0.08 + bf.phase) * 1.0;
      fill(bf.color);
      let wingW = (floor(frameCount / 6) % 2 === 0) ? 8 : 4;
      rect(bf.x - wingW, bf.y, wingW, 6);
      rect(bf.x + 2, bf.y, wingW, 6);
    }
  } else if (timePhase === "NIGHT") {
    for (let ff of fireflies) {
      let glow = sin(frameCount * 0.08 + ff.phase) * 100 + 155;
      fill(255, 240, 120, glow);
      rect(ff.x + sin(frameCount * 0.03 + ff.phase) * 12, ff.y + cos(frameCount * 0.03 + ff.phase) * 12, 6, 6);
    }
  }

  fill(portalUnlocked ? "#ff758f" : "#ffc2d1");
  for (let wp of worldPetals) {
    rect(floor(wp.x / 4) * 4, floor(wp.y / 4) * 4, wp.size, wp.size);
  }

  pop();

  if (timePhase === "DUSK") {
    fill(255, 140, 100, 35);
    rect(0, 0, width, height);
  } else if (timePhase === "NIGHT") {
    fill(18, 22, 48, 75);
    rect(0, 0, width, height);
  }

  drawHUD();
  drawMinimap();

  if (sprintTrialState.active) {
    let rem = max(0, sprintTrialState.timer / 60).toFixed(1);
    fill("#1c1824"); rect(width / 2 - 220, 66, 440, 42);
    stroke("#ff758f"); strokeWeight(3); noFill();
    rect(width / 2 - 220, 66, 440, 42); noStroke();
    fill("#ffd166"); textAlign(CENTER, CENTER); textSize(14);
    text(`🌸 關卡 I 衝刺中：已收集 ${sprintTrialState.collected}/5 朵・剩餘 ${rem}s`, width / 2, 87);
  }
}

function drawAllBuildingsComplete() {
  const winGlow = (timePhase === "NIGHT" || timePhase === "DUSK") ? "#ffd166" : "#8ecae6";

  for (let b of buildings) {
    const palMap = {
      b_lolita:    { O: "#2c1e26", Y: "#ffd166", R: "#ff758f", W: "#ffffff", B: winGlow, D: "#6f4e37" },
      b_princess:  { O: "#2c1e26", Y: "#ffd166", R: "#ff8fab", W: "#fff3b0", B: winGlow, D: "#8c5832" },
      b_knight:    { O: "#2c1e26", Y: "#e5e9f0", R: "#3b6ea5", W: "#f8f9fa", B: winGlow, D: "#2e3440" },
      b_mage:      { O: "#2c1e26", Y: "#ffd166", P: "#7b5294", W: "#e0aaff", D: "#241e30" },
      b_healer:    { O: "#2c1e26", Y: "#ffffff", R: "#ffd166", W: "#ffffff", B: winGlow, D: "#8c5832" },
      b_archer:    { O: "#2c1e26", Y: "#a3be8c", R: "#2d6a4f", W: "#f4e1d2", B: winGlow, D: "#5c3a21" },
      b_alchemist: { O: "#2c1e26", Y: "#90e0ef", R: "#ff70a6", W: "#f8f9fa", B: winGlow, D: "#2b2d42" },
      b_thief:     { O: "#2c1e26", Y: "#ffd166", R: "#5a3d7a", W: "#e5e9f0", B: winGlow, D: "#241734" }
    };
    const spriteMap = {
      b_lolita: BUILDING_PAGODA_CASTLE,
      b_princess: BUILDING_PAGODA_CASTLE,
      b_knight: BUILDING_TOWN_HOUSE,
      b_mage: BUILDING_MAGIC_TOWER,
      b_healer: BUILDING_TOWN_HOUSE,
      b_archer: BUILDING_TOWN_HOUSE,
      b_alchemist: BUILDING_TOWN_HOUSE,
      b_thief: BUILDING_PAGODA_CASTLE
    };
    drawPixelGrid(spriteMap[b.id], palMap[b.id], b.x, b.y, b.scale);
  }

  for (let b of buildings) {
    let isNearDoor = dist(player.x, player.y, b.door.x, b.door.y) < 95;
    if (isNearDoor) {
      drawInteractHalo(b.door.x, b.door.y + 4, "#ffd166", 84, 32);
    }
    fill("#2c1e26");
    rect(b.door.x - 18, b.door.y - 6, 36, 12);
    fill("#ffd166");
    rect(b.door.x - 16, b.door.y - 4, 32, 8);

    if (isNearDoor) {
      let promptY = b.gateSide === "NORTH" ? (b.door.y - 36) : (b.door.y - 44);
      fill("#2c1e26");
      rect(b.door.x - 92, promptY - 13, 184, 26);
      stroke("#ffd166"); strokeWeight(2); noFill();
      rect(b.door.x - 92, promptY - 13, 184, 26); noStroke();
      fill("#ffd166");
      textAlign(CENTER, CENTER);
      textSize(12);
      text(`按下 E 進入${b.buildingName}`, b.door.x, promptY);
    }
  }
}

function drawStarPolygon(cx, cy, rOuter, rInner, rotAngle = -HALF_PI) {
  beginShape();
  for (let i = 0; i < 10; i++) {
    let r = (i % 2 === 0) ? rOuter : rInner;
    let a = rotAngle + (TWO_PI / 10) * i;
    vertex(cx + cos(a) * r, cy + sin(a) * r);
  }
  endShape(CLOSE);
}

function drawCentralPlaza() {
  const cx = 1600;
  const cy = 1130;

  fill("#ffffff");
  rect(1480, 1020, 240, 220);
  stroke("#e9ecef"); strokeWeight(3); noFill();
  rect(1488, 1028, 224, 204); noStroke();

  let pulse = sin(frameCount * 0.08) * 6;
  fill(157, 78, 221, portalUnlocked ? 48 : 24);
  ellipse(cx, cy, 176 + pulse, 176 + pulse);

  noFill();
  stroke(portalUnlocked ? "#9d4edd" : "#b8a1d9");
  strokeWeight(1.6);
  ellipse(cx, cy, 168, 168);

  stroke(portalUnlocked ? "#c77dff" : "#cdb4db");
  strokeWeight(1.2);
  ellipse(cx, cy, 148, 148);

  let rot = frameCount * (portalUnlocked ? 0.018 : 0.006);
  fill(portalUnlocked ? "#9d4edd" : "#b8a1d9");
  noStroke();
  for (let i = 0; i < 8; i++) {
    let a = rot + (TWO_PI / 8) * i;
    ellipse(cx + cos(a) * 79, cy + sin(a) * 79, 5, 5);
  }

  fill(portalUnlocked ? "#9d4edd" : "#b583d6");
  stroke(portalUnlocked ? "#ffd166" : "#7b2cbf");
  strokeWeight(1.5);
  drawStarPolygon(cx, cy, 46 + pulse * 0.4, 20 + pulse * 0.2, -HALF_PI + rot * 0.5);

  noStroke();
  fill(portalUnlocked ? "#e0aaff" : "#d8bbff");
  drawStarPolygon(cx, cy, 24, 10, -HALF_PI + rot * 0.5);

  if (portalUnlocked) {
    if (dist(player.x, player.y, cx, cy) < 110) {
      drawInteractHalo(cx, cy, "#c77dff", 130, 52);
    }
    fill("#2c1e26"); rect(1505, 1018, 190, 24);
    fill("#e0aaff"); textAlign(CENTER, CENTER); textSize(12);
    text("🔥 按 [E] 挑戰薔薇女王！", cx, 1030);
  } else {
    let count = relics.filter(r => r.collected).length;
    fill("#2e273d"); rect(1515, 1212, 170, 24);
    stroke("#9d4edd"); strokeWeight(1.5); noFill();
    rect(1515, 1212, 170, 24); noStroke();
    fill("#e0aaff"); textAlign(CENTER, CENTER); textSize(11);
    text(`封印魔法陣・聖物 ${count}/${relics.length}`, cx, 1224);
  }
}

// === 11.5 集齊八聖物時的「八芒星陣覺醒動畫」 ===
function updateRelicAwaken() {
  relicAwakenAnimTimer--;
  if (relicAwakenAnimTimer % 18 === 0) {
    spawnParticles(width / 2, height / 2, 1, ["#c77dff", "#ffd166"], { shape: "ring", maxR: 480, life: 45, space: "SCREEN" });
  }
  if (relicAwakenAnimTimer <= 0) {
    gameState = "PLAYING";
    portalAnimTimer = 140;
  }
}

function drawRelicAwakenScreen() {
  background("#1e122b");
  noStroke();

  let elapsed = 190 - relicAwakenAnimTimer;
  let cx = width / 2;
  let cy = height / 2;

  for (let i = 0; i < 40; i++) {
    let ang = i * 0.7 + frameCount * 0.02;
    let rad = (i * 14 + frameCount * 2) % (max(width, height) * 0.6);
    fill(i % 2 === 0 ? "#e0aaff" : "#ffd166");
    rect(cx + cos(ang) * rad, cy + sin(ang) * rad, 5, 5);
  }

  let ringScale = min(1, elapsed / 45);
  noFill();
  stroke("#c77dff"); strokeWeight(2);
  ellipse(cx, cy, 320 * ringScale, 320 * ringScale);
  stroke("#ffd166"); strokeWeight(1.5);
  ellipse(cx, cy, 270 * ringScale, 270 * ringScale);
  noStroke();

  let starR = (75 + sin(frameCount * 0.25) * 10) * ringScale;
  fill("#9d4edd");
  stroke("#ffd166"); strokeWeight(2);
  drawStarPolygon(cx, cy, starR, starR * 0.44, -HALF_PI + frameCount * 0.03);
  noStroke();
  fill("#f3d5ff");
  drawStarPolygon(cx, cy, starR * 0.5, starR * 0.22, -HALF_PI - frameCount * 0.03);

  for (let i = 0; i < relics.length; i++) {
    let a = (TWO_PI / 8) * i + frameCount * 0.05;
    let orbitR = 148 * ringScale;
    let rx = cx + cos(a) * orbitR;
    let ry = cy + sin(a) * orbitR;
    fill(relics[i].color);
    rect(rx - 14, ry - 14, 28, 28);
    stroke("#ffffff"); strokeWeight(2); noFill();
    rect(rx - 14, ry - 14, 28, 28); noStroke();
  }

  updateAndDrawFX("SCREEN");

  fill("#1c1824"); rect(cx - 250, height * 0.12, 500, 68);
  stroke("#ffd166"); strokeWeight(3); noFill();
  rect(cx - 250, height * 0.12, 500, 68); noStroke();
  textAlign(CENTER, CENTER);
  fill("#ffd166"); textSize(18);
  text("✨ 八大職業聖物共鳴・星陣覺醒！ ✨", cx, height * 0.12 + 22);
  fill("#e0aaff"); textSize(13);
  text("中央紫色星辰魔法陣的封印已完全解除！", cx, height * 0.12 + 48);
}

// === 12. 建築物獨立豪華室內探索系統 ===
function enterBuilding(b) {
  AudioEngine.door();
  spawnParticles(b.door.x, b.door.y, 18, ["#ffd166", "#ffffff", "#ff8fab"], { speedMax: 4, life: 36, shape: "star" });
  activeBuilding = b;
  returnOutdoorPos = { x: player.x, y: player.y };
  indoorPlayer = { x: 400, y: 450 };
  gameState = "INDOOR";
  AudioEngine.setTrack(b.track);
  spawnParticles(400, 450, 18, ["#ffd166", "#ffffff", "#ff8fab"], { speedMax: 4, life: 36, shape: "star", space: "INDOOR" });
}

function exitBuilding() {
  AudioEngine.door();
  player.x = returnOutdoorPos.x;
  player.y = returnOutdoorPos.y;
  cam.x = player.x;
  cam.y = player.y;
  spawnParticles(player.x, player.y, 18, ["#ffd166", "#ffffff", "#ff8fab"], { speedMax: 4, life: 36, shape: "star" });
  activeBuilding = null;
  gameState = "PLAYING";
}

function updateIndoor() {
  let spd = 4.6;
  let inputVec = getMoveInputVector();
  player.isMoving = (inputVec.x !== 0 || inputVec.y !== 0);

  if (player.isMoving) {
    let mag = Math.hypot(inputVec.x, inputVec.y) || 1;
    let nx = indoorPlayer.x + (inputVec.x / mag) * spd;
    let ny = indoorPlayer.y + (inputVec.y / mag) * spd;

    nx = constrain(nx, 140, 660);
    ny = constrain(ny, 185, 485);

    if (!(nx > 325 && nx < 475 && ny > 250 && ny < 310)) {
      indoorPlayer.x = nx;
      indoorPlayer.y = ny;
    }

    if (inputVec.x < -0.1) player.facing = -1;
    if (inputVec.x > 0.1) player.facing = 1;
    player.walkCycle += 0.32;
    stepSoundTimer++;
    if (stepSoundTimer % 12 === 0) {
      spawnParticles(indoorPlayer.x, indoorPlayer.y + 30, 2, ["#ffffff", "#ffd166"], { speedMin: 0.3, speedMax: 1.0, size: 4, life: 16, gravity: -0.02, upBias: 0.3, space: "INDOOR" });
    }
    if (stepSoundTimer % 16 === 0) AudioEngine.step();
  } else {
    player.walkCycle = 0;
  }
}

function drawIndoorThemedFurniture(b) {
  noStroke();
  fill("#5c3a21");
  rect(118, 185, 48, 36);
  rect(634, 185, 48, 36);
  fill("#52b788");
  rect(126, 162, 32, 24);
  rect(642, 162, 32, 24);
  fill("#ff8fab");
  rect(134, 168, 8, 8);
  rect(650, 168, 8, 8);

  if (b.id === "b_lolita") {
    fill("#ffffff"); rect(190, 315, 50, 14);
    fill("#ffc2d1"); rect(196, 301, 38, 14);
    fill("#ffffff"); rect(203, 289, 24, 12);
    fill("#ff4d6d"); rect(211, 281, 8, 8);
    fill("#ff4d6d"); rect(545, 365, 80, 36);
    fill("#ff8fab"); rect(551, 375, 68, 22);
    fill("#ffffff"); rect(555, 367, 16, 10); rect(599, 367, 16, 10);
  } else if (b.id === "b_knight") {
    fill("#5c3a21"); rect(185, 275, 50, 42);
    fill("#e5e9f0"); rect(195, 265, 6, 46); rect(210, 265, 6, 46);
    fill("#3b6ea5"); rect(222, 280, 18, 24);
    fill("#ffd166"); rect(227, 286, 8, 12);
    fill("#6f4e37"); rect(545, 368, 80, 38);
    fill("#80ed99"); rect(553, 374, 64, 24);
    fill("#e04868"); rect(568, 380, 8, 8);
    fill("#3b6ea5"); rect(596, 384, 8, 8);
  } else if (b.id === "b_alchemist") {
    fill("#2b2d42"); rect(186, 294, 48, 34);
    fill("#ff70a6"); rect(192, 288, 36, 8);
    let bub = (frameCount * 1.2) % 24;
    fill("#ffd166"); rect(206, 284 - bub, 8, 8);
    fill("#4a4e69"); rect(545, 375, 80, 34);
    fill("#90e0ef"); rect(558, 355, 12, 20);
    fill("#ff70a6"); rect(580, 358, 12, 17);
    fill("#a8e6cf"); rect(602, 352, 12, 23);
  } else if (b.id === "b_thief") {
    fill("#ffd166"); rect(550, 302, 70, 24); rect(562, 290, 46, 12);
    fill("#ff4d6d"); rect(572, 296, 8, 8);
    fill("#90e0ef"); rect(596, 304, 8, 8);
    fill("#5c3a21"); rect(178, 370, 74, 36);
    fill("#f4e1d2"); rect(188, 376, 54, 22);
    fill("#e04868"); rect(218, 384, 8, 8);
  } else if (b.id === "b_princess") {
    fill("#ffd166"); rect(568, 272, 8, 52); rect(568, 272, 34, 8); rect(594, 278, 8, 46);
    stroke("#ffffff"); strokeWeight(1.5);
    line(578, 280, 578, 320); line(584, 280, 584, 320); line(590, 280, 590, 320);
    noStroke();
    fill("#ffffff"); rect(182, 370, 66, 32);
    fill("#ff8fab"); rect(188, 364, 54, 8);
    fill("#ffd166"); rect(196, 356, 12, 8);
  } else if (b.id === "b_mage") {
    fill("#7b5294"); rect(572, 306, 26, 20);
    let orbY = sin(frameCount * 0.08) * 4;
    fill("#c77dff"); ellipse(585, 290 + orbY, 24, 24);
    stroke("#ffd166"); strokeWeight(2); noFill();
    ellipse(585, 290 + orbY, 36, 12); noStroke();
    fill("#4a3b52"); rect(180, 360, 70, 48);
    fill("#ff758f"); rect(188, 368, 12, 14);
    fill("#ffd166"); rect(206, 368, 12, 14);
    fill("#90e0ef"); rect(224, 368, 12, 14);
  } else if (b.id === "b_healer") {
    fill("#8c5832"); rect(178, 306, 74, 28);
    fill("#ffd166"); rect(182, 302, 66, 6);
    fill("#b07d4f"); rect(556, 376, 58, 26);
    fill("#52b788"); rect(562, 366, 46, 14);
    fill("#ffffff"); rect(574, 362, 8, 8); rect(592, 364, 8, 8);
  } else if (b.id === "b_archer") {
    fill("#5c3a21"); rect(562, 275, 46, 48);
    stroke("#a3be8c"); strokeWeight(3); noFill();
    arc(582, 298, 28, 38, -HALF_PI, HALF_PI);
    stroke("#ffffff"); strokeWeight(1.5);
    line(582, 279, 582, 317); noStroke();
    fill("#52b788"); rect(180, 368, 70, 36);
    fill("#ffd166"); rect(192, 376, 10, 10);
    fill("#ff8fab"); rect(214, 382, 10, 10);
    fill("#90e0ef"); rect(232, 374, 10, 10);
  }
}

function triggerIndoorPropInteract(ip) {
  AudioEngine.petHappy();
  spawnParticles(ip.x, ip.y - 12, 18, ["#ffd166", "#ff8fab", "#a8e6cf", "#ffffff"], { speedMax: 4, life: 42, shape: "star", space: "INDOOR" });
  spawnFloatingText(ip.x, ip.y - 38, ip.msg, "#ffd166", "INDOOR");

  if (ip.effect === "HEAL") {
    hp = min(maxHp, hp + 1);
    AudioEngine.heal();
  } else if (ip.effect === "FULL_HEAL") {
    hp = maxHp;
    AudioEngine.heal();
  } else if (ip.effect === "SPEED") {
    speedBoostTimer = 600;
  } else if (ip.effect === "COIN") {
    coins += 15;
    AudioEngine.collect();
  } else if (ip.effect === "SCORE") {
    score += 25;
  }
}

function drawIndoorScreen() {
  background("#16131c");
  const b = activeBuilding;
  const th = b.indoorTheme;
  const npc = npcs.find(n => n.id === b.npcId);
  const relic = relics.find(r => r.id === npc.relicId);

  push();
  translate(width / 2 - 400, height / 2 - 300);
  noStroke();

  fill(th.wall); rect(100, 80, 600, 100);
  fill(th.floor); rect(100, 180, 600, 340);

  fill(th.carpet); rect(240, 220, 320, 260);
  stroke(th.accent); strokeWeight(4); noFill();
  rect(248, 228, 304, 244); noStroke();

  fill("#5c3a21"); rect(120, 110, 90, 75); rect(590, 110, 90, 75);
  fill(th.accent);
  rect(130, 125, 70, 8); rect(130, 148, 70, 8);
  rect(600, 125, 70, 8); rect(600, 148, 70, 8);

  fill("#ffd166"); rect(270, 105, 56, 56); rect(474, 105, 56, 56);
  let flame = (floor(frameCount / 8) % 2 === 0) ? 8 : 6;
  fill("#e5e9f0"); rect(230, 145, 10, 30); rect(560, 145, 10, 30);
  fill("#ff758f"); rect(231, 145 - flame, 8, flame); rect(561, 145 - flame, 8, flame);

  drawIndoorThemedFurniture(b);

  if (b.indoorProps) {
    for (let ip of b.indoorProps) {
      let nearProp = dist(indoorPlayer.x, indoorPlayer.y, ip.x, ip.y) < 62;
      if (nearProp) {
        drawInteractHalo(ip.x, ip.y, "#a8e6cf", 76, 34);
        fill("#2c1e26"); rect(ip.x - 84, ip.y - 46, 168, 22);
        stroke("#a8e6cf"); strokeWeight(1.5); noFill();
        rect(ip.x - 84, ip.y - 46, 168, 22); noStroke();
        fill("#a8e6cf"); textAlign(CENTER, CENTER); textSize(10);
        text(`按 [E] ${ip.hint}`, ip.x, ip.y - 35);
      }
    }
  }

  fill("#6f4e37"); rect(340, 260, 120, 44);
  fill(th.accent); rect(348, 266, 104, 12);

  if (!b.chest.opened) {
    let nearChest = dist(indoorPlayer.x, indoorPlayer.y, b.chest.x, b.chest.y) < 65;
    if (nearChest) {
      drawInteractHalo(b.chest.x, b.chest.y + 14, "#ffd166", 68, 26);
    }
    drawPixelGrid(SPRITE_CHEST, { O: "#2c1e26", T: "#8c5832", Y: "#ffd166" }, b.chest.x, b.chest.y + 20, 4);
    if (nearChest) {
      fill("#2c1e26"); rect(b.chest.x - 75, b.chest.y - 42, 150, 22);
      fill("#ffd166"); textAlign(CENTER, CENTER); textSize(11);
      text(`按 [E] 開啟${b.chest.label}`, b.chest.x, b.chest.y - 31);
    }
  }

  let nearNPC = dist(indoorPlayer.x, indoorPlayer.y, npc.indoorX, npc.indoorY + 50) < 95;
  if (nearNPC) {
    drawInteractHalo(npc.indoorX, npc.indoorY + 28, "#ff8fab", 72, 26);
  }

  drawPixelGrid(npc.sprite, npc.palette, npc.indoorX, npc.indoorY + 34, P, 1);
  fill("#2c1e26"); rect(npc.indoorX - 66, npc.indoorY - 62, 132, 20);
  fill("#ffd166"); textAlign(CENTER, CENTER); textSize(11);
  text(`${npc.name} (${npc.qIndex}/2 題)`, npc.indoorX, npc.indoorY - 52);

  if (!relic.collected) {
    let floatY = sin(frameCount * 0.08) * 5;
    fill(relic.color); rect(400 - 10, 250 + floatY, 20, 20);
    fill("#ffffff"); rect(400 - 4, 256 + floatY, 8, 8);
  }

  if (nearNPC) {
    fill("#ff4d6d"); rect(npc.indoorX - 76, npc.indoorY - 88, 152, 22);
    fill("#ffffff"); textAlign(CENTER, CENTER); textSize(11);
    text(npc.solved ? "按 [E] 聆聽角色故事" : `按 [E] 挑戰第 ${npc.qIndex + 1}/2 題`, npc.indoorX, npc.indoorY - 77);
  }

  let walkOffset = player.isMoving ? floor(abs(sin(player.walkCycle)) * 2) * P : 0;
  drawPlayerAvatar(indoorPlayer.x, indoorPlayer.y + 34 - walkOffset, P, player.facing, player.isMoving, false);

  let nearExit = (indoorPlayer.y > 435 && abs(indoorPlayer.x - 400) < 85);
  if (nearExit) {
    drawInteractHalo(400, 502, "#ffd166", 110, 34);
  }
  fill("#ffd166"); rect(350, 488, 100, 28);
  fill("#2c1e26"); textAlign(CENTER, CENTER); textSize(11);
  text("EXIT 出口", 400, 502);

  if (nearExit) {
    fill("#2c1e26"); rect(310, 430, 180, 26);
    stroke("#ffd166"); strokeWeight(2); noFill();
    rect(310, 430, 180, 26); noStroke();
    fill("#ffd166"); textAlign(CENTER, CENTER); textSize(12);
    text("按下 E 離開建築", 400, 443);
  }

  updateAndDrawFX("INDOOR");

  fill("#2c1e26"); rect(240, 44, 320, 32);
  stroke(th.accent); strokeWeight(3); noFill();
  rect(240, 44, 320, 32); noStroke();
  fill("#ffffff"); textAlign(CENTER, CENTER); textSize(15);
  text(`🏠 ${b.buildingName} — 室內場景`, 400, 60);

  pop();
  drawHUD();
}

function drawRelicUnlockBanner(relic) {
  if (!relic) return;
  let boxW = 460, boxH = 120;
  let bx = width / 2 - boxW / 2, by = height * 0.18;
  fill(28, 24, 36, 240);
  rect(bx, by, boxW, boxH);
  stroke("#ffd166"); strokeWeight(4); noFill();
  rect(bx, by, boxW, boxH); noStroke();

  fill(relic.color);
  rect(bx + 36, by + 36, 48, 48);
  fill("#ffffff");
  rect(bx + 48, by + 48, 24, 24);

  textAlign(LEFT, TOP);
  fill("#ffd166"); textSize(16);
  text(`✨ 獲得專屬聖物：【${relic.name}】！`, bx + 104, by + 20);
  fill("#fae6ec"); textSize(12);
  text(relic.desc, bx + 104, by + 48, boxW - 120);
  fill("#a3be8c"); textSize(11);
  text("※ 已永久登錄至 [B] 聖物收藏圖鑑！", bx + 104, by + 88);
}

// === 13. 統一主角與 6 種寵物繪製 ===
function drawPlayerAvatar(centerX, bottomY, scaleUnit, facing, isWalking = false, isSitting = false) {
  const walkFrame = isWalking && floor(frameCount / 7) % 2 === 1;
  if (player.outfit === "lolita") {
    const sprite = isSitting ? BEAD_LOLITA_SIT : (walkFrame ? BEAD_LOLITA_WALK : BEAD_LOLITA_IDLE);
    const pal = {
      O: "#3d2616", H: "#ffca3a", L: "#fff3b0", S: "#ffe8d6",
      E: "#3d2616", B: "#ff9ebb", W: "#ffffff", R: "#ff4d6d",
      C: "#ff758f", A: "#ffc2d1", K: "#582f0e"
    };
    drawPixelGrid(sprite, pal, centerX, bottomY, scaleUnit, facing);
  } else if (player.outfit === "princess") {
    const pal = {
      O: "#1d263b", H: "#adb5bd", L: "#f8f9fa", S: "#ffe8d6",
      E: "#1d263b", B: "#ff9ebb", W: "#ffffff", R: "#3a86ff",
      C: "#2b2d42", A: "#ffffff", K: "#1d263b"
    };
    drawPixelGrid(BEAD_PRINCESS, pal, centerX, bottomY, scaleUnit, facing);
  } else if (player.outfit === "healer") {
    const pal = {
      O: "#3d2616", H: "#9c6644", L: "#ddb892", S: "#ffe8d6",
      E: "#3d2616", B: "#ff9ebb", W: "#ffffff", Y: "#ffd166",
      R: "#ff9f1c", C: "#fff3b0", A: "#ffd166", K: "#582f0e"
    };
    drawPixelGrid(BEAD_HEALER, pal, centerX, bottomY, scaleUnit, facing);
  } else if (player.outfit === "mage") {
    const pal = {
      O: "#241734", H: "#7b2cbf", L: "#c77dff", S: "#ffe8d6",
      E: "#241734", B: "#ff9ebb", W: "#ffffff", R: "#e04868",
      Y: "#ffd166", C: "#ff4d6d", A: "#ffccd5", K: "#4a1c40"
    };
    drawPixelGrid(BEAD_MAGE, pal, centerX, bottomY, scaleUnit, facing);
  }

  const headTopY = bottomY - (isSitting ? 17 : 19) * scaleUnit;
  if (player.hat === "crown") drawPixelGrid(SPRITE_HAT_CROWN, { O: "#2c1e26", Y: "#ffd166" }, centerX, headTopY, scaleUnit, facing);
  else if (player.hat === "foxMask") drawPixelGrid(SPRITE_HAT_FOX, { O: "#2c1e26", W: "#ffffff", R: "#d94141" }, centerX, headTopY + 5 * scaleUnit, scaleUnit, facing);
  else if (player.hat === "witchHat") drawPixelGrid(SPRITE_HAT_WITCH, { O: "#2c1e26", P: "#7b5294", Y: "#ffd166" }, centerX, headTopY + 3 * scaleUnit, scaleUnit, facing);
}

function drawPetById(petId, centerX, bottomY, scaleUnit, facing) {
  if (petId === "shiba") {
    drawPixelGrid(SPRITE_SHIBA, { O: "#d98a3c", E: "#1c1824", W: "#ffffff", C: "#fff5e4", N: "#1c1824" }, centerX, bottomY, scaleUnit, facing);
  } else if (petId === "cat") {
    drawPixelGrid(SPRITE_CAT, { W: "#f8f9fa", P: "#f4b8c8", E: "#1c1824", Y: "#ffdf6b", B: "#f28b9c", R: "#d94141" }, centerX, bottomY, scaleUnit, facing);
  } else if (petId === "fairy") {
    drawPixelGrid(SPRITE_FAIRY, { C: "#a8e6cf", Y: "#ffdf6b", E: "#1c1824", W: "#ffffff" }, centerX, bottomY - 12, scaleUnit, facing);
  } else if (petId === "bunny") {
    drawPixelGrid(SPRITE_BUNNY, { P: "#ff8fab", W: "#ffffff", E: "#2c1e26", B: "#ffc2d1", R: "#ff4d6d" }, centerX, bottomY, scaleUnit, facing);
  } else if (petId === "lamb") {
    drawPixelGrid(SPRITE_LAMB, { C: "#e9ecef", W: "#ffffff", E: "#2c1e26", B: "#ff9ebb", K: "#5c3a21" }, centerX, bottomY, scaleUnit, facing);
  } else if (petId === "unicorn") {
    drawPixelGrid(SPRITE_UNICORN, { Y: "#ffd166", P: "#c77dff", W: "#ffffff", E: "#2c1e26", B: "#ff8fab" }, centerX, bottomY, scaleUnit, facing);
  }
}

// === 14. 頂部狀態列 (HUD) 與手機觸控介面 ===
function drawHUD() {
  fill("#1c1824");
  noStroke();
  rect(0, 0, width, 58);
  fill("#f4b8c8");
  rect(0, 54, width, 4);

  textAlign(LEFT, CENTER);
  textSize(14);
  fill("#ff758f");
  let hearts = "";
  for (let i = 0; i < maxHp; i++) hearts += i < hp ? "♥" : "♡";
  text(`HP:${hearts}`, 14, 18);

  let relicCount = relics.filter(r => r.collected).length;
  let trialCount = fieldTrials.filter(t => t.cleared).length;
  fill("#fae6ec");
  textSize(13);
  text(`●金幣:${coins}  ★積分:${score}  ✨聖物:${relicCount}/8  🎯試煉:${trialCount}/4  ${getFormattedTime()}`, 126, 18);

  fill("#d8b4c0");
  textSize(11);
  text("方向鍵/WASD/搖桿移動 | 進出/答題:[E] | 問答提示小幫手:[H] | 摸寵/淨化:[F] | 寵物:[P] | 圖鑑:[B]", 14, 40);

  let volPct = Math.round(AudioEngine.volume * 100);
  fill("#3b334d"); rect(width - 555, 10, 26, 32);
  fill("#ffffff"); textAlign(CENTER, CENTER); textSize(13); text("-", width - 542, 26);

  fill("#2e273d"); rect(width - 527, 10, 46, 32);
  fill("#a8e6cf"); textSize(11); text(`${volPct}%`, width - 504, 26);

  fill("#3b334d"); rect(width - 479, 10, 26, 32);
  fill("#ffffff"); textSize(13); text("+", width - 466, 26);

  fill("#3b334d"); rect(width - 446, 10, 72, 32);
  fill("#ffd166"); textSize(11);
  text(AudioEngine.bgmEnabled ? "🎵音樂開" : "🔇音樂關", width - 410, 26);

  fill("#3b334d"); rect(width - 368, 10, 74, 32);
  fill("#a8e6cf"); textSize(11);
  text(cam.viewPreset === "CLOSE" ? "🔭遠景[V]" : "🔍近景[V]", width - 331, 26);

  fill("#7b5294"); rect(width - 288, 10, 114, 32);
  fill("#ffffff"); textSize(11);
  text("🐾 寵物樂園 [P]", width - 231, 26);

  fill("#c44d69"); rect(width - 166, 10, 152, 32);
  fill("#ffffff"); textSize(12);
  text("📖 圖鑑與轉蛋 [B]", width - 90, 26);
}

function drawMobileTouchControls() {
  touchJoy.baseX = 88;
  touchJoy.baseY = height - 88;

  noStroke();
  fill(28, 24, 36, 130);
  ellipse(touchJoy.baseX, touchJoy.baseY, touchJoy.maxR * 2.2, touchJoy.maxR * 2.2);
  stroke(244, 184, 200, 180);
  strokeWeight(2.5);
  noFill();
  ellipse(touchJoy.baseX, touchJoy.baseY, touchJoy.maxR * 2, touchJoy.maxR * 2);
  noStroke();

  let knobX = touchJoy.baseX + touchJoy.dx;
  let knobY = touchJoy.baseY + touchJoy.dy;
  fill(255, 117, 143, 215);
  ellipse(knobX, knobY, 44, 44);
  fill(255, 255, 255, 200);
  ellipse(knobX - 5, knobY - 5, 12, 12);

  let actX = width - 252;
  let actY = height - 74;
  fill(255, 209, 102, 225);
  rect(actX, actY, 64, 54, 10);
  stroke("#2c1e26"); strokeWeight(2); noFill();
  rect(actX, actY, 64, 54, 10); noStroke();
  fill("#2c1e26"); textAlign(CENTER, CENTER); textSize(12);
  text("互動\n[E]", actX + 32, actY + 27);

  let act2X = width - 326;
  fill(199, 125, 255, 225);
  rect(act2X, actY, 64, 54, 10);
  stroke("#2c1e26"); strokeWeight(2); noFill();
  rect(act2X, actY, 64, 54, 10); noStroke();
  fill("#ffffff"); textSize(11);
  text(gameState === "BOSS_FIGHT" ? (boss.vulnerable ? "淨化\n[F]" : "跳躍\n[跳]") : "摸寵\n[F]", act2X + 32, actY + 27);
}

function drawMinimap() {
  let mapW = 160, mapH = 120;
  let mapX = width - mapW - 14, mapY = height - mapH - 14;
  fill(28, 24, 36, 215); rect(mapX, mapY, mapW, mapH);
  stroke("#f4b8c8"); strokeWeight(2); noFill();
  rect(mapX, mapY, mapW, mapH); noStroke();

  for (let b of buildings) {
    fill("#ffd166");
    rect(mapX + (b.door.x / WORLD_W) * mapW - 2, mapY + (b.door.y / WORLD_H) * mapH - 2, 5, 5);
  }
  for (let tr of fieldTrials) {
    fill(tr.cleared ? "#a3be8c" : "#4ea8de");
    rect(mapX + (tr.x / WORLD_W) * mapW - 2, mapY + (tr.y / WORLD_H) * mapH - 2, 4, 4);
  }
  fill(portalUnlocked ? "#c77dff" : "#9d4edd");
  rect(mapX + (1600 / WORLD_W) * mapW - 3, mapY + (1130 / WORLD_H) * mapH - 3, 6, 6);

  fill("#ffffff");
  rect(mapX + (player.x / WORLD_W) * mapW - 3, mapY + (player.y / WORLD_H) * mapH - 3, 6, 6);
}

// === 14.5 專屬寵物樂園互動介面 (PET_PANEL) ===
function interactWithPet(actionType) {
  if (player.pet === "none") {
    systemMsg = "請先選擇一隻跟隨寵物喔！";
    return;
  }
  let st = petStats[player.pet];
  let info = petCatalog.find(p => p.id === player.pet);
  if (!st || !info) return;

  if (actionType === "FEED") {
    if (coins < 10) {
      AudioEngine.hurt();
      systemMsg = "金幣不足 10 枚，無法購買寵物點心！";
      return;
    }
    coins -= 10;
    st.hunger = min(100, st.hunger + 25);
    st.exp += 20;
    if (st.exp >= 60) { st.exp = 0; st.affection++; }
    petAnim.jumpTimer = 45;
    petAnim.heartTimer = 80;
    petAnim.emoteMsg = "好好吃！飽食度 UP ♥";
    AudioEngine.petHappy();
    systemMsg = `餵食了【${info.name}】草莓點心！親密度 Lv.${st.affection}`;
  } else if (actionType === "PET") {
    st.exp += 15;
    if (st.exp >= 60) { st.exp = 0; st.affection++; }
    petAnim.jumpTimer = 40;
    petAnim.spinTimer = 36;
    petAnim.heartTimer = 80;
    petAnim.emoteMsg = "好開心～蹭蹭你 ♥";
    AudioEngine.petHappy();
    spawnParticles(petPos.x, petPos.y - 20, 12, ["#ff758f", "#ffc2d1", "#ffd166"], { speedMax: 3, life: 40, shape: "heart" });
    systemMsg = `輕輕撫摸了【${info.name}】！親密度 Lv.${st.affection}`;
  } else if (actionType === "SKILL") {
    if (st.hunger < 20) {
      AudioEngine.hurt();
      systemMsg = `【${info.name}】肚子餓了，先餵食點心再施展特技吧！`;
      return;
    }
    st.hunger = max(0, st.hunger - 20);
    speedBoostTimer = 600;
    if (hp < maxHp) hp++;
    petAnim.spinTimer = 50;
    petAnim.heartTimer = 90;
    petAnim.emoteMsg = `發動：${info.skillName} ✨`;
    AudioEngine.heal();
    spawnParticles(player.x, player.y - 20, 26, ["#ffd166", "#ff8fab", "#c77dff", "#a8e6cf"], { speedMax: 5, life: 48, shape: "star" });
    systemMsg = `【${info.name}】施展了「${info.skillName}」！回復愛心並獲得加速祝福！`;
  }
}

function drawPetPanelModal() {
  fill(0, 0, 0, 175); rect(0, 0, width, height);

  let boxW = min(width * 0.92, 680), boxH = 450;
  let boxX = width / 2 - boxW / 2, boxY = height / 2 - boxH / 2;

  fill("#1c1824"); rect(boxX, boxY, boxW, boxH);
  stroke("#ffd166"); strokeWeight(4); noFill(); rect(boxX, boxY, boxW, boxH); noStroke();

  fill("#ffd166"); textAlign(LEFT, CENTER); textSize(17);
  text("🐾 櫻花村寵物樂園・夥伴互動小屋", boxX + 22, boxY + 34);

  fill("#5c4d73"); rect(boxX + boxW - 56, boxY + 18, 36, 36);
  fill("#ffffff"); textAlign(CENTER, CENTER); textSize(14);
  text("✕", boxX + boxW - 38, boxY + 36);

  let stageX = boxX + 20, stageY = boxY + 68, stageW = 220, stageH = 360;
  fill("#2e273d"); rect(stageX, stageY, stageW, stageH);

  let curPetInfo = petCatalog.find(p => p.id === player.pet) || petCatalog[0];
  let curSt = petStats[curPetInfo.id] || { hunger: 80, affection: 1, exp: 0 };

  fill("#a8e6cf"); textAlign(CENTER, TOP); textSize(14);
  text(`${curPetInfo.name} (Lv.${curSt.affection})`, stageX + stageW / 2, stageY + 14);

  fill("#80ed99"); rect(stageX + 24, stageY + 150, stageW - 48, 22);
  let bounce = (petAnim.jumpTimer > 0) ? abs(sin(petAnim.jumpTimer * 0.35)) * 16 : abs(sin(frameCount * 0.08)) * 4;
  drawPetById(curPetInfo.id, stageX + stageW / 2, stageY + 162 - bounce, 6, 1);

  fill("#fae6ec"); textAlign(LEFT, TOP); textSize(11);
  text(`飽食度：${curSt.hunger}/100`, stageX + 16, stageY + 184);
  fill("#16131c"); rect(stageX + 16, stageY + 200, stageW - 32, 12);
  fill("#ff8fab"); rect(stageX + 16, stageY + 200, (stageW - 32) * (curSt.hunger / 100), 12);

  fill("#d8b4c0"); textSize(11);
  text(curPetInfo.desc, stageX + 16, stageY + 220, stageW - 32);

  fill("#c44d69"); rect(stageX + 16, stageY + 266, 90, 36);
  fill("#ffffff"); textAlign(CENTER, CENTER); textSize(11);
  text("🍖 餵食(10金)", stageX + 61, stageY + 284);

  fill("#3b6ea5"); rect(stageX + 114, stageY + 266, 90, 36);
  fill("#ffffff");
  text("💕 摸頭玩耍", stageX + 159, stageY + 284);

  fill("#7b5294"); rect(stageX + 16, stageY + 310, stageW - 32, 36);
  fill("#ffd166");
  text(`✨ 施展特技：${curPetInfo.skillName}`, stageX + stageW / 2, stageY + 328);

  let rightX = stageX + stageW + 16;
  let rightW = boxW - stageW - 56;
  fill("#ffd166"); textAlign(LEFT, TOP); textSize(12);
  text(systemMsg, rightX, stageY + 4, rightW);

  for (let i = 0; i < petCatalog.length; i++) {
    let p = petCatalog[i];
    let owned = inventory.some(it => it.type === "pet" && it.id === p.id);
    let isEquipped = (player.pet === p.id);
    let itemY = stageY + 42 + i * 50;

    fill(isEquipped ? "#4b6e58" : (owned ? "#2e273d" : "#221d2b"));
    rect(rightX, itemY, rightW, 42);

    drawPetById(p.id, rightX + 26, itemY + 36, 2.5, 1);

    fill(owned ? "#ffffff" : "#888888");
    textAlign(LEFT, TOP); textSize(12);
    text(owned ? `${p.name} — ${p.trait}` : `${p.name} (神社轉蛋解鎖)`, rightX + 52, itemY + 8, rightW - 120);

    fill(owned ? "#a3be8c" : "#666666");
    textSize(10);
    text(`專屬特技：${p.skillName}`, rightX + 52, itemY + 25);

    textAlign(RIGHT, CENTER); textSize(11);
    fill(isEquipped ? "#ffd166" : (owned ? "#a8e6cf" : "#777777"));
    text(isEquipped ? "[跟隨中]" : (owned ? "[切換]" : "[未解鎖]"), rightX + rightW - 10, itemY + 21);
  }
}

// === 15. Boss 戰前「櫻花女神祝福」、四階段 Boss 戰與光束淨化 ===
function triggerBossEntryHeal() {
  AudioEngine.heal();
  hp = maxHp;
  invulnTimer = 0;
  healAnimTimer = 170;
  gameState = "BOSS_HEAL";
  spawnParticles(width / 2, height / 2, 35, ["#ff758f", "#ffc2d1", "#ffd166", "#ffffff"], { speedMax: 6, life: 55, shape: "heart", space: "SCREEN" });
}

function updateBossHeal() {
  healAnimTimer--;
  if (healAnimTimer % 16 === 0) {
    spawnParticles(width / 2, height / 2, 1, ["#ff8fab", "#ffd166"], { shape: "ring", maxR: 380, life: 36, space: "SCREEN" });
  }
  if (healAnimTimer <= 0) startBossFight();
}

function drawBossHealScreen() {
  background("#2e182d");
  noStroke();

  let cx = width / 2;
  let cy = height / 2;

  for (let i = 0; i < 36; i++) {
    let ang = frameCount * 0.08 + i * 0.35;
    let rad = 70 + sin(i * 0.5 + frameCount * 0.05) * 85;
    let px = cx + cos(ang) * rad;
    let py = cy + 60 - (i * 6) + sin(ang) * 24;
    fill(i % 2 === 0 ? "#ff8fab" : "#ffc2d1");
    rect(px, py, 8, 8);
  }

  noFill();
  stroke("#ffd166"); strokeWeight(2);
  ellipse(cx, cy + 40, 220, 90);
  stroke("#ff8fab"); strokeWeight(1.5);
  ellipse(cx, cy + 40, 160, 64);
  noStroke();

  for (let i = 0; i < 10; i++) {
    let hx = cx - 160 + i * 36;
    let hy = cy + 70 - ((frameCount * 3.5 + i * 25) % 210);
    fill("#ff758f");
    textAlign(CENTER, CENTER);
    textSize(22);
    text("♥", hx, hy);
  }

  drawPlayerAvatar(cx, cy + 52, 5, 1, false, false);
  updateAndDrawFX("SCREEN");

  textAlign(CENTER, CENTER);
  fill("#ffd166");
  textSize(24);
  text("🌸 櫻花祝福降臨！準備好迎接四階段最終試煉了嗎？ 🌸", cx, height * 0.18);

  fill("#ff8fab");
  textSize(20);
  text("✨ 生命值已完全恢復！(HP 5/5) ✨", cx, height * 0.26);

  drawHUD();
}

function startBossFight() {
  gameState = "BOSS_FIGHT";
  AudioEngine.setTrack("boss");
  hp = maxHp;
  invulnTimer = 0;

  player.x = width / 2;
  player.y = height * 0.76;
  player.z = 0;
  player.vz = 0;

  boss.x = width / 2;
  boss.y = height * 0.32;
  boss.phase = 1;
  boss.phaseTimer = 0;
  boss.vulnerable = false;
  boss.lasers = [];
  boss.vines = [];
  boss.safeZones = [];
  boss.orbs = [];

  boss.runes = [
    { id: 0, label: "☀ 晨曦之星", x: width * 0.25, y: height * 0.56, lit: false },
    { id: 1, label: "🌙 暮夜之月", x: width * 0.75, y: height * 0.56, lit: false }
  ];

  boss.gemOrder = shuffle([0, 1, 2, 3]);
  boss.gemStep = 0;
  boss.gemTimeLimit = 1500;
  boss.gemTimer = 1500;

  const colors = [
    { name: "紅寶石", clue: "薔薇花瓣的熱情之色", hex: "#e04868" },
    { name: "藍水晶", clue: "騎士盾牌的澄澈之色", hex: "#5e81ac" },
    { name: "翡翠綠", clue: "精靈森林的生機之色", hex: "#a3be8c" },
    { name: "黃金光", clue: "王國皇冠的閃耀之色", hex: "#ffd166" }
  ];
  boss.pillars = colors.map((c, idx) => ({
    id: idx, name: c.name, clue: c.clue, color: c.hex,
    x: width * (0.2 + idx * 0.2), y: height * 0.64, activated: false
  }));

  boss.dualCores = [
    { id: 0, label: "👑 王冠核心", x: width * 0.22, y: height * 0.74, cleared: false },
    { id: 1, label: "🌹 薔薇核心", x: width * 0.78, y: height * 0.74, cleared: false }
  ];
}

function updateBossFight() {
  if (invulnTimer > 0) invulnTimer--;
  boss.phaseTimer++;

  let spd = 5.4;
  let inputVec = getMoveInputVector();
  player.isMoving = (inputVec.x !== 0 || inputVec.y !== 0);
  if (player.isMoving) {
    let mag = Math.hypot(inputVec.x, inputVec.y) || 1;
    player.x += (inputVec.x / mag) * spd;
    player.y += (inputVec.y / mag) * spd;
    if (inputVec.x < -0.1) player.facing = -1;
    if (inputVec.x > 0.1) player.facing = 1;
    player.walkCycle += 0.32;
  }

  if (player.z > 0 || player.vz > 0) {
    player.z += player.vz;
    player.vz -= 0.7;
    if (player.z <= 0) {
      player.z = 0;
      player.vz = 0;
      spawnParticles(player.x, player.y + 30, 8, ["#ffffff", "#ffd166"], { speedMax: 3, life: 22, space: "SCREEN" });
    }
  }

  player.x = constrain(player.x, 60, width - 60);
  player.y = constrain(player.y, height * 0.44, height - 60);

  if (boss.phase === 1) {
    if (boss.phaseTimer % 260 === 20) {
      let side = random(["LEFT", "RIGHT"]);
      let targetY = constrain(player.y + random(-30, 30), height * 0.48, height - 70);
      boss.lasers.push({ side, y: targetY, state: "warn", timer: 190 });
    }
    for (let i = boss.lasers.length - 1; i >= 0; i--) {
      let l = boss.lasers[i];
      l.timer--;
      if (l.timer <= 0 && l.state === "warn") {
        l.state = "fire"; l.timer = 32; AudioEngine.laser();
      } else if (l.timer <= 0 && l.state === "fire") {
        boss.lasers.splice(i, 1); continue;
      }
      if (l.state === "fire") {
        let hitX = l.side === "LEFT" ? (player.x < width * 0.55) : (player.x > width * 0.45);
        if (hitX && abs(player.y - l.y) < 34) bossTakePlayerDamage();
      }
    }
    if (boss.phaseTimer > 780) {
      boss.phase = 2; boss.phaseTimer = 0; boss.lasers = []; AudioEngine.heal();
      spawnParticles(boss.x, boss.y, 24, ["#ffd166", "#ff758f", "#ffffff"], { speedMax: 5, life: 45, shape: "star", space: "SCREEN" });
    }
  } else if (boss.phase === 2) {
    if (boss.phaseTimer % 310 === 25) {
      let safeX = random(width * 0.22, width * 0.78);
      let safeY = random(height * 0.54, height * 0.82);
      boss.safeZones = [{ x: safeX, y: safeY, r: 68 }];
      boss.vines = [{ state: "warn", timer: 230, safeX, safeY, r: 68 }];
    }
    for (let i = boss.vines.length - 1; i >= 0; i--) {
      let v = boss.vines[i];
      v.timer--;
      if (v.timer <= 0 && v.state === "warn") {
        v.state = "active"; v.timer = 38; AudioEngine.laser();
      } else if (v.timer <= 0 && v.state === "active") {
        boss.vines.splice(i, 1); boss.safeZones = []; continue;
      }
      if (v.state === "active") {
        let inSafe = dist(player.x, player.y, v.safeX, v.safeY) < v.r;
        let isJumpingHigh = player.z > 18;
        if (!inSafe && !isJumpingHigh) bossTakePlayerDamage();
      }
    }
    if (boss.runes.every(r => r.lit)) {
      boss.phase = 3;
      boss.phaseTimer = 0;
      boss.gemTimer = boss.gemTimeLimit;
      boss.vines = [];
      boss.safeZones = [];
      AudioEngine.heal();
      spawnParticles(boss.x, boss.y, 30, ["#ffd166", "#ff758f", "#b48ead"], { speedMax: 6, life: 50, shape: "star", space: "SCREEN" });
    }
  } else if (boss.phase === 3) {
    boss.gemTimer--;
    if (boss.gemTimer <= 0) {
      bossTakePlayerDamage();
      boss.gemStep = 0;
      boss.gemOrder = shuffle([0, 1, 2, 3]);
      boss.pillars.forEach(pl => pl.activated = false);
      boss.gemTimer = boss.gemTimeLimit;
      spawnFloatingText(width / 2, height * 0.52, "⏰ 限時已到！女王重置寶石結界 -1 HP！", "#ff4d6d", "SCREEN");
      return;
    }

    for (let p of boss.pillars) {
      if (!p.activated && dist(player.x, player.y, p.x, p.y) < 44) {
        if (p.id === boss.gemOrder[boss.gemStep]) {
          p.activated = true; boss.gemStep++; AudioEngine.collect();
          spawnParticles(p.x, p.y, 18, [p.color, "#ffffff", "#ffd166"], { speedMax: 5, life: 40, shape: "star", space: "SCREEN" });
          spawnParticles(p.x, p.y, 1, ["#ffffff"], { shape: "ring", maxR: 110, life: 24, space: "SCREEN" });
          spawnFloatingText(p.x, p.y - 36, `✔ ${p.name}共鳴成功！`, "#a3be8c", "SCREEN");
          if (boss.gemStep >= 4) {
            boss.phase = 4;
            boss.phaseTimer = 0;
            AudioEngine.heal();
            spawnParticles(boss.x, boss.y, 35, ["#c77dff", "#ffd166", "#ff758f", "#ffffff"], { speedMax: 6.5, life: 55, shape: "star", space: "SCREEN" });
            spawnFloatingText(width / 2, height * 0.48, "🔥 進入最終第 4 階段：雙星核心封印！", "#ffd166", "SCREEN");
          }
        } else {
          boss.gemStep = 0; boss.pillars.forEach(pl => pl.activated = false); AudioEngine.hurt();
          spawnParticles(p.x, p.y, 14, ["#ff4d6d", "#2c1e26"], { speedMax: 4, life: 30, space: "SCREEN" });
          spawnFloatingText(p.x, p.y - 36, "✖ 順序錯誤，請依女王頭頂順序踩亮！", "#ff4d6d", "SCREEN");
        }
      }
    }
  } else if (boss.phase === 4 && !boss.vulnerable) {
    if (boss.phaseTimer % 65 === 10) {
      let baseAng = atan2(player.y - boss.y, player.x - boss.x);
      for (let spread = -0.36; spread <= 0.36; spread += 0.36) {
        let a = baseAng + spread;
        boss.orbs.push({
          x: boss.x,
          y: boss.y + 30,
          vx: cos(a) * 3.6,
          vy: sin(a) * 3.6
        });
      }
    }
    for (let i = boss.orbs.length - 1; i >= 0; i--) {
      let o = boss.orbs[i];
      o.x += o.vx;
      o.y += o.vy;
      if (dist(player.x, player.y, o.x, o.y) < 22 && player.z < 16) {
        boss.orbs.splice(i, 1);
        bossTakePlayerDamage();
        continue;
      }
      if (o.x < 30 || o.x > width - 30 || o.y > height - 30) {
        boss.orbs.splice(i, 1);
      }
    }
  }
}

function bossTakePlayerDamage() {
  if (invulnTimer > 0) return;
  hp -= 1;
  invulnTimer = 65;
  AudioEngine.hurt();
  spawnParticles(player.x, player.y, 16, ["#ff4d6d", "#ffffff"], { speedMax: 4.5, life: 35, space: "SCREEN" });
  if (hp <= 0) {
    hp = 0;
    gameState = "GAMEOVER";
  }
}

function drawBossFightScreen() {
  background("#241426");
  noStroke();

  fill("#381d3b"); rect(40, height * 0.44, width - 80, height * 0.50);
  stroke("#e04868"); strokeWeight(4); noFill();
  rect(40, height * 0.44, width - 80, height * 0.50); noStroke();

  for (let l of boss.lasers) {
    let startX = l.side === "LEFT" ? 40 : width * 0.45;
    let beamW = width * 0.52 - 40;
    if (l.state === "warn") {
      let sec = (l.timer / 60).toFixed(1);
      fill(224, 72, 104, 85); rect(startX, l.y - 28, beamW, 56);
      stroke("#ffd166"); strokeWeight(2); noFill();
      rect(startX, l.y - 28, beamW, 56); noStroke();
      fill("#ffd166"); textAlign(CENTER, CENTER); textSize(13);
      text(`⚠ 薔薇光波警示 (${sec}s)！快往反方向閃避！`, startX + beamW / 2, l.y);
    } else {
      fill("#ff758f"); rect(startX, l.y - 28, beamW, 56);
      fill("#ffffff"); rect(startX, l.y - 10, beamW, 20);
    }
  }

  for (let v of boss.vines) {
    if (v.state === "warn") {
      let sec = (v.timer / 60).toFixed(1);
      fill(224, 72, 104, 65); rect(44, height * 0.45, width - 88, height * 0.48);
      fill("#ffd166"); textAlign(CENTER, CENTER); textSize(14);
      text(`⚠ 藤蔓即將爆發 (${sec}s)！快躲進綠色安全圈！`, width / 2, height * 0.48);
    } else {
      fill("#8c2d45"); rect(44, height * 0.45, width - 88, height * 0.48);
      fill("#ff758f");
      for (let vx = 60; vx < width - 70; vx += 48) {
        for (let vy = height * 0.48; vy < height * 0.90; vy += 48) {
          if (dist(vx, vy, v.safeX, v.safeY) > v.r) rect(vx, vy, 16, 16);
        }
      }
    }
    fill("#a3be8c"); rect(v.safeX - v.r, v.safeY - v.r, v.r * 2, v.r * 2);
    stroke("#ffffff"); strokeWeight(2); noFill();
    rect(v.safeX - v.r, v.safeY - v.r, v.r * 2, v.r * 2); noStroke();
    fill("#1c1824"); textAlign(CENTER, CENTER); textSize(12);
    text("安全區域\n或按[SPACE]跳躍", v.safeX, v.safeY);
  }

  if (boss.phase === 2) {
    for (let r of boss.runes) {
      let nearRune = !r.lit && dist(player.x, player.y, r.x, r.y) < 70;
      if (nearRune) drawInteractHalo(r.x, r.y, "#ffd166", 68, 68);
      fill(r.lit ? "#ffd166" : "#4a4e69");
      rect(r.x - 22, r.y - 26, 44, 52);
      stroke(r.lit ? "#ffffff" : "#b8c0ff"); strokeWeight(3); noFill();
      rect(r.x - 22, r.y - 26, 44, 52); noStroke();
      fill("#ffffff"); textAlign(CENTER, CENTER); textSize(12);
      text(r.lit ? `✔ ${r.label}` : r.label, r.x, r.y + 38);
      if (nearRune) {
        fill("#ff4d6d"); rect(r.x - 56, r.y - 54, 112, 22);
        fill("#ffffff"); text("按 [E] 點亮符文", r.x, r.y - 43);
      }
    }
  }

  if (boss.phase === 3) {
    let curTargetId = boss.gemOrder[boss.gemStep];
    for (let p of boss.pillars) {
      let isNext = (p.id === curTargetId);
      if (!p.activated && (isNext || dist(player.x, player.y, p.x, p.y) < 70)) {
        drawInteractHalo(p.x, p.y, isNext ? "#ffffff" : p.color, 68, 68);
      }
      fill(p.activated ? "#ffffff" : p.color);
      rect(p.x - 24, p.y - 24, 48, 48);
      stroke(isNext ? "#ffd166" : "#ffffff"); strokeWeight(isNext ? 4 : 2); noFill();
      rect(p.x - 24, p.y - 24, 48, 48); noStroke();
      fill("#ffffff"); textAlign(CENTER, CENTER); textSize(12);
      text(p.activated ? "✔已解除" : p.name, p.x, p.y + 38);
      if (isNext) {
        fill("#ffd166");
        text("▲ 踩亮此寶石", p.x, p.y + 56);
      }
    }
  }

  if (boss.phase === 4) {
    for (let dc of boss.dualCores) {
      let nearCore = !dc.cleared && dist(player.x, player.y, dc.x, dc.y) < 75;
      if (nearCore) drawInteractHalo(dc.x, dc.y, "#c77dff", 74, 74);
      fill(dc.cleared ? "#a3be8c" : "#9d4edd");
      rect(dc.x - 24, dc.y - 24, 48, 48);
      stroke("#ffd166"); strokeWeight(3); noFill();
      rect(dc.x - 24, dc.y - 24, 48, 48); noStroke();
      fill("#ffffff"); textAlign(CENTER, CENTER); textSize(12);
      text(dc.cleared ? `✔ ${dc.label}` : dc.label, dc.x, dc.y + 38);
      if (nearCore) {
        fill("#ff4d6d"); rect(dc.x - 62, dc.y - 54, 124, 22);
        fill("#ffffff"); text("按 [E] 解除核心", dc.x, dc.y - 43);
      }
    }

    for (let o of boss.orbs) {
      fill("#ff4d6d");
      ellipse(o.x, o.y, 20, 20);
      fill("#ffd166");
      ellipse(o.x, o.y, 8, 8);
    }
  }

  let bossFloat = sin(frameCount * 0.06) * 8;
  const rosaliaPalette = {
    P: "#f7c6d4", R: "#c92a42", Y: "#ffd166", S: "#fff0e5",
    H: "#eceff4", E: "#e04868", B: "#ff8fa3", K: "#2b1622",
    G: "#e6b89c", W: "#ffffff"
  };
  drawPixelGrid(SPRITE_ROSALIA, rosaliaPalette, boss.x, boss.y + 70 + bossFloat, 5, 1);

  if (boss.phase === 3) {
    stroke("#ffd166"); strokeWeight(4); noFill();
    rect(boss.x - 95, boss.y - 95 + bossFloat, 190, 180); noStroke();

    boss.gemOrder.forEach((pid, idx) => {
      let pl = boss.pillars[pid];
      let gx = boss.x - 108 + idx * 72;
      let gy = boss.y - 118 + bossFloat;
      let isDone = idx < boss.gemStep;
      let isCurrent = idx === boss.gemStep;

      fill(isDone ? "#3b334d" : pl.color);
      rect(gx - 24, gy - 16, 48, 32);
      stroke(isCurrent ? "#ffffff" : "#2c1e26");
      strokeWeight(isCurrent ? 3 : 2);
      noFill();
      rect(gx - 24, gy - 16, 48, 32);
      noStroke();

      fill("#ffffff"); textAlign(CENTER, CENTER); textSize(10);
      text(isDone ? "✔" : `${idx + 1}.${pl.name.slice(0, 2)}`, gx, gy);
    });
  } else if (!boss.vulnerable) {
    stroke("#ff758f"); strokeWeight(4); noFill();
    rect(boss.x - 95, boss.y - 95 + bossFloat, 190, 180); noStroke();
  }

  let shadowScale = map(player.z, 0, 110, 1, 0.45);
  fill(0, 0, 0, 110);
  rect(player.x - 20 * shadowScale, player.y + 30, 40 * shadowScale, 10 * shadowScale);

  let walkOffset = player.isMoving ? floor(abs(sin(player.walkCycle)) * 2) * P : 0;
  let playerDrawY = player.y + 36 - walkOffset - player.z;
  if (invulnTimer === 0 || floor(invulnTimer / 4) % 2 === 0) {
    drawPlayerAvatar(player.x, playerDrawY, P, player.facing, player.isMoving, false);
  }

  updateAndDrawFX("SCREEN");

  fill("#1c1824"); rect(width / 2 - 270, 68, 540, 56);
  stroke("#ffd166"); strokeWeight(3); noFill(); rect(width / 2 - 270, 68, 540, 56); noStroke();
  textAlign(CENTER, CENTER); fill("#ffd166"); textSize(14);
  if (boss.phase === 1) {
    text("【第 1/4 階段・薔薇光波試煉】觀察左右光波預警線並往反方向閃避！", width / 2, 96);
  } else if (boss.phase === 2) {
    text("【第 2/4 階段・荊棘封印試煉】躲進綠圈或跳躍，並按 [E] 點亮日與月符文！", width / 2, 96);
  } else if (boss.phase === 3) {
    let curGem = boss.pillars[boss.gemOrder[boss.gemStep]];
    let secLeft = max(0, boss.gemTimer / 60).toFixed(1);
    text(`【第 3/4 階段・限時 ${secLeft}s】請踩亮第 ${boss.gemStep + 1} 顆：${curGem ? curGem.name : ""}`, width / 2, 86);
    fill("#ff8fab"); textSize(12);
    text(`解謎線索：「${curGem ? curGem.clue : ""}」(順序顯示於女王頭頂)`, width / 2, 108);
  } else if (boss.phase === 4 && !boss.vulnerable) {
    text("【第 4/4 階段・雙星核心】閃避花瓣彈幕，並靠近左右兩座核心按 [E] 解除！", width / 2, 96);
  } else {
    fill("#a3be8c"); textSize(16);
    text("✨ 結界完全解除！快按 [F] 鍵發動「八聖物淨化光束」！ ✨", width / 2, 96);
  }
  drawHUD();
}

function triggerBossPurifyAnimation() {
  purifyAnimTimer = 175;
  gameState = "BOSS_PURIFY";
  AudioEngine.purifyBeam();
  spawnParticles(boss.x, boss.y, 45, ["#ffd166", "#ff758f", "#c77dff", "#a8e6cf", "#ffffff"], { speedMax: 7, life: 65, shape: "star", space: "SCREEN" });
}

function updateBossPurify() {
  purifyAnimTimer--;
  if (purifyAnimTimer % 15 === 0) {
    spawnParticles(boss.x, boss.y, 1, ["#ffd166", "#ffffff"], { shape: "ring", maxR: 360, life: 36, space: "SCREEN" });
  }
  if (purifyAnimTimer <= 0) {
    score += 500;
    coins += 200;
    endingTimer = 0;
    confetti = [];
    for (let i = 0; i < 80; i++) {
      confetti.push({
        x: random(width), y: random(-height, 0),
        size: random([6, 10]), speedY: random(1.5, 3.8),
        color: random(["#ff758f", "#ffd166", "#a8e6cf", "#b48ead", "#ffffff"])
      });
    }
    gameState = "ENDING";
    AudioEngine.victory();
  }
}

function drawBossPurifyScreen() {
  background("#2e1836");
  noStroke();

  let elapsed = 175 - purifyAnimTimer;
  let beamProgress = min(1, elapsed / 45);

  fill("#381d3b"); rect(40, height * 0.44, width - 80, height * 0.50);

  let bossFloat = sin(frameCount * 0.35) * 6;
  const rosaliaPalette = {
    P: "#f7c6d4", R: "#c92a42", Y: "#ffd166", S: "#fff0e5",
    H: "#eceff4", E: "#e04868", B: "#ff8fa3", K: "#2b1622",
    G: "#e6b89c", W: "#ffffff"
  };
  drawPixelGrid(SPRITE_ROSALIA, rosaliaPalette, boss.x, boss.y + 70 + bossFloat, 5, 1);

  for (let i = 0; i < relics.length; i++) {
    let a = (TWO_PI / 8) * i + frameCount * 0.08;
    let rx = player.x + cos(a) * 64;
    let ry = player.y - 24 + sin(a) * 28;
    fill(relics[i].color);
    rect(rx - 8, ry - 8, 16, 16);
  }

  let targetX = lerp(player.x, boss.x, beamProgress);
  let targetY = lerp(player.y - 30, boss.y, beamProgress);

  stroke("#ff758f"); strokeWeight(34);
  line(player.x, player.y - 30, targetX, targetY);
  stroke("#ffd166"); strokeWeight(20);
  line(player.x, player.y - 30, targetX, targetY);
  stroke("#ffffff"); strokeWeight(10);
  line(player.x, player.y - 30, targetX, targetY);
  noStroke();

  let walkOffset = 0;
  drawPlayerAvatar(player.x, player.y + 36 - walkOffset, P, player.facing, false, false);
  updateAndDrawFX("SCREEN");

  fill("#1c1824"); rect(width / 2 - 260, 68, 520, 48);
  stroke("#ffd166"); strokeWeight(3); noFill();
  rect(width / 2 - 260, 68, 520, 48); noStroke();
  textAlign(CENTER, CENTER);
  fill("#ffd166"); textSize(17);
  text("✨ 八聖物共鳴・櫻花聖光淨化光束發動！ ✨", width / 2, 92);

  drawHUD();
}

// === 16. 問答視窗（支援每人 2 題 + 召喚「櫻花知識精靈・小咲」提示小幫手） ===
function drawQuizModal() {
  if (!activeNPC) return;
  fill(0, 0, 0, 175); rect(0, 0, width, height);

  let boxW = min(width * 0.90, 640);
  let boxH = quizHintVisible ? 515 : 445;
  let boxX = width / 2 - boxW / 2, boxY = height / 2 - boxH / 2;

  fill("#1c1824"); rect(boxX, boxY, boxW, boxH);
  stroke("#f4b8c8"); strokeWeight(4); noFill(); rect(boxX, boxY, boxW, boxH); noStroke();

  let totalQ = activeNPC.questions ? activeNPC.questions.length : 1;
  let curIdx = min(activeNPC.qIndex || 0, totalQ - 1);
  let curQ = activeNPC.questions[curIdx];

  textAlign(LEFT, TOP); fill("#ff8fab"); textSize(16);
  text(`${activeNPC.name}（${activeNPC.role}）`, boxX + 24, boxY + 18);

  if (!activeNPC.solved) {
    fill("#2e273d"); rect(boxX + boxW - 140, boxY + 14, 116, 26);
    stroke("#ffd166"); strokeWeight(2); noFill(); rect(boxX + boxW - 140, boxY + 14, 116, 26); noStroke();
    fill("#ffd166"); textAlign(CENTER, CENTER); textSize(12);
    text(`試煉進度：${curIdx + 1} / ${totalQ}`, boxX + boxW - 82, boxY + 27);
  }

  textAlign(LEFT, TOP);
  fill("#ffd166"); textSize(12);
  text(`「${activeNPC.story}」`, boxX + 24, boxY + 46, boxW - 48);

  if (activeNPC.solved) {
    fill("#a3be8c"); textSize(14);
    text("✔ 你已通過所有考驗，專屬聖物已登錄至圖鑑！", boxX + 24, boxY + 115, boxW - 48);
    fill("#c44d69"); rect(width / 2 - 90, boxY + boxH - 64, 180, 42);
    fill("#ffffff"); textAlign(CENTER, CENTER); textSize(14);
    text("繼續冒險 [ESC]", width / 2, boxY + boxH - 43);
    return;
  }

  fill("#ffffff"); textSize(14);
  text(`題目：${curQ.question}`, boxX + 24, boxY + 92, boxW - 48);

  for (let i = 0; i < curQ.options.length; i++) {
    let optY = boxY + 146 + i * 44;
    let isHover = mouseX > boxX + 24 && mouseX < boxX + boxW - 24 && mouseY > optY && mouseY < optY + 36;
    fill(isHover ? "#4b3f63" : "#2e273d");
    rect(boxX + 24, optY, boxW - 48, 36);
    stroke("#8c7aa8"); strokeWeight(1.5); noFill();
    rect(boxX + 24, optY, boxW - 48, 36); noStroke();

    fill("#fae6ec"); textAlign(LEFT, CENTER); textSize(13);
    text(curQ.options[i], boxX + 38, optY + 18);
  }

  // 答對 / 答錯即時提示回饋條
  if (quizFeedback.timer > 0 && quizFeedback.text) {
    fill(quizFeedback.color);
    textAlign(CENTER, CENTER); textSize(13);
    text(quizFeedback.text, width / 2, boxY + 328);
  }

  // 提示小幫手區塊（召喚「櫻花知識精靈・小咲」）
  let helperY = boxY + 344;
  if (!quizHintVisible) {
    let btnW = 240, btnH = 36;
    let btnX = boxX + 24;
    let hHover = mouseX > btnX && mouseX < btnX + btnW && mouseY > helperY && mouseY < helperY + btnH;
    fill(hHover ? "#9d4edd" : "#7b5294");
    rect(btnX, helperY, btnW, btnH);
    stroke("#ffd166"); strokeWeight(2); noFill();
    rect(btnX, helperY, btnW, btnH); noStroke();
    fill("#ffd166"); textAlign(CENTER, CENTER); textSize(12);
    text("💡 呼叫提示小幫手 [H]", btnX + btnW / 2, helperY + btnH / 2);

    fill("#5c4d73"); rect(boxX + boxW - 144, helperY, 120, btnH);
    fill("#ffffff"); text("關閉 [ESC]", boxX + boxW - 84, helperY + btnH / 2);
  } else {
    fill("#2e223d");
    rect(boxX + 24, helperY, boxW - 48, 96);
    stroke("#ff8fab"); strokeWeight(2.5); noFill();
    rect(boxX + 24, helperY, boxW - 48, 96); noStroke();

    let floatBob = sin(frameCount * 0.12) * 3;
    drawPetById("fairy", boxX + 60, helperY + 74 + floatBob, 4.5, 1);

    textAlign(LEFT, TOP);
    fill("#ff8fab"); textSize(13);
    text("🌸 櫻花知識精靈・小咲（提示小幫手）：", boxX + 98, helperY + 12);
    fill("#fff3b0"); textSize(12);
    text(`「${curQ.hint}」`, boxX + 98, helperY + 36, boxW - 140);

    fill("#5c4d73"); rect(width / 2 - 70, boxY + boxH - 46, 140, 32);
    fill("#ffffff"); textAlign(CENTER, CENTER); textSize(12);
    text("關閉視窗 [ESC]", width / 2, boxY + boxH - 30);
  }
}

function submitQuizAnswer(idx) {
  if (!activeNPC || activeNPC.solved) return;
  let totalQ = activeNPC.questions.length;
  let curQ = activeNPC.questions[activeNPC.qIndex];

  if (idx === curQ.answer) {
    AudioEngine.collect();
    score += 50;
    activeNPC.qIndex++;
    quizHintVisible = false;

    if (activeNPC.qIndex >= totalQ) {
      activeNPC.solved = true;
      coins += activeNPC.reward;
      score += 50;

      if (activeNPC.trialRef) {
        activeNPC.trialRef.cleared = true;
        spawnParticles(player.x, player.y - 20, 26, ["#ffd166", "#4ea8de", "#ffffff"], { speedMax: 5.5, life: 45, shape: "star" });
        spawnFloatingText(player.x, player.y - 50, `🎉 通過${activeNPC.name}！+${activeNPC.reward} 金幣`, "#ffd166");
      } else {
        let rel = relics.find(r => r.id === activeNPC.relicId);
        if (rel) {
          rel.collected = true;
          relicUnlockPopup = { active: true, timer: 240, relic: rel };
        }
        if (activeBuilding) {
          spawnParticles(400, 240, 28, ["#ffd166", "#ff758f", "#a8e6cf", "#ffffff"], { speedMax: 6, life: 50, shape: "star", space: "INDOOR" });
          spawnParticles(400, 240, 1, ["#ffd166"], { shape: "ring", maxR: 150, life: 30, space: "INDOOR" });
        }
      }
      activeNPC = null;
      gameState = activeBuilding ? "INDOOR" : "PLAYING";
    } else {
      quizFeedback = {
        text: `✨ 答對第 ${activeNPC.qIndex} 題！請繼續完成第 ${activeNPC.qIndex + 1}/${totalQ} 題！`,
        color: "#a3be8c",
        timer: 140
      };
    }
  } else {
    AudioEngine.hurt();
    hp = max(1, hp - 1);
    quizFeedback = {
      text: "❌ 答錯了 (-1 HP)！可以按 [H] 呼叫提示小幫手幫忙喔！",
      color: "#ff4d6d",
      timer: 150
    };
  }
}

// === 17. 聖物圖鑑、衣櫃與神社轉蛋視窗 ===
function drawWardrobeModal() {
  fill(0, 0, 0, 175); rect(0, 0, width, height);

  let boxW = min(width * 0.92, 680), boxH = 460;
  let boxX = width / 2 - boxW / 2, boxY = height / 2 - boxH / 2;

  fill("#1c1824"); rect(boxX, boxY, boxW, boxH);
  stroke("#f4b8c8"); strokeWeight(4); noFill(); rect(boxX, boxY, boxW, boxH); noStroke();

  let tabs = [
    { id: "RELICS", label: "✨ 聖物收藏圖鑑 (8)" },
    { id: "GACHA", label: "⛩ 神社和風轉蛋 (50金)" },
    { id: "EQUIP", label: "👗 換裝與道具背包" }
  ];
  for (let i = 0; i < tabs.length; i++) {
    let tx = boxX + 20 + i * 200;
    fill(shopTab === tabs[i].id ? "#c44d69" : "#2e273d");
    rect(tx, boxY + 18, 190, 36);
    fill("#ffffff"); textAlign(CENTER, CENTER); textSize(12);
    text(tabs[i].label, tx + 95, boxY + 36);
  }
  fill("#5c4d73"); rect(boxX + boxW - 56, boxY + 18, 36, 36);
  fill("#ffffff"); text("✕", boxX + boxW - 38, boxY + 36);

  if (shopTab === "RELICS") {
    let collectedCount = relics.filter(r => r.collected).length;
    fill("#ffd166"); textAlign(LEFT, TOP); textSize(13);
    text(`已收集八大職業專屬聖物：${collectedCount} / ${relics.length}（走進建築與守護者對話答題即可獲得）`, boxX + 24, boxY + 68);

    for (let i = 0; i < relics.length; i++) {
      let r = relics[i];
      let col = i % 2;
      let row = floor(i / 2);
      let rx = boxX + 24 + col * ((boxW - 60) / 2);
      let ry = boxY + 98 + row * 84;
      let rw = (boxW - 60) / 2 - 8;

      fill(r.collected ? "#2e273d" : "#16131c");
      rect(rx, ry, rw, 74);
      stroke(r.collected ? r.color : "#3b334d"); strokeWeight(2); noFill();
      rect(rx, ry, rw, 74); noStroke();

      fill(r.collected ? r.color : "#3b334d");
      rect(rx + 14, ry + 19, 36, 36);
      if (r.collected) {
        fill("#ffffff");
        rect(rx + 23, ry + 28, 18, 18);
      }

      textAlign(LEFT, TOP);
      fill(r.collected ? "#ffd166" : "#777777"); textSize(13);
      text(r.collected ? r.name : "？？？ (尚未解鎖)", rx + 62, ry + 10);
      fill("#a8e6cf"); textSize(11);
      text(`守護者：${r.owner}`, rx + 62, ry + 30);
      fill(r.collected ? "#d8b4c0" : "#555555"); textSize(10);
      text(r.collected ? r.desc : "請前往對應領地建築內接受委託", rx + 62, ry + 48, rw - 72);
    }
    return;
  }

  let prevX = boxX + 24, prevY = boxY + 74, prevW = 190, prevH = 310;
  fill("#2e273d"); rect(prevX, prevY, prevW, prevH);
  fill("#a8e6cf"); textAlign(CENTER, TOP); textSize(12);
  text("角色即時穿搭預覽", prevX + prevW / 2, prevY + 12);

  fill("#80ed99"); rect(prevX + 20, prevY + 210, prevW - 40, 26);
  drawPlayerAvatar(prevX + prevW / 2 + 12, prevY + 225, 6, 1, false);
  if (player.pet !== "none") drawPetById(player.pet, prevX + 42, prevY + 225, 4, 1);

  fill("#fae6ec"); textSize(11);
  text(`目前金幣：${coins} 枚`, prevX + prevW / 2, prevY + 252);
  text(`生命值：${hp} / ${maxHp}`, prevX + prevW / 2, prevY + 272);

  let contentX = prevX + prevW + 20, contentW = boxW - prevW - 68;
  fill("#ffd166"); textAlign(LEFT, TOP); textSize(12);
  text(systemMsg, contentX, prevY + 6, contentW);

  if (shopTab === "GACHA") {
    let gachaBtnY = prevY + 65;
    fill(coins >= 50 ? "#ff758f" : "#555555");
    rect(contentX, gachaBtnY, contentW, 56);
    fill("#ffffff"); textAlign(CENTER, CENTER); textSize(16);
    text("🎰 祈願抽獎一次 (消耗 50 金幣)", contentX + contentW / 2, gachaBtnY + 28);

    fill("#d8b4c0"); textAlign(LEFT, TOP); textSize(12);
    text("可獲得限定獎品一覽：\n• 銀白雙馬尾女僕裝 / 焦糖團子聖光裝 / 紫羅蘭星辰髮\n• 純金小皇冠 / 祭典白狐面具 / 星星魔法帽\n• 幸運招財貓 / 櫻花光精靈 / 棉花糖小羊 / 皇家獨角獸\n• 生命回復藥水 / 加速三色糰子", contentX, gachaBtnY + 75, contentW);
  } else {
    for (let i = 0; i < inventory.length; i++) {
      let item = inventory[i];
      let itemY = prevY + 52 + i * 44;
      if (itemY + 38 > boxY + boxH - 16) break;
      let isEquipped = (item.type === "hat" && player.hat === item.id) || (item.type === "outfit" && player.outfit === item.id) || (item.type === "pet" && player.pet === item.id);
      fill(isEquipped ? "#4b6e58" : "#2e273d");
      rect(contentX, itemY, contentW, 38);
      fill("#ffffff"); textAlign(LEFT, CENTER); textSize(12);
      text(`${item.name} - ${item.desc}`, contentX + 12, itemY + 19);
      fill(isEquipped ? "#ffd166" : "#a8e6cf"); textAlign(RIGHT, CENTER);
      text(item.type === "item" ? "[使用]" : (isEquipped ? "[穿戴中]" : "[裝備]"), contentX + contentW - 12, itemY + 19);
    }
  }
}

// === 18. 失敗與結局畫面 ===
function drawGameOverScreen() {
  background("#1c1824");
  textAlign(CENTER, CENTER);
  fill("#ff758f"); textSize(34);
  text("💔 薔薇魔力過於強大，冒險暫時中斷…", width / 2, height * 0.36);

  fill("#fae6ec"); textSize(16);
  text(`別氣餒，${playerName}！集齊八聖物後再來淨化薔薇女王吧！`, width / 2, height * 0.46);

  let btnW = 240, btnH = 52;
  let btnX = width / 2 - btnW / 2, btnY = height * 0.58;
  fill("#ff4d6d"); rect(btnX, btnY, btnW, btnH);
  stroke("#ffffff"); strokeWeight(3); noFill(); rect(btnX, btnY, btnW, btnH); noStroke();
  fill("#ffffff"); textSize(18);
  text("↻ 重新挑戰", width / 2, btnY + btnH / 2);
}

function updateEnding() {
  endingTimer++;
  for (let c of confetti) {
    c.y += c.speedY;
    if (c.y > height) { c.y = -10; c.x = random(width); }
  }
}

function drawEndingScreen() {
  background("#80ed99");
  noStroke();
  fill("#72df8b"); rect(0, height * 0.65, width, height * 0.35);

  for (let c of confetti) {
    fill(c.color); rect(floor(c.x / 4) * 4, floor(c.y / 4) * 4, c.size, c.size);
  }

  let boxW = min(width * 0.88, 620), boxH = 380;
  let boxX = width / 2 - boxW / 2, boxY = height / 2 - boxH / 2 - 20;
  fill(28, 24, 36, 235); rect(boxX, boxY, boxW, boxH);
  stroke("#ffd166"); strokeWeight(4); noFill(); rect(boxX, boxY, boxW, boxH); noStroke();

  textAlign(CENTER, TOP);
  fill("#ffd166"); textSize(26);
  text("🌸 櫻花村學園物語・完美通關！ 🌸", width / 2, boxY + 26);

  fill("#fae6ec"); textSize(15);
  text(`恭喜冒險者【${playerName}】集齊八大職業專屬聖物，\n成功淨化了黑化薔薇女王的詛咒！\n\n最終冒險積分：${score} 分   |   剩餘金幣：${coins} 枚`, width / 2, boxY + 78);

  drawPlayerAvatar(width / 2 - 42, boxY + 280, 5, 1, false);
  if (player.pet !== "none") drawPetById(player.pet, width / 2 + 42, boxY + 280, 5, -1);

  let btnW = 240, btnH = 48;
  let btnX = width / 2 - btnW / 2, btnY = boxY + boxH + 20;
  fill("#ff4d6d"); rect(btnX, btnY, btnW, btnH);
  stroke("#ffffff"); strokeWeight(3); noFill(); rect(btnX, btnY, btnW, btnH); noStroke();
  fill("#ffffff"); textAlign(CENTER, CENTER); textSize(17);
  text("↻ 再次開啟新冒險", width / 2, btnY + btnH / 2);
}

// === 19. 互動觸發、鍵盤、滑鼠滾輪與手機觸控處理 ===
function handleInteractKey() {
  if (gameState === "PLAYING") {
    for (let pr of territoryProps) {
      if (dist(player.x, player.y, pr.x, pr.y) < 68) {
        interactWithTerritoryProp(pr);
        return;
      }
    }

    for (let tr of fieldTrials) {
      if (dist(player.x, player.y, tr.x, tr.y) < 76) {
        startFieldTrial(tr);
        return;
      }
    }

    for (let b of buildings) {
      if (dist(player.x, player.y, b.door.x, b.door.y) < 95) {
        enterBuilding(b);
        return;
      }
    }
    for (let npc of npcs) {
      let sched = npc.outdoorSchedule[timePhase];
      if (dist(player.x, player.y, sched.x, sched.y) < 80) {
        AudioEngine.talk();
        spawnParticles(sched.x, sched.y - 20, 10, ["#ff8fab", "#ffffff"], { speedMax: 3, life: 30, shape: "heart" });
        alert(`【${npc.name} (${getFormattedTime()})】：\n「${sched.chat}」\n\n（走進旁邊的建築物大門即可接受聖物任務委託喔！）`);
        return;
      }
    }
    if (portalUnlocked && dist(player.x, player.y, 1600, 1130) < 110) {
      triggerBossEntryHeal();
    }
  } else if (gameState === "INDOOR") {
    const b = activeBuilding;
    const npc = npcs.find(n => n.id === b.npcId);

    if (indoorPlayer.y > 435 && abs(indoorPlayer.x - 400) < 85) {
      exitBuilding();
      return;
    }

    if (b.indoorProps) {
      for (let ip of b.indoorProps) {
        if (dist(indoorPlayer.x, indoorPlayer.y, ip.x, ip.y) < 62) {
          triggerIndoorPropInteract(ip);
          return;
        }
      }
    }

    if (!b.chest.opened && dist(indoorPlayer.x, indoorPlayer.y, b.chest.x, b.chest.y) < 65) {
      b.chest.opened = true;
      coins += b.chest.rewardCoins;
      score += 50;
      AudioEngine.collect();
      spawnParticles(b.chest.x, b.chest.y, 20, ["#ffd166", "#ffffff", "#ff8fab"], { speedMax: 4.5, life: 40, shape: "star", space: "INDOOR" });
      spawnFloatingText(b.chest.x, b.chest.y - 24, `開啟${b.chest.label}！+${b.chest.rewardCoins} 金幣`, "#ffd166", "INDOOR");
      return;
    }
    if (dist(indoorPlayer.x, indoorPlayer.y, npc.indoorX, npc.indoorY + 50) < 95) {
      AudioEngine.talk();
      activeNPC = npc;
      quizHintVisible = false;
      quizFeedback = { text: "", color: "#ffd166", timer: 0 };
      gameState = "QUIZ";
    }
  } else if (gameState === "BOSS_FIGHT") {
    if (boss.phase === 2) {
      for (let r of boss.runes) {
        if (!r.lit && dist(player.x, player.y, r.x, r.y) < 70) {
          r.lit = true; AudioEngine.collect();
          spawnParticles(r.x, r.y, 16, ["#ffd166", "#ffffff", "#b8c0ff"], { speedMax: 4.5, life: 36, shape: "star", space: "SCREEN" });
        }
      }
    } else if (boss.phase === 4 && !boss.vulnerable) {
      for (let dc of boss.dualCores) {
        if (!dc.cleared && dist(player.x, player.y, dc.x, dc.y) < 75) {
          dc.cleared = true;
          AudioEngine.collect();
          spawnParticles(dc.x, dc.y, 22, ["#c77dff", "#ffd166", "#ffffff"], { speedMax: 5.5, life: 42, shape: "star", space: "SCREEN" });
          spawnFloatingText(dc.x, dc.y - 36, `✔ ${dc.label}已解除！`, "#a3be8c", "SCREEN");
          if (boss.dualCores.every(c => c.cleared)) {
            boss.vulnerable = true;
            boss.orbs = [];
            AudioEngine.victory();
            spawnFloatingText(width / 2, height * 0.48, "✨ 雙星核心全部解除！按 [F] 淨化薔薇女王！", "#ffd166", "SCREEN");
          }
          break;
        }
      }
    }
  }
}

function handleActionFKey() {
  if (gameState === "BOSS_FIGHT" && boss.vulnerable) {
    triggerBossPurifyAnimation();
  } else if (gameState === "PLAYING" && player.pet !== "none") {
    if (dist(player.x, player.y, petPos.x, petPos.y) < 85) {
      interactWithPet("PET");
    }
  }
}

function toggleCameraViewPreset() {
  AudioEngine.click();
  if (cam.viewPreset === "CLOSE") {
    cam.viewPreset = "WIDE";
    cam.targetZoom = 0.65;
  } else {
    cam.viewPreset = "CLOSE";
    cam.targetZoom = 1.0;
  }
}

function keyPressed() {
  AudioEngine.init();
  if (gameState === "TITLE") {
    if (keyCode === ENTER) {
      playerName = nameInput.value().trim() || "小櫻";
      AudioEngine.click();
      gameState = "PLAYING";
      AudioEngine.setTrack("lolita");
    }
    return;
  }

  if (keyCode === 32 && gameState === "BOSS_FIGHT" && player.z === 0) {
    player.vz = 13.5;
    AudioEngine.jump();
    spawnParticles(player.x, player.y + 30, 10, ["#ffffff", "#ff8fab"], { speedMax: 3.5, life: 24, space: "SCREEN" });
  }

  if (key === "e" || key === "E") handleInteractKey();
  if (key === "f" || key === "F") handleActionFKey();

  // 問答中按下 H 鍵呼叫提示小幫手「櫻花知識精靈・小咲」
  if ((key === "h" || key === "H") && gameState === "QUIZ" && activeNPC && !activeNPC.solved) {
    if (!quizHintVisible) {
      quizHintVisible = true;
      AudioEngine.hintSummon();
    }
    return;
  }

  if (key === "v" || key === "V") {
    if (gameState === "PLAYING") toggleCameraViewPreset();
  }

  if (key === "p" || key === "P") {
    if (gameState === "PLAYING" || gameState === "INDOOR") {
      AudioEngine.click();
      gameState = "PET_PANEL";
    } else if (gameState === "PET_PANEL") {
      AudioEngine.click();
      gameState = activeBuilding ? "INDOOR" : "PLAYING";
    }
  }

  if (key === "b" || key === "B") {
    if (gameState === "PLAYING" || gameState === "INDOOR") {
      AudioEngine.click();
      shopTab = "RELICS";
      gameState = "WARDROBE";
    } else if (gameState === "WARDROBE") {
      AudioEngine.click();
      gameState = activeBuilding ? "INDOOR" : "PLAYING";
    }
  }

  if (key === "r" || key === "R") {
    cam.targetAngle = 0; cam.targetZoom = 1.0; cam.viewPreset = "CLOSE"; cam.freePanMode = false;
  }

  if (keyCode === ESCAPE) {
    if (["QUIZ", "WARDROBE", "PET_PANEL", "TRIAL_MEMORY"].includes(gameState)) {
      AudioEngine.click();
      activeNPC = null;
      activeTrial = null;
      quizHintVisible = false;
      gameState = activeBuilding ? "INDOOR" : "PLAYING";
    }
  }
}

function mouseWheel(event) {
  if (gameState === "PLAYING") {
    cam.targetZoom = constrain(cam.targetZoom - event.delta * 0.0008, 0.45, 2.0);
    return false;
  }
}

function handlePointerAction(px, py) {
  AudioEngine.init();

  if (gameState === "TITLE") {
    let btnW = 240, btnH = 52;
    let btnX = width / 2 - btnW / 2, btnY = height * 0.76;
    if (px > btnX && px < btnX + btnW && py > btnY && py < btnY + btnH) {
      playerName = nameInput.value().trim() || "小櫻";
      AudioEngine.click();
      gameState = "PLAYING";
      AudioEngine.setTrack("lolita");
    }
    return true;
  }

  if (["PLAYING", "INDOOR", "BOSS_FIGHT"].includes(gameState)) {
    let actX = width - 252;
    let actY = height - 74;
    if (px > actX && px < actX + 64 && py > actY && py < actY + 54) {
      handleInteractKey();
      return true;
    }
    let act2X = width - 326;
    if (px > act2X && px < act2X + 64 && py > actY && py < actY + 54) {
      if (gameState === "BOSS_FIGHT" && !boss.vulnerable) {
        if (player.z === 0) {
          player.vz = 13.5;
          AudioEngine.jump();
        }
      } else {
        handleActionFKey();
      }
      return true;
    }
  }

  if (["PLAYING", "INDOOR", "BOSS_FIGHT", "BOSS_HEAL", "BOSS_PURIFY"].includes(gameState) && py < 56) {
    if (px > width - 555 && px < width - 529) {
      AudioEngine.volume = max(0, round((AudioEngine.volume - 0.1) * 10) / 10);
      AudioEngine.click();
      return true;
    }
    if (px > width - 479 && px < width - 453) {
      AudioEngine.volume = min(1, round((AudioEngine.volume + 0.1) * 10) / 10);
      AudioEngine.click();
      return true;
    }
    if (px > width - 446 && px < width - 374) {
      AudioEngine.bgmEnabled = !AudioEngine.bgmEnabled;
      AudioEngine.click();
      return true;
    }
    if (px > width - 368 && px < width - 294 && gameState === "PLAYING") {
      toggleCameraViewPreset();
      return true;
    }
    if (px > width - 288 && px < width - 174 && (gameState === "PLAYING" || gameState === "INDOOR")) {
      AudioEngine.click();
      gameState = "PET_PANEL";
      return true;
    }
    if (px > width - 166 && px < width - 14 && (gameState === "PLAYING" || gameState === "INDOOR")) {
      AudioEngine.click();
      shopTab = "RELICS";
      gameState = "WARDROBE";
      return true;
    }
  }

  if (gameState === "TRIAL_MEMORY") {
    let boxW = min(width * 0.88, 520), boxH = 340;
    let boxX = width / 2 - boxW / 2, boxY = height / 2 - boxH / 2;

    if (px > width / 2 - 70 && px < width / 2 + 70 && py > boxY + boxH - 52 && py < boxY + boxH - 18) {
      AudioEngine.click();
      activeTrial = null;
      gameState = "PLAYING";
      return true;
    }

    if (memoryTrialState.phase === "INPUT") {
      const tones = [523.25, 659.25, 783.99, 1046.5];
      for (let i = 0; i < 4; i++) {
        let gx = boxX + 55 + i * ((boxW - 110) / 3);
        let gy = boxY + 170;
        if (px > gx - 34 && px < gx + 34 && py > gy - 34 && py < gy + 34) {
          AudioEngine.sfx(tones[i], "sine", 0.22);
          memoryTrialState.playerInput.push(i);
          let stepIdx = memoryTrialState.playerInput.length - 1;
          if (memoryTrialState.playerInput[stepIdx] !== memoryTrialState.sequence[stepIdx]) {
            AudioEngine.hurt();
            activeTrial = null;
            gameState = "PLAYING";
            spawnFloatingText(player.x, player.y - 48, "✖ 符文順序錯誤，請再試一次！", "#ff4d6d");
            return true;
          }
          if (memoryTrialState.playerInput.length >= memoryTrialState.sequence.length) {
            if (activeTrial && !activeTrial.cleared) {
              activeTrial.cleared = true;
              coins += activeTrial.rewardCoins;
              score += 130;
              AudioEngine.victory();
              spawnParticles(player.x, player.y - 20, 30, ["#c77dff", "#ffd166", "#ffffff"], { speedMax: 6, life: 50, shape: "star" });
              spawnFloatingText(player.x, player.y - 54, `🎉 通過關卡 II！獲得 +${activeTrial.rewardCoins} 金幣！`, "#ffd166");
            }
            activeTrial = null;
            gameState = "PLAYING";
          }
          return true;
        }
      }
    }
    return true;
  }

  if (gameState === "PET_PANEL") {
    let boxW = min(width * 0.92, 680), boxH = 450;
    let boxX = width / 2 - boxW / 2, boxY = height / 2 - boxH / 2;
    if (px > boxX + boxW - 56 && px < boxX + boxW - 20 && py > boxY + 18 && py < boxY + 54) {
      AudioEngine.click();
      gameState = activeBuilding ? "INDOOR" : "PLAYING";
      return true;
    }

    let stageX = boxX + 20, stageY = boxY + 68, stageW = 220;
    if (px > stageX + 16 && px < stageX + 106 && py > stageY + 266 && py < stageY + 302) {
      interactWithPet("FEED");
      return true;
    }
    if (px > stageX + 114 && px < stageX + 204 && py > stageY + 266 && py < stageY + 302) {
      interactWithPet("PET");
      return true;
    }
    if (px > stageX + 16 && px < stageX + stageW - 16 && py > stageY + 310 && py < stageY + 346) {
      interactWithPet("SKILL");
      return true;
    }

    let rightX = stageX + stageW + 16;
    let rightW = boxW - stageW - 56;
    for (let i = 0; i < petCatalog.length; i++) {
      let p = petCatalog[i];
      let owned = inventory.some(it => it.type === "pet" && it.id === p.id);
      let itemY = stageY + 42 + i * 50;
      if (px > rightX && px < rightX + rightW && py > itemY && py < itemY + 42) {
        if (owned) {
          player.pet = p.id;
          AudioEngine.petHappy();
          systemMsg = `已切換跟隨夥伴為【${p.name}】！`;
        } else {
          AudioEngine.hurt();
          systemMsg = `尚未解鎖【${p.name}】，請前往「圖鑑與轉蛋 [B]」抽取！`;
        }
        return true;
      }
    }
    return true;
  }

  if (gameState === "QUIZ" && activeNPC) {
    let boxW = min(width * 0.90, 640);
    let boxH = quizHintVisible ? 515 : 445;
    let boxX = width / 2 - boxW / 2, boxY = height / 2 - boxH / 2;

    if (activeNPC.solved) {
      if (px > width / 2 - 90 && px < width / 2 + 90 && py > boxY + boxH - 64 && py < boxY + boxH - 22) {
        AudioEngine.click(); activeNPC = null; quizHintVisible = false; gameState = activeBuilding ? "INDOOR" : "PLAYING";
      }
      return true;
    }

    let curIdx = min(activeNPC.qIndex || 0, activeNPC.questions.length - 1);
    let curQ = activeNPC.questions[curIdx];
    for (let i = 0; i < curQ.options.length; i++) {
      let optY = boxY + 146 + i * 44;
      if (px > boxX + 24 && px < boxX + boxW - 24 && py > optY && py < optY + 36) {
        submitQuizAnswer(i); return true;
      }
    }

    let helperY = boxY + 344;
    if (!quizHintVisible) {
      let btnW = 240, btnH = 36, btnX = boxX + 24;
      if (px > btnX && px < btnX + btnW && py > helperY && py < helperY + btnH) {
        quizHintVisible = true;
        AudioEngine.hintSummon();
        return true;
      }
      if (px > boxX + boxW - 144 && px < boxX + boxW - 24 && py > helperY && py < helperY + btnH) {
        AudioEngine.click(); activeNPC = null; quizHintVisible = false; gameState = activeBuilding ? "INDOOR" : "PLAYING";
        return true;
      }
    } else {
      if (px > width / 2 - 70 && px < width / 2 + 70 && py > boxY + boxH - 46 && py < boxY + boxH - 14) {
        AudioEngine.click(); activeNPC = null; quizHintVisible = false; gameState = activeBuilding ? "INDOOR" : "PLAYING";
        return true;
      }
    }
    return true;
  }

  if (gameState === "WARDROBE") {
    let boxW = min(width * 0.92, 680), boxH = 460;
    let boxX = width / 2 - boxW / 2, boxY = height / 2 - boxH / 2;
    let tabIds = ["RELICS", "GACHA", "EQUIP"];
    for (let i = 0; i < 3; i++) {
      let tx = boxX + 20 + i * 200;
      if (px > tx && px < tx + 190 && py > boxY + 18 && py < boxY + 54) {
        AudioEngine.click(); shopTab = tabIds[i]; return true;
      }
    }
    if (px > boxX + boxW - 56 && px < boxX + boxW - 20 && py > boxY + 18 && py < boxY + 54) {
      AudioEngine.click(); gameState = activeBuilding ? "INDOOR" : "PLAYING"; return true;
    }

    let contentX = boxX + 24 + 190 + 20, contentW = boxW - 190 - 68, prevY = boxY + 74;
    if (shopTab === "GACHA") {
      if (px > contentX && px < contentX + contentW && py > prevY + 65 && py < prevY + 121) {
        if (coins >= 50) {
          coins -= 50; AudioEngine.gacha();
          let prize = random(gachaPool);
          if (!inventory.some(it => it.id === prize.id) || prize.type === "item") inventory.push(prize);
          systemMsg = `🎉 恭喜抽中：【${prize.name}】！`;
        } else {
          AudioEngine.hurt(); systemMsg = "金幣不足 50 枚，無法祈願抽獎！";
        }
        return true;
      }
    } else if (shopTab === "EQUIP") {
      for (let i = 0; i < inventory.length; i++) {
        let item = inventory[i];
        let itemY = prevY + 52 + i * 44;
        if (itemY + 38 > boxY + boxH - 16) break;
        if (px > contentX && px < contentX + contentW && py > itemY && py < itemY + 38) {
          AudioEngine.click();
          if (item.type === "hat") player.hat = player.hat === item.id ? "none" : item.id;
          else if (item.type === "outfit") player.outfit = item.id;
          else if (item.type === "pet") player.pet = player.pet === item.id ? "none" : item.id;
          else if (item.type === "item") {
            if (item.id === "potion") { hp = min(maxHp, hp + 2); AudioEngine.heal(); systemMsg = "飲用了生命回復藥水！"; }
            else if (item.id === "dango") { speedBoostTimer = 900; systemMsg = "食用了加速三色糰子！"; }
            inventory.splice(i, 1);
          }
          return true;
        }
      }
    }
    return true;
  }

  if (gameState === "GAMEOVER") {
    let btnW = 240, btnH = 52;
    let btnX = width / 2 - btnW / 2, btnY = height * 0.58;
    if (px > btnX && px < btnX + btnW && py > btnY && py < btnY + btnH) {
      AudioEngine.click(); transition.active = true; transition.targetState = "PLAYING";
      return true;
    }
    return true;
  }

  if (gameState === "ENDING") {
    let boxH = 380;
    let boxY = height / 2 - boxH / 2 - 20;
    let btnW = 240, btnH = 48;
    let btnX = width / 2 - btnW / 2, btnY = boxY + boxH + 20;
    if (px > btnX && px < btnX + btnW && py > btnY && py < btnY + btnH) {
      AudioEngine.click(); transition.active = true; transition.targetState = "PLAYING";
      return true;
    }
    return true;
  }

  return false;
}

function mousePressed() {
  if (mouseButton === RIGHT && gameState === "PLAYING") {
    cam.isDragging = true;
    cam.freePanMode = true;
    cam.dragStartX = mouseX;
    cam.dragStartY = mouseY;
    cam.camStartX = cam.targetX;
    cam.camStartY = cam.targetY;
    return false;
  }

  pressStartPos = { x: mouseX, y: mouseY, moved: false };
  handlePointerAction(mouseX, mouseY);
}

function mouseDragged() {
  if (dist(mouseX, mouseY, pressStartPos.x, pressStartPos.y) > 10) {
    pressStartPos.moved = true;
  }
  if (cam.isDragging && gameState === "PLAYING") {
    let dx = (mouseX - cam.dragStartX) / cam.zoom;
    let dy = (mouseY - cam.dragStartY) / cam.zoom;
    let cosA = cos(-cam.angle);
    let sinA = sin(-cam.angle);
    cam.targetX = constrain(cam.camStartX - (dx * cosA - dy * sinA), 200, WORLD_W - 200);
    cam.targetY = constrain(cam.camStartY - (dx * sinA + dy * cosA), 200, WORLD_H - 200);
  }
}

function mouseReleased() {
  cam.isDragging = false;
}

// 手機與平板觸控虛擬搖桿事件處理
function touchStarted() {
  AudioEngine.init();
  for (let t of touches) {
    let dJoy = dist(t.x, t.y, touchJoy.baseX, touchJoy.baseY);
    if (["PLAYING", "INDOOR", "BOSS_FIGHT"].includes(gameState) && dJoy < touchJoy.maxR * 1.6 && !touchJoy.active) {
      touchJoy.active = true;
      touchJoy.touchId = t.id;
      touchJoy.dx = constrain(t.x - touchJoy.baseX, -touchJoy.maxR, touchJoy.maxR);
      touchJoy.dy = constrain(t.y - touchJoy.baseY, -touchJoy.maxR, touchJoy.maxR);
      continue;
    }
    handlePointerAction(t.x, t.y);
  }
  return false;
}

function touchMoved() {
  for (let t of touches) {
    if (touchJoy.active && t.id === touchJoy.touchId) {
      let rawDx = t.x - touchJoy.baseX;
      let rawDy = t.y - touchJoy.baseY;
      let d = Math.hypot(rawDx, rawDy);
      if (d > touchJoy.maxR) {
        touchJoy.dx = (rawDx / d) * touchJoy.maxR;
        touchJoy.dy = (rawDy / d) * touchJoy.maxR;
      } else {
        touchJoy.dx = rawDx;
        touchJoy.dy = rawDy;
      }
    }
  }
  return false;
}

function touchEnded() {
  if (touches.length === 0) {
    touchJoy.active = false;
    touchJoy.touchId = null;
    touchJoy.dx = 0;
    touchJoy.dy = 0;
  } else {
    let stillHolding = touches.some(t => t.id === touchJoy.touchId);
    if (!stillHolding) {
      touchJoy.active = false;
      touchJoy.touchId = null;
      touchJoy.dx = 0;
      touchJoy.dy = 0;
    }
  }
  return false;
}