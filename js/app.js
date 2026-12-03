/**
 * app.js
 * 適性検査ラボ メインSPAコントローラ（簡潔・機能重視UI）
 */

import {
  ALL_QUESTIONS,
  TEST_META,
  TEST_ORDER,
  getQuestionsByTest,
  getTestSections,
} from './data/index.js';
import { DRILL_GENERATORS, generateDrillQuestion } from './generators.js';
import { TEST_COMPARISON, LEGAL_NOTICE } from './guide-data.js';
import {
  loadState,
  saveState,
  recordQuestionAttempt,
  toggleBookmark,
  recordDrillResult,
  resetAllProgress,
} from './storage.js';
import { createCalculatorWidget } from './components/calculator.js';
import { renderQuestionWorkspace } from './components/question-view.js';
import { createMockExamController } from './components/mock-exam.js';

let appState = loadState();
let currentView = 'home';

let practiceFilter = {
  test: 'all',
  section: 'all',
  difficulty: 'all',
  status: 'all',
};
let practiceSession = null;

let drillConfig = {
  generatorId: 'tamatebako_reverse',
  difficulty: 2,
};
let drillSession = null;

const mainEl = document.getElementById('app-main');
const calcHostEl = document.getElementById('calc-floating-host');
const themeBtn = document.getElementById('btn-theme-toggle');

createCalculatorWidget(calcHostEl);
let calcOpen = false;

function toggleCalculator(forceState) {
  calcOpen = typeof forceState === 'boolean' ? forceState : !calcOpen;
  calcHostEl.classList.toggle('hidden', !calcOpen);
}

calcHostEl.addEventListener('click', (e) => {
  if (e.target.closest('[data-calc-close]')) toggleCalculator(false);
});

const mockController = createMockExamController({
  container: mainEl,
  appState,
  onToggleCalc: () => toggleCalculator(),
  onStateUpdated: () => {},
});

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  appState.theme = theme;
  saveState(appState);
  if (themeBtn) {
    themeBtn.textContent = theme === 'dark' ? '☀' : '☾';
    themeBtn.setAttribute('aria-label', theme === 'dark' ? 'ライトモード' : 'ダークモード');
  }
}

function clearActiveTimers() {
  if (practiceSession && practiceSession.timerId) {
    clearInterval(practiceSession.timerId);
    practiceSession.timerId = null;
  }
  if (drillSession && drillSession.timerId) {
    clearInterval(drillSession.timerId);
    drillSession.timerId = null;
  }
  mockController.cleanup();
}

function setActiveNav(view) {
  document.querySelectorAll('[data-nav]').forEach((el) => {
    const active = el.dataset.nav === view || (view === 'practice' && el.dataset.nav === 'home');
    el.classList.toggle('active', active);
    if (active) el.setAttribute('aria-current', 'page');
    else el.removeAttribute('aria-current');
  });
}

function navigate(view, opts = {}) {
  clearActiveTimers();
  currentView = view;
  setActiveNav(view);
  window.scrollTo({ top: 0, behavior: 'instant' });

  switch (view) {
    case 'home':
      renderHomeView();
      break;
    case 'practice':
      startPracticeSession(opts.questions || getFilteredQuestions());
      break;
    case 'drill':
      if (opts.generatorId) drillConfig.generatorId = opts.generatorId;
      renderDrillView();
      break;
    case 'mock':
      if (opts.testId) mockController.startMock(opts.testId);
      else mockController.showSetup();
      break;
    case 'guide':
      renderGuideView();
      break;
    case 'progress':
      renderProgressView();
      break;
    case 'legal':
      renderLegalView();
      break;
    default:
      renderHomeView();
  }
}

function getFilteredQuestions() {
  return ALL_QUESTIONS.filter((q) => {
    if (practiceFilter.test !== 'all' && q.test !== practiceFilter.test) return false;
    if (practiceFilter.section !== 'all' && q.section !== practiceFilter.section) return false;
    if (practiceFilter.difficulty !== 'all' && q.difficulty !== Number(practiceFilter.difficulty)) return false;
    const rec = appState.answers[q.id];
    if (practiceFilter.status === 'unanswered' && rec) return false;
    if (practiceFilter.status === 'wrong' && (!rec || rec.lastCorrect)) return false;
    if (practiceFilter.status === 'bookmarked' && !appState.bookmarks.includes(q.id)) return false;
    return true;
  });
}

