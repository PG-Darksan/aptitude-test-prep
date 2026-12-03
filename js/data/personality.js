/**
 * data/personality.js
 * 完全オリジナル 企業性格検査・行動特性診断（36問：6指標＋一貫性＆ライスケール検証）
 * 一般的な行動特性心理学に基づきゼロから独自設計しています。
 */

export const PERSONALITY_AXES = [
  { id: 'action', label: '推進力', short: '主体性・行動量' },
  { id: 'coop', label: '協調性', short: 'チーム・対人関係' },
  { id: 'logic', label: '論理性', short: '分析・計画性' },
  { id: 'resilience', label: '耐性', short: 'ストレス・感情安定' },
  { id: 'challenge', label: '挑戦心', short: '変化・新規開拓' },
  { id: 'precision', label: '正確性', short: '規律・完遂力' },
];

/**
 * Each item presents two contrasting behavioral options A and B.
 * Scale values chosen by user:
 *   3 = Aに近い, 2 = ややA, 1 = ややB, 0 = Bに近い
 * If `aIsPositive` is true, choosing A (3) adds 3 to the axis; if false, choosing B (0) adds 3 (i.e. 3 - val).
 * `pairId`: paired items measuring the same trait from opposite framing for consistency checks.
 * `lieScale`: true for social-desirability check items (extreme "too perfect" answers flag low realism).
 * `quick`: included in the 18-question quick mode.
 */
