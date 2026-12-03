/**
 * data/cab-2.js
 * CAB対策 独自オリジナル精選問題 追加20問（暗算5・法則性SVG5・命令表SVG5・暗号SVG5）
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
} from '../svg-helpers.js';

function applyPipe(initial, ops, fn) {
  return ops.reduce((acc, op) => fn(acc, op), initial);
}

const s3 = (shape, fill = 'dark', size = 'lg') => ({ shape, fill, size });
const g = (shape, fill = 'dark') => (shape ? { shape, fill } : null);

/**
 * Helper guaranteeing 4 distinct distractor states (never colliding with correct state or each other).
 */
function buildUniqueSvgOptions(correctState, correctIdx, candidateStates, serializeFn, renderFn) {
  const seen = new Set([serializeFn(correctState)]);
  const distractors = [];
  const isGrid = serializeFn === serializeGrid2x2;
  const fallbackPool = isGrid
    ? ['rotCW', 'rotCCW', 'rot180', 'flipH', 'flipV', 'invert'].map((op) => transformGrid2x2(correctState, op))
    : ['reverse', 'shiftR', 'shiftL', 'swap01', 'swap12', 'invertAll', 'invertCenter', 'invertEnds'].map((op) =>
        transformRow3(correctState, op)
      );

  for (const cand of [...candidateStates, ...fallbackPool]) {
    const k = serializeFn(cand);
    if (!seen.has(k)) {
      seen.add(k);
      distractors.push(cand);
    }
    if (distractors.length === 4) break;
  }
  const ordered = [];
  let di = 0;
  for (let i = 0; i < 5; i++) {
    ordered.push(i === correctIdx ? correctState : distractors[di++]);
  }
  return ordered.map((st, idx) => ({
    label: String.fromCharCode(65 + idx),
    svg: renderFn(st),
  }));
}

// ---------- Precompute verified CAB 命令表 & 暗号 cases ----------

// 法則性 6 (Row3: shiftR + invertCenter)
const pat6F1 = [s3('circle', 'dark'), s3('square', 'light'), s3('triangle', 'dark')];
const pat6Step = (st) => applyPipe(st, ['shiftR', 'invertCenter'], transformRow3);
const pat6F2 = pat6Step(pat6F1);
const pat6F3 = pat6Step(pat6F2);
const pat6F4 = pat6Step(pat6F3);
const pat6Ans = pat6Step(pat6F4);

// 法則性 10 (Row3: shiftR + invertAll, period 6)
const pat10F1 = [s3('circle', 'dark'), s3('square', 'light'), s3('triangle', 'dark')];
const pat10Step = (st) => applyPipe(st, ['shiftR', 'invertAll'], transformRow3);
const pat10F2 = pat10Step(pat10F1);
const pat10F3 = pat10Step(pat10F2);
const pat10F4 = pat10Step(pat10F3);
const pat10Ans = pat10Step(pat10F4);

// 命令表 6 (逆算型 Row3)
const cmd6Orig = [s3('triangle', 'dark'), s3('circle', 'light'), s3('square', 'dark')];
const cmd6Out = applyPipe(cmd6Orig, ['shiftR', 'invertEnds'], transformRow3);

// 命令表 7 (欠損命令特定 Grid2x2)
const cmd7In = [g('square', 'dark'), g('circle', 'light'), null, g('triangle', 'dark')];
const cmd7Out = applyPipe(cmd7In, ['invert', 'rotCW', 'flipH'], transformGrid2x2);

// 命令表 8 (Row3 4段階)
const cmd8In = [s3('circle', 'dark'), s3('square', 'light'), s3('triangle', 'dark')];
const cmd8Ans = applyPipe(cmd8In, ['cycleShape', 'swap12', 'invertCenter', 'reverse'], transformRow3);

// 命令表 9 (Grid2x2 4段階)
const cmd9In = [g('diamond', 'dark'), g('circle', 'light'), g('square', 'dark'), null];
const cmd9Ans = applyPipe(cmd9In, ['flipV', 'rotCCW', 'invert', 'flipH'], transformGrid2x2);

// 命令表 10 (逆算型 Grid2x2)
const cmd10Orig = [g('circle', 'dark'), null, g('triangle', 'light'), g('square', 'dark')];
const cmd10Out = applyPipe(cmd10Orig, ['rotCW', 'invert', 'flipH'], transformGrid2x2);

// 暗号 6 (Grid2x2)
const c6Ex1 = [g('circle', 'dark'), g('square', 'light'), null, g('triangle', 'dark')];
const c6Ex2 = [g('triangle', 'light'), g('diamond', 'dark'), g('circle', 'dark'), null];
const c6Ex3 = [g('square', 'dark'), null, g('circle', 'light'), g('triangle', 'dark')];
const c6Tgt = [g('diamond', 'light'), g('triangle', 'dark'), g('square', 'dark'), null];
const c6Ans = applyPipe(c6Tgt, ['flipV', 'rotCCW', 'invert'], transformGrid2x2);

// 暗号 7 (Row3)
const c7Ex1 = [s3('circle', 'dark'), s3('square', 'light'), s3('triangle', 'dark')];
const c7Ex2 = [s3('square', 'dark'), s3('triangle', 'light'), s3('circle', 'dark')];
const c7Ex3 = [s3('circle', 'light'), s3('square', 'dark'), s3('triangle', 'light')];
const c7Tgt = [s3('triangle', 'dark'), s3('circle', 'light'), s3('square', 'dark')];
const c7Ans = applyPipe(c7Tgt, ['cycleShape', 'swap12', 'invertEnds'], transformRow3);

