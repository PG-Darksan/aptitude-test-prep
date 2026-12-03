/**
 * generators.js
 * 著作権フリー・完全アルゴリズム生成の無限オリジナル演習問題ジェネレーター（7種類）
 * すべての数値・SVG図形・選択肢・解説は実行時に数学的・論理的に厳密計算されます。
 */

import {
  renderGrid2x2,
  transformGrid2x2,
  serializeGrid2x2,
  renderRow3,
  transformRow3,
  serializeRow3,
  renderDialFigure,
  renderSequenceHtml,
  renderCommandBoardHtml,
  renderCipherBoardHtml,
} from './svg-helpers.js';

// ---------- Utility Helpers ----------
function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function gcd(a, b) {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
}

function lcm(a, b) {
  return (a * b) / gcd(a, b);
}

function fmtNum(n) {
  if (Number.isInteger(n)) return n.toLocaleString('ja-JP');
  const rounded = Math.round(n * 100) / 100;
  return Number.isInteger(rounded) ? rounded.toLocaleString('ja-JP') : String(rounded);
}

/**
 * Build 5 distinct formatted numeric options around `correctVal`.
 */
function buildNumericOptions(correctVal, candidateOffsets, suffix = '', allowNegative = false) {
  const correctStr = `${fmtNum(correctVal)}${suffix}`;
  const set = new Set([correctStr]);
  const distractors = [];

  for (const cand of shuffle(candidateOffsets)) {
    if (!allowNegative && cand <= 0) continue;
    const rounded = Math.round(cand * 100) / 100;
    const s = `${fmtNum(rounded)}${suffix}`;
    if (!set.has(s)) {
      set.add(s);
      distractors.push(s);
    }
    if (distractors.length === 4) break;
  }

  // Fallback offsets if needed
  let step = Number.isInteger(correctVal) ? 1 : 0.5;
  let k = 1;
  while (distractors.length < 4) {
    for (const sign of [1, -1]) {
      const val = Math.round((correctVal + sign * k * step) * 100) / 100;
      if (!allowNegative && val <= 0) continue;
      const s = `${fmtNum(val)}${suffix}`;
      if (!set.has(s)) {
        set.add(s);
        distractors.push(s);
      }
      if (distractors.length === 4) break;
    }
    k++;
  }

  const all = shuffle([correctStr, ...distractors]);
  return { options: all, answer: all.indexOf(correctStr) };
}

// ============================================================================
// Generator Metadata
// ============================================================================
export const DRILL_GENERATORS = [
  {
    id: 'tamatebako_reverse',
    test: 'tamatebako',
    name: '玉手箱式・四則逆算',
    badge: '電卓可・高速',
    description: '整数・小数・括弧を含む四則逆算を無限に出題。1問15秒以内の瞬発力を鍛えます。',
    calculator: 'allowed',
  },
  {
    id: 'cab_mental',
    test: 'cab',
    name: 'CAB式・高速暗算',
    badge: '電卓不可・暗算',
    description: '3桁加減算・工夫掛け算・割り算・％計算・概算をテンポよく反復演習します。',
    calculator: 'forbidden',
  },
  {
    id: 'cab_command',
    test: 'cab',
    name: 'CAB式・命令表（SVG）',
    badge: '図形アルゴリズム',
    description: '毎回新しい図形と命令パイプラインを自動生成。処理の正確性と速度を訓練します。',
    calculator: 'none',
  },
  {
    id: 'cab_pattern',
    test: 'cab',
    name: 'CAB式・法則性（SVG）',
    badge: '規則発見',
    description: '回転・色反転・形循環・点移動を組み合わせた4コマ図形列から5番目を推測します。',
    calculator: 'none',
  },
  {
    id: 'cab_cipher',
    test: 'cab',
    name: 'CAB式・暗号解読（SVG）',
    badge: 'ルール推論',
    description: '変換例から未知の暗号記号の意味を特定し、新しい図形列へ適用する問題を無限生成します。',
    calculator: 'none',
  },
  {
    id: 'spi_quant',
    test: 'spi',
    name: 'SPI式・非言語計算ミックス',
    badge: '損益・速度・仕事・集合',
    description: '損益算・旅人算・仕事算・集合・濃度算・連比を毎回新鮮な数値で自動出題します。',
    calculator: 'optional',
  },
  {
    id: 'tgweb_logic',
    test: 'tgweb',
    name: 'TG-WEB式・数列＆記号暗号',
    badge: '法則・思考力',
    description: '階差数列・2重数列・未知の記号演算子・2進ランプ暗号を自動生成して思考力を鍛えます。',
    calculator: 'none',
  },
];

