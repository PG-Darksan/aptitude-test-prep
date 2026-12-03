/**
 * app.js
 * 適性検査ラボ（Aptitude Lab JP）メインSPAコントローラ
 */

import {
  ALL_QUESTIONS,
  QUESTION_MAP,
  TEST_META,
  TEST_ORDER,
  getQuestionsByTest,
  getTestSections,
} from './data/index.js';
import { DRILL_GENERATORS, generateDrillQuestion } from './generators.js';
import { TEST_COMPARISON, STUDY_TIPS, LEGAL_NOTICE } from './guide-data.js';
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

// ---------- Global App State ----------
let appState = loadState();
let currentView = 'home'; // 'home' | 'practice' | 'drill' | 'mock' | 'guide' | 'progress' | 'legal'

// Practice filter & session state
let practiceFilter = {
  test: 'all',
  section: 'all',
  difficulty: 'all',
  status: 'all', // 'all' | 'unanswered' | 'wrong' | 'bookmarked'
};
let practiceSession = null; // { questions, index, selected, revealed, startMs, elapsedSec, timerId, scratchText, sessionCorrect, sessionTotal }

// Drill session state
let drillConfig = {
  generatorId: 'tamatebako_reverse',
  difficulty: 2,
};
let drillSession = null; // { question, count, correct, streak, totalSec, selected, revealed, startMs, elapsedSec, timerId, scratchText }

// DOM refs
const mainEl = document.getElementById('app-main');
const calcHostEl = document.getElementById('calc-floating-host');
const themeBtn = document.getElementById('btn-theme-toggle');

// Calculator instance
const calcWidget = createCalculatorWidget(calcHostEl);
let calcOpen = false;

function toggleCalculator(forceState) {
  calcOpen = typeof forceState === 'boolean' ? forceState : !calcOpen;
  calcHostEl.classList.toggle('hidden', !calcOpen);
}

calcHostEl.addEventListener('click', (e) => {
  if (e.target.closest('[data-calc-close]')) {
    toggleCalculator(false);
  }
});

// Mock controller
const mockController = createMockExamController({
  container: mainEl,
  appState,
  onToggleCalc: () => toggleCalculator(),
  onStateUpdated: () => {},
});

// ---------- Theme ----------
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  appState.theme = theme;
  saveState(appState);
  if (themeBtn) {
    themeBtn.textContent = theme === 'dark' ? '☀ ライト' : '☾ ダーク';
    themeBtn.setAttribute('aria-label', theme === 'dark' ? 'ライトモードに切替' : 'ダークモードに切替');
  }
}

// ---------- Timer Cleanup ----------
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

// ---------- Navigation ----------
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