function getTestStats(testId) {
  const qs = getQuestionsByTest(testId);
  let answered = 0;
  let correct = 0;
  qs.forEach((q) => {
    const rec = appState.answers[q.id];
    if (rec) {
      answered++;
      if (rec.lastCorrect) correct++;
    }
  });
  return {
    total: qs.length,
    answered,
    correct,
    pct: answered > 0 ? Math.round((correct / answered) * 100) : 0,
    completion: Math.round((answered / qs.length) * 100),
  };
}

// ============================================================================
// VIEW 1: 演習ホーム（コンパクト）
// ============================================================================
function renderHomeView() {
  const totalCurated = ALL_QUESTIONS.length;
  const totalAnswered = Object.keys(appState.answers).length;
  const totalCorrect = Object.values(appState.answers).filter((r) => r.lastCorrect).length;
  const wrongCount = Object.values(appState.answers).filter((r) => !r.lastCorrect).length;
  const bmCount = appState.bookmarks.length;

  const testCardsHtml = TEST_ORDER.map((tid) => {
    const meta = TEST_META[tid];
    const st = getTestStats(tid);
    const secs = getTestSections(tid);
    return `<article class="test-card" data-test-card="${tid}">
      <div class="test-card-head">
        <span class="test-pill pill-${meta.color}">${meta.name}</span>
        <span class="test-card-count">${st.answered}/${st.total}問</span>
      </div>
      <div class="test-card-tags">
        ${secs.map((s) => `<span class="mini-tag">${s}</span>`).join('')}
      </div>
      <div class="progress-track">
        <div class="progress-fill fill-${meta.color}" style="width:${st.completion}%"></div>
      </div>
      <div class="test-card-actions">
        <button type="button" class="btn btn-primary btn-sm" data-quick-practice="${tid}">演習</button>
        <button type="button" class="btn btn-ghost btn-sm" data-quick-mock="${tid}">模擬</button>
      </div>
    </article>`;
  }).join('');

  const availableSections =
    practiceFilter.test === 'all'
      ? [...new Set(ALL_QUESTIONS.map((q) => q.section))]
      : getTestSections(practiceFilter.test);
  if (practiceFilter.section !== 'all' && !availableSections.includes(practiceFilter.section)) {
    practiceFilter.section = 'all';
  }
  const filtered = getFilteredQuestions();

  mainEl.innerHTML = `
    <section class="home-top-bar">
      <div class="home-top-left">
        <h1 class="home-compact-title">企業適性検査 対策演習</h1>
        <div class="compact-stat-chips">
          <span class="stat-chip">進捗 <strong>${totalAnswered}/${totalCurated}</strong></span>
          <span class="stat-chip">正答率 <strong>${totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0}%</strong></span>
        </div>
      </div>
      <div class="home-top-actions">
        <button type="button" class="btn btn-soft btn-sm" id="btn-review-wrong" ${wrongCount === 0 ? 'disabled' : ''}>誤答復習 (${wrongCount})</button>
        <button type="button" class="btn btn-soft btn-sm" id="btn-review-bm" ${bmCount === 0 ? 'disabled' : ''}>保存 (${bmCount})</button>
        <button type="button" class="btn btn-outline btn-sm" id="hero-go-drill">∞ 無限ドリル</button>
        <button type="button" class="btn btn-primary btn-sm" id="hero-go-mock">模擬テスト</button>
      </div>
    </section>

    <section class="section-block">
      <div class="test-cards-grid">${testCardsHtml}</div>
    </section>

    <section class="section-block">
      <div class="filter-panel">
        <div class="filter-panel-head">
          <h2 class="section-title">絞り込み演習</h2>
          <div class="filter-match-count"><strong>${filtered.length}</strong> 問</div>
        </div>

        <div class="filter-controls">
          <select id="flt-test" aria-label="試験種別">
            <option value="all" ${practiceFilter.test === 'all' ? 'selected' : ''}>全試験</option>
            ${TEST_ORDER.map((tid) => `<option value="${tid}" ${practiceFilter.test === tid ? 'selected' : ''}>${TEST_META[tid].name}</option>`).join('')}
          </select>
          <select id="flt-section" aria-label="分野">
            <option value="all" ${practiceFilter.section === 'all' ? 'selected' : ''}>全分野</option>
            ${availableSections.map((s) => `<option value="${s}" ${practiceFilter.section === s ? 'selected' : ''}>${s}</option>`).join('')}
          </select>
          <select id="flt-diff" aria-label="難易度">
            <option value="all" ${practiceFilter.difficulty === 'all' ? 'selected' : ''}>全難易度</option>
            <option value="1" ${practiceFilter.difficulty === '1' ? 'selected' : ''}>基礎</option>
            <option value="2" ${practiceFilter.difficulty === '2' ? 'selected' : ''}>標準</option>
            <option value="3" ${practiceFilter.difficulty === '3' ? 'selected' : ''}>発展</option>
          </select>
          <select id="flt-status" aria-label="状況">
            <option value="all" ${practiceFilter.status === 'all' ? 'selected' : ''}>すべて</option>
            <option value="unanswered" ${practiceFilter.status === 'unanswered' ? 'selected' : ''}>未解答</option>
            <option value="wrong" ${practiceFilter.status === 'wrong' ? 'selected' : ''}>誤答</option>
            <option value="bookmarked" ${practiceFilter.status === 'bookmarked' ? 'selected' : ''}>保存済</option>
          </select>
        </div>

        <div class="filter-action-row">
          <button type="button" class="btn btn-primary btn-sm" id="btn-launch-filtered" ${filtered.length === 0 ? 'disabled' : ''}>開始</button>
          <button type="button" class="btn btn-outline btn-sm" id="btn-launch-shuffled" ${filtered.length === 0 ? 'disabled' : ''}>シャッフル開始</button>
        </div>
      </div>
    </section>

    <section class="section-block">
      <div class="section-head-row">
        <h2 class="section-title">無限ドリル（自動生成）</h2>
      </div>
      <div class="drill-chip-grid">
        ${DRILL_GENERATORS.map(
          (g) => `<button type="button" class="drill-launch-chip" data-launch-drill="${g.id}">
            <span class="test-pill pill-${TEST_META[g.test].color}">${TEST_META[g.test].name}</span>
            <span class="drill-chip-name">${g.name.replace(/^[^・]+・/, '')}</span>
          </button>`
        ).join('')}
      </div>
    </section>
  `;

  mainEl.querySelector('#hero-go-drill').addEventListener('click', () => navigate('drill'));
  mainEl.querySelector('#hero-go-mock').addEventListener('click', () => navigate('mock'));

  mainEl.querySelector('#btn-review-wrong').addEventListener('click', () => {
    const wrongQs = ALL_QUESTIONS.filter((q) => appState.answers[q.id] && !appState.answers[q.id].lastCorrect);
    if (wrongQs.length > 0) navigate('practice', { questions: wrongQs });
  });
  mainEl.querySelector('#btn-review-bm').addEventListener('click', () => {
    const bmQs = ALL_QUESTIONS.filter((q) => appState.bookmarks.includes(q.id));
    if (bmQs.length > 0) navigate('practice', { questions: bmQs });
  });

  mainEl.querySelectorAll('[data-quick-practice]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tid = btn.dataset.quickPractice;
      practiceFilter = { test: tid, section: 'all', difficulty: 'all', status: 'all' };
      navigate('practice', { questions: getQuestionsByTest(tid) });
    });
  });

  mainEl.querySelectorAll('[data-quick-mock]').forEach((btn) => {
    btn.addEventListener('click', () => navigate('mock', { testId: btn.dataset.quickMock }));
  });

  mainEl.querySelectorAll('[data-launch-drill]').forEach((btn) => {
    btn.addEventListener('click', () => navigate('drill', { generatorId: btn.dataset.launchDrill }));
  });

  mainEl.querySelector('#flt-test').addEventListener('change', (e) => {
    practiceFilter.test = e.target.value;
    practiceFilter.section = 'all';
    renderHomeView();
  });
  mainEl.querySelector('#flt-section').addEventListener('change', (e) => {
    practiceFilter.section = e.target.value;
    renderHomeView();
  });
  mainEl.querySelector('#flt-diff').addEventListener('change', (e) => {
    practiceFilter.difficulty = e.target.value;
    renderHomeView();
  });
  mainEl.querySelector('#flt-status').addEventListener('change', (e) => {
    practiceFilter.status = e.target.value;
    renderHomeView();
  });

  mainEl.querySelector('#btn-launch-filtered').addEventListener('click', () => {
    navigate('practice', { questions: getFilteredQuestions() });
  });
  mainEl.querySelector('#btn-launch-shuffled').addEventListener('click', () => {
    const list = [...getFilteredQuestions()];
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    navigate('practice', { questions: list });
  });
}