// ============================================================================
// 1. 玉手箱式・四則逆算ジェネレーター
// ============================================================================
function genTamatebakoReverse(difficulty = 2) {
  const mode =
    difficulty === 1
      ? pick(['mulAdd', 'mulSub', 'divAdd'])
      : difficulty === 2
      ? pick(['parenMul', 'parenDiv', 'decMul'])
      : pick(['decParen', 'twoProd', 'fracMul']);

  let expr = '';
  let ans = 0;
  let steps = [];
  let tip = '移項してから割り算・掛け算を行う順序を瞬時に組み立てましょう。';
  let offsets = [];

  if (mode === 'mulAdd') {
    const x = randInt(4, 19);
    const a = randInt(3, 12);
    const b = randInt(8, 45);
    const c = x * a + b;
    expr = `□ × ${a} ＋ ${b} ＝ ${c}`;
    ans = x;
    steps = [
      `両辺から ${b} を引く：□ × ${a} = ${c} − ${b} = ${c - b}`,
      `両辺を ${a} で割る：□ = ${c - b} ÷ ${a} = ${x}`,
    ];
    offsets = [x - 2, x - 1, x + 1, x + 2, x + 3, Math.round((c + b) / a)];
  } else if (mode === 'mulSub') {
    const x = randInt(6, 22);
    const a = randInt(3, 11);
    const b = randInt(7, 35);
    const c = x * a - b;
    expr = `□ × ${a} − ${b} ＝ ${c}`;
    ans = x;
    steps = [
      `両辺に ${b} を足す：□ × ${a} = ${c} + ${b} = ${c + b}`,
      `両辺を ${a} で割る：□ = ${c + b} ÷ ${a} = ${x}`,
    ];
    offsets = [x - 2, x - 1, x + 1, x + 2, Math.max(1, Math.round((c - b) / a))];
  } else if (mode === 'divAdd') {
    const x = randInt(4, 16);
    const q = randInt(5, 18);
    const a = x * q;
    const b = randInt(6, 32);
    const c = q + b;
    expr = `${a} ÷ □ ＋ ${b} ＝ ${c}`;
    ans = x;
    steps = [
      `${b} を移項：${a} ÷ □ = ${c} − ${b} = ${q}`,
      `□ = ${a} ÷ ${q} = ${x}`,
    ];
    offsets = [x - 2, x - 1, x + 1, x + 2, x + 3, q];
  } else if (mode === 'parenMul') {
    const x = randInt(4, 24);
    const a = randInt(3, 15);
    const b = randInt(3, 9);
    const c = (x + a) * b;
    expr = `(□ ＋ ${a}) × ${b} ＝ ${c}`;
    ans = x;
    steps = [
      `両辺を ${b} で割る：□ ＋ ${a} = ${c} ÷ ${b} = ${x + a}`,
      `${a} を引く：□ = ${x + a} − ${a} = ${x}`,
    ];
    offsets = [x - 3, x - 1, x + 1, x + 2, x + a, x + 4];
  } else if (mode === 'parenDiv') {
    const q = randInt(4, 14);
    const d = randInt(3, 12);
    const a = q * d;
    const b = randInt(3, 11);
    const x = d + b;
    expr = `${a} ÷ (□ − ${b}) ＝ ${q}`;
    ans = x;
    steps = [
      `括弧全体を1つの塊とみる：□ − ${b} = ${a} ÷ ${q} = ${d}`,
      `${b} を足す：□ = ${d} + ${b} = ${x}`,
    ];
    offsets = [x - 2, x - 1, x + 1, x + 2, Math.max(1, d - b), d];
  } else if (mode === 'decMul') {
    const x = randInt(12, 48) / 10; // e.g. 2.4
    const a = pick([1.5, 2.5, 0.5, 1.2, 0.8]);
    const prod = Math.round(x * a * 100) / 100;
    const b = randInt(10, 45) / 10;
    const c = Math.round((prod + b) * 100) / 100;
    expr = `□ × ${a} ＋ ${b} ＝ ${c}`;
    ans = x;
    steps = [
      `${b} を引く：□ × ${a} = ${c} − ${b} = ${prod}`,
      `${a} で割る：□ = ${prod} ÷ ${a} = ${x}`,
    ];
    offsets = [x - 0.4, x - 0.2, x + 0.2, x + 0.4, x + 0.6];
  } else if (mode === 'decParen') {
    const x = randInt(15, 65) / 10;
    const a = randInt(8, 28) / 10;
    const b = pick([1.5, 2.5, 3.5, 0.8]);
    const c = Math.round((x + a) * b * 100) / 100;
    expr = `(□ ＋ ${a}) × ${b} ＝ ${c}`;
    ans = x;
    steps = [
      `両辺を ${b} で割る：□ ＋ ${a} = ${c} ÷ ${b} = ${Math.round((x + a) * 100) / 100}`,
      `${a} を引く：□ = ${x}`,
    ];
    offsets = [x - 0.5, x - 0.2, x + 0.2, x + 0.5, x + 1.0];
  } else if (mode === 'twoProd') {
    const k = randInt(2, 6);
    const a = pick([1.2, 1.5, 1.8, 2.4, 3.6]);
    const e = pick([0.6, 0.8, 0.9, 1.2, 1.5]);
    const x = Math.round(((a * k) / 1) * 10) / 10;
    // Choose clean ratio: a * b = x * e => pick x and e, find b = x*e/a cleanly
    const cleanX = pick([2, 3, 4, 5, 6, 8, 9, 12]) / 2;
    const cleanE = pick([0.6, 0.8, 1.2, 1.5]);
    const cleanA = pick([0.5, 1.0, 1.5, 2.0]);
    const prod = Math.round(cleanX * cleanE * 100) / 100;
    const cleanB = Math.round((prod / cleanA) * 1000) / 1000;
    if (Math.round(cleanA * cleanB * 100) === Math.round(prod * 100) && Number.isFinite(cleanB)) {
      expr = `${cleanA} × ${cleanB} ＝ □ × ${cleanE}`;
      ans = cleanX;
      steps = [
        `左辺を計算：${cleanA} × ${cleanB} = ${prod}`,
        `両辺を ${cleanE} で割る：□ = ${prod} ÷ ${cleanE} = ${cleanX}`,
      ];
      offsets = [cleanX - 1, cleanX - 0.5, cleanX + 0.5, cleanX + 1, cleanX + 1.5];
    } else {
      expr = `□ × ${k} ＝ ${k * 12}`;
      ans = 12;
      steps = [`□ = ${k * 12} ÷ ${k} = 12`];
      offsets = [10, 11, 13, 14];
    }
  } else {
    // fracMul: (num/den) * □ + b = c with clean quarter/half answers
    const den = pick([4, 5, 8]);
    const num = pick([1, 3]);
    const mult = randInt(2, 7);
    const x = Math.round(((mult * den) / 4) * 100) / 100; // quarter increments
    // Keep super clean: (3/4)*x - 1/2 = val
    const xVal = pick([1.2, 1.6, 2.0, 2.4, 2.8, 3.2, 3.6]);
    const coefNum = 3;
    const coefDen = 4;
    const addHalf = pick([0.5, 1.5, 2.5]);
    const rhs = Math.round((xVal * (coefNum / coefDen) + addHalf) * 100) / 100;
    expr = `(${coefNum}/${coefDen}) × □ ＋ ${addHalf} ＝ ${rhs}`;
    ans = xVal;
    const mid = Math.round((rhs - addHalf) * 100) / 100;
    steps = [
      `${addHalf} を移項：(3/4) × □ = ${rhs} − ${addHalf} = ${mid}`,
      `両辺を 3/4（＝0.75）で割る：□ = ${mid} ÷ 0.75 = ${xVal}`,
    ];
    tip = '3/4 ＝ 0.75 のように小数値へ変換して電卓を叩くと玉手箱では最速です。';
    offsets = [xVal - 0.8, xVal - 0.4, xVal + 0.4, xVal + 0.8, xVal + 1.2];
  }

  const { options, answer } = buildNumericOptions(ans, offsets);
  return {
    id: `gen-tama-${Date.now()}-${randInt(100, 999)}`,
    test: 'tamatebako',
    section: '計数',
    category: '四則逆算（自動生成）',
    difficulty,
    targetSec: difficulty === 1 ? 15 : difficulty === 2 ? 20 : 25,
    calculator: 'allowed',
    title: '無限ドリル：四則逆算',
    question: `次の式の □ に入る数値を求めよ。<br><br><strong class="math-expr">${expr}</strong>`,
    options,
    answer,
    explanation: {
      summary: `正解は (${String.fromCharCode(65 + answer)}) ${options[answer]} です。`,
      steps,
      tip,
    },
  };
}

