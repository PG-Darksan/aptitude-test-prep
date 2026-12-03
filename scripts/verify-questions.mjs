/**
 * scripts/verify-questions.mjs
 * Validates all 280 curated aptitude questions AND all 36 personality assessment items + evaluator.
 */

import { ALL_QUESTIONS, TEST_META, TEST_ORDER } from '../js/data/index.js';
import {
  PERSONALITY_AXES,
  PERSONALITY_ITEMS,
  getPersonalityItems,
  evaluatePersonality,
} from '../js/data/personality.js';

let errors = 0;
function fail(msg) {
  console.error('❌ FAIL:', msg);
  errors++;
}

// 1. Validate all curated aptitude questions
const ids = new Set();
const perTestCounts = {};

for (const q of ALL_QUESTIONS) {
  if (!q.id || typeof q.id !== 'string') fail(`Missing id on question: ${q.title}`);
  if (ids.has(q.id)) fail(`Duplicate question id: ${q.id}`);
  ids.add(q.id);

  if (!TEST_META[q.test]) fail(`Invalid test '${q.test}' on ${q.id}`);
  perTestCounts[q.test] = (perTestCounts[q.test] || 0) + 1;

  if (!q.section || !q.category || !q.title || !q.question) {
    fail(`Missing required text fields on ${q.id}`);
  }
  if (![1, 2, 3].includes(q.difficulty)) fail(`Invalid difficulty on ${q.id}: ${q.difficulty}`);
  if (!Array.isArray(q.options) || q.options.length < 3 || q.options.length > 5) {
    fail(`Invalid options length on ${q.id}`);
  }
  if (typeof q.answer !== 'number' || q.answer < 0 || q.answer >= q.options.length) {
    fail(`Answer index out of range on ${q.id}: ${q.answer}`);
  }

  const optKeys = q.options.map((o) =>
    typeof o === 'object' && o !== null ? `${o.svg || ''}|${o.text || ''}` : String(o)
  );
  if (new Set(optKeys).size !== optKeys.length) {
    fail(`Duplicate option detected on ${q.id}`);
  }

  if (!q.explanation || !q.explanation.summary || !Array.isArray(q.explanation.steps) || q.explanation.steps.length === 0) {
    fail(`Incomplete explanation on ${q.id}`);
  }

  const expectedLetter = String.fromCharCode(65 + q.answer);
  const parenMatch = q.explanation.summary.match(/\(([A-E])\)/);
  if (parenMatch && parenMatch[1] !== expectedLetter) {
    fail(`Explanation letter mismatch on ${q.id}: summary says (${parenMatch[1]}), answer is ${expectedLetter}`);
  }
  const abcMatch = q.explanation.summary.match(/正解は\s*([A-C])[： （(]/);
  if (abcMatch && abcMatch[1] !== expectedLetter) {
    fail(`ABC Explanation letter mismatch on ${q.id}: summary says ${abcMatch[1]}, answer is ${expectedLetter}`);
  }

  if (q.visualSvg && q.visualSvg.includes('<svg') && !q.visualSvg.includes('</svg>')) {
    fail(`Unclosed <svg> tag on ${q.id}`);
  }
  if (q.visualSvg && (q.visualSvg.includes('NaN') || q.visualSvg.includes('undefined'))) {
    fail(`NaN/undefined in visualSvg on ${q.id}`);
  }
}

console.log(`✅ Curated aptitude questions validated: ${ALL_QUESTIONS.length} total`);
for (const tid of TEST_ORDER) {
  console.log(`   - ${TEST_META[tid].name}: ${perTestCounts[tid] || 0}問`);
}

// 2. Validate personality items & evaluator
const pIds = new Set();
const axisSet = new Set(PERSONALITY_AXES.map((a) => a.id));
for (const it of PERSONALITY_ITEMS) {
  if (!it.id || pIds.has(it.id)) fail(`Invalid/duplicate personality id: ${it.id}`);
  pIds.add(it.id);
  if (!it.a || !it.b) fail(`Missing A/B text on personality item ${it.id}`);
  if (!it.lieScale && !axisSet.has(it.axis)) fail(`Invalid axis on ${it.id}`);
}

const fullItems = getPersonalityItems('full');
const quickItems = getPersonalityItems('quick');
if (fullItems.length !== 36) fail(`Expected 36 full personality items, got ${fullItems.length}`);
if (quickItems.length !== 20) fail(`Expected 20 quick personality items, got ${quickItems.length}`);

// Consistent honest answers test
const honestAnswers = {};
fullItems.forEach((it) => {
  if (it.lieScale) honestAnswers[it.id] = it.idealVal === 3 ? 0 : 3;
  else honestAnswers[it.id] = it.aIsPositive ? 3 : 0;
});
const honestRes = evaluatePersonality(fullItems, honestAnswers);
if (honestRes.consistencyPct !== 100) {
  fail(`Expected 100% consistency for fully consistent honest answers, got ${honestRes.consistencyPct}%`);
}

// Contradictory + lie-scale test
const fakeAnswers = {};
fullItems.forEach((it) => {
  if (it.lieScale) fakeAnswers[it.id] = it.idealVal;
  else fakeAnswers[it.id] = 3; // Always A regardless of reverse coding
});
const fakeRes = evaluatePersonality(fullItems, fakeAnswers);
if (fakeRes.consistencyPct >= 50 || fakeRes.consistencyStatus.grade !== '要注意') {
  fail(`Expected low consistency '要注意' for contradictory+lie answers, got ${fakeRes.consistencyPct}% (${fakeRes.consistencyStatus.grade})`);
}

console.log(`✅ Personality assessment validated: ${PERSONALITY_ITEMS.length} items (quick: ${quickItems.length}, full: ${fullItems.length})`);

if (errors > 0) {
  console.error(`\nFound ${errors} error(s).`);
  process.exit(1);
} else {
  console.log('\n🎉 All checks passed with 0 errors!');
}