// 暗号 8 (Row3 同一記号2回連続含む4記号)
const c8Ex1 = [s3('circle', 'dark'), s3('square', 'light'), s3('triangle', 'dark')];
const c8Ex2 = [s3('square', 'dark'), s3('circle', 'light'), s3('triangle', 'light')];
const c8Ex3 = [s3('triangle', 'dark'), s3('circle', 'dark'), s3('square', 'light')];
const c8Tgt = [s3('square', 'light'), s3('triangle', 'dark'), s3('circle', 'dark')];
const c8Ans = applyPipe(c8Tgt, ['shiftR', 'invertAll', 'shiftR', 'swap01'], transformRow3);

// 暗号 9 (Grid2x2 複合連鎖解読)
const c9Ex1 = [g('circle', 'dark'), g('triangle', 'light'), null, g('square', 'dark')];
const c9Ex2 = [g('square', 'light'), g('circle', 'dark'), g('triangle', 'dark'), null];
const c9Ex3 = [null, g('square', 'dark'), g('circle', 'light'), g('diamond', 'dark')];
const c9Tgt = [g('triangle', 'dark'), null, g('square', 'light'), g('circle', 'dark')];
const c9Ans = applyPipe(c9Tgt, ['invert', 'rotCW', 'flipH'], transformGrid2x2);

// 暗号 10 (Row3 記号特定)
const c10Ex1 = [s3('circle', 'dark'), s3('square', 'light'), s3('triangle', 'dark')];
const c10Ex2 = [s3('square', 'dark'), s3('circle', 'light'), s3('triangle', 'dark')];
const c10Ex3 = [s3('triangle', 'light'), s3('square', 'dark'), s3('circle', 'light')];
const c10Tgt = [s3('circle', 'dark'), s3('triangle', 'light'), s3('square', 'dark')];
const c10Out = applyPipe(c10Tgt, ['shiftL', 'toggleSize'], transformRow3);