// ============================================================================
// 2. CAB式・高速暗算ジェネレーター
// ============================================================================
function genCabMental(difficulty = 2) {
  const mode =
    difficulty === 1
      ? pick(['addSub', 'mul25', 'pctSimple'])
      : difficulty === 2
      ? pick(['addSub3', 'div2d', 'pctStd', 'mul2d'])
      : pick(['approxMul', 'divHard', 'pctHard']);

  let expr = '';
  let ans = 0;
  let steps = [];
  let tip = '一の位（下1桁）のチェックと丸め暗算を組み合わせると素早く絞れます。';
  let offsets = [];

  if (mode === 'addSub' || mode === 'addSub3') {
    const lo = mode === 'addSub' ? 120 : 280;
    const hi = mode === 'addSub' ? 450 : 890;
    const a = randInt(lo, hi);
    const b = randInt(lo, hi);
    const c = randInt(90, Math.min(a + b - 50, 580));
    ans = a + b - c;
    expr = `${a} ＋ ${b} − ${c} ＝ ？`;
    steps = [
      `前の2数を足す：${a} + ${b} = ${a + b}`,
      `${c} を引く：${a + b} − ${c} = ${ans}`,
    ];
    offsets = [ans - 10, ans + 10, ans - 2, ans + 2, ans - 20, ans + 12];
  } else if (mode === 'mul25') {
    const a = randInt(12, 48) * 2; // even
    ans = a * 25;
    expr = `${a} × 25 ＝ ？`;
    steps = [
      `25 ＝ 100 ÷ 4 を利用する。`,
      `${a} ÷ 4 = ${a / 4} → ×100 ＝ ${ans}`,
    ];
    tip = '「×25 ＝ ÷4 × 100」は暗算定番の超時短技です。';
    offsets = [ans - 50, ans - 25, ans + 25, ans + 50, ans + 100];
  } else if (mode === 'mul2d') {
    const a = randInt(13, 39);
    const b = pick([12, 14, 15, 16, 18, 19, 21]);
    ans = a * b;
    expr = `${a} × ${b} ＝ ？`;
    const base = Math.round(b / 10) * 10;
    const diff = b - base;
    steps = [
      `${b} を ${base} ${diff >= 0 ? '＋' : '−'} ${Math.abs(diff)} に分解する。`,
      `${a} × ${base} = ${a * base}、${a} × ${Math.abs(diff)} = ${a * Math.abs(diff)} → 合計 ${ans}`,
    ];
    offsets = [ans - 10, ans + 10, ans - a, ans + a, ans + 20, ans - 20];
  } else if (mode === 'div2d' || mode === 'divHard') {
    const divisor = mode === 'div2d' ? randInt(12, 29) : randInt(24, 48);
    const q = mode === 'div2d' ? randInt(14, 58) : randInt(32, 86);
    const dividend = divisor * q;
    ans = q;
    expr = `${dividend.toLocaleString('ja-JP')} ÷ ${divisor} ＝ ？`;
    const tens = Math.floor(q / 10) * 10;
    const rem = dividend - divisor * tens;
    steps = [
      `見当をつける：${divisor} × ${tens} = ${divisor * tens}`,
      `残りは ${dividend} − ${divisor * tens} = ${rem} → ${rem} ÷ ${divisor} = ${q - tens}`,
      `合計 ${tens} + ${q - tens} = ${q}`,
    ];
    offsets = [q - 3, q - 1, q + 1, q + 2, q + 4, q - 2];
  } else if (mode === 'pctSimple' || mode === 'pctStd' || mode === 'pctHard') {
    const base = pick([240, 320, 360, 420, 480, 560, 640, 720, 840]);
    const pct =
      mode === 'pctSimple'
        ? pick([15, 20, 25, 30, 40])
        : mode === 'pctStd'
        ? pick([15, 35, 45, 65, 75])
        : pick([12.5, 35, 55, 62.5, 85]);
    ans = Math.round(((base * pct) / 100) * 100) / 100;
    expr = `${base} の ${pct}% ＝ ？`;
    steps = [
      `${base} × ${pct / 100} = ${ans}`,
      `10%（${base / 10}）や 5%（${base / 20}）の組み合わせで検算すると確実です。`,
    ];
    offsets = [ans - 12, ans - 6, ans + 6, ans + 12, ans + 18, ans - 18];
  } else {
    // approxMul
    const aBase = pick([20, 30, 40, 50]);
    const bBase = pick([5, 6, 8, 9]);
    const a = aBase + pick([-0.3, -0.2, 0.2, 0.3]);
    const b = bBase + pick([-0.2, -0.1, 0.1, 0.2]);
    const exact = Math.round(a * b * 100) / 100;
    ans = Math.round(exact);
    expr = `${a.toFixed(1)} × ${b.toFixed(1)} に最も近い整数 ≒ ？`;
    steps = [
      `基準の積：${aBase} × ${bBase} = ${aBase * bBase}`,
      `正確値：${a.toFixed(1)} × ${b.toFixed(1)} = ${exact.toFixed(2)} → 最も近い整数は ${ans}`,
    ];
    tip = '近似計算では「キリのよい数で掛けた基準値」からの増減分だけ見積もると暗算で即答できます。';
    offsets = [ans - 10, ans - 5, ans + 5, ans + 10, ans + 15];
  }

  const { options, answer } = buildNumericOptions(ans, offsets);
  return {
    id: `gen-cab-an-${Date.now()}-${randInt(100, 999)}`,
    test: 'cab',
    section: '暗算',
    category: '高速暗算（自動生成）',
    difficulty,
    targetSec: 15,
    calculator: 'forbidden',
    title: '無限ドリル：CAB式暗算',
    question: `電卓を使わずに計算せよ。<br><br><strong class="math-expr">${expr}</strong>`,
    options,
    answer,
    explanation: {
      summary: `正解は (${String.fromCharCode(65 + answer)}) ${options[answer]} です。`,
      steps,
      tip,
    },
  };
}

// ============================================================================
// 3. CAB式・命令表（SVG）ジェネレーター
// ============================================================================
const ROW3_OPS = [
  { op: 'reverse', label: '左右の並びを逆順にする' },
  { op: 'shiftR', label: '右へ1つ循環シフト（右端→左端）' },
  { op: 'shiftL', label: '左へ1つ循環シフト（左端→右端）' },
  { op: 'swap01', label: '左と中央を入れ替える' },
  { op: 'swap12', label: '中央と右を入れ替える' },
  { op: 'invertAll', label: 'すべての白黒を反転する' },
  { op: 'invertCenter', label: '中央だけ白黒を反転する' },
  { op: 'invertEnds', label: '両端の白黒を反転する' },
  { op: 'toggleSize', label: 'すべての大きさを反転（大⇔小）' },
];

