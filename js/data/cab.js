/**
 * data/cab.js
 * CAB対策 独自オリジナル練習問題（暗算・法則性SVG・命令表SVG・暗号SVG 計20問）
 * すべての図形変換はプログラムにより厳密に計算・検証されたオリジナル問題です。
 */

import {
  renderGrid2x2,
  transformGrid2x2,
  renderRow3,
  transformRow3,
  renderDialFigure,
  renderSequenceHtml,
  renderCommandBoardHtml,
  renderCipherBoardHtml,
} from '../svg-helpers.js';

// Helper to apply a pipeline of transforms cleanly
function applyPipe(initial, ops, fn) {
  return ops.reduce((acc, op) => fn(acc, op), initial);
}

// Helper for Row3 shortcut
const s3 = (shape, fill = 'dark', size = 'lg') => ({ shape, fill, size });
// Helper for Grid2x2 shortcut
const g = (shape, fill = 'dark') => (shape ? { shape, fill } : null);

// ---------- Precompute verified CAB 命令表 & 暗号 cases ----------

// 命令表 1 (Row3)
const cmd1Input = [s3('circle', 'dark'), s3('square', 'light'), s3('triangle', 'dark')];
const cmd1Ans = applyPipe(cmd1Input, ['reverse', 'invertAll'], transformRow3);

// 命令表 2 (Row3)
const cmd2Input = [s3('square', 'dark'), s3('triangle', 'light'), s3('circle', 'dark')];
const cmd2Ans = applyPipe(cmd2Input, ['shiftR', 'invertCenter', 'swap01'], transformRow3);

// 命令表 3 (Grid2x2)
const cmd3Input = [g('circle', 'dark'), g('square', 'light'), g('triangle', 'dark'), null];
const cmd3Ans = applyPipe(cmd3Input, ['rotCW', 'invert'], transformGrid2x2);

// 命令表 4 (Grid2x2)
const cmd4Input = [g('triangle', 'dark'), null, g('circle', 'light'), g('diamond', 'dark')];
const cmd4Ans = applyPipe(cmd4Input, ['flipH', 'rotCW', 'invert'], transformGrid2x2);

// 命令表 5 (Row3 - 4 steps including size toggle)
const cmd5Input = [s3('circle', 'light', 'lg'), s3('triangle', 'dark', 'lg'), s3('square', 'dark', 'lg')];
const cmd5Ans = applyPipe(cmd5Input, ['shiftL', 'toggleSize', 'invertEnds', 'reverse'], transformRow3);

// 暗号 1 (Row3)
const cip1Ex1In = [s3('circle', 'dark'), s3('square', 'light'), s3('triangle', 'dark')];
const cip1Ex2In = [s3('circle', 'dark'), s3('square', 'dark'), s3('triangle', 'light')];
const cip1TgtIn = [s3('square', 'dark'), s3('circle', 'light'), s3('triangle', 'dark')];
const cip1Ans = applyPipe(cip1TgtIn, ['invertAll', 'reverse'], transformRow3);

// 暗号 2 (Row3 - 3 symbols)
const cip2Ex1In = [s3('circle', 'dark'), s3('square', 'light'), s3('triangle', 'dark')];
const cip2Ex2In = [s3('square', 'dark'), s3('triangle', 'light'), s3('circle', 'dark')];
const cip2Ex3In = [s3('circle', 'light'), s3('triangle', 'dark'), s3('square', 'light')];
const cip2TgtIn = [s3('triangle', 'light'), s3('circle', 'dark'), s3('square', 'dark')];
const cip2Ans = applyPipe(cip2TgtIn, ['shiftR', 'invertCenter', 'toggleSize'], transformRow3);

// 暗号 3 (Grid2x2 - 3 symbols)
const cip3Ex1In = [g('circle', 'dark'), g('square', 'light'), g('triangle', 'light'), null];
const cip3Ex2In = [g('circle', 'dark'), g('square', 'light'), null, g('triangle', 'dark')];
const cip3Ex3In = [g('circle', 'dark'), g('square', 'light'), null, g('triangle', 'dark')];
const cip3TgtIn = [g('triangle', 'dark'), g('circle', 'light'), g('square', 'dark'), null];
const cip3Ans = applyPipe(cip3TgtIn, ['rotCW', 'invert', 'flipH'], transformGrid2x2);

// 暗号 4 (Row3 - compound deduction)
const cip4Ex1In = [s3('circle', 'dark'), s3('square', 'light'), s3('triangle', 'dark')];
const cip4Ex2In = [s3('square', 'dark'), s3('circle', 'light'), s3('triangle', 'light')];
const cip4Ex3In = [s3('circle', 'dark'), s3('square', 'dark'), s3('triangle', 'light')];
const cip4TgtIn = [s3('square', 'light'), s3('triangle', 'dark'), s3('circle', 'dark')];
const cip4Ans = applyPipe(cip4TgtIn, ['shiftL', 'swap01', 'invertEnds'], transformRow3);

// 暗号 5 (Row3 - identify code symbols)
const cip5Ex1In = [s3('circle', 'dark'), s3('square', 'light'), s3('triangle', 'dark')];
const cip5Ex2In = [s3('square', 'light'), s3('circle', 'dark'), s3('triangle', 'light')];
const cip5Ex3In = [s3('circle', 'dark'), s3('square', 'dark'), s3('triangle', 'light')];
const cip5TgtIn = [s3('circle', 'light'), s3('triangle', 'dark'), s3('square', 'dark')];
const cip5TgtOut = applyPipe(cip5TgtIn, ['reverse', 'cycleShape'], transformRow3);