export const cabQuestionsExtra = [
  // ================= 暗算 追加5問 =================
  {
    id: 'cab-an-06',
    test: 'cab',
    section: '暗算',
    category: '高速暗算',
    difficulty: 1,
    targetSec: 12,
    calculator: 'forbidden',
    title: '×125の工夫暗算',
    question: '<strong class="math-expr">64 × 125 ＝ ？</strong>',
    options: ['7,200', '7,500', '8,000', '8,400', '8,800'],
    answer: 2,
    explanation: {
      summary: '正解は (C) 8,000 です。',
      steps: ['125 ＝ 1,000 ÷ 8 を利用する。', '64 ÷ 8 = 8 → 8 × 1,000 = 8,000。'],
      tip: '「×125 ＝ ÷8 × 1,000」はCAB暗算で頻出の鉄板パターンです。',
    },
  },
  {
    id: 'cab-an-07',
    test: 'cab',
    section: '暗算',
    category: '高速暗算',
    difficulty: 1,
    targetSec: 15,
    calculator: 'forbidden',
    title: '3桁の減算・加算ミックス',
    question: '<strong class="math-expr">834 − 279 ＋ 168 ＝ ？</strong>',
    options: ['713', '723', '733', '743', '753'],
    answer: 1,
    explanation: {
      summary: '正解は (B) 723 です。',
      steps: ['先に 834 + 168 = 1,002 を作ると速い。', '1,002 − 279 = 723。'],
      tip: '足し算同士で1,000に近いキリのよい数を先に作ると繰下がりミスが減ります。',
    },
  },
  {
    id: 'cab-an-08',
    test: 'cab',
    section: '暗算',
    category: '高速暗算',
    difficulty: 2,
    targetSec: 15,
    calculator: 'forbidden',
    title: '分数の掛け算暗算',
    question: '<strong class="math-expr">640 × (7/8) ＝ ？</strong>',
    options: ['520', '540', '560', '580', '600'],
    answer: 2,
    explanation: {
      summary: '正解は (C) 560 です。',
      steps: ['先に 640 ÷ 8 = 80 を求める。', '80 × 7 = 560（または 640 − 80 = 560）。'],
      tip: '「7/8を掛ける＝全体から1/8を引く」と考えると引き算1回で即答できます。',
    },
  },
  {
    id: 'cab-an-09',
    test: 'cab',
    section: '暗算',
    category: '高速暗算',
    difficulty: 2,
    targetSec: 18,
    calculator: 'forbidden',
    title: '4桁÷2桁の暗算割り算',
    question: '<strong class="math-expr">2,176 ÷ 34 ＝ ？</strong>',
    options: ['58', '62', '64', '66', '68'],
    answer: 2,
    explanation: {
      summary: '正解は (C) 64 です。',
      steps: ['34 × 60 = 2,040 を基準にする。', '残り 2,176 − 2,040 = 136 → 136 ÷ 34 = 4 → 合計 64。'],
      tip: '一の位も検算：34の「4」× 答えの「4」＝ 下1桁「6」（2,176と一致）。',
    },
  },
  {
    id: 'cab-an-10',
    test: 'cab',
    section: '暗算',
    category: '高速暗算',
    difficulty: 2,
    targetSec: 15,
    calculator: 'forbidden',
    title: '12.5%の分数置換暗算',
    question: '<strong class="math-expr">720 の 12.5% ＝ ？</strong>',
    options: ['80', '85', '90', '95', '100'],
    answer: 2,
    explanation: {
      summary: '正解は (C) 90 です。',
      steps: ['12.5% ＝ 1/8 なので、720 ÷ 8 = 90。'],
      tip: '12.5%＝1/8、25%＝1/4、37.5%＝3/8、62.5%＝5/8 の対応を覚えると暗算速度が段違いになります。',
    },
  },

  // ================= 法則性SVG 追加5問 =================
  {
    id: 'cab-pat-06',
    test: 'cab',
    section: '法則性',
    category: '図形の法則性',
    difficulty: 2,
    targetSec: 45,
    calculator: 'none',
    title: '3要素の右シフトと中央色反転',
    visualSvg: renderSequenceHtml([
      renderRow3(pat6F1, 96, 46),
      renderRow3(pat6F2, 96, 46),
      renderRow3(pat6F3, 96, 46),
      renderRow3(pat6F4, 96, 46),
    ]),
    question: '5番目（？）の図形を選べ。',
    options: buildUniqueSvgOptions(
      pat6Ans,
      2,
      [
        transformRow3(pat6F4, 'shiftR'),
        applyPipe(pat6F4, ['shiftL', 'invertCenter'], transformRow3),
        applyPipe(pat6F4, ['shiftR', 'invertAll'], transformRow3),
        applyPipe(pat6F4, ['shiftR', 'invertEnds'], transformRow3),
        transformRow3(pat6Ans, 'reverse'),
      ],
      serializeRow3,
      (st) => renderRow3(st)
    ),
    answer: 2,
    explanation: {
      summary: '正解は (C) です。',
      steps: [
        '毎ステップ「①全体が右へ1つ循環シフト」したうえで「②中央の図形だけ白黒が反転」している。',
        '4番目を右へ1つシフトし、中央の白黒を反転させると (C) と一致。',
      ],
      tip: '形の並び順（右シフト）だけでまず選択肢を絞り、最後に色変化で確定させます。',
    },
  },
  {
    id: 'cab-pat-07',
    test: 'cab',
    section: '法則性',
    category: '図形の法則性',
    difficulty: 2,
    targetSec: 45,
    calculator: 'none',
    title: '矢印+45°回転と角の点の反時計回り移動',
    visualSvg: renderSequenceHtml([
      renderDialFigure({ outerShape: 'circle', outerFill: 'light', pointerAngle: 45, cornerDot: 3 }),
      renderDialFigure({ outerShape: 'circle', outerFill: 'light', pointerAngle: 90, cornerDot: 2 }),
      renderDialFigure({ outerShape: 'circle', outerFill: 'light', pointerAngle: 135, cornerDot: 1 }),
      renderDialFigure({ outerShape: 'circle', outerFill: 'light', pointerAngle: 180, cornerDot: 0 }),
    ]),
    question: '5番目（？）の図形を選べ。',
    options: [
      { label: 'A', svg: renderDialFigure({ outerShape: 'circle', outerFill: 'light', pointerAngle: 225, cornerDot: 1 }) },
      { label: 'B', svg: renderDialFigure({ outerShape: 'circle', outerFill: 'light', pointerAngle: 225, cornerDot: 3 }) },
      { label: 'C', svg: renderDialFigure({ outerShape: 'circle', outerFill: 'light', pointerAngle: 270, cornerDot: 3 }) },
      { label: 'D', svg: renderDialFigure({ outerShape: 'circle', outerFill: 'light', pointerAngle: 135, cornerDot: 3 }) },
      { label: 'E', svg: renderDialFigure({ outerShape: 'circle', outerFill: 'light', pointerAngle: 225, cornerDot: 2 }) },
    ],
    answer: 1,
    explanation: {
      summary: '正解は (B) です。',
      steps: [
        '矢印：45° → 90° → 135° → 180° と時計回りに45°ずつ回転 → 5番目は 225°（左下向き）。',
        '角の青い点：左下 → 右下 → 右上 → 左上 と反時計回りに1角ずつ移動 → 5番目は左下。',
        '両方満たす (B) が正解。',
      ],
      tip: '時計回りと反時計回りが混在する問題では、1つずつ別々に位置を確定させます。',
    },
  },
  {
    id: 'cab-pat-08',
    test: 'cab',
    section: '法則性',
    category: '図形の法則性',
    difficulty: 3,
    targetSec: 55,
    calculator: 'none',
    title: '2×2マス内の逆向き二重移動と色反転',
    visualSvg: renderSequenceHtml([
      renderGrid2x2([g('circle', 'dark'), null, g('square', 'dark'), null]),
      renderGrid2x2([null, g('circle', 'light'), null, g('square', 'dark')]),
      renderGrid2x2([null, g('square', 'dark'), null, g('circle', 'dark')]),
      renderGrid2x2([g('square', 'dark'), null, g('circle', 'light'), null]),
    ]),
    question: '5番目（？）の図形を選べ。',
    options: [
      { label: 'A', svg: renderGrid2x2([g('circle', 'dark'), null, g('square', 'dark'), null]) },
      { label: 'B', svg: renderGrid2x2([g('circle', 'light'), null, g('square', 'dark'), null]) },
      { label: 'C', svg: renderGrid2x2([g('circle', 'dark'), g('square', 'dark'), null, null]) },
      { label: 'D', svg: renderGrid2x2([g('square', 'dark'), null, g('circle', 'dark'), null]) },
      { label: 'E', svg: renderGrid2x2([null, g('circle', 'dark'), g('square', 'dark'), null]) },
    ],
    answer: 0,
    explanation: {
      summary: '正解は (A) です。',
      steps: [
        '丸：左上(黒) → 右上(白) → 右下(黒) → 左下(白) と時計回りに1マス移動しながら白黒交互に変化 → 5番目は左上(黒)。',
        '■：左下 → 右下 → 右上 → 左上 と反時計回りに1マス移動（黒のまま） → 5番目は左下。よって (A)。',
      ],
      tip: '丸と四角を別々に追うと、ちょうど4回で1周し、丸の色も4回で黒に戻ることに気づけます。',
    },
  },
  {
    id: 'cab-pat-09',
    test: 'cab',
    section: '法則性',
    category: '図形の法則性',
    difficulty: 3,
    targetSec: 50,
    calculator: 'none',
    title: '棒の反時計回り回転と内部図形の3周期',
    visualSvg: renderSequenceHtml([
      renderDialFigure({ outerShape: 'none', barAngle: 180, innerShape: 'circle', innerFill: 'dark' }),
      renderDialFigure({ outerShape: 'none', barAngle: 135, innerShape: 'square', innerFill: 'light' }),
      renderDialFigure({ outerShape: 'none', barAngle: 90, innerShape: 'triangle', innerFill: 'dark' }),
      renderDialFigure({ outerShape: 'none', barAngle: 45, innerShape: 'circle', innerFill: 'light' }),
    ]),
    question: '5番目（？）の図形を選べ。',
    options: [
      { label: 'A', svg: renderDialFigure({ outerShape: 'none', barAngle: 0, innerShape: 'square', innerFill: 'light' }) },
      { label: 'B', svg: renderDialFigure({ outerShape: 'none', barAngle: 0, innerShape: 'triangle', innerFill: 'dark' }) },
      { label: 'C', svg: renderDialFigure({ outerShape: 'none', barAngle: 0, innerShape: 'square', innerFill: 'dark' }) },
      { label: 'D', svg: renderDialFigure({ outerShape: 'none', barAngle: 180, innerShape: 'square', innerFill: 'dark' }) },
      { label: 'E', svg: renderDialFigure({ outerShape: 'none', barAngle: 315, innerShape: 'square', innerFill: 'dark' }) },
    ],
    answer: 2,
    explanation: {
      summary: '正解は (C) です。',
      steps: [
        '丸印の棒：6時(180°) → 4時半(135°) → 3時(90°) → 1時半(45°) と反時計回りに45°ずつ回転 → 5番目は12時(0°：丸印が上)。',
        '中央図形：○→□→△→○ の3周期かつ黒・白交互 → 5番目は黒の■。よって (C)。',
      ],
      tip: '丸印が上(0°)か下(180°)かの違い（(C) vs (D)）を必ず確認しましょう。',
    },
  },
  {
    id: 'cab-pat-10',
    test: 'cab',
    section: '法則性',
    category: '図形の法則性',
    difficulty: 3,
    targetSec: 50,
    calculator: 'none',
    title: '6周期パターン（シフト＋全反転）',
    visualSvg: renderSequenceHtml([
      renderRow3(pat10F1, 96, 46),
      renderRow3(pat10F2, 96, 46),
      renderRow3(pat10F3, 96, 46),
      renderRow3(pat10F4, 96, 46),
    ]),
    question: '5番目（？）の図形を選べ。',
    options: buildUniqueSvgOptions(
      pat10Ans,
      3,
      [
        transformRow3(pat10F4, 'shiftR'),
        applyPipe(pat10F4, ['shiftL', 'invertAll'], transformRow3),
        applyPipe(pat10F4, ['reverse', 'invertAll'], transformRow3),
        pat10F1,
        transformRow3(pat10Ans, 'invertCenter'),
      ],
      serializeRow3,
      (st) => renderRow3(st)
    ),
    answer: 3,
    explanation: {
      summary: '正解は (D) です。',
      steps: [
        '毎回「右へ1つ循環シフト」＋「3つすべての白黒反転」を同時に行っている。',
        '4番目 [○, ■, △] を右シフト → [△, ○, ■] → 全白黒反転 → [▲, ●, □] となり (D) が正解。',
      ],
      tip: '右シフト（3周期）× 全白黒反転（2周期）＝6周期のため、5番目は1番目と一致しません。',
    },
  },

  // ================= 命令表SVG 追加5問（逆算・欠損命令含む） =================
  {
    id: 'cab-cmd-06',
    test: 'cab',
    section: '命令表',
    category: '命令表（逆算型）',
    difficulty: 3,
    targetSec: 55,
    calculator: 'none',
    title: '結果から元の図形を求める逆算命令表',
    visualSvg: `<div class="cab-command-board">
      <div class="cmd-legend-box">
        <div class="cmd-section-title">命令表</div>
        <div class="cmd-legend-grid">
          <div class="cmd-legend-item"><span class="cmd-badge">①</span><span class="cmd-desc">右へ1つ循環シフト</span></div>
          <div class="cmd-legend-item"><span class="cmd-badge">②</span><span class="cmd-desc">両端の白黒を反転</span></div>
          <div class="cmd-legend-item"><span class="cmd-badge">③</span><span class="cmd-desc">左右を逆順にする</span></div>
        </div>
      </div>
      <div class="cmd-exec-row">
        <div class="cmd-io-box"><div class="seq-question-box seq-question-wide">?</div></div>
        <div class="cmd-pipeline"><div class="cmd-flow"><span class="cmd-flow-chip">①</span><span class="cmd-flow-arrow">→</span><span class="cmd-flow-chip">②</span></div></div>
        <div class="cmd-io-box">${renderRow3(cmd6Out)}</div>
      </div>
    </div>`,
    question: '左の図形（？）に命令「① → ②」を順に実行すると右図になる。元の図形（？）を選べ。',
    options: buildUniqueSvgOptions(
      cmd6Orig,
      1,
      [
        applyPipe(cmd6Out, ['shiftR', 'invertEnds'], transformRow3),
        transformRow3(cmd6Out, 'shiftL'),
        transformRow3(cmd6Out, 'invertEnds'),
        applyPipe(cmd6Out, ['invertAll', 'shiftL'], transformRow3),
        applyPipe(cmd6Out, ['reverse', 'invertEnds'], transformRow3),
      ],
      serializeRow3,
      (st) => renderRow3(st)
    ),
    answer: 1,
    explanation: {
      summary: '正解は (B) です。',
      steps: [
        '結果 [□, ▲, ●] から末尾の命令②→①の順に逆操作をたどる。',
        '・②の逆（両端の白黒反転）：[■, ▲, ○]',
        '・①の逆（左へ1つ循環シフト）：[▲, ○, ■] → (B) と一致。',
      ],
      tip: '逆算型では「後ろの命令から逆向きの操作（右シフト→左シフト、反転→反転）」で戻すと一発です。',
    },
  },
  {
    id: 'cab-cmd-07',
    test: 'cab',
    section: '命令表',
    category: '命令表（欠損特定）',
    difficulty: 3,
    targetSec: 60,
    calculator: 'none',
    title: '途中の欠損命令【？】を特定',
    visualSvg: `<div class="cab-command-board">
      <div class="cmd-legend-box">
        <div class="cmd-section-title">命令表</div>
        <div class="cmd-legend-grid">
          <div class="cmd-legend-item"><span class="cmd-badge">A</span><span class="cmd-desc">時計回りに90°回転</span></div>
          <div class="cmd-legend-item"><span class="cmd-badge">B</span><span class="cmd-desc">反時計回りに90°回転</span></div>
          <div class="cmd-legend-item"><span class="cmd-badge">C</span><span class="cmd-desc">左右に鏡映反転</span></div>
          <div class="cmd-legend-item"><span class="cmd-badge">D</span><span class="cmd-desc">上下に鏡映反転</span></div>
          <div class="cmd-legend-item"><span class="cmd-badge">E</span><span class="cmd-desc">すべての白黒を反転</span></div>
        </div>
      </div>
      <div class="cmd-exec-row">
        <div class="cmd-io-box">${renderGrid2x2(cmd7In)}</div>
        <div class="cmd-pipeline"><div class="cmd-flow"><span class="cmd-flow-chip">E</span><span class="cmd-flow-arrow">→</span><span class="cmd-flow-chip">？</span><span class="cmd-flow-arrow">→</span><span class="cmd-flow-chip">C</span></div></div>
        <div class="cmd-io-box">${renderGrid2x2(cmd7Out)}</div>
      </div>
    </div>`,
    question: '左図から右図へ変換する命令列「E → ？ → C」の【 ？ 】に入る命令を選べ。',
    options: ['A（時計回り90°）', 'B（反時計回り90°）', 'C（左右反転）', 'D（上下反転）', 'E（白黒反転）'],
    answer: 0,
    explanation: {
      summary: '正解は (A) A（時計回り90°） です。',
      steps: [
        'まずE（白黒反転）を適用：左上□、右上●、左下（空）、右下△。',
        '最終結果にC（左右反転）の逆操作（左右反転）を戻すと：左上（空）、右上□、左下△、右下●。',
        'この2つを見比べると、空白マスが「左下→左上」、□が「左上→右上」へ動いており、時計回り90°回転（A）に一致。',
      ],
      tip: '「入口から1歩進め、出口から1歩戻す」ことで中間の【？】の前後を直接見比べられます。',
    },
  },
  {
    id: 'cab-cmd-08',
    test: 'cab',
    section: '命令表',
    category: '命令表（4段階）',
    difficulty: 3,
    targetSec: 55,
    calculator: 'none',
    title: '形変化を含む4段階コマンド実行',
    visualSvg: renderCommandBoardHtml(
      renderRow3(cmd8In),
      [
        { code: '①', label: '形を1段階進める（○→□→△→○）' },
        { code: '②', label: '中央と右を入れ替える' },
        { code: '③', label: '中央だけ白黒を反転' },
        { code: '④', label: '左右の並びを逆順にする' },
      ],
      ['①', '②', '③', '④']
    ),
    question: '命令実行後の図形を選べ。',
    options: buildUniqueSvgOptions(
      cmd8Ans,
      3,
      [
        applyPipe(cmd8In, ['cycleShape', 'swap12', 'invertAll', 'reverse'], transformRow3),
        applyPipe(cmd8In, ['cycleShape', 'swap01', 'invertCenter', 'reverse'], transformRow3),
        applyPipe(cmd8In, ['cycleShape', 'swap12', 'invertCenter'], transformRow3),
        applyPipe(cmd8In, ['swap12', 'invertCenter', 'reverse'], transformRow3),
        transformRow3(cmd8Ans, 'invertEnds'),
      ],
      serializeRow3,
      (st) => renderRow3(st)
    ),
    answer: 3,
    explanation: {
      summary: '正解は (D) です。',
      steps: [
        '元：[●, □, ▲]',
        '① 形を1段階進める：[■, △, ●]',
        '② 中央と右を入替：[■, ●, △]',
        '③ 中央のみ色反転：[■, ○, △]',
        '④ 逆順：[△, ○, ■] → (D) と一致。',
      ],
      tip: '④の逆順は中央の位置を変えないため、③のあとに中央が「○」のまま残る選択肢から先に絞れます。',
    },
  },
  {
    id: 'cab-cmd-09',
    test: 'cab',
    section: '命令表',
    category: '命令表（2×2・4段階）',
    difficulty: 3,
    targetSec: 60,
    calculator: 'none',
    title: '2×2マスの4連続幾何変換',
    visualSvg: renderCommandBoardHtml(
      renderGrid2x2(cmd9In),
      [
        { code: 'V', label: '上下に鏡映反転' },
        { code: 'L', label: '反時計回りに90°回転' },
        { code: 'I', label: 'すべての白黒を反転' },
        { code: 'H', label: '左右に鏡映反転' },
      ],
      ['V', 'L', 'I', 'H']
    ),
    question: '命令実行後の図形を選べ。',
    options: buildUniqueSvgOptions(
      cmd9Ans,
      2,
      [
        applyPipe(cmd9In, ['flipV', 'rotCW', 'invert', 'flipH'], transformGrid2x2),
        applyPipe(cmd9In, ['flipV', 'rotCCW', 'flipH'], transformGrid2x2),
        applyPipe(cmd9In, ['flipV', 'rotCCW', 'invert'], transformGrid2x2),
        applyPipe(cmd9In, ['rotCCW', 'invert', 'flipH'], transformGrid2x2),
        applyPipe(cmd9In, ['rot180', 'invert'], transformGrid2x2),
      ],
      serializeGrid2x2,
      (st) => renderGrid2x2(st)
    ),
    answer: 2,
    explanation: {
      summary: '正解は (C) です。',
      steps: [
        '空白マスを追跡：右下 → (V)右上 → (L)左上 → (I)左上 → (H)右上。',
        '元の左上◆を追跡：左上 → (V)左下 → (L)右下 → (I)右下◇ → (H)左下◇。',
        '右上空・左下◇で全色が反転している (C) が正解。',
      ],
      tip: '4段階でも「空白マス」と「◆」の2つだけ追えば20秒以内に確実に絞れます。',
    },
  },
  {
    id: 'cab-cmd-10',
    test: 'cab',
    section: '命令表',
    category: '命令表（2×2逆算型）',
    difficulty: 3,
    targetSec: 60,
    calculator: 'none',
    title: '2×2マスの3段階逆算',
    visualSvg: `<div class="cab-command-board">
      <div class="cmd-legend-box">
        <div class="cmd-section-title">命令表</div>
        <div class="cmd-legend-grid">
          <div class="cmd-legend-item"><span class="cmd-badge">R</span><span class="cmd-desc">時計回りに90°回転</span></div>
          <div class="cmd-legend-item"><span class="cmd-badge">I</span><span class="cmd-desc">すべての白黒を反転</span></div>
          <div class="cmd-legend-item"><span class="cmd-badge">H</span><span class="cmd-desc">左右に鏡映反転</span></div>
        </div>
      </div>
      <div class="cmd-exec-row">
        <div class="cmd-io-box"><div class="seq-question-box">?</div></div>
        <div class="cmd-pipeline"><div class="cmd-flow"><span class="cmd-flow-chip">R</span><span class="cmd-flow-arrow">→</span><span class="cmd-flow-chip">I</span><span class="cmd-flow-arrow">→</span><span class="cmd-flow-chip">H</span></div></div>
        <div class="cmd-io-box">${renderGrid2x2(cmd10Out)}</div>
      </div>
    </div>`,
    question: '左図（？）に「R → I → H」を実行すると右図になる。元の図形（？）を選べ。',
    options: buildUniqueSvgOptions(
      cmd10Orig,
      4,
      [
        applyPipe(cmd10Out, ['flipH', 'invert', 'rotCW'], transformGrid2x2),
        applyPipe(cmd10Out, ['flipH', 'rotCCW'], transformGrid2x2),
        transformGrid2x2(cmd10Orig, 'rotCW'),
        transformGrid2x2(cmd10Orig, 'rotCCW'),
        transformGrid2x2(cmd10Orig, 'rot180'),
        transformGrid2x2(cmd10Orig, 'flipH'),
        transformGrid2x2(cmd10Orig, 'invert'),
      ],
      serializeGrid2x2,
      (st) => renderGrid2x2(st)
    ),
    answer: 4,
    explanation: {
      summary: '正解は (E) です。',
      steps: [
        '右図から逆順に「H（左右反転）→ I（白黒反転）→ R逆（反時計回り90°）」を戻す。',
        '空白マス：左下 → (H)右下 → (I)右下 → (反時計90°)右上。',
        '右上が空白で、色が戻った (E) が正解。',
      ],
      tip: '逆算の順序は必ず「後ろから前へ（H → I → Rの逆）」です。',
    },
  },

  // ================= 暗号SVG 追加5問 =================
  {
    id: 'cab-cip-06',
    test: 'cab',
    section: '暗号',
    category: '暗号解読（2×2）',
    difficulty: 2,
    targetSec: 55,
    calculator: 'none',
    title: '2×2マスの上下反転・左回転・色反転解読',
    visualSvg: renderCipherBoardHtml(
      [
        { inputSvg: renderGrid2x2(c6Ex1, 64), codes: ['★'], outputSvg: renderGrid2x2(transformGrid2x2(c6Ex1, 'flipV'), 64) },
        { inputSvg: renderGrid2x2(c6Ex2, 64), codes: ['◆'], outputSvg: renderGrid2x2(transformGrid2x2(c6Ex2, 'rotCCW'), 64) },
        { inputSvg: renderGrid2x2(c6Ex3, 64), codes: ['●'], outputSvg: renderGrid2x2(transformGrid2x2(c6Ex3, 'invert'), 64) },
      ],
      renderGrid2x2(c6Tgt, 64),
      ['★', '◆', '●']
    ),
    question: '記号を解読し、「★ ◆ ●」適用後の図形を選べ。',
    options: buildUniqueSvgOptions(
      c6Ans,
      1,
      [
        applyPipe(c6Tgt, ['flipV', 'rotCW', 'invert'], transformGrid2x2),
        applyPipe(c6Tgt, ['flipH', 'rotCCW', 'invert'], transformGrid2x2),
        applyPipe(c6Tgt, ['flipV', 'rotCCW'], transformGrid2x2),
        applyPipe(c6Tgt, ['rotCCW', 'flipV', 'invert'], transformGrid2x2),
        transformGrid2x2(c6Ans, 'rot180'),
      ],
      serializeGrid2x2,
      (st) => renderGrid2x2(st)
    ),
    answer: 1,
    explanation: {
      summary: '正解は (B) です。',
      steps: [
        '例1：★＝上下反転、例2：◆＝反時計回り90°回転、例3：●＝白黒反転。',
        '空白マスを追跡：右下 → (★)右上 → (◆)左上 → (●)左上。',
        '左上が空白で色がすべて反転している (B) が正解。',
      ],
      tip: '例2の空白マス移動（右下→右上）から「反時計回り90°」を瞬時に見抜きましょう。',
    },
  },
  {
    id: 'cab-cip-07',
    test: 'cab',
    section: '暗号',
    category: '暗号解読（3要素）',
    difficulty: 2,
    targetSec: 55,
    calculator: 'none',
    title: '形変化・部分入替・両端反転の解読',
    visualSvg: renderCipherBoardHtml(
      [
        { inputSvg: renderRow3(c7Ex1, 110, 48), codes: ['△'], outputSvg: renderRow3(transformRow3(c7Ex1, 'swap12'), 110, 48) },
        { inputSvg: renderRow3(c7Ex2, 110, 48), codes: ['□'], outputSvg: renderRow3(transformRow3(c7Ex2, 'invertEnds'), 110, 48) },
        { inputSvg: renderRow3(c7Ex3, 110, 48), codes: ['○'], outputSvg: renderRow3(transformRow3(c7Ex3, 'cycleShape'), 110, 48) },
      ],
      renderRow3(c7Tgt, 110, 48),
      ['○', '△', '□']
    ),
    question: '記号を解読し、「○ △ □」適用後の図形を選べ。',
    options: buildUniqueSvgOptions(
      c7Ans,
      2,
      [
        applyPipe(c7Tgt, ['cycleShape', 'swap01', 'invertEnds'], transformRow3),
        applyPipe(c7Tgt, ['cycleShape', 'swap12', 'invertAll'], transformRow3),
        applyPipe(c7Tgt, ['cycleShape', 'swap12', 'invertCenter'], transformRow3),
        applyPipe(c7Tgt, ['swap12', 'invertEnds'], transformRow3),
        transformRow3(c7Ans, 'reverse'),
      ],
      serializeRow3,
      (st) => renderRow3(st)
    ),
    answer: 2,
    explanation: {
      summary: '正解は (C) です。',
      steps: [
        '△＝中央と右を入替、□＝両端の白黒反転、○＝形を1段階進める（○→□→△→○）。',
        '[▲, ○, ■] → (○)[●, □, ▲] → (△)[●, ▲, □] → (□)[○, ▲, ■] → (C)。',
      ],
      tip: '例3で「○→□→△→○」の循環方向を確認してから適用します。',
    },
  },
  {
    id: 'cab-cip-08',
    test: 'cab',
    section: '暗号',
    category: '暗号解読（反復記号）',
    difficulty: 3,
    targetSec: 60,
    calculator: 'none',
    title: '同一記号が2回登場する4ステップ暗号',
    visualSvg: renderCipherBoardHtml(
      [
        { inputSvg: renderRow3(c8Ex1, 110, 48), codes: ['★'], outputSvg: renderRow3(transformRow3(c8Ex1, 'shiftR'), 110, 48) },
        { inputSvg: renderRow3(c8Ex2, 110, 48), codes: ['▲'], outputSvg: renderRow3(transformRow3(c8Ex2, 'invertAll'), 110, 48) },
        { inputSvg: renderRow3(c8Ex3, 110, 48), codes: ['●'], outputSvg: renderRow3(transformRow3(c8Ex3, 'swap01'), 110, 48) },
      ],
      renderRow3(c8Tgt, 110, 48),
      ['★', '▲', '★', '●']
    ),
    question: '記号を解読し、「★ ▲ ★ ●」適用後の図形を選べ。',
    options: buildUniqueSvgOptions(
      c8Ans,
      0,
      [
        applyPipe(c8Tgt, ['shiftR', 'invertAll', 'swap01'], transformRow3),
        applyPipe(c8Tgt, ['shiftR', 'invertAll', 'shiftR', 'swap12'], transformRow3),
        applyPipe(c8Tgt, ['shiftL', 'invertAll', 'shiftL', 'swap01'], transformRow3),
        applyPipe(c8Tgt, ['shiftR', 'shiftR', 'swap01'], transformRow3),
        transformRow3(c8Ans, 'reverse'),
      ],
      serializeRow3,
      (st) => renderRow3(st)
    ),
    answer: 0,
    explanation: {
      summary: '正解は (A) です。',
      steps: [
        '★＝右シフト、▲＝全白黒反転、●＝左と中央を入替。',
        '3要素で「右シフト2回」は「左シフト1回」と同じ！さらに全反転▲は位置操作と順序を入れ替えても結果は同じ。',
        '[□, ▲, ●] → (★2回＝左シフト1回)[▲, ●, □] → (▲)[△, ○, ■] → (●)[○, △, ■] → (A)。',
      ],
      tip: '3要素の「右シフト2回＝左シフト1回」のように複数記号を合成・簡約するとミスなく爆速で解けます。',
    },
  },
  {
    id: 'cab-cip-09',
    test: 'cab',
    section: '暗号',
    category: '暗号解読（複合連鎖2×2）',
    difficulty: 3,
    targetSec: 65,
    calculator: 'none',
    title: '複合例から2×2暗号を連鎖解読',
    visualSvg: renderCipherBoardHtml(
      [
        { inputSvg: renderGrid2x2(c9Ex1, 64), codes: ['α'], outputSvg: renderGrid2x2(transformGrid2x2(c9Ex1, 'rotCW'), 64) },
        { inputSvg: renderGrid2x2(c9Ex2, 64), codes: ['α', 'β'], outputSvg: renderGrid2x2(applyPipe(c9Ex2, ['rotCW', 'flipH'], transformGrid2x2), 64) },
        { inputSvg: renderGrid2x2(c9Ex3, 64), codes: ['β', 'γ'], outputSvg: renderGrid2x2(applyPipe(c9Ex3, ['flipH', 'invert'], transformGrid2x2), 64) },
      ],
      renderGrid2x2(c9Tgt, 64),
      ['γ', 'α', 'β']
    ),
    question: 'α・β・γ を順に解読し、「γ α β」適用後の図形を選べ。',
    options: buildUniqueSvgOptions(
      c9Ans,
      3,
      [
        applyPipe(c9Tgt, ['invert', 'rotCCW', 'flipH'], transformGrid2x2),
        applyPipe(c9Tgt, ['invert', 'rotCW', 'flipV'], transformGrid2x2),
        applyPipe(c9Tgt, ['rotCW', 'flipH'], transformGrid2x2),
        applyPipe(c9Tgt, ['invert', 'flipH', 'rotCW'], transformGrid2x2),
        transformGrid2x2(c9Ans, 'rotCW'),
        transformGrid2x2(c9Ans, 'rotCCW'),
        transformGrid2x2(c9Ans, 'rot180'),
        transformGrid2x2(c9Ans, 'invert'),
      ],
      serializeGrid2x2,
      (st) => renderGrid2x2(st)
    ),
    answer: 3,
    explanation: {
      summary: '正解は (D) です。',
      steps: [
        '例1より α＝時計回り90°回転。',
        '例2でα適用後の図形と出力を見比べると左右が入れ替わっている → β＝左右反転。',
        '例3でβ適用後の図形と出力を見比べると白黒がすべて反転 → γ＝白黒反転。',
        '問題図形に γ→α→β を適用すると空白マスは「右上 → (γ)右上 → (α)右下 → (β)左下」となり (D) が正解。',
      ],
      tip: '例3では入力と出力で白黒が逆転しているため、γ＝白黒反転を一瞬で見抜けます。',
    },
  },
  {
    id: 'cab-cip-10',
    test: 'cab',
    section: '暗号',
    category: '暗号逆算（記号特定）',
    difficulty: 2,
    targetSec: 50,
    calculator: 'none',
    title: 'サイズ変化を含む暗号記号の特定',
    visualSvg: renderCipherBoardHtml(
      [
        { inputSvg: renderRow3(c10Ex1, 110, 48), codes: ['P'], outputSvg: renderRow3(transformRow3(c10Ex1, 'shiftL'), 110, 48) },
        { inputSvg: renderRow3(c10Ex2, 110, 48), codes: ['Q'], outputSvg: renderRow3(transformRow3(c10Ex2, 'invertCenter'), 110, 48) },
        { inputSvg: renderRow3(c10Ex3, 110, 48), codes: ['R'], outputSvg: renderRow3(transformRow3(c10Ex3, 'toggleSize'), 110, 48) },
        { inputSvg: renderRow3(c10Tgt, 110, 48), codes: ['？'], outputSvg: renderRow3(c10Out, 110, 48) },
      ],
      null,
      []
    ),
    question: '例1〜例3からP・Q・Rの意味を読み取り、例4（？）に当てはまる記号の組合せを選べ。',
    options: ['P のみ', 'P Q', 'P R', 'Q R', 'P Q R'],
    answer: 2,
    explanation: {
      summary: '正解は (C) P R です。',
      steps: [
        'P＝左へ1つ循環シフト、Q＝中央のみ白黒反転、R＝すべてサイズ反転（大⇔小）。',
        '例4では左端の●が右端へ移り（左シフトP）、全体が小さくなっている（R）。色は [黒, 白, 黒] → [白, 黒, 黒] とシフトのまま不変（Qは未使用）。よって P R。',
      ],
      tip: 'サイズ変化の有無でR、白黒の個数変化でQ、並び変化でPを独立に判定できます。',
    },
  },
];