const GRID_OPS = [
  { op: 'rotCW', label: '全体を時計回りに90°回転' },
  { op: 'rotCCW', label: '全体を反時計回りに90°回転' },
  { op: 'flipH', label: '全体を左右に鏡映反転' },
  { op: 'flipV', label: '全体を上下に鏡映反転' },
  { op: 'invert', label: 'すべての図形の白黒を反転' },
];

function randomRow3() {
  const shapes = shuffle(['circle', 'square', 'triangle', 'diamond']).slice(0, 3);
  const fills = shuffle(['dark', 'light', pick(['dark', 'light'])]);
  const size = 'lg';
  return shapes.map((shape, i) => ({ shape, fill: fills[i], size }));
}

function randomGrid2x2() {
  const shapes = shuffle(['circle', 'square', 'triangle', 'diamond']).slice(0, 3);
  const fills = ['dark', 'light', pick(['dark', 'light'])];
  const cells = [
    { shape: shapes[0], fill: fills[0] },
    { shape: shapes[1], fill: fills[1] },
    { shape: shapes[2], fill: fills[2] },
    null,
  ];
  return shuffle(cells);
}

function genCabCommand(difficulty = 2) {
  const useGrid = Math.random() < 0.45;
  const stepCount = difficulty === 1 ? 2 : difficulty === 2 ? 3 : 4;
  const codes = ['①', '②', '③', '④'];

  if (useGrid) {
    const input = randomGrid2x2();
    const chosenLegend = shuffle(GRID_OPS).slice(0, 4);
    const legend = chosenLegend.map((item, i) => ({ ...item, code: codes[i] }));
    const seq = [];
    for (let i = 0; i < stepCount; i++) {
      let next = pick(legend);
      // Avoid immediate self-cancelling double identical flip/invert
      if (seq.length > 0 && seq[seq.length - 1].op === next.op && next.op !== 'rotCW' && next.op !== 'rotCCW') {
        next = legend.find((l) => l.op !== next.op) || next;
      }
      seq.push(next);
    }

    let state = input;
    const trace = ['元の2×2配置から順に適用します。'];
    for (const step of seq) {
      state = transformGrid2x2(state, step.op);
      trace.push(`命令${step.code}（${step.label}）を実行。`);
    }
    const correctState = state;
    const correctKey = serializeGrid2x2(correctState);

    // Build 4 distinct distractor states
    const pool = [
      transformGrid2x2(correctState, 'invert'),
      transformGrid2x2(correctState, 'flipH'),
      transformGrid2x2(correctState, 'flipV'),
      transformGrid2x2(correctState, 'rotCW'),
      transformGrid2x2(correctState, 'rotCCW'),
      transformGrid2x2(correctState, 'rot180'),
      transformGrid2x2(transformGrid2x2(correctState, 'rotCW'), 'invert'),
      transformGrid2x2(transformGrid2x2(correctState, 'flipH'), 'invert'),
    ];
    const seen = new Set([correctKey]);
    const distractors = [];
    for (const cand of shuffle(pool)) {
      const k = serializeGrid2x2(cand);
      if (!seen.has(k)) {
        seen.add(k);
        distractors.push(cand);
      }
      if (distractors.length === 4) break;
    }

    const allStates = shuffle([correctState, ...distractors]);
    const answer = allStates.findIndex((s) => serializeGrid2x2(s) === correctKey);

    return {
      id: `gen-cab-cmd-${Date.now()}-${randInt(100, 999)}`,
      test: 'cab',
      section: '命令表',
      category: '命令表2×2（自動生成）',
      difficulty,
      targetSec: 35 + stepCount * 8,
      calculator: 'none',
      title: '無限ドリル：CAB命令表（2×2グリッド）',
      visualSvg: renderCommandBoardHtml(
        renderGrid2x2(input),
        legend,
        seq.map((s) => s.code)
      ),
      question: '命令表に従い、元の図形に命令を左から順に実行した最終結果を選べ。',
      options: allStates.map((st, idx) => ({
        label: String.fromCharCode(65 + idx),
        svg: renderGrid2x2(st),
      })),
      answer,
      explanation: {
        summary: `正解は (${String.fromCharCode(65 + answer)}) です。`,
        steps: trace,
        tip: '空白マスと1つの目印図形だけを追跡すると、全マスを覚えなくても正解を絞り込めます。',
      },
    };
  } else {
    const input = randomRow3();
    const posOps = shuffle(ROW3_OPS.filter((o) => ['reverse', 'shiftR', 'shiftL', 'swap01', 'swap12'].includes(o.op))).slice(0, 2);
    const styleOps = shuffle(ROW3_OPS.filter((o) => ['invertAll', 'invertCenter', 'invertEnds', 'toggleSize'].includes(o.op))).slice(0, 2);
    const legend = shuffle([...posOps, ...styleOps]).map((item, i) => ({ ...item, code: codes[i] }));
    const seq = shuffle(legend).slice(0, stepCount);

    let state = input;
    const fmt = (arr) =>
      '[' +
      arr
        .map((s) => {
          const map = {
            circle: s.fill === 'dark' ? '●' : '○',
            square: s.fill === 'dark' ? '■' : '□',
            triangle: s.fill === 'dark' ? '▲' : '△',
            diamond: s.fill === 'dark' ? '◆' : '◇',
          };
          return (s.size === 'sm' ? '小' : '') + (map[s.shape] || '?');
        })
        .join(', ') +
      ']';

    const trace = [`元の図形：${fmt(input)}`];
    for (const step of seq) {
      state = transformRow3(state, step.op);
      trace.push(`命令${step.code}（${step.label}）→ ${fmt(state)}`);
    }
    const correctState = state;
    const correctKey = serializeRow3(correctState);

    const candOps = ['reverse', 'shiftR', 'shiftL', 'swap01', 'swap12', 'invertAll', 'invertCenter', 'invertEnds', 'toggleSize'];
    const pool = [
      ...candOps.map((op) => transformRow3(correctState, op)),
      transformRow3(transformRow3(correctState, 'shiftR'), 'invertCenter'),
      transformRow3(transformRow3(correctState, 'reverse'), 'invertAll'),
    ];
    const seen = new Set([correctKey]);
    const distractors = [];
    for (const cand of shuffle(pool)) {
      const k = serializeRow3(cand);
      if (!seen.has(k)) {
        seen.add(k);
        distractors.push(cand);
      }
      if (distractors.length === 4) break;
    }

    const allStates = shuffle([correctState, ...distractors]);
    const answer = allStates.findIndex((s) => serializeRow3(s) === correctKey);

    return {
      id: `gen-cab-cmd-${Date.now()}-${randInt(100, 999)}`,
      test: 'cab',
      section: '命令表',
      category: '命令表3要素（自動生成）',
      difficulty,
      targetSec: 30 + stepCount * 8,
      calculator: 'none',
      title: '無限ドリル：CAB命令表（3要素列）',
      visualSvg: renderCommandBoardHtml(
        renderRow3(input),
        legend,
        seq.map((s) => s.code)
      ),
      question: '命令表に従い、元の図形に命令を左から順に実行した最終結果を選べ。',
      options: allStates.map((st, idx) => ({
        label: String.fromCharCode(65 + idx),
        svg: renderRow3(st),
      })),
      answer,
      explanation: {
        summary: `正解は (${String.fromCharCode(65 + answer)}) です。`,
        steps: trace,
        tip: '位置変化と色・サイズ変化を段階ごとに確認しましょう。',
      },
    };
  }
}