export const cabQuestions = [
  // ================= 暗算 (5問) =================
  {
    id: 'cab-an-01',
    test: 'cab',
    section: '暗算',
    category: '高速暗算',
    difficulty: 1,
    targetSec: 15,
    calculator: 'forbidden',
    title: '3桁の加減算（暗算）',
    question:
      '電卓を使わずに次の計算結果を求めよ。<br><br><strong class="math-expr">478 ＋ 365 − 189 ＝ ？</strong>',
    options: ['644', '654', '656', '664', '674'],
    answer: 1,
    explanation: {
      summary: '正解は (B) 654 です。',
      steps: [
        '一の位だけ先に確認：8 + 5 - 9 = 4 → 下1桁が4に絞れる。',
        '365 − 189 を工夫して計算：365 − 200 + 11 = 176。',
        '478 + 176 = 654。',
      ],
      tip: 'CABの暗算は「下1桁の検算」と「200を引いて11を足す」ような丸め暗算を組み合わせると驚異的に速くなります。',
    },
  },
  {
    id: 'cab-an-02',
    test: 'cab',
    section: '暗算',
    category: '高速暗算',
    difficulty: 1,
    targetSec: 12,
    calculator: 'forbidden',
    title: '×25の工夫掛け算',
    question:
      '電卓を使わずに次の計算結果を求めよ。<br><br><strong class="math-expr">38 × 25 ＝ ？</strong>',
    options: ['850', '900', '925', '950', '975'],
    answer: 3,
    explanation: {
      summary: '正解は (D) 950 です。',
      steps: [
        '25 = 100 ÷ 4 を利用する。',
        '38 ÷ 4 = 9.5 → 9.5 × 100 = 950。',
      ],
      tip: '「×25は4で割って100倍」「×5は2で割って10倍」「×125は8で割って1000倍」はCAB暗算の必須テクニックです。',
    },
  },
  {
    id: 'cab-an-03',
    test: 'cab',
    section: '暗算',
    category: '高速暗算',
    difficulty: 2,
    targetSec: 18,
    calculator: 'forbidden',
    title: '4桁÷2桁の暗算割り算',
    question:
      '電卓を使わずに次の計算結果を求めよ。<br><br><strong class="math-expr">1,456 ÷ 28 ＝ ？</strong>',
    options: ['48', '51', '52', '54', '56'],
    answer: 2,
    explanation: {
      summary: '正解は (C) 52 です。',
      steps: [
        '28 × 50 = 1,400 を基準に置く。',
        '残りは 1,456 − 1,400 = 56。',
        '56 ÷ 28 = 2 なので、答えは 50 + 2 = 52。',
      ],
      tip: 'まず「×50」や「×100」で近いキリのよい値を作り、残りの差だけを割ると筆算なしで正確に解けます。',
    },
  },
  {
    id: 'cab-an-04',
    test: 'cab',
    section: '暗算',
    category: '高速暗算',
    difficulty: 2,
    targetSec: 15,
    calculator: 'forbidden',
    title: 'パーセントの暗算',
    question:
      '電卓を使わずに次の値を求めよ。<br><br><strong class="math-expr">480 の 35% ＝ ？</strong>',
    options: ['156', '162', '168', '172', '178'],
    answer: 2,
    explanation: {
      summary: '正解は (C) 168 です。',
      steps: [
        '35% ＝ 30% ＋ 5% に分解する。',
        '10% ＝ 48 なので、30% ＝ 48 × 3 = 144、5% ＝ 24。',
        '144 + 24 = 168。',
      ],
      tip: 'または「480 × 0.35 = 240 × 0.7 = 168」（半分にして2倍する）と変形すると九九レベルで即答できます。',
    },
  },
  {
    id: 'cab-an-05',
    test: 'cab',
    section: '暗算',
    category: '概算',
    difficulty: 2,
    targetSec: 15,
    calculator: 'forbidden',
    title: '小数の積の概算',
    question:
      '電卓を使わずに、次の計算結果に<strong>最も近い整数</strong>を選べ。<br><br><strong class="math-expr">19.8 × 4.9 ≒ ？</strong>',
    options: ['87', '92', '97', '102', '108'],
    answer: 2,
    explanation: {
      summary: '正解は (C) 97 です。',
      steps: [
        '19.8 × (5 − 0.1) = 99 − 1.98 = 97.02。',
        'よって最も近い整数は 97。',
      ],
      tip: '「20×5=100より少し小さい（どちらも1%〜2%小さいので計約3%小さい→97）」と誤差を見積もると一瞬で絞れます。',
    },
  },

  // ================= 法則性 (5問) =================
  {
    id: 'cab-pat-01',
    test: 'cab',
    section: '法則性',
    category: '図形の法則性',
    difficulty: 1,
    targetSec: 40,
    calculator: 'none',
    title: '矢印の回転と背景色の交互変化',
    visualSvg: renderSequenceHtml([
      renderDialFigure({ outerShape: 'circle', outerFill: 'light', pointerAngle: 0 }),
      renderDialFigure({ outerShape: 'circle', outerFill: 'dark', pointerAngle: 90 }),
      renderDialFigure({ outerShape: 'circle', outerFill: 'light', pointerAngle: 180 }),
      renderDialFigure({ outerShape: 'circle', outerFill: 'dark', pointerAngle: 270 }),
    ]),
    question: '左から一定の法則で並んだ4つの図形に続く、<strong>5番目（？）</strong>の図形として正しいものを選べ。',
    options: [
      { label: 'A', svg: renderDialFigure({ outerShape: 'circle', outerFill: 'light', pointerAngle: 0 }) },
      { label: 'B', svg: renderDialFigure({ outerShape: 'circle', outerFill: 'dark', pointerAngle: 0 }) },
      { label: 'C', svg: renderDialFigure({ outerShape: 'circle', outerFill: 'light', pointerAngle: 90 }) },
      { label: 'D', svg: renderDialFigure({ outerShape: 'circle', outerFill: 'light', pointerAngle: 180 }) },
      { label: 'E', svg: renderDialFigure({ outerShape: 'circle', outerFill: 'dark', pointerAngle: 270 }) },
    ],
    answer: 0,
    explanation: {
      summary: '正解は (A) です。',
      steps: [
        '法則①（矢印の向き）：上(0°) → 右(90°) → 下(180°) → 左(270°) と毎回時計回りに90°回転している。よって5番目は上(0°)。',
        '法則②（円の色）：白 → 黒 → 白 → 黒 と交互に反転している。よって5番目は白。',
        '両方を満たす (A) が正解。',
      ],
      tip: 'CAB法則性は「回転」「色」「個数」「形」のように要素ごとに独立したルールへ分解して追うのが鉄則です。',
    },
  },
  {
    id: 'cab-pat-02',
    test: 'cab',
    section: '法則性',
    category: '図形の法則性',
    difficulty: 2,
    targetSec: 45,
    calculator: 'none',
    title: '角の点移動・形の循環・黒点数の増加',
    visualSvg: renderSequenceHtml([
      renderDialFigure({ outerShape: 'circle', outerFill: 'light', cornerDot: 0, dotCount: 1 }),
      renderDialFigure({ outerShape: 'square', outerFill: 'light', cornerDot: 1, dotCount: 2 }),
      renderDialFigure({ outerShape: 'triangle', outerFill: 'light', cornerDot: 2, dotCount: 3 }),
      renderDialFigure({ outerShape: 'circle', outerFill: 'light', cornerDot: 3, dotCount: 4 }),
    ]),
    question: '左から一定の法則で並んだ4つの図形に続く、<strong>5番目（？）</strong>の図形を選べ。',
    options: [
      { label: 'A', svg: renderDialFigure({ outerShape: 'square', outerFill: 'light', cornerDot: 0, dotCount: 1 }) },
      { label: 'B', svg: renderDialFigure({ outerShape: 'triangle', outerFill: 'light', cornerDot: 0, dotCount: 1 }) },
      { label: 'C', svg: renderDialFigure({ outerShape: 'square', outerFill: 'light', cornerDot: 1, dotCount: 1 }) },
      { label: 'D', svg: renderDialFigure({ outerShape: 'square', outerFill: 'light', cornerDot: 0, dotCount: 2 }) },
      { label: 'E', svg: renderDialFigure({ outerShape: 'circle', outerFill: 'light', cornerDot: 0, dotCount: 1 }) },
    ],
    answer: 0,
    explanation: {
      summary: '正解は (A) です。',
      steps: [
        '法則①（中央の形）：○ → □ → △ → ○ の3周期で循環。5番目は □。',
        '法則②（角の青い点）：左上 → 右上 → 右下 → 左下 と時計回りに1角ずつ移動。5番目は左上。',
        '法則③（下部の黒点数）：1 → 2 → 3 → 4 と増え、4で1周期が終わり5番目は1個に戻る（4選択肢も1個か2個のみ）。',
        '3条件すべてを満たすのは (A)。',
      ],
      tip: '周期が異なる複数要素（3周期と4周期など）の組み合わせがCABの定番です。選択肢の違いを見て最小の判定軸から絞りましょう。',
    },
  },
  {
    id: 'cab-pat-03',
    test: 'cab',
    section: '法則性',
    category: '図形の法則性',
    difficulty: 2,
    targetSec: 50,
    calculator: 'none',
    title: '回転棒の45°加速と内部図形の反転',
    visualSvg: renderSequenceHtml([
      renderDialFigure({ outerShape: 'none', barAngle: 0, innerShape: 'diamond', innerFill: 'dark' }),
      renderDialFigure({ outerShape: 'none', barAngle: 45, innerShape: 'diamond', innerFill: 'light' }),
      renderDialFigure({ outerShape: 'none', barAngle: 90, innerShape: 'diamond', innerFill: 'dark' }),
      renderDialFigure({ outerShape: 'none', barAngle: 135, innerShape: 'diamond', innerFill: 'light' }),
    ]),
    question: '左から一定の法則で並んだ4つの図形に続く、<strong>5番目（？）</strong>の図形を選べ。',
    options: [
      { label: 'A', svg: renderDialFigure({ outerShape: 'none', barAngle: 180, innerShape: 'diamond', innerFill: 'light' }) },
      { label: 'B', svg: renderDialFigure({ outerShape: 'none', barAngle: 180, innerShape: 'diamond', innerFill: 'dark' }) },
      { label: 'C', svg: renderDialFigure({ outerShape: 'none', barAngle: 225, innerShape: 'diamond', innerFill: 'dark' }) },
      { label: 'D', svg: renderDialFigure({ outerShape: 'none', barAngle: 0, innerShape: 'diamond', innerFill: 'dark' }) },
      { label: 'E', svg: renderDialFigure({ outerShape: 'none', barAngle: 135, innerShape: 'diamond', innerFill: 'dark' }) },
    ],
    answer: 1,
    explanation: {
      summary: '正解は (B) です。',
      steps: [
        '丸のついた棒の先端位置：12時(0°) → 1時半(45°) → 3時(90°) → 4時半(135°) と時計回りに45°ずつ回転。',
        'したがって5番目は6時(180°：先端の丸が下向き)。(D)は先端が上向きなので注意！',
        '中央のひし形の色：黒 → 白 → 黒 → 白 と交互なので5番目は黒。よって (B) が正解。',
      ],
      tip: '線の角度だけでなく「丸印（先端）がどちら側にあるか」まで必ず確認しましょう（0°と180°のひっかけ）。',
    },
  },
  {
    id: 'cab-pat-04',
    test: 'cab',
    section: '法則性',
    category: '図形の法則性',
    difficulty: 3,
    targetSec: 55,
    calculator: 'none',
    title: '2×2マス内の二重移動ルール',
    visualSvg: renderSequenceHtml([
      renderGrid2x2([g('circle', 'dark'), g('triangle', 'light'), null, null]),
      renderGrid2x2([null, g('circle', 'dark'), g('triangle', 'light'), null]),
      renderGrid2x2([null, null, null, g('circle', 'dark')].map((v, i) => (i === 0 ? g('triangle', 'light') : v))),
      renderGrid2x2([null, g('triangle', 'light'), g('circle', 'dark'), null]),
    ]),
    question: '●と△がそれぞれ独立した法則で移動している。5番目（？）の図形として正しいものを選べ。',
    options: [
      { label: 'A', svg: renderGrid2x2([g('circle', 'dark'), null, g('triangle', 'light'), null]) },
      { label: 'B', svg: renderGrid2x2([g('circle', 'dark'), g('triangle', 'light'), null, null]) },
      { label: 'C', svg: renderGrid2x2([g('circle', 'dark'), null, null, g('triangle', 'light')]) },
      { label: 'D', svg: renderGrid2x2([null, g('circle', 'dark'), g('triangle', 'light'), null]) },
      { label: 'E', svg: renderGrid2x2([g('triangle', 'light'), null, g('circle', 'dark'), null]) },
    ],
    answer: 0,
    explanation: {
      summary: '正解は (A) です。',
      steps: [
        '●（黒丸）の動き：左上 → 右上 → 右下 → 左下（時計回りに1マスずつ移動）。よって5番目は「左上」。',
        '△（白三角）の動き：右上 → 左下 → 左上 → 右上（右上→左下→左上→右上…の3マス循環、あるいは対角移動＋上移動）。',
        '確認：1番目(右上) → 2番目(左下) → 3番目(左上) → 4番目(右上) → したがって5番目は「左下」。',
        '●が左上・△が左下にある (A) が正解。',
      ],
      tip: '複数の記号がマス内を動く問題では、記号を1つだけ目で追って位置を確定させてから、残りの記号を追うと混乱しません。',
    },
  },
  {
    id: 'cab-pat-05',
    test: 'cab',
    section: '法則性',
    category: '図形の法則性',
    difficulty: 3,
    targetSec: 55,
    calculator: 'none',
    title: '回転角の増加（等差回転）と色周期',
    visualSvg: renderSequenceHtml([
      renderDialFigure({ outerShape: 'square', outerFill: 'light', pointerAngle: 0, pointerStyle: 'lobe' }),
      renderDialFigure({ outerShape: 'square', outerFill: 'light', pointerAngle: 45, pointerStyle: 'lobe' }),
      renderDialFigure({ outerShape: 'square', outerFill: 'light', pointerAngle: 135, pointerStyle: 'lobe' }),
      renderDialFigure({ outerShape: 'square', outerFill: 'light', pointerAngle: 270, pointerStyle: 'lobe' }),
    ]),
    question: '丸印のついた針の回転角がある規則で増えていくとき、<strong>5番目（？）</strong>の図形を選べ。',
    options: [
      { label: 'A', svg: renderDialFigure({ outerShape: 'square', outerFill: 'light', pointerAngle: 0, pointerStyle: 'lobe' }) },
      { label: 'B', svg: renderDialFigure({ outerShape: 'square', outerFill: 'light', pointerAngle: 45, pointerStyle: 'lobe' }) },
      { label: 'C', svg: renderDialFigure({ outerShape: 'square', outerFill: 'light', pointerAngle: 90, pointerStyle: 'lobe' }) },
      { label: 'D', svg: renderDialFigure({ outerShape: 'square', outerFill: 'light', pointerAngle: 135, pointerStyle: 'lobe' }) },
      { label: 'E', svg: renderDialFigure({ outerShape: 'square', outerFill: 'light', pointerAngle: 180, pointerStyle: 'lobe' }) },
    ],
    answer: 2,
    explanation: {
      summary: '正解は (C) です。',
      steps: [
        '針の角度（12時＝0°、時計回り）を数値で書き出す：0° → 45° → 135° → 270°。',
        '回転角の差を調べる：+45° → +90° → +135° と、毎回45°ずつ増えている！',
        'よって4番目→5番目は +180° 回転する。270° + 180° = 450° ≡ 90°（真右・3時の向き）。',
        'したがって (C) が正解。',
      ],
      tip: '一定角度の回転に見えないときは、角度を「+45°, +90°, +135°…」と45°刻みのステップ数（+1, +2, +3, +4）で数えましょう。',
    },
  },

  // ================= 命令表 (5問) =================
  {
    id: 'cab-cmd-01',
    test: 'cab',
    section: '命令表',
    category: '命令表（3要素列）',
    difficulty: 1,
    targetSec: 35,
    calculator: 'none',
    title: '左右逆順と白黒反転の2段階命令',
    visualSvg: renderCommandBoardHtml(
      renderRow3(cmd1Input),
      [
        { code: '①', label: '左右の並びを逆順にする' },
        { code: '②', label: 'すべての白黒を反転する' },
        { code: '③', label: '右へ1つ循環シフトする' },
      ],
      ['①', '②']
    ),
    question: '上の命令表に従い、元の図形に命令を左から順に実行した結果として正しい図形を選べ。',
    options: [
      { label: 'A', svg: renderRow3(cmd1Ans) },
      { label: 'B', svg: renderRow3(transformRow3(cmd1Input, 'reverse')) },
      { label: 'C', svg: renderRow3(transformRow3(cmd1Input, 'invertAll')) },
      { label: 'D', svg: renderRow3(applyPipe(cmd1Input, ['shiftR', 'invertAll'], transformRow3)) },
      { label: 'E', svg: renderRow3(applyPipe(cmd1Input, ['reverse', 'invertCenter'], transformRow3)) },
    ],
    answer: 0,
    explanation: {
      summary: '正解は (A) です。',
      steps: [
        '元の図形：[●, □, ▲]',
        '命令①（逆順）：[▲, □, ●]',
        '命令②（すべて白黒反転）：[△, ■, ○] → (A) と一致。',
      ],
      tip: '命令表は途中経過を頭の中で全部覚えず、「形の並び」と「白黒」を別々に追うと正確に処理できます。',
    },
  },
  {
    id: 'cab-cmd-02',
    test: 'cab',
    section: '命令表',
    category: '命令表（3要素列）',
    difficulty: 2,
    targetSec: 45,
    calculator: 'none',
    title: 'シフト・中央反転・左2つ入替の3段階命令',
    visualSvg: renderCommandBoardHtml(
      renderRow3(cmd2Input),
      [
        { code: 'A', label: '右へ1つ循環シフト（右端が左端へ）' },
        { code: 'B', label: '中央の図形だけ白黒を反転する' },
        { code: 'C', label: '左と中央の図形を入れ替える' },
      ],
      ['A', 'B', 'C']
    ),
    question: '元の図形に命令「A → B → C」を順に実行した最終結果として正しいものを選べ。',
    options: [
      { label: 'A', svg: renderRow3(applyPipe(cmd2Input, ['shiftR', 'swap01', 'invertCenter'], transformRow3)) },
      { label: 'B', svg: renderRow3(cmd2Ans) },
      { label: 'C', svg: renderRow3(applyPipe(cmd2Input, ['shiftL', 'invertCenter', 'swap01'], transformRow3)) },
      { label: 'D', svg: renderRow3(applyPipe(cmd2Input, ['shiftR', 'invertAll', 'swap01'], transformRow3)) },
      { label: 'E', svg: renderRow3(applyPipe(cmd2Input, ['shiftR', 'invertCenter'], transformRow3)) },
    ],
    answer: 1,
    explanation: {
      summary: '正解は (B) です。',
      steps: [
        '元の図形：[■, △, ●]',
        '命令A（右シフト）：[●, ■, △]',
        '命令B（中央だけ白黒反転）：[●, □, △]',
        '命令C（左と中央を入替）：[□, ●, △] → (B) と一致。',
      ],
      tip: '「中央だけ反転」のあとに「位置入替」が入る場合、順序が入れ替わると結果が変わる点に注意しましょう（(A)がひっかけ）。',
    },
  },
  {
    id: 'cab-cmd-03',
    test: 'cab',
    section: '命令表',
    category: '命令表（2×2グリッド）',
    difficulty: 2,
    targetSec: 45,
    calculator: 'none',
    title: '2×2マスの90°回転と白黒反転',
    visualSvg: renderCommandBoardHtml(
      renderGrid2x2(cmd3Input),
      [
        { code: 'R', label: '全体を時計回りに90°回転' },
        { code: 'H', label: '全体を左右に鏡映反転' },
        { code: 'I', label: 'すべての図形の白黒を反転' },
      ],
      ['R', 'I']
    ),
    question: '元の2×2図形に命令「R → I」を順に実行した最終結果として正しいものを選べ。',
    options: [
      { label: 'A', svg: renderGrid2x2(transformGrid2x2(cmd3Input, 'rotCW')) },
      { label: 'B', svg: renderGrid2x2(applyPipe(cmd3Input, ['rotCCW', 'invert'], transformGrid2x2)) },
      { label: 'C', svg: renderGrid2x2(cmd3Ans) },
      { label: 'D', svg: renderGrid2x2(applyPipe(cmd3Input, ['flipH', 'invert'], transformGrid2x2)) },
      { label: 'E', svg: renderGrid2x2(applyPipe(cmd3Input, ['rot180', 'invert'], transformGrid2x2)) },
    ],
    answer: 2,
    explanation: {
      summary: '正解は (C) です。',
      steps: [
        '元の配置：左上●、右上□、左下▲、右下（空）。',
        '命令R（時計回り90°回転）：左上▲、右上●、左下（空）、右下□。',
        '命令I（白黒反転）：左上△、右上○、左下（空）、右下■ → (C) と一致。',
      ],
      tip: '空白マスがどこへ移るか（右下 → 左下）を最初に確認するだけで、選択肢の大半を一瞬で消去できます。',
    },
  },
  {
    id: 'cab-cmd-04',
    test: 'cab',
    section: '命令表',
    category: '命令表（2×2グリッド）',
    difficulty: 3,
    targetSec: 55,
    calculator: 'none',
    title: '鏡映・回転・色反転の3段階変換',
    visualSvg: renderCommandBoardHtml(
      renderGrid2x2(cmd4Input),
      [
        { code: 'H', label: '左右に鏡映反転' },
        { code: 'R', label: '時計回りに90°回転' },
        { code: 'I', label: 'すべての白黒を反転' },
      ],
      ['H', 'R', 'I']
    ),
    question: '元の2×2図形に命令「H → R → I」を順に実行した結果を選べ。',
    options: [
      { label: 'A', svg: renderGrid2x2(applyPipe(cmd4Input, ['rotCW', 'flipH', 'invert'], transformGrid2x2)) },
      { label: 'B', svg: renderGrid2x2(applyPipe(cmd4Input, ['rot180', 'invert'], transformGrid2x2)) },
      { label: 'C', svg: renderGrid2x2(applyPipe(cmd4Input, ['flipH', 'rotCW'], transformGrid2x2)) },
      { label: 'D', svg: renderGrid2x2(cmd4Ans) },
      { label: 'E', svg: renderGrid2x2(applyPipe(cmd4Input, ['flipV', 'invert'], transformGrid2x2)) },
    ],
    answer: 3,
    explanation: {
      summary: '正解は (D) です。',
      steps: [
        '元の配置：左上▲、右上（空）、左下○、右下◆。',
        '① H（左右反転）：左上（空）、右上▲、左下◆、右下○。',
        '② R（時計回り90°回転）：左上◆、右上（空）、左下○、右下▲。',
        '③ I（白黒反転）：左上◇、右上（空）、左下●、右下△ → (D) と一致。',
      ],
      tip: '空白マスを追うと：右上 → (H)左上 → (R)右上。さらに▲だけ追うと：左上 → (H)右上 → (R)右下 → (I)右下△。2点だけで確定します。',
    },
  },
  {
    id: 'cab-cmd-05',
    test: 'cab',
    section: '命令表',
    category: '命令表（複合4段階）',
    difficulty: 3,
    targetSec: 60,
    calculator: 'none',
    title: 'サイズ変更を含む4命令の連続実行',
    visualSvg: renderCommandBoardHtml(
      renderRow3(cmd5Input),
      [
        { code: '1', label: '左へ1つ循環シフト（左端が右端へ）' },
        { code: '2', label: 'すべての大きさを反転（大⇔小）' },
        { code: '3', label: '両端（左と右）の白黒を反転' },
        { code: '4', label: '左右の並びを逆順にする' },
      ],
      ['1', '2', '3', '4']
    ),
    question: '元の図形に命令「1 → 2 → 3 → 4」を順に実行した最終結果を選べ。',
    options: [
      { label: 'A', svg: renderRow3(applyPipe(cmd5Input, ['shiftL', 'toggleSize', 'invertCenter', 'reverse'], transformRow3)) },
      { label: 'B', svg: renderRow3(applyPipe(cmd5Input, ['shiftR', 'toggleSize', 'invertEnds', 'reverse'], transformRow3)) },
      { label: 'C', svg: renderRow3(cmd5Ans) },
      { label: 'D', svg: renderRow3(applyPipe(cmd5Input, ['shiftL', 'invertEnds', 'reverse'], transformRow3)) },
      { label: 'E', svg: renderRow3(applyPipe(cmd5Input, ['shiftL', 'toggleSize', 'invertEnds'], transformRow3)) },
    ],
    answer: 2,
    explanation: {
      summary: '正解は (C) です。',
      steps: [
        '元の図形：[大○, 大▲, 大■]',
        '① 左シフト：[大▲, 大■, 大○]',
        '② 大きさ反転：[小▲, 小■, 小○]',
        '③ 両端の白黒反転：[小△, 小■, 小●]',
        '④ 逆順：[小●, 小■, 小△] → (C) と一致。',
      ],
      tip: 'サイズ反転(2)は全体に効くので「すべて小になる」と即判別でき、逆順(4)は両端を入れ替えても両端のままなので色処理が追いやすいです。',
    },
  },

  // ================= 暗号 (5問) =================
  {
    id: 'cab-cip-01',
    test: 'cab',
    section: '暗号',
    category: '暗号解読（基礎）',
    difficulty: 1,
    targetSec: 40,
    calculator: 'none',
    title: '2種類の図形変換記号の解読',
    visualSvg: renderCipherBoardHtml(
      [
        {
          inputSvg: renderRow3(cip1Ex1In, 110, 48),
          codes: ['★'],
          outputSvg: renderRow3(transformRow3(cip1Ex1In, 'invertAll'), 110, 48),
        },
        {
          inputSvg: renderRow3(cip1Ex2In, 110, 48),
          codes: ['▲'],
          outputSvg: renderRow3(transformRow3(cip1Ex2In, 'reverse'), 110, 48),
        },
      ],
      renderRow3(cip1TgtIn, 110, 48),
      ['★', '▲']
    ),
    question: '例1・例2から記号「★」「▲」の意味を読み取り、問題の図形に「★ ▲」を順に適用した結果を選べ。',
    options: [
      { label: 'A', svg: renderRow3(transformRow3(cip1TgtIn, 'invertAll')) },
      { label: 'B', svg: renderRow3(cip1Ans) },
      { label: 'C', svg: renderRow3(transformRow3(cip1TgtIn, 'reverse')) },
      { label: 'D', svg: renderRow3(applyPipe(cip1TgtIn, ['invertCenter', 'reverse'], transformRow3)) },
      { label: 'E', svg: renderRow3(applyPipe(cip1TgtIn, ['invertAll', 'shiftR'], transformRow3)) },
    ],
    answer: 1,
    explanation: {
      summary: '正解は (B) です。',
      steps: [
        '例1より「★」＝すべての図形の白黒を反転する。',
        '例2より「▲」＝左右の並びを逆順にする。',
        '問題の図形 [■, ○, ▲] に ★ を適用 → [□, ●, △]。',
        'さらに ▲ を適用（逆順） → [△, ●, □] → (B) と一致。',
      ],
      tip: 'CAB暗号はまず1記号だけの例からルールを確定し、複数記号の例へ連鎖的に適用して解読します。',
    },
  },
  {
    id: 'cab-cip-02',
    test: 'cab',
    section: '暗号',
    category: '暗号解読（標準）',
    difficulty: 2,
    targetSec: 55,
    calculator: 'none',
    title: '3種類の記号（シフト・部分反転・サイズ）解読',
    visualSvg: renderCipherBoardHtml(
      [
        {
          inputSvg: renderRow3(cip2Ex1In, 110, 48),
          codes: ['◆'],
          outputSvg: renderRow3(transformRow3(cip2Ex1In, 'shiftR'), 110, 48),
        },
        {
          inputSvg: renderRow3(cip2Ex2In, 110, 48),
          codes: ['◆', '●'],
          outputSvg: renderRow3(applyPipe(cip2Ex2In, ['shiftR', 'invertCenter'], transformRow3), 110, 48),
        },
        {
          inputSvg: renderRow3(cip2Ex3In, 110, 48),
          codes: ['＋'],
          outputSvg: renderRow3(transformRow3(cip2Ex3In, 'toggleSize'), 110, 48),
        },
      ],
      renderRow3(cip2TgtIn, 110, 48),
      ['◆', '●', '＋']
    ),
    question: '例1〜例3から各記号の意味を解読し、問題の図形に「◆ ● ＋」を順に適用した結果を選べ。',
    options: [
      { label: 'A', svg: renderRow3(applyPipe(cip2TgtIn, ['shiftR', 'invertAll', 'toggleSize'], transformRow3)) },
      { label: 'B', svg: renderRow3(applyPipe(cip2TgtIn, ['shiftL', 'invertCenter', 'toggleSize'], transformRow3)) },
      { label: 'C', svg: renderRow3(cip2Ans) },
      { label: 'D', svg: renderRow3(applyPipe(cip2TgtIn, ['shiftR', 'invertCenter'], transformRow3)) },
      { label: 'E', svg: renderRow3(applyPipe(cip2TgtIn, ['reverse', 'invertCenter', 'toggleSize'], transformRow3)) },
    ],
    answer: 2,
    explanation: {
      summary: '正解は (C) です。',
      steps: [
        '例1より「◆」＝右へ1つ循環シフト。',
        '例2で先に ◆ を適用すると [●, ■, △] になる。結果 [●, □, △] と比べると中央だけ白黒が変わっているため「●」＝中央のみ白黒反転。',
        '例3より「＋」＝すべてのサイズを反転（大→小）。',
        '問題の [大△, 大●, 大■] → (◆)[大■, 大△, 大●] → (●)[大■, 大▲, 大●] → (＋)[小■, 小▲, 小●] → (C) が正解。',
      ],
      tip: '2記号の例（例2）は、すでに分かった1つ目の記号を手で適用した中間状態と最終結果を見比べると2つ目の意味が一目瞭然です。',
    },
  },
  {
    id: 'cab-cip-03',
    test: 'cab',
    section: '暗号',
    category: '暗号解読（2×2図形）',
    difficulty: 2,
    targetSec: 55,
    calculator: 'none',
    title: '2×2マス変換の暗号解読',
    visualSvg: renderCipherBoardHtml(
      [
        {
          inputSvg: renderGrid2x2(cip3Ex1In, 64),
          codes: ['☆'],
          outputSvg: renderGrid2x2(transformGrid2x2(cip3Ex1In, 'rotCW'), 64),
        },
        {
          inputSvg: renderGrid2x2(cip3Ex2In, 64),
          codes: ['▼'],
          outputSvg: renderGrid2x2(transformGrid2x2(cip3Ex2In, 'flipH'), 64),
        },
        {
          inputSvg: renderGrid2x2(cip3Ex3In, 64),
          codes: ['◎'],
          outputSvg: renderGrid2x2(transformGrid2x2(cip3Ex3In, 'invert'), 64),
        },
      ],
      renderGrid2x2(cip3TgtIn, 64),
      ['☆', '◎', '▼']
    ),
    question: '例1〜例3から記号の意味を解読し、問題の2×2図形に「☆ ◎ ▼」を順に適用した結果を選べ。',
    options: [
      { label: 'A', svg: renderGrid2x2(applyPipe(cip3TgtIn, ['rotCW', 'invert'], transformGrid2x2)) },
      { label: 'B', svg: renderGrid2x2(applyPipe(cip3TgtIn, ['rotCCW', 'invert'], transformGrid2x2)) },
      { label: 'C', svg: renderGrid2x2(applyPipe(cip3TgtIn, ['flipH', 'invert', 'rotCW'], transformGrid2x2)) },
      { label: 'D', svg: renderGrid2x2(cip3Ans) },
      { label: 'E', svg: renderGrid2x2(applyPipe(cip3TgtIn, ['rotCW', 'flipH'], transformGrid2x2)) },
    ],
    answer: 3,
    explanation: {
      summary: '正解は (D) です。',
      steps: [
        '例1「☆」＝時計回りに90°回転。例2「▼」＝左右鏡映反転。例3「◎」＝白黒反転。',
        '元の図形：左上▲、右上○、左下■、右下（空）。',
        '① ☆（時計回り90°）：左上■、右上▲、左下（空）、右下○。',
        '② ◎（白黒反転）：左上□、右上△、左下（空）、右下●。',
        '③ ▼（左右反転）：左上△、右上□、左下●、右下（空） → (D) と一致。',
      ],
      tip: '空白マスの移動だけ追うと：右下 → (☆)左下 → (◎)左下 → (▼)右下。色が反転していることを確認すれば (D) に絞れます。',
    },
  },
  {
    id: 'cab-cip-04',
    test: 'cab',
    section: '暗号',
    category: '暗号解読（発展）',
    difficulty: 3,
    targetSec: 65,
    calculator: 'none',
    title: '複合例から連鎖的に3記号を解読',
    visualSvg: renderCipherBoardHtml(
      [
        {
          inputSvg: renderRow3(cip4Ex1In, 110, 48),
          codes: ['α'],
          outputSvg: renderRow3(transformRow3(cip4Ex1In, 'swap01'), 110, 48),
        },
        {
          inputSvg: renderRow3(cip4Ex2In, 110, 48),
          codes: ['α', 'β'],
          outputSvg: renderRow3(applyPipe(cip4Ex2In, ['swap01', 'invertEnds'], transformRow3), 110, 48),
        },
        {
          inputSvg: renderRow3(cip4Ex3In, 110, 48),
          codes: ['β', 'γ'],
          outputSvg: renderRow3(applyPipe(cip4Ex3In, ['invertEnds', 'shiftL'], transformRow3), 110, 48),
        },
      ],
      renderRow3(cip4TgtIn, 110, 48),
      ['γ', 'α', 'β']
    ),
    question: '例1〜例3から α・β・γ の意味を順に解読し、問題の図形に「γ α β」を適用した結果を選べ。',
    options: [
      { label: 'A', svg: renderRow3(cip4Ans) },
      { label: 'B', svg: renderRow3(applyPipe(cip4TgtIn, ['shiftR', 'swap01', 'invertEnds'], transformRow3)) },
      { label: 'C', svg: renderRow3(applyPipe(cip4TgtIn, ['shiftL', 'swap12', 'invertEnds'], transformRow3)) },
      { label: 'D', svg: renderRow3(applyPipe(cip4TgtIn, ['shiftL', 'swap01', 'invertAll'], transformRow3)) },
      { label: 'E', svg: renderRow3(applyPipe(cip4TgtIn, ['shiftL', 'swap01', 'invertCenter'], transformRow3)) },
    ],
    answer: 0,
    explanation: {
      summary: '正解は (A) です。',
      steps: [
        '例1より α ＝ 左と中央を入れ替える。',
        '例2で [■, ○, △] に α を適用すると [○, ■, △]。出力 [●, ■, ▲] と比較すると両端の白黒が反転 → β ＝ 両端の白黒反転。',
        '例3で [●, ■, △] に β を適用すると [○, ■, ▲]。出力 [■, ▲, ○] と比較すると左に1つ循環シフト → γ ＝ 左シフト。',
        '問題 [□, ▲, ●] → (γ)[▲, ●, □] → (α)[●, ▲, □] → (β)[○, ▲, ■] → (A) と一致。',
      ],
      tip: 'α → β → γ と1つずつドミノ倒しのように解読していくのがCAB暗号の高難度パターンです。',
    },
  },
  {
    id: 'cab-cip-05',
    test: 'cab',
    section: '暗号',
    category: '暗号逆算（記号特定）',
    difficulty: 3,
    targetSec: 60,
    calculator: 'none',
    title: '変換前後の図形から暗号記号を逆算',
    visualSvg: renderCipherBoardHtml(
      [
        {
          inputSvg: renderRow3(cip5Ex1In, 110, 48),
          codes: ['◇'],
          outputSvg: renderRow3(transformRow3(cip5Ex1In, 'reverse'), 110, 48),
        },
        {
          inputSvg: renderRow3(cip5Ex2In, 110, 48),
          codes: ['▽'],
          outputSvg: renderRow3(transformRow3(cip5Ex2In, 'invertAll'), 110, 48),
        },
        {
          inputSvg: renderRow3(cip5Ex3In, 110, 48),
          codes: ['■'],
          outputSvg: renderRow3(transformRow3(cip5Ex3In, 'cycleShape'), 110, 48),
        },
        {
          inputSvg: renderRow3(cip5TgtIn, 110, 48),
          codes: ['？'],
          outputSvg: renderRow3(cip5TgtOut, 110, 48),
        },
      ],
      null,
      []
    ),
    question:
      '例1〜例3から記号「◇」「▽」「■」のルールを読み取り、例4（記号が「？」の変換）に当てはまる記号の組合せを選べ。',
    options: ['◇ のみ', '◇ ▽', '◇ ■', '▽ ■', '◇ ▽ ■'],
    answer: 2,
    explanation: {
      summary: '正解は (C) ◇ ■ です。',
      steps: [
        '例1より「◇」＝左右の並びを逆順にする。',
        '例2より「▽」＝すべての白黒を反転する。',
        '例3より「■」＝形を1段階変化させる（○→□、□→△、△→○）。',
        '例4の入力 [○, ▲, ■] と出力 [▲, ●, □] を比較する：',
        '・白黒のパターンは [白, 黒, 黒] → [黒, 黒, 白] で逆順になっており色反転（▽）は使われていない。',
        '・元の並びを逆順（◇）にすると [■, ▲, ○]、さらに形を1段階進める（■）と [▲, ●, □] で完全一致！よって「◇ ■」。',
      ],
      tip: '入力と出力で「白と黒の個数が同じか、入れ替わっているか」を見るだけで白黒反転（▽）の有無を一瞬で判定できます。',
    },
  },
];