// ---------- Filter Helper ----------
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
// VIEW 1: 演習ホーム (Home & Test Launcher)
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
        <span class="test-card-count">${st.total}問収録</span>
      </div>
      <h3 class="test-card-title">${meta.fullName}</h3>
      <p class="test-card-desc">${meta.tagline}</p>
      <div class="test-card-tags">
        ${secs.map((s) => `<span class="mini-tag">${s}</span>`).join('')}
      </div>
      <div class="test-card-progress">
        <div class="progress-meta">
          <span>進捗 ${st.answered}/${st.total}問</span>
          <span>${st.answered > 0 ? `正答率 ${st.pct}%` : '未着手'}</span>
        </div>
        <div class="progress-track">
          <div class="progress-fill fill-${meta.color}" style="width:${st.completion}%"></div>
        </div>
      </div>
      <div class="test-card-actions">
        <button type="button" class="btn btn-primary btn-sm" data-quick-practice="${tid}">演習する</button>
        <button type="button" class="btn btn-ghost btn-sm" data-quick-mock="${tid}">模擬テスト</button>
      </div>
    </article>`;
  }).join('');

  // Dynamic sections based on selected test filter
  const availableSections =
    practiceFilter.test === 'all'
      ? [...new Set(ALL_QUESTIONS.map((q) => q.section))]
      : getTestSections(practiceFilter.test);
  if (practiceFilter.section !== 'all' && !availableSections.includes(practiceFilter.section)) {
    practiceFilter.section = 'all';
  }
  const filtered = getFilteredQuestions();

  mainEl.innerHTML = `
    <section class="hero-band">
      <div class="hero-copy">
        <p class="hero-eyebrow">完全オリジナル問題・無料オープン演習サイト</p>
        <h1 class="hero-title">国内主要6種の企業適性検査を、<br>本質から鍛える。</h1>
        <p class="hero-sub">
          SPI・玉手箱・TG-WEB・CAB・GAB・SCOA の出題傾向に対応した<strong>${totalCurated}問の独自精選問題</strong>と、<strong>7種類の無限問題ジェネレーター</strong>を搭載。すべての文章・図表・SVG図形をゼロから新規作成しているため、著作権に配慮しつつ本番レベルのスピードと論理力を磨けます。
        </p>
        <div class="hero-cta-row">
          <button type="button" class="btn btn-primary btn-lg" id="hero-start-all">まずは演習をはじめる</button>
          <button type="button" class="btn btn-outline btn-lg" id="hero-go-drill">∞ 無限計算・図形ドリル</button>
          <button type="button" class="btn btn-ghost btn-lg" id="hero-go-mock">⏱ 模擬テストに挑戦</button>
        </div>
      </div>
      <aside class="hero-summary-card" aria-label="あなたの学習状況">
        <div class="summary-card-head">学習ステータス</div>
        <div class="summary-stats-grid">
          <div class="summary-stat">
            <span class="stat-val">${totalAnswered}<small>/${totalCurated}</small></span>
            <span class="stat-lbl">演習済み問題</span>
          </div>
          <div class="summary-stat">
            <span class="stat-val">${totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0}<small>%</small></span>
            <span class="stat-lbl">直近正答率</span>
          </div>
          <div class="summary-stat">
            <span class="stat-val">${wrongCount}</span>
            <span class="stat-lbl">要復習（誤答）</span>
          </div>
          <div class="summary-stat">
            <span class="stat-val">${bmCount}</span>
            <span class="stat-lbl">ブックマーク</span>
          </div>
        </div>
        <div class="summary-quick-links">
          <button type="button" class="btn btn-sm btn-soft" id="btn-review-wrong" ${wrongCount === 0 ? 'disabled' : ''}>間違えた問題を復習 (${wrongCount})</button>
          <button type="button" class="btn btn-sm btn-soft" id="btn-review-bm" ${bmCount === 0 ? 'disabled' : ''}>保存問題を演習 (${bmCount})</button>
        </div>
        <p class="hero-legal-mini">
          ※本サイトは非公式の独自学習サイトです。<button type="button" class="text-link-btn" id="hero-open-legal">著作権・商標権ポリシー</button>
        </p>
      </aside>
    </section>

    <section class="section-block">
      <div class="section-head-row">
        <div>
          <h2 class="section-title">試験種別から選ぶ</h2>
          <p class="section-desc">志望企業の採用テストに合わせて、形式別・分野別の対策をすぐに開始できます。</p>
        </div>
        <button type="button" class="btn btn-ghost btn-sm" id="home-to-guide">6試験の特徴・比較表を見る →</button>
      </div>
      <div class="test-cards-grid">${testCardsHtml}</div>
    </section>

    <section class="section-block">
      <div class="filter-panel">
        <div class="filter-panel-head">
          <div>
            <h2 class="section-title">カスタム問題演習ビルダー</h2>
            <p class="section-desc">試験種別・科目・難易度・学習状況で絞り込んでオリジナル演習セットを作成します。</p>
          </div>
          <div class="filter-match-count">該当：<strong>${filtered.length}</strong> 問</div>
        </div>

        <div class="filter-controls">
          <label class="filter-field">
            <span>試験種別</span>
            <select id="flt-test">
              <option value="all" ${practiceFilter.test === 'all' ? 'selected' : ''}>すべての試験（6種）</option>
              ${TEST_ORDER.map((tid) => `<option value="${tid}" ${practiceFilter.test === tid ? 'selected' : ''}>${TEST_META[tid].name}</option>`).join('')}
            </select>
          </label>
          <label class="filter-field">
            <span>分野・科目</span>
            <select id="flt-section">
              <option value="all" ${practiceFilter.section === 'all' ? 'selected' : ''}>すべての分野</option>
              ${availableSections.map((s) => `<option value="${s}" ${practiceFilter.section === s ? 'selected' : ''}>${s}</option>`).join('')}
            </select>
          </label>
          <label class="filter-field">
            <span>難易度</span>
            <select id="flt-diff">
              <option value="all" ${practiceFilter.difficulty === 'all' ? 'selected' : ''}>すべて</option>
              <option value="1" ${practiceFilter.difficulty === '1' ? 'selected' : ''}>基礎</option>
              <option value="2" ${practiceFilter.difficulty === '2' ? 'selected' : ''}>標準</option>
              <option value="3" ${practiceFilter.difficulty === '3' ? 'selected' : ''}>発展</option>
            </select>
          </label>
          <label class="filter-field">
            <span>学習状況</span>
            <select id="flt-status">
              <option value="all" ${practiceFilter.status === 'all' ? 'selected' : ''}>すべて</option>
              <option value="unanswered" ${practiceFilter.status === 'unanswered' ? 'selected' : ''}>未解答のみ</option>
              <option value="wrong" ${practiceFilter.status === 'wrong' ? 'selected' : ''}>間違えた問題のみ</option>
              <option value="bookmarked" ${practiceFilter.status === 'bookmarked' ? 'selected' : ''}>ブックマークのみ</option>
            </select>
          </label>
        </div>

        <div class="filter-action-row">
          <button type="button" class="btn btn-primary" id="btn-launch-filtered" ${filtered.length === 0 ? 'disabled' : ''}>
            選択条件で演習を開始（${filtered.length}問）
          </button>
          <button type="button" class="btn btn-outline" id="btn-launch-shuffled" ${filtered.length === 0 ? 'disabled' : ''}>
            シャッフルして開始
          </button>
        </div>
      </div>
    </section>

    <section class="section-block">
      <div class="section-head-row">
        <div>
          <h2 class="section-title">無限オリジナル問題ドリル（自動生成）</h2>
          <p class="section-desc">アルゴリズムで毎回新しい数値・図形を生成。計算・図形処理のスピード特訓に最適です。</p>
        </div>
      </div>
      <div class="drill-mini-grid">
        ${DRILL_GENERATORS.map(
          (g) => `<article class="drill-mini-card">
            <div class="drill-mini-top">
              <span class="test-pill pill-${TEST_META[g.test].color}">${TEST_META[g.test].name}</span>
              <span class="meta-chip">${g.badge}</span>
            </div>
            <h3>${g.name}</h3>
            <p>${g.description}</p>
            <button type="button" class="btn btn-soft btn-sm" data-launch-drill="${g.id}">このドリルを開始 →</button>
          </article>`
        ).join('')}
      </div>
    </section>
  `;

  // Bind home events
  mainEl.querySelector('#hero-start-all').addEventListener('click', () => {
    practiceFilter = { test: 'all', section: 'all', difficulty: 'all', status: 'all' };
    navigate('practice', { questions: ALL_QUESTIONS });
  });
  mainEl.querySelector('#hero-go-drill').addEventListener('click', () => navigate('drill'));
  mainEl.querySelector('#hero-go-mock').addEventListener('click', () => navigate('mock'));
  mainEl.querySelector('#home-to-guide').addEventListener('click', () => navigate('guide'));
  mainEl.querySelector('#hero-open-legal').addEventListener('click', () => navigate('legal'));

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

  // Filters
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
// VIEW 2: 問題演習 (Practice Session)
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
    const q = practiceSession.questions[practiceSession.index];
    if (el && q) {
      el.innerHTML = `⏱ ${practiceSession.elapsedSec}秒 <span class="muted">/ 目安${q.targetSec}秒</span>`;
    }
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
        <p class="hero-eyebrow">演習セッション完了</p>
        <h1>お疲れさまでした！</h1>
        <div class="result-score-big">${s.sessionCorrect} <span>/ ${s.sessionAnswered} 問正解（${pct}%）</span></div>
        <p class="session-done-sub">解答履歴はブラウザに自動保存されました。間違えた問題は「学習履歴・弱点」からいつでも再挑戦できます。</p>
        <div class="session-done-actions">
          <button type="button" class="btn btn-primary" id="btn-done-home">演習ホームへ戻る</button>
          <button type="button" class="btn btn-outline" id="btn-done-retry">同じセットをもう一度</button>
          <button type="button" class="btn btn-ghost" id="btn-done-progress">学習履歴を見る</button>
        </div>
      </div>
    `;
    mainEl.querySelector('#btn-done-home').addEventListener('click', () => navigate('home'));
    mainEl.querySelector('#btn-done-retry').addEventListener('click', () => startPracticeSession(s.questions));
    mainEl.querySelector('#btn-done-progress').addEventListener('click', () => navigate('progress'));
    return;
  }

  const q = s.questions[s.index];
  mainEl.innerHTML = `
    <div class="workspace-top-bar">
      <button type="button" class="btn btn-ghost btn-sm" id="btn-practice-back">← 演習ホームへ戻る</button>
      <div class="workspace-progress-pill">
        セッション正答：<strong>${s.sessionCorrect}</strong> / ${s.sessionAnswered}
      </div>
      <span class="kbd-hint">ショートカット：<kbd>1</kbd>〜<kbd>5</kbd>選択 / <kbd>Enter</kbd>決定・次へ / <kbd>C</kbd>電卓</span>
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
      if (s.index < s.questions.length) {
        startPracticeQuestionTimer();
      }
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
// VIEW 3: 無限ドリル (Infinite Procedural Generator Drill)
// ============================================================================
function nextDrillQuestion() {
  if (drillSession && drillSession.timerId) {
    clearInterval(drillSession.timerId);
  }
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
    if (el) {
      el.innerHTML = `⏱ ${drillSession.elapsedSec}秒 <span class="muted">/ 目安${drillSession.question.targetSec}秒</span>`;
    }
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
    <div class="page-head">
      <div>
        <h1 class="page-title">無限オリジナル問題ドリル</h1>
        <p class="page-lead">毎回アルゴリズムで新規生成されるため、同じ問題の暗記に頼らず純粋な計算力・図形変換力・処理速度を鍛えられます。</p>
      </div>
    </div>

    <div class="drill-selector-bar" role="tablist" aria-label="ドリル種別">
      ${tabsHtml}
    </div>

    <div class="drill-control-strip">
      <div class="drill-diff-group">
        <span class="ctrl-label">難易度：</span>
        ${[1, 2, 3]
          .map(
            (d) => `<button type="button" class="chip-btn ${drillConfig.difficulty === d ? 'active' : ''}" data-drill-diff="${d}">
            ${d === 1 ? '基礎' : d === 2 ? '標準' : '発展'}
          </button>`
          )
          .join('')}
      </div>
      <div class="drill-live-stats">
        <span>今回：<strong>${drillSession.correct}</strong>/${drillSession.count}問</span>
        <span>連続正解：<strong>${drillSession.streak}</strong>（最高 ${savedStat.bestStreak}）</span>
        <span>平均：<strong>${avgSec}</strong>秒/問</span>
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

  // Hide bookmark button in infinite drill since generated IDs are ephemeral
  const bmBtn = slot.querySelector('[data-action="bookmark"]');
  if (bmBtn) bmBtn.remove();
}

// ============================================================================
// VIEW 4: 試験ガイド・比較 (Comparison Table & Strategy)
// ============================================================================
function renderGuideView() {
  const rowsHtml = TEST_COMPARISON.map(
    (t) => `<tr>
      <td>
        <span class="test-pill pill-${t.id}">${t.name}</span>
        <div class="table-subnote">商標：${t.trademarkOwner}</div>
      </td>
      <td>${t.industries}</td>
      <td>${t.subjects}</td>
      <td>${t.calculator}</td>
      <td>${t.pacing}</td>
      <td>${t.strategy}</td>
    </tr>`
  ).join('');

  const stepsHtml = STUDY_TIPS.map(
    (s) => `<article class="roadmap-card">
      <span class="roadmap-step">${s.step}</span>
      <h3>${s.title}</h3>
      <p>${s.body}</p>
    </article>`
  ).join('');

  mainEl.innerHTML = `
    <div class="page-head">
      <div>
        <h1 class="page-title">主要6種の適性検査 特徴比較・攻略ガイド</h1>
        <p class="page-lead">SPI・玉手箱・TG-WEB・CAB・GAB・SCOAの違いを一覧で整理。志望企業に合わせた効率的な対策計画に役立ててください。</p>
      </div>
    </div>

    <section class="section-block">
      <div class="data-table-card">
        <div class="data-table-header">
          <span class="data-table-caption">日本国内の主要企業適性検査 比較表</span>
          <span class="data-table-unit">一般的な出題傾向の整理（最新情報は各公式案内をご確認ください）</span>
        </div>
        <div class="table-scroll">
          <table class="apt-table guide-table">
            <thead>
              <tr>
                <th>テスト名</th>
                <th>主な導入業界</th>
                <th>主な出題科目</th>
                <th>電卓の目安</th>
                <th>時間・スピード感</th>
                <th>高得点の攻略ポイント</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
      </div>
    </section>

    <section class="section-block">
      <h2 class="section-title">おすすめの4ステップ対策ロードマップ</h2>
      <div class="roadmap-grid">${stepsHtml}</div>
    </section>
  `;
}

// ============================================================================
// VIEW 5: 学習履歴・弱点分析 (Progress & Weakness Review)
// ============================================================================
function renderProgressView() {
  const totalCurated = ALL_QUESTIONS.length;
  const answeredIds = Object.keys(appState.answers);
  const correctIds = answeredIds.filter((id) => appState.answers[id].lastCorrect);
  const wrongQs = ALL_QUESTIONS.filter((q) => appState.answers[q.id] && !appState.answers[q.id].lastCorrect);
  const bmQs = ALL_QUESTIONS.filter((q) => appState.bookmarks.includes(q.id));

  // Per-test stats
  const perTestHtml = TEST_ORDER.map((tid) => {
    const m = TEST_META[tid];
    const st = getTestStats(tid);
    return `<div class="stat-bar-row">
      <div class="stat-bar-head">
        <span><span class="test-pill pill-${m.color}">${m.name}</span> 完了 ${st.answered}/${st.total}問</span>
        <strong>${st.answered > 0 ? `正答率 ${st.pct}%` : '未着手'}</strong>
      </div>
      <div class="progress-track">
        <div class="progress-fill fill-${m.color}" style="width:${st.answered > 0 ? st.pct : 0}%"></div>
      </div>
    </div>`;
  }).join('');

  // Weak categories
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

  // Drill totals
  const drillRows = DRILL_GENERATORS.map((g) => {
    const st = appState.drillStats[g.id];
    if (!st || st.total === 0) {
      return `<tr><td>${g.name}</td><td class="num-cell">0問</td><td class="num-cell">—</td><td class="num-cell">—</td><td class="num-cell">—</td></tr>`;
    }
    const pct = Math.round((st.correct / st.total) * 100);
    const avg = (st.totalSec / st.total).toFixed(1);
    return `<tr>
      <td>${g.name}</td>
      <td class="num-cell">${st.total}問</td>
      <td class="num-cell">${pct}%</td>
      <td class="num-cell">${avg}秒</td>
      <td class="num-cell">${st.bestStreak}連続</td>
    </tr>`;
  }).join('');

  mainEl.innerHTML = `
    <div class="page-head">
      <div>
        <h1 class="page-title">学習履歴・弱点分析</h1>
        <p class="page-lead">すべての学習データはブラウザ内（localStorage）に自動保存されます。誤答やブックマークから即座に復習を始められます。</p>
      </div>
      <div class="page-head-actions">
        <button type="button" class="btn btn-outline btn-sm" id="btn-export-data">JSON書出</button>
        <button type="button" class="btn btn-ghost btn-sm btn-danger-text" id="btn-reset-data">履歴をリセット</button>
      </div>
    </div>

    <div class="kpi-strip">
      <div class="kpi-card">
        <span class="kpi-label">精選問題 演習進捗</span>
        <strong class="kpi-value">${answeredIds.length} <small>/ ${totalCurated}問</small></strong>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">全体の直近正答率</span>
        <strong class="kpi-value">${answeredIds.length > 0 ? Math.round((correctIds.length / answeredIds.length) * 100) : 0}<small>%</small></strong>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">要復習（不正解）</span>
        <strong class="kpi-value">${wrongQs.length} <small>問</small></strong>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">模擬テスト受験回数</span>
        <strong class="kpi-value">${appState.mockHistory.length} <small>回</small></strong>
      </div>
    </div>

    <div class="progress-two-col">
      <section class="panel-card">
        <h3>試験別の正答率・進捗</h3>
        <div class="stat-bars-list">${perTestHtml}</div>
      </section>

      <section class="panel-card">
        <h3>弱点カテゴリー＆復習アクション</h3>
        ${
          weakList.length === 0
            ? '<p class="empty-note">まだ演習履歴がありません。まずは「演習ホーム」から問題を解いてみましょう。</p>'
            : `<div class="weak-list">
                ${weakList
                  .map(
                    (w, i) => `<div class="weak-item">
                    <div>
                      <strong>${w.label}</strong>
                      <span class="weak-meta">${w.correct}/${w.total}問正解（${w.pct}%）</span>
                    </div>
                    <button type="button" class="btn btn-soft btn-sm" data-retry-weak="${i}">復習</button>
                  </div>`
                  )
                  .join('')}
              </div>`
        }
        <div class="review-action-pair">
          <button type="button" class="btn btn-primary btn-sm" id="prog-review-wrong" ${wrongQs.length === 0 ? 'disabled' : ''}>間違えた全${wrongQs.length}問を復習</button>
          <button type="button" class="btn btn-outline btn-sm" id="prog-review-bm" ${bmQs.length === 0 ? 'disabled' : ''}>保存した${bmQs.length}問を演習</button>
        </div>
      </section>
    </div>

    <section class="section-block">
      <div class="data-table-card">
        <div class="data-table-header">
          <span class="data-table-caption">無限ドリル 累計トレーニング記録</span>
        </div>
        <div class="table-scroll">
          <table class="apt-table">
            <thead>
              <tr><th>ドリル種別</th><th>累計解答数</th><th>正答率</th><th>平均時間</th><th>最高連続正解</th></tr>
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
    if (window.confirm('すべての学習履歴・ブックマーク・模擬テスト結果を削除しますか？この操作は元に戻せません。')) {
      appState = resetAllProgress(appState);
      renderProgressView();
    }
  });
}

// ============================================================================
// VIEW 6: 著作権・商標権・免責事項 (Legal & Copyright Policy)
// ============================================================================
function renderLegalView() {
  const blocksHtml = LEGAL_NOTICE.copyrightItems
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
      <div>
        <h1 class="page-title">著作権・商標権および免責事項</h1>
        <p class="page-lead">${LEGAL_NOTICE.summary}</p>
      </div>
    </div>

    <div class="legal-stack">
      ${blocksHtml}
    </div>
  `;
}

// ============================================================================
// Keyboard Shortcuts (Practice & Drill)
// ============================================================================
document.addEventListener('keydown', (e) => {
  // Ignore when typing in input/textarea/select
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

// ============================================================================
// Bootstrapping
// ============================================================================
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