// ============================================================================
// 4. CAB式・法則性（SVG）ジェネレーター
// ============================================================================
function genCabPattern(difficulty = 2) {
  const shapesCycle = shuffle(['circle', 'square', 'triangle', 'diamond']).slice(0, 3);
  const startAngle = pick([0, 45, 90, 135, 180, 225, 270]);
  const angleStep =
    difficulty === 1
      ? pick([90, -90])
      : difficulty === 2
      ? pick([45, -45, 90, 135])
      : pick([45, 135, -135]);
  const altFill = Math.random() < 0.7;
  const startFillDark = Math.random() < 0.5;
  const useCorner = difficulty >= 2;
  const cornerStart = randInt(0, 3);
  const cornerDir = pick([1, -1]);
  const useShapeCycle = difficulty >= 2;
  const fixedShape = pick(['circle', 'square']);

  const buildFrame = (idx) => ({
    outerShape: useShapeCycle ? shapesCycle[idx % 3] : fixedShape,
    outerFill: altFill ? ((idx + (startFillDark ? 1 : 0)) % 2 === 0 ? 'light' : 'dark') : 'light',
    pointerAngle: (((startAngle + idx * angleStep) % 360) + 360) % 360,
    cornerDot: useCorner ? (((cornerStart + idx * cornerDir) % 4) + 4) % 4 : null,
  });

  const frames4 = [0, 1, 2, 3].map(buildFrame);
  const correct = buildFrame(4);
  const keyOf = (f) => `${f.outerShape}:${f.outerFill}:${f.pointerAngle}:${f.cornerDot}`;
  const correctKey = keyOf(correct);

  const candidates = [
    { ...correct, pointerAngle: (correct.pointerAngle + 90) % 360 },
    { ...correct, pointerAngle: (correct.pointerAngle + 180) % 360 },
    { ...correct, pointerAngle: (correct.pointerAngle + 45) % 360 },
    { ...correct, outerFill: correct.outerFill === 'dark' ? 'light' : 'dark' },
    { ...correct, outerShape: shapesCycle[(4 + 1) % 3] },
    useCorner ? { ...correct, cornerDot: (correct.cornerDot + 1) % 4 } : { ...correct, pointerAngle: (correct.pointerAngle + 270) % 360 },
    { ...correct, outerFill: correct.outerFill === 'dark' ? 'light' : 'dark', pointerAngle: (correct.pointerAngle + 90) % 360 },
  ];

  const seen = new Set([correctKey]);
  const distractors = [];
  for (const c of shuffle(candidates)) {
    const k = keyOf(c);
    if (!seen.has(k)) {
      seen.add(k);
      distractors.push(c);
    }
    if (distractors.length === 4) break;
  }

  const all = shuffle([correct, ...distractors]);
  const answer = all.findIndex((f) => keyOf(f) === correctKey);

  const shapeJp = { circle: '○', square: '□', triangle: '△', diamond: '◇' };
  const steps = [
    `矢印の向き：毎回 ${angleStep > 0 ? '時計回り' : '反時計回り'}に ${Math.abs(angleStep)}° ずつ回転（5番目は ${correct.pointerAngle}°）。`,
  ];
  if (altFill) {
    steps.push(`図形の色：白と黒が交互に反転（5番目は${correct.outerFill === 'dark' ? '黒' : '白'}）。`);
  }
  if (useShapeCycle) {
    steps.push(`図形の形：${shapesCycle.map((s) => shapeJp[s]).join(' → ')} の3周期（5番目は ${shapeJp[correct.outerShape]}）。`);
  }
  if (useCorner) {
    const cNames = ['左上', '右上', '右下', '左下'];
    steps.push(`角の青い点：${cornerDir > 0 ? '時計回り' : '反時計回り'}に1角ずつ移動（5番目は${cNames[correct.cornerDot]}）。`);
  }

  return {
    id: `gen-cab-pat-${Date.now()}-${randInt(100, 999)}`,
    test: 'cab',
    section: '法則性',
    category: '法則性SVG（自動生成）',
    difficulty,
    targetSec: 45,
    calculator: 'none',
    title: '無限ドリル：CAB法則性',
    visualSvg: renderSequenceHtml(frames4.map((f) => renderDialFigure(f))),
    question: '左から一定の法則で並ぶ4つの図形に続く、<strong>5番目（？）</strong>の図形を選べ。',
    options: all.map((f, idx) => ({
      label: String.fromCharCode(65 + idx),
      svg: renderDialFigure(f),
    })),
    answer,
    explanation: {
      summary: `正解は (${String.fromCharCode(65 + answer)}) です。`,
      steps,
      tip: '矢印の角度・色・形・角の点を1つずつ別々に追うだけで確実に正解にたどり着けます。',
    },
  };
}