export const PERSONALITY_ITEMS = [
  // --- 1. 推進力 (action) ---
  {
    id: 'p-01',
    axis: 'action',
    aIsPositive: true,
    pairId: 'pair-act',
    quick: true,
    a: '方針が固まりきっていなくても、まず小さく動いて試す方だ',
    b: '周囲の状況や手順が完全に揃ってから着手する方だ',
  },
  {
    id: 'p-02',
    axis: 'action',
    aIsPositive: true,
    quick: true,
    a: 'グループ作業では、自分から進行役やまとめ役を引き受けることが多い',
    b: '誰かが決めた役割を裏方として着実に支える方が落ち着く',
  },
  {
    id: 'p-03',
    axis: 'action',
    aIsPositive: false,
    pairId: 'pair-act',
    quick: true,
    a: '指示や明確な依頼があってから動く方が力を発揮しやすい',
    b: '指示を待たずに自分で課題を見つけて提案する方だ',
  },
  {
    id: 'p-04',
    axis: 'action',
    aIsPositive: true,
    a: '高い目標を掲げて競争する環境の方がやりがいを感じる',
    b: '穏やかなペースで自分の水準を守る環境の方が向いている',
  },
  {
    id: 'p-05',
    axis: 'action',
    aIsPositive: false,
    a: '自分の意見を強く通すより、周囲の決定に合わせることが多い',
    b: '納得できる理由があれば、反対意見でも率直に発言する',
  },

  // --- 2. 協調性 (coop) ---
  {
    id: 'p-06',
    axis: 'coop',
    aIsPositive: true,
    pairId: 'pair-coop',
    quick: true,
    a: '1人で完結する業務より、複数人で連携して進める業務が好きだ',
    b: '周囲と調整するより、1人で集中して進める方が効率的だと感じる',
  },
  {
    id: 'p-07',
    axis: 'coop',
    aIsPositive: true,
    quick: true,
    a: '意見が対立したときは、双方の妥協点や納得感を探ることを優先する',
    b: '人間関係への配慮よりも、結論の正しさをはっきりさせる方を優先する',
  },
  {
    id: 'p-08',
    axis: 'coop',
    aIsPositive: false,
    pairId: 'pair-coop',
    quick: true,
    a: 'チームでの会議や相談が多いと、自分の作業ペースが乱れやすい',
    b: 'こまめに相談・共有しながら進めることで安心感と成果が高まる',
  },
  {
    id: 'p-09',
    axis: 'coop',
    aIsPositive: true,
    a: '困っていそうな同僚を見かけたら、自分の作業を止めてでも声をかける',
    b: 'まず自分の担当分を終わらせてから、余裕があれば周囲を手伝う',
  },
  {
    id: 'p-10',
    axis: 'coop',
    aIsPositive: false,
    a: '初対面の人が多い場では、あまり自分から話しかけない方だ',
    b: '初対面の相手とも比較的すぐに打ち解けて会話できる方だ',
  },

  // --- 3. 論理性 (logic) ---
  {
    id: 'p-11',
    axis: 'logic',
    aIsPositive: true,
    pairId: 'pair-log',
    quick: true,
    a: '意思決定の際は、数値データや客観的根拠を並べて比較する',
    b: '数値よりも、その場の雰囲気や直感的な手応えを重視する',
  },
  {
    id: 'p-12',
    axis: 'logic',
    aIsPositive: true,
    quick: true,
    a: '長期の課題は、締切から逆算してマイルストーンを作ってから動く',
    b: '大まかな方向性だけ決めて、進めながら臨機応変に調整する',
  },
  {
    id: 'p-13',
    axis: 'logic',
    aIsPositive: false,
    pairId: 'pair-log',
    quick: true,
    a: '細かい理由を分析するより、勢いと熱意で押し切る方が得意だ',
    b: '原因を要素分解して筋道を立てて説明することが得意だ',
  },
  {
    id: 'p-14',
    axis: 'logic',
    aIsPositive: true,
    a: '複雑な話を聞いたら、図や箇条書きに構造化して整理したくなる',
    b: '細かい構造化より、全体のイメージを感覚的につかむ方だ',
  },
  {
    id: 'p-15',
    axis: 'logic',
    aIsPositive: false,
    a: '計画通りに進まないときは、新しい計画を引き直すより気分で切り替える',
    b: '計画と実績のズレを数値で確認し、手順を修正してから再開する',
  },

  // --- 4. 耐性 (resilience) ---
  {
    id: 'p-16',
    axis: 'resilience',
    aIsPositive: true,
    pairId: 'pair-res',
    quick: true,
    a: '大きな失敗をしても、原因を振り返ったらすぐ気持ちを切り替える方だ',
    b: '一度ミスをすると、しばらく引きずって気分が沈みやすい',
  },
  {
    id: 'p-17',
    axis: 'resilience',
    aIsPositive: true,
    quick: true,
    a: '厳しいフィードバックを受けても、改善のヒントとして冷静に受け止められる',
    b: '強い口調で指摘されると、萎縮して実力を出しにくくなる',
  },
  {
    id: 'p-18',
    axis: 'resilience',
    aIsPositive: false,
    pairId: 'pair-res',
    quick: true,
    a: '締切直前や突発トラブルが重なると、頭が真っ白になりやすい',
    b: '予期せぬトラブルが起きても、落ち着いて優先順位をつけられる',
  },
  {
    id: 'p-19',
    axis: 'resilience',
    aIsPositive: true,
    a: '先行きが不透明な状況でも、過度に不安にならず普段通り過ごせる',
    b: '先の見通しが立たないと、悪い展開ばかり考えてしまいがちだ',
  },
  {
    id: 'p-20',
    axis: 'resilience',
    aIsPositive: false,
    a: '他人の評価やちょっとした一言が気になって長時間悩むことがある',
    b: '他人の反応に過度に振り回されず、自分の軸を保てる方だ',
  },

  // --- 5. 挑戦心 (challenge) ---
  {
    id: 'p-21',
    axis: 'challenge',
    aIsPositive: true,
    pairId: 'pair-chg',
    quick: true,
    a: '前例のない新しいやり方や未経験の分野に積極的に挑みたい',
    b: '実績のある安定したやり方を着実に深めていく方が安心だ',
  },
  {
    id: 'p-22',
    axis: 'challenge',
    aIsPositive: true,
    quick: true,
    a: '現状がうまく回っていても、もっと良い方法がないか見直したくなる',
    b: '問題が起きていない仕組みは、あえて変えずに維持すべきだと思う',
  },
  {
    id: 'p-23',
    axis: 'challenge',
    aIsPositive: false,
    pairId: 'pair-chg',
    quick: true,
    a: '失敗のリスクがある新規案より、確実に成果が出る堅実案を選びたい',
    b: '多少のリスクがあっても、大きな成長が見込める挑戦を選びたい',
  },
  {
    id: 'p-24',
    axis: 'challenge',
    aIsPositive: true,
    a: '業務内容や担当領域が頻繁に変わる環境の方が飽きずに楽しめる',
    b: '同じ業務を毎日安定して繰り返す環境の方がパフォーマンスが上がる',
  },
  {
    id: 'p-25',
    axis: 'challenge',
    aIsPositive: false,
    a: '異分野の知識や新しいツールは、必要に迫られてから学ぶ方だ',
    b: '仕事に直接関係なくても、新しい技術やトレンドを進んで試す方だ',
  },

  // --- 6. 正確性 (precision) ---
  {
    id: 'p-26',
    axis: 'precision',
    aIsPositive: true,
    pairId: 'pair-pre',
    quick: true,
    a: '提出前の資料は、誤字や数値の桁ズレがないか細部まで何度も確認する',
    b: '細かな体裁よりも、大枠の内容とスピードを優先して提出する',
  },
  {
    id: 'p-27',
    axis: 'precision',
    aIsPositive: true,
    quick: true,
    a: '決められたルールや手順書は、例外なく正確に守ることを重視する',
    b: 'ルールは目安と捉え、現場の判断で柔軟に省略することがある',
  },
  {
    id: 'p-28',
    axis: 'precision',
    aIsPositive: false,
    pairId: 'pair-pre',
    quick: true,
    a: '細かい確認作業や単純なチェックを長時間続けるのは苦手だ',
    b: '地道な確認作業や品質チェックを丁寧に行うことが苦にならない',
  },
  {
    id: 'p-29',
    axis: 'precision',
    aIsPositive: true,
    a: '約束の時間や提出期限は、余裕をもって前倒しで守る方だ',
    b: '締切ぎりぎりになってから一気に仕上げることが多い',
  },
  {
    id: 'p-30',
    axis: 'precision',
    aIsPositive: false,
    a: 'デスク周りやファイルの整理は、多少散らかっていても気にならない',
    b: 'フォルダ構造やタスク一覧を常に整理しておかないと落ち着かない',
  },

  // --- ライスケール（極端な自己美化・虚偽傾向チェック 6問） ---
  {
    id: 'p-31',
    lieScale: true,
    idealVal: 3, // Choosing 3 ("Aに近い") is unrealistically perfect
    a: 'これまでの人生で、一度も小さな嘘をついたり言い訳をしたりしたことがない',
    b: '振り返れば、気まずさを避けるために小さな言い訳をしたことがある',
  },
  {
    id: 'p-32',
    lieScale: true,
    idealVal: 0, // Choosing 0 ("Bに近い") is unrealistically perfect
    a: 'どんなに親しい相手でも、時として意見が合わずイライラすることがある',
    b: '誰に対してもこれまで一度も腹を立てたり不満を抱いたりしたことがない',
  },
  {
    id: 'p-33',
    lieScale: true,
    idealVal: 3,
    a: 'やるべき作業を後回しにしたり、面倒だと感じたりしたことは一度もない',
    b: '疲れているときなど、つい面倒に感じて先延ばしにしてしまうことがある',
  },
  {
    id: 'p-34',
    lieScale: true,
    idealVal: 0,
    a: '約束や締切で、うっかり勘違いやヒヤリとした経験が一度はある',
    b: '記憶違いやうっかりミスを人生で一度も起こしたことがない',
  },
  {
    id: 'p-35',
    lieScale: true,
    idealVal: 3,
    a: '他人の成功を見て、ほんの少しでもうらやましいと感じたことは絶対にない',
    b: 'すごい成果を出した人を見て、少しうらやましく感じることがある',
  },
  {
    id: 'p-36',
    lieScale: true,
    idealVal: 0,
    a: '自分にも直したい短所や苦手な作業がいくつかあると自覚している',
    b: '自分には弱点や苦手な業務が一つもなく、すべて完璧にこなせる',
  },
];

