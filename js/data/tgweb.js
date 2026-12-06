/**
 * data/tgweb.js
 * TG-WEB対策 独自オリジナル練習問題（従来型：暗号・展開図SVG・判断推理・言語／新型：高速計数 計22問）
 * すべての設問・図形・文章・解説は本サイトのために完全新規作成されています。
 */

import { renderCubeNet, renderIsoCube } from '../svg-helpers.js';

export const tgwebQuestions = [
  // ================= 計数（従来型）：展開図・空間図形 (4問) =================
  {
    id: 'tg-cube-01',
    test: 'tgweb',
    section: '計数',
    category: '展開図（従来型）',
    difficulty: 2,
    targetSec: 90,
    calculator: 'none',
    title: '十字型展開図の対面と隣接位置',
    visualSvg: `<div class="visual-center">${renderCubeNet([
      { col: 1, row: 0, pattern: 'dot' },
      { col: 0, row: 1, pattern: 'cross' },
      { col: 1, row: 1, pattern: 'ring' },
      { col: 2, row: 1, pattern: 'stripeV' },
      { col: 3, row: 1, pattern: 'plus' },
      { col: 1, row: 2, pattern: 'triTL' },
    ])}</div>`,
    question:
      '上の展開図を、模様が描かれた面が<strong>外側</strong>になるように組み立てたとき、できあがる立方体として正しいものはどれか。',
    options: [
      {
        label: 'A',
        svg: renderIsoCube(
          { pattern: 'dot' },
          { pattern: 'triTL' },
          { pattern: 'ring' }
        ),
      },
      {
        label: 'B',
        svg: renderIsoCube(
          { pattern: 'dot' },
          { pattern: 'cross' },
          { pattern: 'stripeV' }
        ),
      },
      {
        label: 'C',
        svg: renderIsoCube(
          { pattern: 'dot' },
          { pattern: 'ring' },
          { pattern: 'stripeV' }
        ),
      },
      {
        label: 'D',
        svg: renderIsoCube(
          { pattern: 'dot' },
          { pattern: 'stripeV' },
          { pattern: 'ring' }
        ),
      },
      {
        label: 'E',
        svg: renderIsoCube(
          { pattern: 'dot' },
          { pattern: 'ring' },
          { pattern: 'plus' }
        ),
      },
    ],
    answer: 2,
    explanation: {
      summary: '正解は (C) です。',
      steps: [
        'まず向かい合う面（対面）のペアを特定する（1つ飛ばしの関係）：●↔黒三角、×↔縦帯、○↔＋。',
        '対面同士が同時に見えている選択肢を消去：(A) ●と黒三角、(B) ×と縦帯、(E) ○と＋ はすべて不可。',
        '残る (C) と (D) は配置の向き（時計回り・反時計回り）を確認する。',
        '展開図を模様が外側になるよう奥へ折り曲げると、●を上面・○を左前面に置いたとき、右前面には縦帯が来て、縦帯の帯線は○との境界辺に平行（縦方向）になる。よって (C) が正しい。',
      ],
      tip: '展開図問題は「①対面ペアで即座に消去 → ②残った候補の3面の時計回り順序と模様の向きを確認」の2段階で解くとミスが激減します。',
    },
  },
  {
    id: 'tg-cube-02',
    test: 'tgweb',
    section: '計数',
    category: '展開図（従来型）',
    difficulty: 3,
    targetSec: 100,
    calculator: 'none',
    title: '矢印・半黒・対角線の向きの一致',
    visualSvg: `<div class="visual-center">${renderCubeNet([
      { col: 1, row: 0, pattern: 'arrowRight' },
      { col: 0, row: 1, pattern: 'blank' },
      { col: 1, row: 1, pattern: 'halfTop' },
      { col: 2, row: 1, pattern: 'diagTLBR' },
      { col: 3, row: 1, pattern: 'dot' },
      { col: 1, row: 2, pattern: 'cross' },
    ])}</div>`,
    question:
      '上の展開図を、模様が<strong>外側</strong>になるように組み立てたとき、矢印・黒塗り・対角線の向きがすべて正しく一致する立方体はどれか。',
    options: [
      {
        label: 'A',
        svg: renderIsoCube(
          { pattern: 'arrowDown' },
          { pattern: 'halfTop' },
          { pattern: 'diagTLBR' }
        ),
      },
      {
        label: 'B',
        svg: renderIsoCube(
          { pattern: 'arrowRight' },
          { pattern: 'halfBottom' },
          { pattern: 'diagTLBR' }
        ),
      },
      {
        label: 'C',
        svg: renderIsoCube(
          { pattern: 'arrowRight' },
          { pattern: 'halfTop' },
          { pattern: 'diagBLTR' }
        ),
      },
      {
        label: 'D',
        svg: renderIsoCube(
          { pattern: 'arrowRight' },
          { pattern: 'halfTop' },
          { pattern: 'diagTLBR' }
        ),
      },
      {
        label: 'E',
        svg: renderIsoCube(
          { pattern: 'arrowLeft' },
          { pattern: 'halfRight' },
          { pattern: 'diagTLBR' }
        ),
      },
    ],
    answer: 3,
    explanation: {
      summary: '正解は (D) です。',
      steps: [
        '3面（上面：矢印、左面：半黒、右面：対角線）が1つの頂点で集まる位置関係に注目する。',
        '① 左面（半黒）：黒い半分が「上面（矢印の面）」に接している必要がある → (B)(E)を消去。',
        '② 上面（矢印）：展開図で右辺（対角線の面と貼り合わさる辺）に向かって矢印の先端が向いている → (A)は左面方向を向いているため消去。',
        '③ 右面（対角線）：3面が交わる中央の頂点から右下の頂点へ向かって線が伸びている → (C)は中央頂点を通らないため消去。',
        'すべての向きが一致する (D) が正解。',
      ],
      tip: '模様の向き問題は「3面が交わる中央の頂点に、線や黒塗りが触れているか・矢印がどの辺を指しているか」を1点ずつ照合しましょう。',
    },
  },
  {
    id: 'tg-cube-03',
    test: 'tgweb',
    section: '計数',
    category: '展開図（従来型）',
    difficulty: 2,
    targetSec: 75,
    calculator: 'none',
    title: '階段型展開図の対面特定',
    visualSvg: `<div class="visual-center">${renderCubeNet([
      { col: 0, row: 0, pattern: 'A' },
      { col: 1, row: 0, pattern: 'B' },
      { col: 1, row: 1, pattern: 'C' },
      { col: 2, row: 1, pattern: 'D' },
      { col: 2, row: 2, pattern: 'E' },
      { col: 3, row: 2, pattern: 'F' },
    ])}</div>`,
    question:
      '上の階段型の展開図を組み立てて立方体をつくるとき、「面Bの対面」と「面Aの対面」の組合せとして正しいものはどれか。',
    options: [
      'Bの対面：D ／ Aの対面：E',
      'Bの対面：E ／ Aの対面：D',
      'Bの対面：E ／ Aの対面：F',
      'Bの対面：F ／ Aの対面：D',
      'Bの対面：D ／ Aの対面：F',
    ],
    answer: 1,
    explanation: {
      summary: '正解は (B) Bの対面：E ／ Aの対面：D です。',
      steps: [
        'Cを正面（手前）に固定して各面を奥へ90°ずつ折るイメージを作る。',
        '・BはCの上にあるので「上面」、DはCの右にあるので「右面」。',
        '・AはBの左辺から下へ折れるので「左面」→ 右面Dの対面はA。',
        '・EはDの下辺から奥へ折れるので「底面」→ 上面Bの対面はE。',
        '・FはEの右辺から立ち上がるので「背面」→ 正面Cの対面はF。',
      ],
      tip: '階段型（Z字が連続する形）では「Z字の両端が対面になる（A↔D、B↔E、C↔F）」という法則を覚えておくと瞬殺できます。',
    },
  },
  {
    id: 'tg-cube-04',
    test: 'tgweb',
    section: '計数',
    category: '展開図（従来型）',
    difficulty: 3,
    targetSec: 105,
    calculator: 'none',
    title: 'T字型展開図における面の回転向き',
    visualSvg: `<div class="visual-center">${renderCubeNet([
      { col: 0, row: 0, pattern: 'cross' },
      { col: 1, row: 0, pattern: 'dot' },
      { col: 2, row: 0, pattern: 'arrowRight' },
      { col: 1, row: 1, pattern: 'ring' },
      { col: 1, row: 2, pattern: 'plus' },
      { col: 1, row: 3, pattern: 'stripeV' },
    ])}</div>`,
    question:
      '上のT字型展開図を、模様が<strong>外側</strong>になるように組み立てたとき、●・○・矢印の3面が見えている正しい立方体はどれか。',
    options: [
      {
        label: 'A',
        svg: renderIsoCube(
          { pattern: 'dot' },
          { pattern: 'ring' },
          { pattern: 'arrowRight' }
        ),
      },
      {
        label: 'B',
        svg: renderIsoCube(
          { pattern: 'dot' },
          { pattern: 'ring' },
          { pattern: 'arrowDown' }
        ),
      },
      {
        label: 'C',
        svg: renderIsoCube(
          { pattern: 'dot' },
          { pattern: 'ring' },
          { pattern: 'arrowUp' }
        ),
      },
      {
        label: 'D',
        svg: renderIsoCube(
          { pattern: 'dot' },
          { pattern: 'ring' },
          { pattern: 'arrowLeft' }
        ),
      },
      {
        label: 'E',
        svg: renderIsoCube(
          { pattern: 'dot' },
          { pattern: 'arrowDown' },
          { pattern: 'ring' }
        ),
      },
    ],
    answer: 1,
    explanation: {
      summary: '正解は (B) です。',
      steps: [
        '○を左前面、●を上面に固定して組み立てる。',
        '展開図で矢印の面は●の右辺につながっているため、奥へ90°折ると右前面に収まる（よって左右が逆の (E) は不可）。',
        '展開図上で、矢印の先端は●の面から「遠ざかる方向（外側）」を向いている。',
        'したがって右前面に折り下げたとき、矢印は上面（●）から遠ざかる「真下向き」になる。よって (B) が正解。',
      ],
      tip: '「ある面から遠ざかる向きの矢印」は90°折り曲げても「その面との境界辺から遠ざかる向き（＝下向き）」に保たれる',
    },
  },

  // ================= 計数（従来型）：暗号解読・規則性 (5問) =================
  {
    id: 'tg-cip-01',
    test: 'tgweb',
    section: '計数',
    category: '暗号解読（従来型）',
    difficulty: 3,
    targetSec: 90,
    calculator: 'none',
    title: '五十音座標の転置暗号',
    question:
      'ある規則に従って、ひらがなを2桁の数字の並びへ変換したところ、次のようになった。<br><br>・かき → <strong>12-22</strong><br>・うみ → <strong>31-27</strong><br>・てら → <strong>44-19</strong><br><br>同じ規則で <strong>「54-42-21」</strong> を元のひらがな3文字に戻したものはどれか。',
    options: ['とけい', 'こころ', 'さかな', 'ほたる', 'めがね'],
    answer: 0,
    explanation: {
      summary: '正解は (A) とけい です。',
      steps: [
        '五十音表の「行（あ=1, か=2, さ=3, た=4, な=5, は=6, ま=7, や=8, ら=9, わ=10）」と「段（あ=1, い=2, う=3, え=4, お=5）」を当てはめてみる。',
        '「う(1行3段)→31」「み(7行2段)→27」「ら(9行1段)→19」より、【十の位＝段、一の位＝行】と判明する。',
        '「54」：5段（お段）・4行（た行）＝ と',
        '「42」：4段（え段）・2行（か行）＝ け',
        '「21」：2段（い段）・1行（あ行）＝ い',
        'したがって「とけい」。',
      ],
      tip: '数字が1〜5と1〜9（または10）の組み合わせで現れたら、まず五十音表の「行×段（順または逆）」を疑う',
    },
  },
  {
    id: 'tg-cip-02',
    test: 'tgweb',
    section: '計数',
    category: '暗号解読（従来型）',
    difficulty: 2,
    targetSec: 60,
    calculator: 'none',
    title: '未知の記号演算ルール',
    question:
      '記号「◇」はある一定の計算規則を表している。次の4つの式がすべて成り立つとき、<strong>7 ◇ 5</strong> の値はいくつか。<br><br>・3 ◇ 2 ＝ 11<br>・4 ◇ 3 ＝ 19<br>・5 ◇ 4 ＝ 29<br>・6 ◇ 1 ＝ 37',
    options: ['42', '48', '52', '54', '58'],
    answer: 3,
    explanation: {
      summary: '正解は (D) 54 です。',
      steps: [
        '左の数を2乗した値と結果を比較する：',
        '・3² = 9 → 9 + 2 = 11',
        '・4² = 16 → 16 + 3 = 19',
        '・5² = 25 → 25 + 4 = 29',
        '・6² = 36 → 36 + 1 = 37',
        'よって規則は「a ◇ b = a² + b」。7 ◇ 5 = 7² + 5 = 49 + 5 = 54。',
      ],
      tip: '結果の増え方が左の数に対して急に大きくなるときは、2乗（a²）や積（a×b）を最初に試す',
    },
  },
  {
    id: 'tg-cip-03',
    test: 'tgweb',
    section: '計数',
    category: '暗号解読（従来型）',
    difficulty: 2,
    targetSec: 60,
    calculator: 'none',
    title: '4連ランプの2進数暗号',
    question:
      '横一列に並んだ4つのランプの点灯（●）と消灯（○）の組合せで整数を表す装置がある。次の対応関係が成り立つとき、<strong>「● ● ○ ●」</strong> が表す整数はいくつか。<br><br>・○ ● ○ ● ＝ 5<br>・○ ● ● ○ ＝ 6<br>・● ○ ○ ● ＝ 9',
    options: ['11', '12', '13', '14', '15'],
    answer: 2,
    explanation: {
      summary: '正解は (C) 13 です。',
      steps: [
        '2つの記号（●と○）だけで数値を作っているため2進数を検証する。',
        '左から桁の重みを「8, 4, 2, 1」とすると：',
        '・○●○● = 0+4+0+1 = 5（一致）',
        '・○●●○ = 0+4+2+0 = 6（一致）',
        '・●○○● = 8+0+0+1 = 9（一致）',
        'よって ●●○● = 8 + 4 + 0 + 1 = 13。',
      ],
      tip: '2種類の記号が一定個数並ぶ暗号は、2進数（左から 8,4,2,1 または逆順 1,2,4,8）のチェックが最優先',
    },
  },
  {
    id: 'tg-cip-04',
    test: 'tgweb',
    section: '計数',
    category: '暗号解読（従来型）',
    difficulty: 2,
    targetSec: 50,
    calculator: 'none',
    title: '階差数列の次項予測',
    question:
      'ある規則に従って並んでいる次の数列において、【 ？ 】に入る数値を求めよ。<br><br><strong class="math-expr">2,　5,　11,　20,　32,　【 ？ 】</strong>',
    options: ['44', '45', '47', '48', '50'],
    answer: 2,
    explanation: {
      summary: '正解は (C) 47 です。',
      steps: [
        '隣り合う項の差（階差）をとる：',
        '・5 − 2 = +3',
        '・11 − 5 = +6',
        '・20 − 11 = +9',
        '・32 − 20 = +12',
        '差が3ずつ増えているので、次の差は +15。よって 32 + 15 = 47。',
      ],
      tip: '数列問題は「①隣との差 → ②隣との比 → ③1つ飛ばしの2重数列」の順で点検すると大半の規則を見抜ける',
    },
  },
  {
    id: 'tg-cip-05',
    test: 'tgweb',
    section: '計数',
    category: '暗号解読（従来型）',
    difficulty: 3,
    targetSec: 80,
    calculator: 'none',
    title: '文字反転＋シフトの複合暗号',
    question:
      'ある暗号規則によって英単語を変換したところ、次の3つの例が得られた。<br><br>・B A D → <strong>E B C</strong><br>・C A T → <strong>U B D</strong><br>・M A P → <strong>Q B N</strong><br><br>同じ規則で <strong>「S U N」</strong> を暗号化したものはどれか。',
    options: ['T V O', 'O V T', 'N U S', 'M T R', 'O T V'],
    answer: 1,
    explanation: {
      summary: '正解は (B) O V T です。',
      steps: [
        '3例とも真ん中の「A」が「B」（+1文字）に変わっている点に注目する。',
        '両端の文字を見ると、BAD の右端 D(+1)=E が左端へ、左端 B(+1)=C が右端へ移っている。',
        'すなわち規則は「①文字の並びを逆順にし、②各文字をアルファベットで1つ次へ進める」。',
        '検算：CAT → 逆順 TAC → +1 で UBD。MAP → 逆順 PAM → +1 で QBN（すべて一致）。',
        'SUN → 逆順 NUS → +1 で OVT。',
      ],
      tip: '位置が変わらない「真ん中の文字」や共通文字（ここではA→B）に注目すると、シフト量と並べ替えを分離して発見できる',
    },
  },

  // ================= 計数（従来型）：判断推理・場合の数 (6問) =================
  {
    id: 'tg-log-01',
    test: 'tgweb',
    section: '計数',
    category: '判断推理（従来型）',
    difficulty: 3,
    targetSec: 90,
    calculator: 'none',
    title: '真偽推理（嘘つきは犯人1人）',
    question:
      'A、B、C、Dの4人のうち、倉庫の鍵を持ち出した犯人がちょうど1人いる。<strong>犯人1人だけが嘘をつき、他の3人は本当のことを言っている</strong>とき、犯人は誰か。<br><br>・A「犯人はBではない」<br>・B「犯人はCだ」<br>・C「犯人はDだ」<br>・D「Cの言っていることは嘘だ」',
    options: ['A', 'B', 'C', 'D', 'この情報だけでは特定できない'],
    answer: 2,
    explanation: {
      summary: '正解は (C) C です。',
      steps: [
        'C「犯人はDだ」とD「Cは嘘だ（＝犯人はDではない）」は互いに矛盾するため、CとDのうち必ずちょうど1人が嘘つき（＝犯人）である。',
        'したがってAとBは必ず本当のことを言っている。',
        'Bの発言「犯人はCだ」が真実なので、犯人は C と確定する。',
        '検算（犯人＝C）：A(真)・B(真)・C(偽：Dではない)・D(真：Cは嘘) → 犯人Cだけが嘘をついており完全一致。',
      ],
      tip: '真偽問題では「互いに真っ向から矛盾する2人の発言（CとD）」を見つけると、嘘つきがその2人の中にいると絞れる',
    },
  },
  {
    id: 'tg-log-02',
    test: 'tgweb',
    section: '計数',
    category: '判断推理（従来型）',
    difficulty: 3,
    targetSec: 95,
    calculator: 'none',
    title: '円卓の座席配置推理',
    question:
      'A〜Fの6人が円形のテーブルを囲んで等間隔に座っている。次の①〜④がすべて成り立つとき、<strong>Aの真向かい</strong>に座っているのは誰か。<br><br>① BはAのすぐ右隣に座っている。<br>② CはBの真向かいに座っている。<br>③ DはCのすぐ右隣に座っている。<br>④ EはBと隣り合っている。',
    options: ['B', 'C', 'D', 'E', 'F'],
    answer: 4,
    explanation: {
      summary: '正解は (E) F です。',
      steps: [
        '円卓に6席（番号0〜5、テーブル中央を向いて右隣へ進む順に配置）を描く。',
        'Aを席0とおくと、①よりBは右隣の席1。',
        '②よりCはB(席1)の真向かいなので席4。',
        '③よりDはC(席4)の右隣なので席5。',
        '残る空席は席2と席3（Aの真向かい）。④よりEはB(席1)の隣なので席2に確定する。',
        'よって残ったFが席3に入り、A(席0)の真向かいは F である。',
      ],
      tip: '6人円卓の「真向かい」は席番号の差が3。必ず六角形や円を描き、確定した人物から順に埋める',
    },
  },
  {
    id: 'tg-log-03',
    test: 'tgweb',
    section: '計数',
    category: '判断推理（従来型）',
    difficulty: 3,
    targetSec: 100,
    calculator: 'none',
    title: '5チーム総当たりリーグ戦の勝敗確定',
    question:
      'A、B、C、D、Eの5チームが総当たり戦（各チーム4試合、引き分けなし）を行った。次の条件がすべて成り立つとき、<strong>Cの最終成績と、B対Dの試合の勝者</strong>の組合せとして正しいものはどれか。<br><br>・Aは3勝1敗で、Bにだけ負けた。<br>・Eは0勝4敗だった。<br>・Bは2勝2敗だった。<br>・CはDより勝利数が多かった。',
    options: [
      'C：3勝1敗 ／ B対DはDの勝ち',
      'C：3勝1敗 ／ B対DはBの勝ち',
      'C：2勝2敗 ／ B対DはDの勝ち',
      'C：2勝2敗 ／ B対DはBの勝ち',
      'C：1勝3敗 ／ B対DはDの勝ち',
    ],
    answer: 0,
    explanation: {
      summary: '正解は (A) C：3勝1敗 ／ B対DはDの勝ち です。',
      steps: [
        'Aは3勝1敗でBにのみ敗れた → AはC・D・Eに勝ち、BはAに勝った。',
        'Eは0勝4敗 → A・B・C・Dは全員Eに勝った。',
        'この時点でBは「AとEに勝利」してすでに2勝している。Bは2勝2敗なので、残るCとDにはどちらも負けた（よってB対DはDの勝ち）。',
        'ここまでの勝敗：CはB・Eに勝ちAに負け（2勝1敗）、DもB・Eに勝ちAに負け（2勝1敗）。',
        '残る直接対決「C対D」について「CはDより勝利数が多い」のでCが勝ち、Cは3勝1敗、Dは2勝2敗と確定する。',
      ],
      tip: 'リーグ戦は5×5の勝敗表（対角線に斜線）を描き、○と×を対称に埋めると全体像が見える',
    },
  },
  {
    id: 'tg-log-04',
    test: 'tgweb',
    section: '計数',
    category: '判断推理（従来型）',
    difficulty: 2,
    targetSec: 80,
    calculator: 'none',
    title: '担当エリアと移動手段の対応関係',
    question:
      '佐藤・鈴木・高橋・田中の4人は、それぞれ異なる担当エリア（北・東・南・西）と異なる移動手段（電車・車・自転車・徒歩）を持つ。次の条件から確実に言える組合せはどれか。<br><br>① 佐藤は電車を利用しており、担当は北ではない。<br>② 東の担当者は自転車を利用している。<br>③ 鈴木の担当は南である。<br>④ 高橋は車を利用している。',
    options: [
      '佐藤：西 ／ 鈴木：徒歩',
      '佐藤：西 ／ 鈴木：自転車',
      '佐藤：東 ／ 鈴木：徒歩',
      '高橋：西 ／ 田中：自転車',
      '高橋：北 ／ 田中：徒歩',
    ],
    answer: 0,
    explanation: {
      summary: '正解は (A) 佐藤：西 ／ 鈴木：徒歩 です。',
      steps: [
        '①④より、佐藤＝電車、高橋＝車。残る移動手段「自転車・徒歩」は鈴木と田中に割り当てられる。',
        '②（東＝自転車）と③（鈴木＝南）より、鈴木は東ではないため自転車ではない → 鈴木＝徒歩、田中＝自転車（かつ田中＝東）。',
        '残るエリア「北・西」は佐藤と高橋に割り当てられる。①より佐藤は北ではないので、佐藤＝西、高橋＝北とすべて確定する。',
      ],
      tip: '対応関係では「2つの条件の結合（鈴木＝南 かつ 東＝自転車 ⇒ 鈴木≠自転車）」を見つけるのが突破口',
    },
  },
  {
    id: 'tg-log-05',
    test: 'tgweb',
    section: '計数',
    category: '場合の数（従来型）',
    difficulty: 2,
    targetSec: 75,
    calculator: 'none',
    title: '通行止めのある最短経路数',
    question:
      '東西に4区画、南北に3区画の碁盤目状の道がある。南西の地点Sから北東の地点Gまで最短距離（東と北のみに進行）で行くとき、Sから「東へ2区画・北へ1区画」の交差点Pが工事中で通れないとすると、SからGまでの最短経路は何通りか。',
    options: ['14通り', '17通り', '18通り', '21通り', '23通り'],
    answer: 1,
    explanation: {
      summary: '正解は (B) 17通り です。',
      steps: [
        '通行止めがない場合の全最短経路：東4回・北3回の計7回の並べ替え ＝ ₇C₃ = 35通り。',
        '交差点Pを通る経路数を求める：',
        '・S→P（東2・北1）：₃C₁ = 3通り。',
        '・P→G（東2・北2）：₄C₂ = 6通り。',
        '・Pを通る経路 ＝ 3 × 6 = 18通り。',
        'したがってPを通らない最短経路 ＝ 35 − 18 = 17通り。',
      ],
      tip: '各交差点に「左の数字＋下の数字」を書き込んでいく足し算（パスカル法）で検算すると、複雑な通行止めでも確実',
    },
  },
  {
    id: 'tg-log-06',
    test: 'tgweb',
    section: '計数',
    category: '場合の数（従来型）',
    difficulty: 3,
    targetSec: 80,
    calculator: 'none',
    title: '隣接条件と両端制限のある順列',
    question:
      'A、B、C、D、Eの5人が横1列に並ぶとき、「AとBが隣り合い」、かつ「Cが両端（左端または右端）に来ない」並び方は全部で何通りか。',
    options: ['16通り', '20通り', '24通り', '30通り', '36通り'],
    answer: 2,
    explanation: {
      summary: '正解は (C) 24通り です。',
      steps: [
        'まず隣り合うAとBを1つの塊 [AB] とみなし、{[AB], C, D, E} の4要素を並べる。',
        'Cは両端に来られないので、4つの枠のうち中央の2箇所のいずれかに置く（2通り）。',
        '残る3枠に {[AB], D, E} を並べる方法は 3! = 6通り。',
        '塊 [AB] の内部の並び替え（AB または BA）が2通り。',
        '合計 ＝ 2 × 6 × 2 = 24通り。',
      ],
      tip: '「隣り合う」は1つの塊にし、「両端不可」など制限が強い要素（C）から先に場所を決めるのが順列の基本戦略',
    },
  },

  // ================= 計数（新型）：高速処理 (3問) =================
  {
    id: 'tg-new-01',
    test: 'tgweb',
    section: '計数',
    category: '高速計算（新型）',
    difficulty: 1,
    targetSec: 30,
    calculator: 'allowed',
    title: 'つるかめ算・連立方程式',
    question:
      '1個140円のりんご1個80円のみかんを合わせて15個購入し、代金はちょうど1,680円だった。購入したリンゴは何個か。',
    options: ['6個', '7個', '8個', '9個', '10個'],
    answer: 2,
    explanation: {
      summary: '正解は (C) 8個 です。',
      steps: [
        '15個すべて80円のみかんだとすると 80 × 15 = 1,200円。',
        '実際の代金との差は 1,680 − 1,200 = 480円。',
        'みかん1個をりんごに変えるごとに 140 − 80 = 60円増えるので、りんごの個数は 480 ÷ 60 = 8個。',
      ],
      tip: '新型TG-WEBは時間制限が厳しいため、方程式を立てずにつるかめ算「差 ÷ 単価差」で即算すると時短になる',
    },
  },
  {
    id: 'tg-new-02',
    test: 'tgweb',
    section: '計数',
    category: '高速計算（新型）',
    difficulty: 2,
    targetSec: 35,
    calculator: 'allowed',
    title: '連比の合成と分配',
    question:
      'A：B ＝ 3：4、B：C ＝ 6：5 が成り立ち、A、B、Cの合計が248のとき、Bの値はいくつか。',
    options: ['72', '80', '88', '96', '104'],
    answer: 3,
    explanation: {
      summary: '正解は (D) 96 です。',
      steps: [
        '共通項Bの比（4と6）を最小公倍数12に揃える：',
        '・A：B ＝ 9：12',
        '・B：C ＝ 12：10',
        'よって A：B：C ＝ 9：12：10。比の合計は 9 + 12 + 10 = 31。',
        '比1あたり ＝ 248 ÷ 31 = 8 → B ＝ 12 × 8 = 96。',
      ],
      tip: '連比では共通文字の最小公倍数に揃えて合計比を出す流れを機械的にこなせるようにする',
    },
  },
  {
    id: 'tg-new-03',
    test: 'tgweb',
    section: '計数',
    category: '高速計算（新型）',
    difficulty: 1,
    targetSec: 25,
    calculator: 'allowed',
    title: '2段階の割合削減計算',
    question:
      '2024年に400万円だった部門経費を、2025年に前年比10%削減し、2026年にさらに2025年比で5%削減した。2026年の部門経費はいくらか。',
    options: ['340万円', '342万円', '345万円', '348万円', '350万円'],
    answer: 1,
    explanation: {
      summary: '正解は (B) 342万円 です。',
      steps: [
        '2025年：400 × 0.90 = 360万円。',
        '2026年：360 × 0.95 = 342万円。',
      ],
      tip: '「10%減の後に5%減」は15%減（340万円）ではない。必ず掛け算 0.9 × 0.95 = 0.855 で処理する',
    },
  },

  // ================= 言語（従来型）：空欄補充・並べ替え・長文要旨 (4問) =================
  {
    id: 'tg-vb-01',
    test: 'tgweb',
    section: '言語',
    category: '空欄補充（従来型）',
    difficulty: 3,
    targetSec: 65,
    calculator: 'none',
    title: '抽象概念の論理的空欄補充',
    passage: {
      title: 'オリジナル評論文：測定と指標の逆説',
      body: [
        '組織の運営において、業務の成果を客観的な数値指標（KPI）に置き換える手法は広く定着している。曖昧だった目標が可視化されることで、メンバー間の認識のズレを防ぎ、公平な評価を行いやすくなるからである。',
        'しかし、ひとたび特定の数値が評価の基準として絶対視されると、本来は目的を達成するための（　ア　）にすぎなかったはずの指標を押し上げること自体が自己目的化してしまう現象が起こりやすい。たとえば、顧客対応の件数だけを評価対象にすれば、複雑な相談を丁寧に解決するよりも、単純な問い合わせを短時間で処理する行動が優先され、結果として組織本来の（　イ　）が損なわれてしまうのである。',
      ],
      sourceNote: '※本サイト独自作成の練習用文章',
    },
    question: '本文中の（　ア　）と（　イ　）に入る語句の組合せとして最も適切なものを選べ。',
    options: [
      'ア：手段 ／ イ：顧客満足や提供価値',
      'ア：結果 ／ イ：数値目標の達成率',
      'ア：前提 ／ イ：業務の標準化',
      'ア：障害 ／ イ：人員配置の効率',
      'ア：結論 ／ イ：評価の客観性',
    ],
    answer: 0,
    explanation: {
      summary: '正解は (A) ア：手段 ／ イ：顧客満足や提供価値 です。',
      steps: [
        '（ア）直前に「目的を達成するための」とあり、直後に「自己目的化してしまう」と対比されているため、「手段」が入るのが論理的必然。',
        '（イ）複雑な相談の丁寧な解決が疎かになる具体例を受けているため、組織本来の「顧客満足や提供価値」が損なわれる、とつなぐのが最も自然。',
      ],
      tip: 'TG-WEBの言語は抽象度が高い文章が多いが、「目的 vs 手段」のような二項対立の構造を押さえると解ける',
    },
  },
  {
    id: 'tg-vb-02',
    test: 'tgweb',
    section: '言語',
    category: '長文要旨把握（従来型）',
    difficulty: 3,
    targetSec: 85,
    calculator: 'none',
    title: '筆者の主張（要旨）の正確な特定',
    passage: {
      title: 'オリジナル評論文：専門分化と「翻訳者」の役割',
      body: [
        '現代の産業社会では、AI開発、法務規制、サプライチェーン管理といった各領域の高度化に伴い、高度な専門知を持つ人材の育成が不可欠となっている。一方で、専門分野が細分化されるほど、それぞれの領域内でしか通じない固有の用語や暗黙の前提が蓄積され、部門間の対話が噛み合わなくなる傾向も強まる。',
        'この分断を乗り越えるために、すべての社員にあらゆる分野の深い専門性を求めるのは現実的ではない。むしろ重要なのは、自身の専門の軸足を保ちつつ、異なる領域の課題意識や制約条件を相互に理解し、共通の言語へと橋渡しできる「翻訳者」としての機能である。イノベーションの多くは、孤立した単一の専門知の深化だけでなく、異分野の知見が接続される境界領域から生まれるのである。',
      ],
      sourceNote: '※本サイト独自作成の練習用文章',
    },
    question: '本文の筆者の主張（要旨）として最も適切なものを選べ。',
    options: [
      '現代の企業では専門分化が弊害を生んでいるため、専門人材の育成を抑制しゼネラリストのみを採用すべきである。',
      '専門領域の細分化による部門間の分断を超えるには、全社員が複数分野の高度な専門資格を取得する必要がある。',
      '専門知の深化を維持しつつ、異なる領域の前提や課題を相互に橋渡しする役割が、組織の分断克服と革新に重要である。',
      'イノベーションは常に専門用語を廃止し、すべての業務を平易な日常言語だけで行う組織からのみ生まれる。',
      '法務やAIなどの専門部門はそれぞれ独立して意思決定を行う方が、全体の生産性が高まる。',
    ],
    answer: 2,
    explanation: {
      summary: '正解は (C) です。',
      steps: [
        '筆者は専門人材の育成は「不可欠」と認めつつ（(A)を否定）、全社員に全分野の深い専門性を求めるのは「現実的ではない」（(B)を否定）と述べる。',
        'そのうえで、「自身の専門の軸足を保ちつつ…橋渡しできる『翻訳者』としての機能」と「境界領域からのイノベーション」を核心として主張しており、(C) が最も正確。',
      ],
      tip: '要旨問題では「Aも必要だが、それだけでなくBが重要（両立・橋渡し）」というバランス構造を捉える',
    },
  },
  {
    id: 'tg-vb-03',
    test: 'tgweb',
    section: '言語',
    category: '文の並べ替え（従来型）',
    difficulty: 3,
    targetSec: 70,
    calculator: 'none',
    title: '逆説構造を含む5文の段落整序',
    question:
      '次のア〜オの5文を最も論理的な順序に並べ替えたとき、<strong>3番目</strong>にくる文はどれか。<br><br>ア：実際、選択肢が多すぎると判断に要する心理的負担が増し、かえって購入を見送る消費者が増える現象が確認されている。<br>イ：しかし、行動経済学の実験は、この直感的な前提に疑問を投げかけている。<br>ウ：自由な市場では、商品の選択肢が多いほど消費者の満足度は高まると考えられがちである。<br>エ：したがって、優れた小売店やサービスは、単に品揃えを無限に増やすのではなく、顧客が比較しやすい数へ適切に絞り込む編集力を重視している。<br>オ：この現象は「選択の過負荷」と呼ばれ、人が一度に比較検討できる情報量に限界があることに起因する。',
    options: ['ア', 'イ', 'ウ', 'エ', 'オ'],
    answer: 0,
    explanation: {
      summary: '正解は (A) ア（全体の順序は ウ → イ → ア → オ → エ） です。',
      steps: [
        'ウ：通念の提示（「選択肢が多いほど満足度が高まると考えられがち」）。',
        'イ：逆接による問題提起（「しかし、この直感的な前提に疑問を投げかけている」）。',
        'ア：具体証拠（「実際、選択肢が多すぎると…購入を見送る現象が確認されている」）。',
        'オ：アの現象への命名と原因説明（「この現象は『選択の過負荷』と呼ばれ…」）。',
        'エ：結論（「したがって、…適切に絞り込む編集力を重視している」）。',
        'よって3番目は「ア」。',
      ],
      tip: '「通念(ウ) → しかし(イ) → 実際(ア) → この現象は(オ) → したがって(エ)」という学術評論文の王道フレームを見抜く',
    },
  },
  {
    id: 'tg-vb-04',
    test: 'tgweb',
    section: '言語',
    category: '同義・対義語（従来型）',
    difficulty: 2,
    targetSec: 40,
    calculator: 'none',
    title: '硬質な評論文語彙の対義語',
    question:
      '次の語句の<strong>対義語</strong>として最も適切なものを選べ。<br><br><strong>「帰納（きのう）」</strong>',
    options: ['演繹（えんえき）', '類推（るいすい）', '還元（かんげん）', '収斂（しゅうれん）', '抽象（ちゅうしょう）'],
    answer: 0,
    explanation: {
      summary: '正解は (A) 演繹（えんえき） です。',
      steps: [
        '「帰納」は多数の個別事例から一般的な法則を導き出す推論法。',
        'その対義語「演繹」は、一般的な原理・前提から論理規則に従って個別の結論を導き出す推論法。',
        '類推（アナロジー）、還元（要素へ分解）、収斂（1点に集まる）、抽象（共通性質を抜き出す）。',
      ],
      tip: 'TG-WEB従来型の言語では「帰納⇔演繹」「抽象⇔具象」「定性⇔定量」「普遍⇔特殊」「顕在⇔潜在」などの論理語彙ペアが頻出',
    },
  },
];