// ============================================================================
// 5. CAB式・暗号解読（SVG）ジェネレーター
// ============================================================================
function genCabCipher(difficulty = 2) {
  const numSyms = difficulty === 1 ? 2 : 3;
  const syms = shuffle(['★', '▲', '◆', '●', '＋', '◎', '◇']).slice(0, numSyms);
  const posPool = shuffle(ROW3_OPS.filter((o) => ['reverse', 'shiftR', 'shiftL', 'swap01'].includes(o.op)));
  const colPool = shuffle(ROW3_OPS.filter((o) => ['invertAll', 'invertCenter', 'invertEnds', 'toggleSize'].includes(o.op)));
  const chosenOps =
    numSyms === 2
      ? [posPool[0], colPool[0]]
      : [posPool[0], colPool[0], pick([posPool[1], colPool[1]])];

  const mapping = syms.map((sym, i) => ({ sym, ...chosenOps[i] }));

  // Build unambiguous examples:
  // Ex 1: mapping[0] alone
  // Ex 2: if difficulty <= 2, mapping[1] alone; if difficulty === 3, mapping[0] + mapping[1]
  // Ex 3 (if 3 syms): mapping[2] alone (or mapping[1] + mapping[2])
  const examples = [];
  const ex1In = randomRow3();
  examples.push({
    inputSvg: renderRow3(ex1In, 110, 48),
    codes: [mapping[0].sym],
    outputSvg: renderRow3(transformRow3(ex1In, mapping[0].op), 110, 48),
  });

  const ex2In = randomRow3();
  if (difficulty >= 3) {
    const out2 = transformRow3(transformRow3(ex2In, mapping[0].op), mapping[1].op);
    examples.push({
      inputSvg: renderRow3(ex2In, 110, 48),
      codes: [mapping[0].sym, mapping[1].sym],
      outputSvg: renderRow3(out2, 110, 48),
    });
  } else {
    examples.push({
      inputSvg: renderRow3(ex2In, 110, 48),
      codes: [mapping[1].sym],
      outputSvg: renderRow3(transformRow3(ex2In, mapping[1].op), 110, 48),
    });
  }

  if (numSyms === 3) {
    const ex3In = randomRow3();
    examples.push({
      inputSvg: renderRow3(ex3In, 110, 48),
      codes: [mapping[2].sym],
      outputSvg: renderRow3(transformRow3(ex3In, mapping[2].op), 110, 48),
    });
  }

  const targetIn = randomRow3();
  const targetSeq = shuffle(mapping);
  let correctState = targetIn;
  for (const m of targetSeq) {
    correctState = transformRow3(correctState, m.op);
  }
  const correctKey = serializeRow3(correctState);

  const distractorPool = [
    ...['reverse', 'shiftR', 'shiftL', 'swap01', 'invertAll', 'invertCenter', 'invertEnds', 'toggleSize'].map((op) =>
      transformRow3(correctState, op)
    ),
    transformRow3(transformRow3(correctState, 'reverse'), 'invertAll'),
  ];
  const seen = new Set([correctKey]);
  const distractors = [];
  for (const cand of shuffle(distractorPool)) {
    const k = serializeRow3(cand);
    if (!seen.has(k)) {
      seen.add(k);
      distractors.push(cand);
    }
    if (distractors.length === 4) break;
  }

  const allStates = shuffle([correctState, ...distractors]);
  const answer = allStates.findIndex((s) => serializeRow3(s) === correctKey);

  return {
    id: `gen-cab-cip-${Date.now()}-${randInt(100, 999)}`,
    test: 'cab',
    section: '暗号',
    category: '暗号解読SVG（自動生成）',
    difficulty,
    targetSec: 50,
    calculator: 'none',
    title: '無限ドリル：CAB暗号解読',
    visualSvg: renderCipherBoardHtml(
      examples,
      renderRow3(targetIn, 110, 48),
      targetSeq.map((m) => m.sym)
    ),
    question: `変換例から各記号の意味を解読し、問題の図形に「${targetSeq.map((m) => m.sym).join(' ')}」を左から順に適用した結果を選べ。`,
    options: allStates.map((st, idx) => ({
      label: String.fromCharCode(65 + idx),
      svg: renderRow3(st),
    })),
    answer,
    explanation: {
      summary: `正解は (${String.fromCharCode(65 + answer)}) です。`,
      steps: [
        ...mapping.map((m) => `記号「${m.sym}」＝ ${m.label}`),
        `問題の図形へ「${targetSeq.map((m) => m.sym).join(' → ')}」の順に適用すると (${String.fromCharCode(65 + answer)}) になります。`,
      ],
      tip: 'まず1記号だけの変換例からルールを確定し、次に複合例を差し引きして解読するのが定石です。',
    },
  };
}