export function getPersonalityItems(mode = 'full') {
  if (mode === 'quick') {
    // 18 core items (3 per axis incl. 6 reverse pairs) + 2 lie-scale checks = 20 items
    const base = PERSONALITY_ITEMS.filter((it) => it.quick);
    const lies = PERSONALITY_ITEMS.filter((it) => it.lieScale).slice(0, 2);
    return interleaveItems([...base, ...lies]);
  }
  return interleaveItems(PERSONALITY_ITEMS);
}

/**
 * Interleave questions deterministically so paired items don't sit back-to-back.
 */
function interleaveItems(items) {
  const buckets = new Map();
  items.forEach((it) => {
    const k = it.axis || 'lie';
    if (!buckets.has(k)) buckets.set(k, []);
    buckets.get(k).push(it);
  });
  const keys = [...buckets.keys()];
  const out = [];
  let added = true;
  let round = 0;
  while (added) {
    added = false;
    for (const k of keys) {
      const arr = buckets.get(k);
      if (round < arr.length) {
        out.push(arr[round]);
        added = true;
      }
    }
    round++;
  }
  return out;
}

const ARCHETYPES = [
  {
    id: 'leader',
    name: '推進リーダー型',
    match: (s) => s.action + s.challenge + s.resilience * 0.5,
    roles: ['営業・事業開発', 'プロジェクト管理', 'コンサル'],
    strengths: ['不確実な状況でも率先して周囲を動かせる', '高い目標やプレッシャー下でも折れにくい'],
    cautions: ['独断に見えないよう合意形成の根拠を丁寧に共有する', '細部の確認抜けを防ぐ仕組みを意識する'],
  },
  {
    id: 'analyst',
    name: '戦略アナリスト型',
    match: (s) => s.logic * 1.3 + s.precision * 0.9 + s.resilience * 0.3,
    roles: ['データ分析・企画', 'ITエンジニア', '金融・リサーチ'],
    strengths: ['データと構造で課題を正確に切り分けられる', '計画性と品質意識が高く再現性のある成果を出せる'],
    cautions: ['完璧を求めすぎて初動が遅れないよう仮説段階で共有する', '論理だけでなく相手の納得感にも配慮する'],
  },
  {
    id: 'innovator',
    name: '変革開拓型',
    match: (s) => s.challenge * 1.4 + s.action * 0.8 + s.logic * 0.3,
    roles: ['新規事業・プロダクト企画', 'マーケティング', 'スタートアップ'],
    strengths: ['前例にとらわれず改善案や新機軸を打ち出せる', '変化の速い環境や新技術への適応力が高い'],
    cautions: ['既存のルールや運用現場の制約を尊重する姿勢を示す', '企画の実行・定着フェーズまでやり切る実績を語る'],
  },
  {
    id: 'specialist',
    name: '品質スペシャリスト型',
    match: (s) => s.precision * 1.4 + s.resilience * 0.6 + s.logic * 0.5,
    roles: ['開発・品質保証', '経理・法務・管理', 'インフラ運用'],
    strengths: ['高い正確性と規律で信頼されるアウトプットを維持できる', '地道な検証や長期運用でも品質を落とさない'],
    cautions: ['変化への柔軟性や主体的な改善提案のエピソードも用意する', '優先順位をつけてスピード重視の場面にも対応できることを示す'],
  },
  {
    id: 'coordinator',
    name: '共創コーディネーター型',
    match: (s) => s.coop * 1.4 + s.resilience * 0.6 + s.action * 0.5,
    roles: ['人事・広報', 'カスタマーサクセス', '法人営業・PMO'],
    strengths: ['立場の異なる関係者の意見を丁寧に調整し合意を作れる', '周囲の状況を察知しチーム全体の生産性を底上げできる'],
    cautions: ['優柔不断に見えないよう、自分の意見と譲れない基準を明確に語る', '定量的な成果や個人でやり切った実績も併せて示す'],
  },
];