// ============================================================================
// VIEW 2: 問題演習
// ============================================================================
function startPracticeSession(questions) {
  clearActiveTimers();
  if (!questions || questions.length === 0) {
    renderHomeView();
    return;
  }

  practiceSession = {
    questions,
    index: 0,
    selected: null,
    revealed: false,
    startMs: Date.now(),
    elapsedSec: 0,
    timerId: null,
    scratchText: '',
    sessionCorrect: 0,
    sessionAnswered: 0,
  };

  startPracticeQuestionTimer();
  renderPracticeView();
}

function startPracticeQuestionTimer() {
  if (practiceSession.timerId) clearInterval(practiceSession.timerId);
  practiceSession.startMs = Date.now();
  practiceSession.elapsedSec = 0;
  practiceSession.timerId = setInterval(() => {
    if (!practiceSession || practiceSession.revealed) return;
    practiceSession.elapsedSec = Math.floor((Date.now() - practiceSession.startMs) / 1000);
    const el = document.getElementById('practice-timer-display');
    if (el) el.textContent = `${practiceSession.elapsedSec}秒`;
  }, 1000);
}

function renderPracticeView() {
  const s = practiceSession;
  if (!s) {
    renderHomeView();
    return;
  }

  if (s.index >= s.questions.length) {
    clearActiveTimers();
    const pct = s.sessionAnswered > 0 ? Math.round((s.sessionCorrect / s.sessionAnswered) * 100) : 0;
    mainEl.innerHTML = `
      <div class="session-done-card">
        <h1>演習完了</h1>
        <div class="result-score-big">${s.sessionCorrect} <span>/ ${s.sessionAnswered}（${pct}%）</span></div>
        <div class="session-done-actions">
          <button type="button" class="btn btn-primary" id="btn-done-home">ホームへ</button>
          <button type="button" class="btn btn-outline" id="btn-done-retry">もう一度</button>
        </div>
      </div>
    `;
    mainEl.querySelector('#btn-done-home').addEventListener('click', () => navigate('home'));
    mainEl.querySelector('#btn-done-retry').addEventListener('click', () => startPracticeSession(s.questions));
    return;
  }

  const q = s.questions[s.index];
  mainEl.innerHTML = `
    <div class="workspace-top-bar">
      <button type="button" class="btn btn-ghost btn-sm" id="btn-practice-back">← 戻る</button>
      <span class="workspace-progress-pill">正答 <strong>${s.sessionCorrect}</strong>/${s.sessionAnswered}</span>
    </div>
    <div id="practice-q-slot"></div>
  `;

  mainEl.querySelector('#btn-practice-back').addEventListener('click', () => navigate('home'));

  const slot = mainEl.querySelector('#practice-q-slot');
  renderQuestionWorkspace(slot, {
    question: q,
    index: s.index,
    total: s.questions.length,
    selectedOption: s.selected,
    revealed: s.revealed,
    isBookmarked: appState.bookmarks.includes(q.id),
    elapsedSec: s.elapsedSec,
    scratchText: s.scratchText,
    onSelect: (idx) => {
      if (s.revealed) return;
      s.selected = idx;
      renderPracticeView();
    },
    onSubmit: () => {
      if (s.selected === null || s.revealed) return;
      s.revealed = true;
      s.elapsedSec = Math.max(1, Math.round((Date.now() - s.startMs) / 1000));
      const isOk = s.selected === q.answer;
      s.sessionAnswered++;
      if (isOk) s.sessionCorrect++;
      recordQuestionAttempt(appState, q.id, isOk, s.elapsedSec);
      renderPracticeView();
    },
    onPrev: () => {
      if (s.index > 0) {
        s.index--;
        s.selected = null;
        s.revealed = false;
        s.scratchText = '';
        startPracticeQuestionTimer();
        renderPracticeView();
      }
    },
    onNext: () => {
      s.index++;
      s.selected = null;
      s.revealed = false;
      s.scratchText = '';
      if (s.index < s.questions.length) startPracticeQuestionTimer();
      renderPracticeView();
    },
    onToggleBookmark: () => {
      toggleBookmark(appState, q.id);
      renderPracticeView();
    },
    onToggleCalc: () => toggleCalculator(),
    onScratchChange: (v) => {
      s.scratchText = v;
    },
  });
}

