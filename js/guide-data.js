/**
 * guide-data.js
 * 主要6種の適性検査 比較データおよび簡潔な著作権・商標権・免責事項
 */

export const TEST_COMPARISON = [
  {
    id: 'spi',
    name: 'SPI（SPI3）',
    trademarkOwner: 'リクルートマネジメントソリューションズ',
    industries: '全業界（最多）',
    subjects: '言語・非言語・（英語）',
    calculator: 'Web：可 ／ TC：不可',
    pacing: '約35分（難易度変動）',
    strategy: '推論・確率・損益算・仕事算と二語の関係を優先',
  },
  {
    id: 'tamatebako',
    name: '玉手箱',
    trademarkOwner: '日本エス・エイチ・エル（SHL）',
    industries: '金融・商社・コンサル・大手',
    subjects: '四則逆算・図表・空欄・言語・英語',
    calculator: '可（必須レベル）',
    pacing: '超高速（1問10〜50秒）',
    strategy: '電卓操作の習熟と本文限定のA/B/C論理判定',
  },
  {
    id: 'tgweb',
    name: 'TG-WEB',
    trademarkOwner: 'ヒューマネージ',
    industries: 'コンサル・IT・外資・メーカー',
    subjects: '従来型（展開図・暗号・推理）／新型',
    calculator: '自宅Web：可',
    pacing: '従来型：難問少数／新型：高速大量',
    strategy: '展開図・暗号・嘘つき推理の解法パターン暗記が有効',
  },
  {
    id: 'cab',
    name: 'CAB',
    trademarkOwner: '日本エス・エイチ・エル（SHL）',
    industries: 'IT・SIer・エンジニア職',
    subjects: '暗算・法則性・命令表・暗号',
    calculator: '暗算不可を想定',
    pacing: '超高速（暗算50問9分等）',
    strategy: '空白マス・色・回転を個別に追う消去法で時短',
  },
  {
    id: 'gab',
    name: 'GAB',
    trademarkOwner: '日本エス・エイチ・エル（SHL）',
    industries: '総合商社・金融・コンサル総合職',
    subjects: '言語（A/B/C）・計数（複合図表）',
    calculator: 'Web：可 ／ C-GAB：不可',
    pacing: '高密度データの高速読解',
    strategy: 'B（矛盾）とC（情報不足）の厳密な線引き',
  },
  {
    id: 'scoa',
    name: 'SCOA',
    trademarkOwner: '日本経営協会（NOMA）',
    industries: '公務員・インフラ・中堅〜大手',
    subjects: '言語・数理・論理・英語・常識',
    calculator: '不可',
    pacing: '60分120問（約30秒/問）',
    strategy: '難問を飛ばし5科目の基礎問題を高速回収',
  },
];

export const LEGAL_NOTICE = {
  items: [
    {
      heading: 'オリジナル教材（著作権）',
      body: '本サイトの問題文・長文・データ表・SVG図形・解説・自動生成ロジックはすべて独自に新規作成したオリジナル教材です。過去問・公式問題・市販書籍の複製や翻案は一切含みません。',
    },
    {
      heading: '非公式・商標権表記',
      body: '本サイトは下記のいずれの企業・団体とも無関係の非公式学習サイトです。試験名は対策対象の説明目的でのみ記載しています。',
      trademarks: [
        '「SPI」「SPI3」：株式会社リクルートマネジメントソリューションズの登録商標',
        '「玉手箱」「CAB」「GAB」「C-GAB」：日本エス・エイチ・エル株式会社（SHL）の登録商標',
        '「TG-WEB」：株式会社ヒューマネージの登録商標',
        '「SCOA」：一般社団法人日本経営協会（NOMA）の登録商標',
      ],
    },
    {
      heading: '免責事項・データ保存',
      body: '最新の出題形式や電卓可否は必ず公式案内をご確認ください。学習履歴はお使いのブラウザ（localStorage）にのみ保存され、外部送信されません。ソースコードはMITライセンスで公開しています。',
    },
  ],
};