export function evaluatePersonality(items, answersMap) {
  const sums = {};
  const maxs = {};
  PERSONALITY_AXES.forEach((ax) => {
    sums[ax.id] = 0;
    maxs[ax.id] = 0;
  });

  // 1. Axis scores (0..100)
  items.forEach((it) => {
    if (!it.axis) return;
    const raw = answersMap[it.id];
    if (raw === undefined) return;
    const pts = it.aIsPositive ? raw : 3 - raw;
    sums[it.axis] += pts;
    maxs[it.axis] += 3;
  });

  const scores = {};
  PERSONALITY_AXES.forEach((ax) => {
    scores[ax.id] = maxs[ax.id] > 0 ? Math.round((sums[ax.id] / maxs[ax.id]) * 100) : 50;
  });

  // 2. Pair consistency check
  const pairBuckets = new Map();
  items.forEach((it) => {
    if (!it.pairId || answersMap[it.id] === undefined) return;
    const norm = it.aIsPositive ? answersMap[it.id] : 3 - answersMap[it.id];
    if (!pairBuckets.has(it.pairId)) pairBuckets.set(it.pairId, []);
    pairBuckets.get(it.pairId).push({ item: it, norm });
  });

  let pairCount = 0;
  let contradictions = 0;
  const contradictedAxes = [];
  for (const [, list] of pairBuckets.entries()) {
    if (list.length === 2) {
      pairCount++;
      const diff = Math.abs(list[0].norm - list[1].norm);
      if (diff >= 2) {
        contradictions++;
        const axObj = PERSONALITY_AXES.find((a) => a.id === list[0].item.axis);
        if (axObj) contradictedAxes.push(axObj.label);
      }
    }
  }

  // 3. Lie-scale check (extreme unrealistic perfection)
  let lieTotal = 0;
  let lieHits = 0;
  items.forEach((it) => {
    if (!it.lieScale || answersMap[it.id] === undefined) return;
    lieTotal++;
    if (answersMap[it.id] === it.idealVal) lieHits++;
  });

  const consistencyPct = Math.max(
    0,
    Math.round(100 - (pairCount > 0 ? (contradictions / pairCount) * 65 : 0) - (lieTotal > 0 ? (lieHits / lieTotal) * 35 : 0))
  );

  let consistencyStatus = { grade: '良好', cls: 'pill-ok', note: '回答の一貫性が高く、自然な傾向が出ています。' };
  if (lieHits >= Math.max(2, Math.ceil(lieTotal * 0.5)) || consistencyPct < 60) {
    consistencyStatus = {
      grade: '要注意',
      cls: 'pill-ng',
      note:
        lieHits >= 2
          ? '極端に「完璧すぎる」回答が多く見られます。本番では無理に良く見せようとせず素直に答える方が一貫性評価が上がります。'
          : `同じ特性への回答にブレが見られました（${contradictedAxes.join('・')}）。直感で一貫して答える練習をしましょう。`,
    };
  } else if (contradictions >= 1 || lieHits >= 1) {
    consistencyStatus = {
      grade: '概ね良好',
      cls: 'pill-mid',
      note:
        contradictedAxes.length > 0
          ? `一部で回答の揺れがありました（${contradictedAxes.join('・')}）。本番では迷いすぎず普段の行動基準で揃えると安定します。`
          : '概ね自然ですが、極端な理想回答は控えめにするとさらに信頼度が高まります。',
    };
  }

  // 4. Determine archetype (or balanced if all scores within tight mid-high band)
  const vals = Object.values(scores);
  const spread = Math.max(...vals) - Math.min(...vals);
  let archetype;
  if (spread <= 15) {
    archetype = {
      id: 'balanced',
      name: 'バランス実務型',
      roles: ['総合職全般', '企画・営業・調整', 'ゼネラリスト'],
      strengths: ['極端な偏りがなく幅広い部門・職種に適応できる', '状況に応じて推進役にもサポート役にも回れる'],
      cautions: ['面接では「特に自分の軸となる強み」を1〜2点に絞って具体例で語ると印象が鮮明になる'],
    };
  } else {
    archetype = [...ARCHETYPES].sort((a, b) => b.match(scores) - a.match(scores))[0];
  }

  return {
    scores,
    axesData: PERSONALITY_AXES.map((ax) => ({ ...ax, score: scores[ax.id] })),
    consistencyPct,
    consistencyStatus,
    contradictions,
    lieHits,
    archetype,
  };
}