// ============================================================================
// VIEW 3: 無限ドリル
// ============================================================================
function nextDrillQuestion() {
  if (drillSession && drillSession.timerId) clearInterval(drillSession.timerId);
  const q = generateDrillQuestion(drillConfig.generatorId, drillConfig.difficulty);
  if (!drillSession || drillSession.generatorId !== drillConfig.generatorId) {
    drillSession = {
      generatorId: drillConfig.generatorId,
      question: q,
      count: 0,
      correct: 0,
      streak: 0,
      totalSec: 0,
      selected: null,
      revealed: false,
      startMs: Date.now(),
      elapsedSec: 0,
      timerId: null,
      scratchText: '',
    };
  } else {
    drillSession.question = q;
    drillSession.selected = null;
    drillSession.revealed = false;
    drillSession.startMs = Date.now();
    drillSession.elapsedSec = 0;
    drillSession.scratchText = '';
  }

  drillSession.timerId = setInterval(() => {
    if (!drillSession || drillSession.revealed) return;
    drillSession.elapsedSec = Math.floor((Date.now() - drillSession.startMs) / 1000);
    const el = document.getElementById('practice-timer-display');
    if (el) el.textContent = `${drillSession.elapsedSec}秒`;
  }, 1000);
}

function renderDrillView() {
  if (!drillSession || drillSession.generatorId !== drillConfig.generatorId) {
    nextDrillQuestion();
  }
  const genMeta = DRILL_GENERATORS.find((g) => g.id === drillConfig.generatorId) || DRILL_GENERATORS[0];
  const savedStat = appState.drillStats[drillConfig.generatorId] || {
    total: 0,
    correct: 0,
    totalSec: 0,
    bestStreak: 0,
  };
  const avgSec =
    drillSession.count > 0
      ? (drillSession.totalSec / drillSession.count).toFixed(1)
      : savedStat.total > 0
      ? (savedStat.totalSec / savedStat.total).toFixed(1)
      : '—';

  const tabsHtml = DRILL_GENERATORS.map(
    (g) => `<button type="button" class="drill-tab ${g.id === drillConfig.generatorId ? 'active' : ''}" data-drill-pick="${g.id}">
      <span class="drill-tab-test">${TEST_META[g.test].name}</span>
      <span>${g.name.replace(/^[^・]+・/, '')}</span>
    </button>`
  ).join('');

  mainEl.innerHTML = `
    <div class="drill-selector-bar" role="tablist" aria-label="ドリル種別">
      ${tabsHtml}
    </div>

    <div class="drill-control-strip">
      <div class="drill-diff-group">
        ${[1, 2, 3]
          .map(
            (d) => `<button type="button" class="chip-btn ${drillConfig.difficulty === d ? 'active' : ''}" data-drill-diff="${d}">
            ${d === 1 ? '基礎' : d === 2 ? '標準' : '発展'}
          </button>`
          )
          .join('')}
      </div>
      <div class="drill-live-stats">
        <span><strong>${drillSession.correct}</strong>/${drillSession.count}</span>
        <span>連続 <strong>${drillSession.streak}</strong></span>
        <span>平均 <strong>${avgSec}</strong>秒</span>
      </div>
    </div>

    <div id="drill-q-slot"></div>
  `;

  mainEl.querySelectorAll('[data-drill-pick]').forEach((btn) => {
    btn.addEventListener('click', () => {
      drillConfig.generatorId = btn.dataset.drillPick;
      drillSession = null;
      renderDrillView();
    });
  });

  mainEl.querySelectorAll('[data-drill-diff]').forEach((btn) => {
    btn.addEventListener('click', () => {
      drillConfig.difficulty = Number(btn.dataset.drillDiff);
      nextDrillQuestion();
      renderDrillView();
    });
  });

  const slot = mainEl.querySelector('#drill-q-slot');
  renderQuestionWorkspace(slot, {
    question: drillSession.question,
    index: drillSession.count,
    total: '∞',
    selectedOption: drillSession.selected,
    revealed: drillSession.revealed,
    isBookmarked: false,
    elapsedSec: drillSession.elapsedSec,
    scratchText: drillSession.scratchText,
    onSelect: (idx) => {
      if (drillSession.revealed) return;
      drillSession.selected = idx;
      renderDrillView();
    },
    onSubmit: () => {
      if (drillSession.selected === null || drillSession.revealed) return;
      drillSession.revealed = true;
      drillSession.elapsedSec = Math.max(1, Math.round((Date.now() - drillSession.startMs) / 1000));
      const isOk = drillSession.selected === drillSession.question.answer;
      drillSession.count++;
      drillSession.totalSec += drillSession.elapsedSec;
      if (isOk) {
        drillSession.correct++;
        drillSession.streak++;
      } else {
        drillSession.streak = 0;
      }
      recordDrillResult(appState, genMeta.id, isOk, drillSession.elapsedSec);
      renderDrillView();
    },
    onNext: () => {
      nextDrillQuestion();
      renderDrillView();
    },
    onToggleCalc: () => toggleCalculator(),
    onScratchChange: (v) => {
      drillSession.scratchText = v;
    },
  });

  const bmBtn = slot.querySelector('[data-action="bookmark"]');
  if (bmBtn) bmBtn.remove();
}