// ============================================================================
// 6. SPI式・非言語計算ミックスジェネレーター
// ============================================================================
function genSpiQuant(difficulty = 2) {
  const topic = pick(['profit', 'speed', 'work', 'venn', 'salt', 'ratio']);
  let title = '';
  let category = '';
  let question = '';
  let ans = 0;
  let suffix = '';
  let steps = [];
  let tip = '';
  let offsets = [];

  if (topic === 'profit') {
    category = '損益算（自動生成）';
    title = '無限ドリル：定価と割引の利益計算';
    const cost = pick([1000, 1200, 1500, 1600, 2000, 2400, 2500, 3000]);
    const markup = pick([20, 25, 30, 40, 50]);
    const disc = pick([10, 20]);
    const listPrice = (cost * (100 + markup)) / 100;
    const sellPrice = (listPrice * (100 - disc)) / 100;
    ans = sellPrice - cost;
    suffix = '円';
    question = `原価${cost.toLocaleString('ja-JP')}円の商品に${markup}%の利益を見込んで定価をつけた。その後、定価の${disc}%引きで販売したとき、1個あたりの利益はいくらか。`;
    steps = [
      `定価 ＝ ${cost.toLocaleString('ja-JP')} × ${(100 + markup) / 100} = ${listPrice.toLocaleString('ja-JP')}円`,
      `売価 ＝ ${listPrice.toLocaleString('ja-JP')} × ${(100 - disc) / 100} = ${sellPrice.toLocaleString('ja-JP')}円`,
      `利益 ＝ ${sellPrice.toLocaleString('ja-JP')} − ${cost.toLocaleString('ja-JP')} = ${ans.toLocaleString('ja-JP')}円`,
    ];
    tip = '倍率だけ先に掛けて「(1+利益率)×(1-割引率) - 1」で実質利益率を出すと速く計算できます。';
    offsets = [ans - 60, ans - 40, ans + 40, ans + 60, ans + 100, (cost * (markup - disc)) / 100];
  } else if (topic === 'speed') {
    category = '速度算（自動生成）';
    title = '無限ドリル：反対方向の出会い旅人算';
    const v1 = pick([60, 70, 80, 90, 100]);
    const v2 = pick([50, 60, 70, 80]);
    const mins = randInt(8, 22);
    const dist = (v1 + v2) * mins;
    ans = mins;
    suffix = '分後';
    question = `1周${dist.toLocaleString('ja-JP')}mの池の周りを、Pは分速${v1}m、Qは分速${v2}mで同じ地点から同時に反対方向へ出発した。2人が最初に出会うのは何分後か。`;
    steps = [
      `反対方向へ進むので、1分あたりに縮まる距離は ${v1} + ${v2} = ${v1 + v2}m/分。`,
      `出会う時間 ＝ ${dist.toLocaleString('ja-JP')} ÷ ${v1 + v2} = ${mins}分後。`,
    ];
    tip = '反対方向は「速さの和」、同方向の追いつきは「速さの差」で距離を割ります。';
    offsets = [mins - 3, mins - 2, mins - 1, mins + 1, mins + 2, mins + 4];
  } else if (topic === 'work') {
    category = '仕事算（自動生成）';
    title = '無限ドリル：2人共同作業の完了時間';
    const pair = pick([
      [6, 12],
      [10, 15],
      [12, 24],
      [12, 36],
      [15, 30],
      [20, 30],
      [14, 42],
    ]);
    const [a, b] = pair;
    const total = lcm(a, b);
    const ra = total / a;
    const rb = total / b;
    ans = total / (ra + rb);
    suffix = '時間';
    question = `ある作業をAさん1人で行うと${a}時間、Bさん1人で行うと${b}時間かかる。この作業をAさんとBさんの2人で最初から最後まで同時に行うと、何時間で終わるか。`;
    steps = [
      `仕事全体を最小公倍数「${total}」とおく。`,
      `1時間あたりの仕事量：A = ${ra}、B = ${rb} → 2人合計 = ${ra + rb}。`,
      `完了時間 ＝ ${total} ÷ ${ra + rb} = ${ans}時間。`,
    ];
    tip = '2人同時の公式「(a × b) ÷ (a + b)」なら分数なしで即答できます。';
    offsets = [ans - 2, ans - 1, ans + 1, ans + 2, ans + 3, (a + b) / 2];
  } else if (topic === 'venn') {
    category = '集合（自動生成）';
    title = '無限ドリル：ベン図の重複人数';
    const total = pick([60, 80, 100, 120]);
    const neither = randInt(6, 18);
    const atLeastOne = total - neither;
    const both = randInt(8, Math.floor(atLeastOne * 0.4));
    const onlyA = randInt(10, atLeastOne - both - 10);
    const onlyB = atLeastOne - both - onlyA;
    const countA = onlyA + both;
    const countB = onlyB + both;
    ans = both;
    suffix = '人';
    question = `社員${total}人のうち、A研修を受講している人は${countA}人、B研修を受講している人は${countB}人、どちらも受講していない人は${neither}人いる。両方の研修を受講している人は何人か。`;
    steps = [
      `少なくとも一方を受講：${total} − ${neither} = ${atLeastOne}人。`,
      `両方を受講：${countA} + ${countB} − ${atLeastOne} = ${both}人。`,
    ];
    tip = '「両方 ＝ A ＋ B − (全体 − どちらもなし)」で一発算出できます。';
    offsets = [both - 4, both - 2, both + 2, both + 4, both + 6];
  } else if (topic === 'salt') {
    category = '濃度算（自動生成）';
    title = '無限ドリル：食塩水の混合濃度';
    const c1 = pick([4, 5, 6, 8]);
    const diff = pick([3, 6, 9]);
    const c2 = c1 + diff;
    const w1 = pick([100, 200]);
    const w2 = w1 / 2 === 50 ? 200 : 100; // Ratio 1:2 or 2:1 so diff/3 is integer!
    const salt = (w1 * c1 + w2 * c2) / 100;
    ans = (salt / (w1 + w2)) * 100;
    suffix = '%';
    question = `濃度${c1}%の食塩水${w1}gと、濃度${c2}%の食塩水${w2}gをすべて混ぜ合わせると、濃度は何%になるか。`;
    steps = [
      `食塩の合計 ＝ ${w1}×${c1 / 100} + ${w2}×${c2 / 100} = ${(w1 * c1) / 100} + ${(w2 * c2) / 100} = ${salt}g。`,
      `全体の重さ ＝ ${w1} + ${w2} = ${w1 + w2}g。`,
      `濃度 ＝ ${salt} ÷ ${w1 + w2} × 100 = ${ans}%。`,
    ];
    tip = '重さの比の逆比で2つの濃度を内分する「天秤法」を使うと暗算で検算できます。';
    offsets = [ans - 2, ans - 1, ans + 1, ans + 2, (c1 + c2) / 2];
  } else {
    category = '割合と比（自動生成）';
    title = '無限ドリル：連比の合成と分配';
    const unit = randInt(4, 14);
    const a = 3,
      b = 4,
      c = 6;
    const ra = 3,
      rb = 4; // A:B = 3:4 -> 6:8, B:C = 2:3 -> 8:12
    const cfg = pick([
      { ab: [2, 3], bc: [4, 5], combined: [8, 12, 15] },
      { ab: [3, 4], bc: [6, 5], combined: [9, 12, 10] },
      { ab: [2, 5], bc: [3, 4], combined: [6, 15, 20] },
    ]);
    const sumR = cfg.combined[0] + cfg.combined[1] + cfg.combined[2];
    const total = sumR * unit;
    ans = cfg.combined[1] * unit;
    question = `A：B ＝ ${cfg.ab[0]}：${cfg.ab[1]}、B：C ＝ ${cfg.bc[0]}：${cfg.bc[1]} が成り立ち、A、B、Cの合計が${total}のとき、Bの値はいくつか。`;
    steps = [
      `共通項Bの比を揃えると A：B：C ＝ ${cfg.combined.join('：')}（合計比 ${sumR}）。`,
      `比1あたり ＝ ${total} ÷ ${sumR} = ${unit}。`,
      `よって B ＝ ${cfg.combined[1]} × ${unit} = ${ans}。`,
    ];
    tip = '共通する文字（B）の最小公倍数に両方の比を揃えてから合計で割ります。';
    offsets = [ans - unit * 2, ans - unit, ans + unit, ans + unit * 2, cfg.combined[0] * unit];
  }

  const { options, answer } = buildNumericOptions(ans, offsets, suffix);
  return {
    id: `gen-spi-${Date.now()}-${randInt(100, 999)}`,
    test: 'spi',
    section: '非言語',
    category,
    difficulty,
    targetSec: 55,
    calculator: 'optional',
    title,
    question,
    options,
    answer,
    explanation: {
      summary: `正解は (${String.fromCharCode(65 + answer)}) ${options[answer]} です。`,
      steps,
      tip,
    },
  };
}

