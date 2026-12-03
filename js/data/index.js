/**
 * data/index.js
 * 6種の適性検査テストメタデータおよび独自オリジナル精選問題280問の統合エントリ
 */

import { spiQuestions } from './spi.js';
import { spiQuestionsExtra } from './spi-2.js';
import { tamatebakoQuestions } from './tamatebako.js';
import { tamatebakoQuestionsExtra } from './tamatebako-2.js';
import { tgwebQuestions } from './tgweb.js';
import { tgwebQuestionsExtra } from './tgweb-2.js';
import { cabQuestions } from './cab.js';
import { cabQuestionsExtra } from './cab-2.js';
import { gabQuestions } from './gab.js';
import { gabQuestionsExtra } from './gab-2.js';
import { scoaQuestions } from './scoa.js';
import { scoaQuestionsExtra } from './scoa-2.js';

export const TEST_META = {
  spi: {
    id: 'spi',
    name: 'SPI',
    color: 'spi',
    mockConfig: { count: 15, durationSec: 15 * 60 },
  },
  tamatebako: {
    id: 'tamatebako',
    name: '玉手箱',
    color: 'tamatebako',
    mockConfig: { count: 15, durationSec: 12 * 60 },
  },
  tgweb: {
    id: 'tgweb',
    name: 'TG-WEB',
    color: 'tgweb',
    mockConfig: { count: 12, durationSec: 16 * 60 },
  },
  cab: {
    id: 'cab',
    name: 'CAB',
    color: 'cab',
    mockConfig: { count: 15, durationSec: 11 * 60 },
  },
  gab: {
    id: 'gab',
    name: 'GAB',
    color: 'gab',
    mockConfig: { count: 12, durationSec: 12 * 60 },
  },
  scoa: {
    id: 'scoa',
    name: 'SCOA',
    color: 'scoa',
    mockConfig: { count: 15, durationSec: 9 * 60 },
  },
};

export const TEST_ORDER = ['spi', 'tamatebako', 'tgweb', 'cab', 'gab', 'scoa'];

export const ALL_QUESTIONS = [
  ...spiQuestions,
  ...spiQuestionsExtra,
  ...tamatebakoQuestions,
  ...tamatebakoQuestionsExtra,
  ...tgwebQuestions,
  ...tgwebQuestionsExtra,
  ...cabQuestions,
  ...cabQuestionsExtra,
  ...gabQuestions,
  ...gabQuestionsExtra,
  ...scoaQuestions,
  ...scoaQuestionsExtra,
];

export const QUESTION_MAP = new Map(ALL_QUESTIONS.map((q) => [q.id, q]));

export function getQuestionsByTest(testId) {
  return ALL_QUESTIONS.filter((q) => q.test === testId);
}

export function getTestSections(testId) {
  const qs = getQuestionsByTest(testId);
  return [...new Set(qs.map((q) => q.section))];
}
