/**
 * data/index.js
 * 6種の適性検査テストメタデータおよび独自オリジナル問題集の統合エントリ
 */

import { spiQuestions } from './spi.js';
import { tamatebakoQuestions } from './tamatebako.js';
import { tgwebQuestions } from './tgweb.js';
import { cabQuestions } from './cab.js';
import { gabQuestions } from './gab.js';
import { scoaQuestions } from './scoa.js';

export const TEST_META = {
  spi: {
    id: 'spi',
    name: 'SPI',
    fullName: 'SPI（SPI3対策・独自問題）',
    badge: '国内シェア最大級',
    color: 'spi',
    tagline: '推論・損益算・仕事算・二語の関係・長文読解・英語までバランス良く演習',
    provider: '株式会社リクルートマネジメントソリューションズ（登録商標）',
    calculatorNote: 'Webテスティングは電卓可／テストセンターは電卓不可',
    mockConfig: { count: 12, durationSec: 12 * 60, label: 'SPI対策 ミニ模擬（12問・12分）' },
  },
  tamatebako: {
    id: 'tamatebako',
    name: '玉手箱',
    fullName: '玉手箱（計数・言語・英語対策）',
    badge: 'スピード＆電卓活用',
    color: 'tamatebako',
    tagline: '四則逆算・図表の読み取り・空欄推測・GAB形式A/B/C論理読解を徹底訓練',
    provider: '日本エス・エイチ・エル株式会社（登録商標）',
    calculatorNote: '計数セクションは電卓使用可（高速処理が鍵）',
    mockConfig: { count: 12, durationSec: 10 * 60, label: '玉手箱対策 スピード模擬（12問・10分）' },
  },
  tgweb: {
    id: 'tgweb',
    name: 'TG-WEB',
    fullName: 'TG-WEB（従来型・新型対策）',
    badge: '高難度パズル＆推理',
    color: 'tgweb',
    tagline: '立体展開図SVG・暗号解読・嘘つき推理・円卓配置・抽象評論文に挑戦',
    provider: '株式会社ヒューマネージ（登録商標）',
    calculatorNote: '自宅受検型は電卓可（従来型は思考力・空間把握重視）',
    mockConfig: { count: 10, durationSec: 14 * 60, label: 'TG-WEB対策 難関模擬（10問・14分）' },
  },
  cab: {
    id: 'cab',
    name: 'CAB',
    fullName: 'CAB（IT・エンジニア適性対策）',
    badge: '暗算・法則性・命令表・暗号',
    color: 'cab',
    tagline: 'プログラム生成による図形SVGで法則性・命令表・暗号解読と高速暗算を習得',
    provider: '日本エス・エイチ・エル株式会社（登録商標）',
    calculatorNote: 'Web-CABでは暗算・図形変換とも時間圧が非常に強い（暗算は電卓不可練習推奨）',
    mockConfig: { count: 12, durationSec: 9 * 60, label: 'CAB対策 IT適性模擬（12問・9分）' },
  },
  gab: {
    id: 'gab',
    name: 'GAB',
    fullName: 'GAB（総合職・商社・金融対策）',
    badge: '精読論理＆複合図表',
    color: 'gab',
    tagline: '厳密なA/B/C論理判定と棒グラフ・折れ線グラフ・経営指標の複合分析を演習',
    provider: '日本エス・エイチ・エル株式会社（登録商標）',
    calculatorNote: 'Web-GABは電卓使用可（テストセンター型C-GABは電卓不可）',
    mockConfig: { count: 10, durationSec: 10 * 60, label: 'GAB対策 総合職模擬（10問・10分）' },
  },
  scoa: {
    id: 'scoa',
    name: 'SCOA',
    fullName: 'SCOA（5科目総合基礎能力対策）',
    badge: '5科目・超高速処理',
    color: 'scoa',
    tagline: '言語・数理・論理・常識・英語の幅広い基礎学力を1問30秒ペースで鍛える',
    provider: '一般社団法人日本経営協会（登録商標）',
    calculatorNote: '原則電卓不可（中学〜高校基礎を反射的に処理）',
    mockConfig: { count: 12, durationSec: 7 * 60, label: 'SCOA対策 5科目スピード模擬（12問・7分）' },
  },
};

export const TEST_ORDER = ['spi', 'tamatebako', 'tgweb', 'cab', 'gab', 'scoa'];

export const ALL_QUESTIONS = [
  ...spiQuestions,
  ...tamatebakoQuestions,
  ...tgwebQuestions,
  ...cabQuestions,
  ...gabQuestions,
  ...scoaQuestions,
];

export const QUESTION_MAP = new Map(ALL_QUESTIONS.map((q) => [q.id, q]));

export function getQuestionsByTest(testId) {
  return ALL_QUESTIONS.filter((q) => q.test === testId);
}

export function getTestSections(testId) {
  const qs = getQuestionsByTest(testId);
  return [...new Set(qs.map((q) => q.section))];
}