// ============================================================================
// 7. TG-WEB式・数列＆記号暗号ジェネレーター
// ============================================================================
function genTgwebLogic(difficulty = 2) {
  const mode = pick(['diffSeq', 'altSeq', 'symOp', 'binaryLamp']);
  let title = '';
  let category = '';
  let question = '';
  let ans = 0;
  let steps = [];
  let tip = '';
  let offsets = [];

  if (mode === 'diffSeq') {
    category = '数列規則（自動生成）';
    title = '無限ドリル：階差数列';
    const start = randInt(1, 9);
    const d0 = randInt(2, 5);
    const dd = randInt(2, 5);
    const seq = [start];
    for (let i = 0; i < 5; i++) {
      seq.push(seq[seq.length - 1] + d0 + dd * i);
    }
    ans = seq[5];
    const shown = seq.slice(0, 5).join(',　');
    question = `ある規則に従って並ぶ次の数列の【 ？ 】に入る数値を求めよ。<br><br><strong class="math-expr">${shown},　【 ？ 】</strong>`;
    steps = [
      `隣との差（階差）をとると：+${d0}, +${d0 + dd}, +${d0 + 2 * dd}, +${d0 + 3 * dd}。`,
      `差が ${dd} ずつ増えているので、次の差は +${d0 + 4 * dd}。`,
      `したがって ${seq[4]} + ${d0 + 4 * dd} = ${ans}。`,
    ];
    tip = '数列を見たらまず隣同士の引き算をメモして等差・等比の法則を確認しましょう。';
    offsets = [ans - dd, ans - 2, ans - 1, ans + 1, ans + 2, ans + dd];
  } else if (mode === 'altSeq') {
    category = '2重数列（自動生成）';
    title = '無限ドリル：1つ飛ばしの2重数列';
    const a0 = randInt(2, 10);
    const da = randInt(3, 7);
    const b0 = randInt(25, 45);
    const db = -randInt(2, 5);
    const seq = [a0, b0, a0 + da, b0 + db, a0 + 2 * da, b0 + 2 * db, a0 + 3 * da];
    ans = seq[6];
    const shown = seq.slice(0, 6).join(',　');
    question = `ある規則に従って並ぶ次の数列の【 ？ 】に入る数値を求めよ。<br><br><strong class="math-expr">${shown},　【 ？ 】</strong>`;
    steps = [
      `増えたり減ったりしているため、1つ飛ばし（奇数番目・偶数番目）に分けて見る。`,
      `奇数番目（1, 3, 5, 7番目）：${a0}, ${a0 + da}, ${a0 + 2 * da} → 毎回 +${da} されている。`,
      `よって7番目は ${a0 + 2 * da} + ${da} = ${ans}。`,
    ];
    tip = '数値が上下に振動する数列は、ほぼ間違いなく「1つ飛ばしの2重数列」です。';
    offsets = [ans - da, ans - 2, ans - 1, ans + 1, ans + 2, seq[5] + db];
  } else if (mode === 'symOp') {
    category = '記号演算暗号（自動生成）';
    title = '無限ドリル：未知の演算子 ◇';
    const rule = pick([
      { fn: (a, b) => a * a + b, desc: 'a² ＋ b' },
      { fn: (a, b) => a * b + a, desc: 'a × b ＋ a' },
      { fn: (a, b) => 2 * a + 3 * b, desc: '2a ＋ 3b' },
      { fn: (a, b) => (a + b) * 2 - 1, desc: '(a ＋ b) × 2 − 1' },
      { fn: (a, b) => a * b - b, desc: 'a × b − b' },
    ]);
    const exPairs = [
      [3, 2],
      [4, 3],
      [5, 2],
      [6, 4],
    ];
    const qa = randInt(7, 9);
    const qb = randInt(3, 6);
    ans = rule.fn(qa, qb);
    const exLines = exPairs.map(([a, b]) => `・${a} ◇ ${b} ＝ ${rule.fn(a, b)}`).join('<br>');
    question = `記号「◇」はある一定の計算規則を表している。次の4式がすべて成り立つとき、<strong>${qa} ◇ ${qb}</strong> の値を求めよ。<br><br>${exLines}`;
    steps = [
      `4つの例から規則を検証すると「a ◇ b ＝ ${rule.desc}」がすべて一致する。`,
      `a = ${qa}, b = ${qb} を当てはめると ${ans} となる。`,
    ];
    tip = 'まずは和・積・2乗の組み合わせで仮説を立て、残り3つの例で反例がないか素早く検算します。';
    offsets = [ans - 4, ans - 2, ans - 1, ans + 1, ans + 2, ans + 4];
  } else {
    category = '2進数暗号（自動生成）';
    title = '無限ドリル：5連ランプ2進暗号';
    const toLamps = (n) =>
      n
        .toString(2)
        .padStart(5, '0')
        .split('')
        .map((c) => (c === '1' ? '●' : '○'))
        .join(' ');
    const exNums = [5, 10, 18];
    const target = randInt(11, 29);
    const safeTarget = exNums.includes(target) ? target + 1 : target;
    ans = safeTarget;
    question = `5つのランプの点灯（●）と消灯（○）で整数を表す装置がある。次の対応関係が成り立つとき、<strong>「${toLamps(safeTarget)}」</strong> が表す整数はいくつか。<br><br>・${toLamps(5)} ＝ 5<br>・${toLamps(10)} ＝ 10<br>・${toLamps(18)} ＝ 18`;
    const bits = safeTarget.toString(2).padStart(5, '0').split('');
    const weights = [16, 8, 4, 2, 1];
    const active = weights.filter((_, i) => bits[i] === '1');
    steps = [
      `左から桁の重みが「16, 8, 4, 2, 1」の2進数表現になっている（例：18 ＝ 16 + 2）。`,
      `問題の点灯位置を足し合わせる：${active.join(' + ')} = ${safeTarget}。`,
    ];
    tip = 'ランプの個数が5個なら左から「16, 8, 4, 2, 1」。点灯している重みだけを足せば即答できます。';
    offsets = [safeTarget - 4, safeTarget - 2, safeTarget - 1, safeTarget + 1, safeTarget + 2, safeTarget + 4];
  }

  const { options, answer } = buildNumericOptions(ans, offsets);
  return {
    id: `gen-tg-${Date.now()}-${randInt(100, 999)}`,
    test: 'tgweb',
    section: '計数',
    category,
    difficulty,
    targetSec: 55,
    calculator: 'none',
    title,
    question,
    options,
    answer,
    explanation: {
      summary: `正解は (${String.fromCharCode(65 + answer)}) ${options[answer]} です。`,
      steps,
      tip,
    },
  };
}

// ============================================================================
// Public Dispatcher
// ============================================================================
export function generateDrillQuestion(generatorId, difficulty = 2) {
  switch (generatorId) {
    case 'tamatebako_reverse':
      return genTamatebakoReverse(difficulty);
    case 'cab_mental':
      return genCabMental(difficulty);
    case 'cab_command':
      return genCabCommand(difficulty);
    case 'cab_pattern':
      return genCabPattern(difficulty);
    case 'cab_cipher':
      return genCabCipher(difficulty);
    case 'spi_quant':
      return genSpiQuant(difficulty);
    case 'tgweb_logic':
      return genTgwebLogic(difficulty);
    default:
      return genTamatebakoReverse(difficulty);
  }
}
