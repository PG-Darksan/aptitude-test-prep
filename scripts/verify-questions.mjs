/**
 * scripts/verify-questions.mjs
 * Validates all curated questions AND stress-tests all 7 procedural generators.
 */

import { ALL_QUESTIONS, TEST_META, TEST_ORDER } from '../js/data/index.js';
import { DRILL_GENERATORS, generateDrillQuestion } from '../js/generators.js';

let errors = 0;
function fail(msg) {
  console.error('❌ FAIL:', msg);
  errors++;
}

// 1. Validate Curated Questions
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

  // Ensure all options are distinct (compare string or SVG content)
  const optKeys = q.options.map((o) =>
    typeof o === 'object' && o !== null ? `${o.svg || ''}|${o.text || ''}` : String(o)
  );
  if (new Set(optKeys).size !== optKeys.length) {
    fail(`Duplicate option detected on ${q.id}: ${JSON.stringify(optKeys.map((s) => s.slice(0, 60)))}`);
  }

  // Check explanation
  if (!q.explanation || !q.explanation.summary || !Array.isArray(q.explanation.steps) || q.explanation.steps.length === 0) {
    fail(`Incomplete explanation on ${q.id}`);
  }

  // Check summary letter matches answer index when formatted as "(A)".."(E)" or "A："
  const expectedLetter = String.fromCharCode(65 + q.answer);
  const parenMatch = q.explanation.summary.match(/\(([A-E])\)/);
  if (parenMatch && parenMatch[1] !== expectedLetter) {
    fail(`Explanation letter mismatch on ${q.id}: summary says (${parenMatch[1]}), answer index is ${q.answer} (${expectedLetter})`);
  }
  const abcMatch = q.explanation.summary.match(/正解は\s*([A-C])[： （(]/);
  if (abcMatch && abcMatch[1] !== expectedLetter) {
    fail(`ABC Explanation letter mismatch on ${q.id}: summary says ${abcMatch[1]}, answer index is ${q.answer} (${expectedLetter})`);
  }

  // Verify no unclosed SVG tags if visualSvg exists
  if (q.visualSvg && q.visualSvg.includes('<svg') && !q.visualSvg.includes('</svg>')) {
    fail(`Unclosed <svg> tag on ${q.id}`);
  }
  if (q.visualSvg && (q.visualSvg.includes('NaN') || q.visualSvg.includes('undefined'))) {
    fail(`NaN/undefined in visualSvg on ${q.id}`);
  }
}

console.log(`✅ Curated questions validated: ${ALL_QUESTIONS.length} total`);
for (const tid of TEST_ORDER) {
  console.log(`   - ${TEST_META[tid].name}: ${perTestCounts[tid] || 0}問`);
}

// 2. Stress-test all 7 procedural generators (100 runs x 3 difficulties each = 2,100 generated items)
let totalGenerated = 0;
for (const gen of DRILL_GENERATORS) {
  for (const diff of [1, 2, 3]) {
    for (let i = 0; i < 100; i++) {
      const q = generateDrillQuestion(gen.id, diff);
      totalGenerated++;
      if (!Array.isArray(q.options) || q.options.length !== 5) {
        fail(`Generator ${gen.id} diff=${diff} produced ${q.options?.length} options`);
        break;
      }
      if (q.answer < 0 || q.answer >= 5) {
        fail(`Generator ${gen.id} diff=${diff} answer out of range: ${q.answer}`);
        break;
      }
      const optKeys = q.options.map((o) =>
        typeof o === 'object' && o !== null ? `${o.svg || ''}|${o.text || ''}` : String(o)
      );
      if (new Set(optKeys).size !== 5) {
        fail(`Generator ${gen.id} diff=${diff} produced duplicate options`);
        break;
      }
      const serialized = JSON.stringify({ q: q.question, opts: optKeys, steps: q.explanation.steps });
      if (serialized.includes('NaN') || serialized.includes('undefined') || serialized.includes('Infinity')) {
        fail(`Generator ${gen.id} diff=${diff} produced NaN/undefined/Infinity: ${q.question}`);
        break;
      }
    }
  }
}

console.log(`✅ Procedural generators stress-tested: ${totalGenerated} generated questions across ${DRILL_GENERATORS.length} generators`);

if (errors > 0) {
  console.error(`\nFound ${errors} error(s).`);
  process.exit(1);
} else {
  console.log('\n🎉 All checks passed with 0 errors!');
}
