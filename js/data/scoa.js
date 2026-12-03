/**
 * data/scoa.js
 * SCOA対策 独自オリジナル練習問題（言語・数理・論理・常識・英語 各4問 計20問）
 * すべての設問・解説は本サイトのために完全新規作成されています。
 */

export const scoaQuestions = [
  // ================= 言語 (4問) =================
  {
    id: 'scoa-vb-01',
    test: 'scoa',
    section: '言語',
    category: 'ことわざ・慣用句',
    difficulty: 1,
    targetSec: 25,
    calculator: 'none',
    title: '慣用句の正しい意味',
    question:
      '慣用句<strong>「他山の石（たざんのいし）」</strong>の本来の意味として最も適切なものを選べ。',
    options: [
      '自分とは全く無関係な他人の出来事のこと',
      '他人の誤った言動や失敗でも、自分の修養の助けになること',
      '遠くにある目標ほど達成が難しいことのたとえ',
      '一度決めた方針を頑固に変えない態度のたとえ',
      '優れた才能を持つ人が埋もれてしまっていること',
    ],
    answer: 1,
    explanation: {
      summary: '正解は (B) です。',
      steps: [
        '「他山の石、以て玉を攻（みが）くべし」に由来し、よその山から出た粗悪な石でも自分の玉を磨く砥石になるように、「他人のつまらない言行や失敗も自分の成長の糧にできる」という意味。',
      ],
      tip: '「他人の立派な手本」と誤用されやすいため、「他人の失敗・悪例を自分の教訓にする」という本来の意味を正確に押さえましょう。',
    },
  },
  {
    id: 'scoa-vb-02',
    test: 'scoa',
    section: '言語',
    category: '対義語',
    difficulty: 1,
    targetSec: 20,
    calculator: 'none',
    title: '二字熟語の対義語',
    question: '次の語句の対義語として最も適切なものを選べ。<br><br><strong>「膨張（ぼうちょう）」</strong>',
    options: ['拡張', '収縮', '停滞', '分散', '衰退'],
    answer: 1,
    explanation: {
      summary: '正解は (B) 収縮 です。',
      steps: [
        '膨張（ふくらみ広がること）⇔ 収縮（ちぢみ狭まること）。',
        '拡張⇔縮小、分散⇔集中、衰退⇔繁栄。',
      ],
      tip: 'SCOAの言語は1問20〜30秒の超スピード勝負です。対義語は漢字1字ごとの対応（膨⇔縮、張⇔収）で即断します。',
    },
  },
  {
    id: 'scoa-vb-03',
    test: 'scoa',
    section: '言語',
    category: '同音異義語',
    difficulty: 2,
    targetSec: 25,
    calculator: 'none',
    title: '文脈に合う漢字表記の選択',
    question:
      '次の文のカタカナ部分に当てはまる正しい漢字を選べ。<br><br>「複数の関係者から意見を聴取し、多角的な観点から計画を<strong>ケンショウ</strong>する。」',
    options: ['懸賞', '顕彰', '検証', '健勝', '憲章'],
    answer: 2,
    explanation: {
      summary: '正解は (C) 検証 です。',
      steps: [
        '検証＝事実や妥当性を調べて確かめること。',
        '懸賞（賞品をかける）、顕彰（功績を広くたたえる）、健勝（健康で元気）、憲章（基本原則を定めた文書）。',
      ],
      tip: '同音異義語はビジネス文書で頻出する「検証・顕彰」「構成・校正・更生」「推移・推意」などをまとめて整理しておくと効率的です。',
    },
  },
  {
    id: 'scoa-vb-04',
    test: 'scoa',
    section: '言語',
    category: '敬語',
    difficulty: 2,
    targetSec: 25,
    calculator: 'none',
    title: 'ビジネス敬語の正しい用法',
    question:
      '社外の取引先担当者に対して「先ほどあなたが送ってくださった資料を私は読みました」と丁寧に伝える表現として最も適切なものを選べ。',
    options: [
      '先ほどご送付いただいた資料を拝見いたしました。',
      '先ほどお送りになられた資料を拝見させていただきました。',
      '先ほどご送付された資料をご覧いたしました。',
      '先ほど送っていただいた資料を拝読されました。',
      '先ほどご送付いただいた資料を伺いました。',
    ],
    answer: 0,
    explanation: {
      summary: '正解は (A) です。',
      steps: [
        '相手の行為「送る」→「ご送付いただく」、自分の行為「見る・読む」→謙譲語「拝見する（いたしました）」。',
        '(B)「お〜になられる」は二重敬語。(C)「ご覧する」は誤用。(D) 拝読は自分の謙譲語なので「〜されました」は不可。(E)「伺う」は聞く・訪問するの謙譲語。',
      ],
      tip: '「二重敬語（お〜になられる、〜させていただきますの乱用）」と「尊敬語・謙譲語の取り違え」の2点を確認しましょう。',
    },
  },

  // ================= 数理 (4問) =================
  {
    id: 'scoa-ma-01',
    test: 'scoa',
    section: '数理',
    category: '方程式',
    difficulty: 1,
    targetSec: 30,
    calculator: 'forbidden',
    title: '連立一次方程式の解',
    question:
      '次の連立方程式を解いたとき、<strong>x ＋ y</strong> の値はいくつか。<br><br><strong class="math-expr">3x ＋ 2y ＝ 23<br>2x − y ＝ 6</strong>',
    options: ['7', '8', '9', '10', '11'],
    answer: 2,
    explanation: {
      summary: '正解は (C) 9 です。',
      steps: [
        '第2式を2倍する：4x − 2y = 12。',
        '第1式と足し合わせる：7x = 35 → x = 5。',
        '第2式に代入：2(5) − y = 6 → y = 4。',
        'したがって x + y = 5 + 4 = 9。',
      ],
      tip: 'SCOAの数理は中学〜高校基礎数学が中心です。加減法で係数を揃えて素早く片付けましょう。',
    },
  },
  {
    id: 'scoa-ma-02',
    test: 'scoa',
    section: '数理',
    category: '図形・計量',
    difficulty: 1,
    targetSec: 25,
    calculator: 'forbidden',
    title: 'おうぎ形の面積計算',
    question: '半径6cm、中心角120°のおうぎ形の面積はいくらか（円周率はπとする）。',
    options: ['6π cm²', '9π cm²', '12π cm²', '18π cm²', '24π cm²'],
    answer: 2,
    explanation: {
      summary: '正解は (C) 12π cm² です。',
      steps: [
        '円全体の面積 ＝ π × 6² = 36π cm²。',
        '中心角120°は全周360°の 1/3。',
        'よって 36π × (1/3) = 12π cm²。',
      ],
      tip: '「120°＝1/3、90°＝1/4、60°＝1/6、45°＝1/8」と分数変換を自動化しておくと即答できます。',
    },
  },
  {
    id: 'scoa-ma-03',
    test: 'scoa',
    section: '数理',
    category: '数列',
    difficulty: 2,
    targetSec: 35,
    calculator: 'forbidden',
    title: '等差数列の初項から第10項までの和',
    question:
      '初項が4、公差が3の等差数列（4, 7, 10, 13, …）について、初項から第10項までの和を求めよ。',
    options: ['155', '165', '175', '185', '195'],
    answer: 2,
    explanation: {
      summary: '正解は (C) 175 です。',
      steps: [
        '第10項を求める：4 + (10 − 1) × 3 = 4 + 27 = 31。',
        '等差数列の和の公式 ＝ (初項 + 末項) × 項数 ÷ 2 ＝ (4 + 31) × 10 ÷ 2 = 35 × 5 = 175。',
      ],
      tip: '等差数列の和は「平均値 × 個数」と覚えると、公式をど忘れしても即座に導けます。',
    },
  },
  {
    id: 'scoa-ma-04',
    test: 'scoa',
    section: '数理',
    category: '確率',
    difficulty: 1,
    targetSec: 30,
    calculator: 'forbidden',
    title: '2個のサイコロの目の和の確率',
    question: '大小2つのサイコロを同時に1回投げるとき、出た目の和がちょうど8になる確率はいくらか。',
    options: ['1/9', '5/36', '1/6', '7/36', '2/9'],
    answer: 1,
    explanation: {
      summary: '正解は (B) 5/36 です。',
      steps: [
        '2つのサイコロの出方は全 6 × 6 = 36通り。',
        '和が8になる組合せは (2,6), (3,5), (4,4), (5,3), (6,2) の5通り。',
        'よって確率は 5/36。',
      ],
      tip: '2個のサイコロの和の通り数は「和7が6通りを頂点に、1離れるごとに1減る（和6・8は5通り、和5・9は4通り…）」と覚えると一瞬です。',
    },
  },

  // ================= 論理 (4問) =================
  {
    id: 'scoa-lo-01',
    test: 'scoa',
    section: '論理',
    category: '命題と対偶',
    difficulty: 1,
    targetSec: 25,
    calculator: 'none',
    title: '対偶による同値命題の特定',
    question:
      '命題<strong>「雨が降れば、屋外試合は中止になる」</strong>が正しいとき、論理的に<strong>必ず正しい</strong>と言える命題はどれか。',
    options: [
      '雨が降らなければ、屋外試合は開催される。',
      '屋外試合が中止になれば、雨が降っている。',
      '屋外試合が中止にならなければ、雨は降っていない。',
      '屋外試合が開催されても、雨が降ることがある。',
      '雨が降れば、屋内試合も中止になる。',
    ],
    answer: 2,
    explanation: {
      summary: '正解は (C) です。',
      steps: [
        '元の命題「P（雨） ⇒ Q（中止）」と必ず真偽が一致するのは対偶「not Q（中止でない） ⇒ not P（雨でない）」。',
        '(A)は裏、(B)は逆であり、元の命題からは必ずしも真とは言えない。',
      ],
      tip: '「P ⇒ Q」の対偶「¬Q ⇒ ¬P」は必ず真。逆（Q ⇒ P）と裏（¬P ⇒ ¬Q）は真とは限らない、という基本原則を反射的に適用しましょう。',
    },
  },
  {
    id: 'scoa-lo-02',
    test: 'scoa',
    section: '論理',
    category: '順序推理',
    difficulty: 1,
    targetSec: 30,
    calculator: 'none',
    title: '5要素の大小比較推理',
    question:
      'A〜Eの5社の年間売上高について、次の4つの条件がすべて成り立つとき、売上高が<strong>上から2番目</strong>の会社はどれか。<br><br>・AはBより多い。<br>・EはAより多い。<br>・CはEより多い。<br>・DはBより少ない。',
    options: ['A', 'B', 'C', 'D', 'E'],
    answer: 4,
    explanation: {
      summary: '正解は (E) E です。',
      steps: [
        '条件を不等号でつなぐ：',
        'C > E（第3条件）、E > A（第2条件）、A > B（第1条件）、B > D（第4条件）。',
        'すべて連結すると C > E > A > B > D。よって2番目は E。',
      ],
      tip: '条件をメモ用紙に「C > E > A > B > D」と一列に並べるだけで10秒以内に確実に解けます。',
    },
  },
  {
    id: 'scoa-lo-03',
    test: 'scoa',
    section: '論理',
    category: '暦・周期計算',
    difficulty: 2,
    targetSec: 30,
    calculator: 'none',
    title: '日付から曜日を算出する剰余計算',
    question: 'ある年の4月1日が水曜日であるとき、同じ年の5月1日は何曜日か。',
    options: ['水曜日', '木曜日', '金曜日', '土曜日', '日曜日'],
    answer: 2,
    explanation: {
      summary: '正解は (C) 金曜日 です。',
      steps: [
        '4月は30日まであるため、4月1日から5月1日まではちょうど30日後。',
        '30 ÷ 7 = 4余り2。',
        '水曜日から2日進めると、木曜 → 金曜日となる。',
      ],
      tip: '「30日後は＋2曜日、31日後は＋3曜日」と覚えておくと、1年先の曜日計算まで暗算でこなせます。',
    },
  },
  {
    id: 'scoa-lo-04',
    test: 'scoa',
    section: '論理',
    category: '条件と推論',
    difficulty: 2,
    targetSec: 35,
    calculator: 'none',
    title: '整数の倍数に関する必要条件',
    question:
      'ある正の整数 n について「n は 12 の倍数である」という条件が成り立つとき、次のうち<strong>必ず成り立つ</strong>とは言えないものはどれか。',
    options: [
      'n は偶数である。',
      'n は 3 の倍数である。',
      'n は 4 の倍数である。',
      'n は 6 の倍数である。',
      'n は 8 の倍数である。',
    ],
    answer: 4,
    explanation: {
      summary: '正解は (E) n は 8 の倍数である です。',
      steps: [
        '12の約数は 1, 2, 3, 4, 6, 12 なので、12の倍数は必ず 2(偶数)・3・4・6 の倍数になる。',
        'しかし n = 12 のとき 12 は 8 で割り切れないため、(E) は必ずしも成り立たない。',
      ],
      tip: '「必ず成り立つとは言えないもの」を探すときは、最小の具体例（ここでは n = 12）を代入して反例を見つけるのが最速です。',
    },
  },

  // ================= 常識 (4問) =================
  {
    id: 'scoa-gk-01',
    test: 'scoa',
    section: '常識',
    category: '政治・憲法',
    difficulty: 1,
    targetSec: 20,
    calculator: 'none',
    title: '三権分立と予算の作成・提出権限',
    question:
      '日本国憲法において、毎会計年度の予算を作成し、国会へ提出する権限を持つ機関はどれか。',
    options: ['内閣', '衆議院', '参議院', '最高裁判所', '会計検査院'],
    answer: 0,
    explanation: {
      summary: '正解は (A) 内閣 です。',
      steps: [
        '日本国憲法第73条・第86条により、予算を作成して国会に提出するのは「内閣」の職務。',
        '提出された予算を審議し議決するのが「国会」（衆議院に先議権・優越あり）、決算を検査するのが「会計検査院」。',
      ],
      tip: '「作成・提出＝内閣」「審議・議決＝国会（衆議院の優越）」「決算検査＝会計検査院」の役割分担は頻出です。',
    },
  },
  {
    id: 'scoa-gk-02',
    test: 'scoa',
    section: '常識',
    category: '経済',
    difficulty: 2,
    targetSec: 25,
    calculator: 'none',
    title: '中央銀行の金融引き締め政策',
    question:
      '景気の過熱や急激な物価上昇（インフレーション）を抑えるために、中央銀行が実施する「金融引き締め政策」に該当するものはどれか。',
    options: [
      '政策金利の引き下げ',
      '市場からの国債の買い入れ（買いオペレーション）',
      '政策金利の引き上げ',
      '預金準備率の引き下げ',
      '公共事業費の大幅な増額',
    ],
    answer: 2,
    explanation: {
      summary: '正解は (C) 政策金利の引き上げ です。',
      steps: [
        '金融引き締め政策（市場の通貨流通量を減らす）は、政策金利の引き上げ・売りオペレーション・預金準備率の引き上げ。',
        '(A)(B)(D)は金融緩和政策。(E)は政府が行う財政政策（金融政策ではない）。',
      ],
      tip: '「金融政策（中央銀行）」と「財政政策（政府）」の区別、および「緩和（お金を増やす）⇔引き締め（お金を減らす）」の対比で整理しましょう。',
    },
  },
  {
    id: 'scoa-gk-03',
    test: 'scoa',
    section: '常識',
    category: '理科（物理・化学）',
    difficulty: 1,
    targetSec: 20,
    calculator: 'none',
    title: '物質の状態変化の名称',
    question:
      'ドライアイスが常温常圧で液体の状態を経ずに固体から直接気体へ変化するように、固体と気体の間で直接状態変化する現象を何というか。',
    options: ['融解', '凝固', '蒸発', '凝縮', '昇華'],
    answer: 4,
    explanation: {
      summary: '正解は (E) 昇華 です。',
      steps: [
        '昇華＝固体から直接気体になる変化（および気体から直接固体になる変化：近年は後者を凝華と呼ぶこともある）。',
        '融解（固体→液体）、凝固（液体→固体）、蒸発（液体→気体）、凝縮（気体→液体）。',
      ],
      tip: 'SCOA常識は中学〜高校レベルの社会・理科の基礎知識が満遍なく問われます。',
    },
  },
  {
    id: 'scoa-gk-04',
    test: 'scoa',
    section: '常識',
    category: '地理・国際機関',
    difficulty: 1,
    targetSec: 20,
    calculator: 'none',
    title: '主要国際機関の本部所在地',
    question: '国際連合（UN）の本部が置かれている都市として正しいものはどれか。',
    options: ['ジュネーブ', 'ニューヨーク', 'ウィーン', 'ハーグ', 'パリ'],
    answer: 1,
    explanation: {
      summary: '正解は (B) ニューヨーク です。',
      steps: [
        '国際連合本部＝ニューヨーク（米国）。',
        '参考：ジュネーブ（WHO・WTO・UNHCR等）、ウィーン（IAEA等）、ハーグ（国際司法裁判所 ICJ）、パリ（UNESCO・OECD）。',
      ],
      tip: '主要機関の本部都市（UN=ニューヨーク、ICJ=ハーグ、WHO=ジュネーブ、UNESCO=パリ）はセットで暗記すると得点源になります。',
    },
  },

  // ================= 英語 (4問) =================
  {
    id: 'scoa-en-01',
    test: 'scoa',
    section: '英語',
    category: '文法',
    difficulty: 1,
    targetSec: 25,
    calculator: 'none',
    title: '時・条件の副詞節における時制',
    question:
      '次の英文の（　　）に入る最も適切な語を選べ。<br><br><em>"Please send me an email as soon as the report (　　) ready."</em>',
    options: ['is', 'will be', 'was', 'would be', 'has been'],
    answer: 0,
    explanation: {
      summary: '正解は (A) is です。',
      steps: [
        'as soon as（〜するとすぐに）が導く「時を表す副詞節」の中では、未来のことであっても現在形を用いる。',
        'よって will be ではなく is が正解。',
      ],
      tip: 'when / if / until / as soon as などの時・条件の副詞節では「未来のことでも現在形」が英語文法の王道ルールです。',
    },
  },
  {
    id: 'scoa-en-02',
    test: 'scoa',
    section: '英語',
    category: '語法・熟語',
    difficulty: 1,
    targetSec: 25,
    calculator: 'none',
    title: '動名詞を目的語にとる重要表現',
    question:
      '次の英文の（　　）に入る最も適切な形を選べ。<br><br><em>"We are looking forward to (　　) with your team next month."</em>',
    options: ['work', 'worked', 'working', 'to work', 'works'],
    answer: 2,
    explanation: {
      summary: '正解は (C) working です。',
      steps: [
        'look forward to 〜 の to は不定詞ではなく「前置詞」なので、後ろには名詞または動名詞（-ing）を置く。',
      ],
      tip: '前置詞の to をとる定番熟語：look forward to -ing / be used to -ing / object to -ing / contribute to -ing。',
    },
  },
  {
    id: 'scoa-en-03',
    test: 'scoa',
    section: '英語',
    category: '語彙',
    difficulty: 2,
    targetSec: 25,
    calculator: 'none',
    title: '文脈に合う副詞の選択',
    question:
      '次の英文の（　　）に入る最も適切な語を選べ。<br><br><em>"Sales of the new electric commuter bike increased (　　) during the spring campaign."</em>',
    options: ['rapid', 'rapidly', 'rapidity', 'more rapid', 'most rapid'],
    answer: 1,
    explanation: {
      summary: '正解は (B) rapidly です。',
      steps: [
        '直前の動詞 increased（増加した）を修飾する位置なので、副詞の rapidly（急速に）を選ぶ。',
      ],
      tip: '品詞問題では文全体の和訳に時間をかけず、「動詞の直後を修飾 → 副詞(-ly)」のように構造で即決しましょう。',
    },
  },
  {
    id: 'scoa-en-04',
    test: 'scoa',
    section: '英語',
    category: '関係詞',
    difficulty: 2,
    targetSec: 30,
    calculator: 'none',
    title: '関係代名詞の主格・所有格の使い分け',
    question:
      '次の英文の（　　）に入る最も適切な語を選べ。<br><br><em>"We visited a coastal town (　　) economy depends mainly on fishing and tourism."</em>',
    options: ['who', 'which', 'whose', 'where', 'that'],
    answer: 2,
    explanation: {
      summary: '正解は (C) whose です。',
      steps: [
        '先行詞 a coastal town に対して後ろが「その町の経済（its economy）は主に漁業と観光に依存している」と所有関係になっている。',
        '無生物の先行詞でも所有格の関係代名詞には whose を用いる。',
      ],
      tip: '空欄直後に冠詞（a/the）のない単数可算名詞や名詞（economy）が来たら、所有格 whose の可能性をまず疑いましょう。',
    },
  },
];