// ============================================================================
// VIEW 4: 試験比較
// ============================================================================
function renderGuideView() {
  const rowsHtml = TEST_COMPARISON.map(
    (t) => `<tr>
      <td>
        <span class="test-pill pill-${t.id}">${t.name}</span>
        <div class="table-subnote">${t.trademarkOwner}</div>
      </td>
      <td>${t.industries}</td>
      <td>${t.subjects}</td>
      <td>${t.calculator}</td>
      <td>${t.pacing}</td>
      <td>${t.strategy}</td>
    </tr>`
  ).join('');

  mainEl.innerHTML = `
    <div class="page-head">
      <h1 class="page-title">6試験 比較</h1>
    </div>

    <div class="data-table-card">
      <div class="table-scroll">
        <table class="apt-table guide-table">
          <thead>
            <tr>
              <th>試験</th>
              <th>主な業界</th>
              <th>科目</th>
              <th>電卓</th>
              <th>ペース</th>
              <th>対策ポイント</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>
    </div>
  `;
}

// ============================================================================
// VIEW 5: 学習履歴
// ============================================================================
function renderProgressView() {
  const totalCurated = ALL_QUESTIONS.length;
  const answeredIds = Object.keys(appState.answers);
  const correctIds = answeredIds.filter((id) => appState.answers[id].lastCorrect);
  const wrongQs = ALL_QUESTIONS.filter((q) => appState.answers[q.id] && !appState.answers[q.id].lastCorrect);
  const bmQs = ALL_QUESTIONS.filter((q) => appState.bookmarks.includes(q.id));

  const perTestHtml = TEST_ORDER.map((tid) => {
    const m = TEST_META[tid];
    const st = getTestStats(tid);
    return `<div class="stat-bar-row">
      <div class="stat-bar-head">
        <span><span class="test-pill pill-${m.color}">${m.name}</span> ${st.answered}/${st.total}</span>
        <strong>${st.answered > 0 ? `${st.pct}%` : '—'}</strong>
      </div>
      <div class="progress-track">
        <div class="progress-fill fill-${m.color}" style="width:${st.answered > 0 ? st.pct : 0}%"></div>
      </div>
    </div>`;
  }).join('');

  const catStats = new Map();
  ALL_QUESTIONS.forEach((q) => {
    const rec = appState.answers[q.id];
    if (!rec) return;
    const key = `${TEST_META[q.test].name}｜${q.category}`;
    const cur = catStats.get(key) || { total: 0, correct: 0, qs: [] };
    cur.total++;
    if (rec.lastCorrect) cur.correct++;
    cur.qs.push(q);
    catStats.set(key, cur);
  });
  const weakList = [...catStats.entries()]
    .map(([label, st]) => ({ label, ...st, pct: Math.round((st.correct / st.total) * 100) }))
    .sort((a, b) => a.pct - b.pct)
    .slice(0, 6);

  const drillRows = DRILL_GENERATORS.map((g) => {
    const st = appState.drillStats[g.id];
    if (!st || st.total === 0) {
      return `<tr><td>${g.name}</td><td class="num-cell">0</td><td class="num-cell">—</td><td class="num-cell">—</td><td class="num-cell">—</td></tr>`;
    }
    const pct = Math.round((st.correct / st.total) * 100);
    const avg = (st.totalSec / st.total).toFixed(1);
    return `<tr>
      <td>${g.name}</td>
      <td class="num-cell">${st.total}</td>
      <td class="num-cell">${pct}%</td>
      <td class="num-cell">${avg}秒</td>
      <td class="num-cell">${st.bestStreak}</td>
    </tr>`;
  }).join('');

  mainEl.innerHTML = `
    <div class="page-head">
      <h1 class="page-title">学習履歴</h1>
      <div class="page-head-actions">
        <button type="button" class="btn btn-outline btn-sm" id="btn-export-data">書出</button>
        <button type="button" class="btn btn-ghost btn-sm btn-danger-text" id="btn-reset-data">リセット</button>
      </div>
    </div>

    <div class="kpi-strip">
      <div class="kpi-card">
        <span class="kpi-label">演習済</span>
        <strong class="kpi-value">${answeredIds.length}<small>/${totalCurated}</small></strong>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">正答率</span>
        <strong class="kpi-value">${answeredIds.length > 0 ? Math.round((correctIds.length / answeredIds.length) * 100) : 0}<small>%</small></strong>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">誤答</span>
        <strong class="kpi-value">${wrongQs.length}</strong>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">模擬回数</span>
        <strong class="kpi-value">${appState.mockHistory.length}</strong>
      </div>
    </div>

    <div class="progress-two-col">
      <section class="panel-card">
        <h3>試験別</h3>
        <div class="stat-bars-list">${perTestHtml}</div>
      </section>

      <section class="panel-card">
        <h3>弱点・復習</h3>
        ${
          weakList.length === 0
            ? '<p class="empty-note">履歴なし</p>'
            : `<div class="weak-list">
                ${weakList
                  .map(
                    (w, i) => `<div class="weak-item">
                    <div>
                      <strong>${w.label}</strong>
                      <span class="weak-meta">${w.correct}/${w.total}（${w.pct}%）</span>
                    </div>
                    <button type="button" class="btn btn-soft btn-sm" data-retry-weak="${i}">復習</button>
                  </div>`
                  )
                  .join('')}
              </div>`
        }
        <div class="review-action-pair">
          <button type="button" class="btn btn-primary btn-sm" id="prog-review-wrong" ${wrongQs.length === 0 ? 'disabled' : ''}>誤答復習 (${wrongQs.length})</button>
          <button type="button" class="btn btn-outline btn-sm" id="prog-review-bm" ${bmQs.length === 0 ? 'disabled' : ''}>保存済 (${bmQs.length})</button>
        </div>
      </section>
    </div>

    <section class="section-block">
      <div class="data-table-card">
        <div class="data-table-header">
          <span class="data-table-caption">無限ドリル記録</span>
        </div>
        <div class="table-scroll">
          <table class="apt-table">
            <thead>
              <tr><th>ドリル</th><th>解答数</th><th>正答率</th><th>平均</th><th>最高連続</th></tr>
            </thead>
            <tbody>${drillRows}</tbody>
          </table>
        </div>
      </div>
    </section>
  `;

  mainEl.querySelector('#prog-review-wrong').addEventListener('click', () => {
    if (wrongQs.length > 0) navigate('practice', { questions: wrongQs });
  });
  mainEl.querySelector('#prog-review-bm').addEventListener('click', () => {
    if (bmQs.length > 0) navigate('practice', { questions: bmQs });
  });
  mainEl.querySelectorAll('[data-retry-weak]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.retryWeak);
      if (weakList[idx]) navigate('practice', { questions: weakList[idx].qs });
    });
  });

  mainEl.querySelector('#btn-export-data').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(appState, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `aptitude-lab-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  });

  mainEl.querySelector('#btn-reset-data').addEventListener('click', () => {
    if (window.confirm('学習履歴をすべて削除しますか？')) {
      appState = resetAllProgress(appState);
      renderProgressView();
    }
  });
}

// ============================================================================
// VIEW 6: 著作権・商標権・免責事項
// ============================================================================
function renderLegalView() {
  const blocksHtml = LEGAL_NOTICE.items
    .map(
      (item) => `<article class="legal-card">
        <h2>${item.heading}</h2>
        <p>${item.body}</p>
        ${
          item.trademarks
            ? `<ul class="trademark-list">${item.trademarks.map((t) => `<li>${t}</li>`).join('')}</ul>`
            : ''
        }
      </article>`
    )
    .join('');

  mainEl.innerHTML = `
    <div class="page-head">
      <h1 class="page-title">著作権・商標権・免責事項</h1>
    </div>
    <div class="legal-stack">${blocksHtml}</div>
  `;
}

// ============================================================================
// Keyboard Shortcuts
// ============================================================================
document.addEventListener('keydown', (e) => {
  const tag = e.target.tagName;
  if (tag === 'TEXTAREA' || tag === 'INPUT' || tag === 'SELECT') return;

  if (e.key === 'c' || e.key === 'C') {
    if (currentView === 'practice' || currentView === 'drill' || currentView === 'mock') {
      toggleCalculator();
    }
    return;
  }

  if (currentView === 'practice' && practiceSession && practiceSession.index < practiceSession.questions.length) {
    const q = practiceSession.questions[practiceSession.index];
    if (e.key >= '1' && e.key <= '5' && !practiceSession.revealed) {
      const idx = Number(e.key) - 1;
      if (idx < q.options.length) {
        practiceSession.selected = idx;
        renderPracticeView();
      }
    } else if (e.key === 'Enter') {
      if (!practiceSession.revealed && practiceSession.selected !== null) {
        mainEl.querySelector('[data-action="submit"]')?.click();
      } else if (practiceSession.revealed) {
        mainEl.querySelector('[data-action="next"]')?.click();
      }
    } else if (e.key === 'b' || e.key === 'B') {
      toggleBookmark(appState, q.id);
      renderPracticeView();
    }
  } else if (currentView === 'drill' && drillSession) {
    const q = drillSession.question;
    if (e.key >= '1' && e.key <= '5' && !drillSession.revealed) {
      const idx = Number(e.key) - 1;
      if (idx < q.options.length) {
        drillSession.selected = idx;
        renderDrillView();
      }
    } else if (e.key === 'Enter') {
      if (!drillSession.revealed && drillSession.selected !== null) {
        mainEl.querySelector('[data-action="submit"]')?.click();
      } else if (drillSession.revealed) {
        mainEl.querySelector('[data-action="next"]')?.click();
      }
    }
  }
});

document.querySelectorAll('[data-nav]').forEach((el) => {
  el.addEventListener('click', (e) => {
    e.preventDefault();
    navigate(el.dataset.nav);
  });
});

if (themeBtn) {
  themeBtn.addEventListener('click', () => {
    applyTheme(appState.theme === 'dark' ? 'light' : 'dark');
  });
}

applyTheme(appState.theme || 'light');
navigate('home');
