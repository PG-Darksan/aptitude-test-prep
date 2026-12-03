/**
 * components/mock-exam.js
 * 制限時間付き 模擬テストエンジン（簡潔UI）
 */

import { TEST_META, TEST_ORDER, getQuestionsByTest } from '../data/index.js';
import { renderQuestionWorkspace, renderDataTableHtml, renderPassageHtml } from './question-view.js';
import { recordMockResult, recordQuestionAttempt } from '../storage.js';

function shuffleCopy(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function formatClock(sec) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export function createMockExamController({ container, appState, onToggleCalc, onStateUpdated }) {
  let session = null;
  let timerId = null;

  function stopTimer() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function startMock(testId) {
    stopTimer();
    let pool = [];
    let label = '';
    let durationSec = 600;
    let count = 12;

    if (testId === 'mixed') {
      label = '総合ミックス（12問・12分）';
      durationSec = 12 * 60;
      count = 12;
      TEST_ORDER.forEach((tid) => {
        pool.push(...shuffleCopy(getQuestionsByTest(tid)).slice(0, 2));
      });
      pool = shuffleCopy(pool);
    } else {
      const meta = TEST_META[testId];
      const mins = Math.round(meta.mockConfig.durationSec / 60);
      count = Math.min(meta.mockConfig.count, getQuestionsByTest(testId).length);
      label = `${meta.name}模擬（${count}問・${mins}分）`;
      durationSec = meta.mockConfig.durationSec;
      pool = shuffleCopy(getQuestionsByTest(testId)).slice(0, count);
    }

    session = {
      testId,
      label,
      questions: pool,
      durationSec,
      remainingSec: durationSec,
      currentIndex: 0,
      userAnswers: new Array(pool.length).fill(null),
      flagged: new Set(),
      scratches: new Array(pool.length).fill(''),
      finished: false,
      elapsedSec: 0,
    };

    timerId = setInterval(() => {
      if (!session || session.finished) {
        stopTimer();
        return;
      }
      session.remainingSec -= 1;
      const clockEl = container.querySelector('#mock-clock');
      if (clockEl) {
        clockEl.textContent = formatClock(session.remainingSec);
        clockEl.classList.toggle('clock-warn', session.remainingSec <= 60);
      }
      if (session.remainingSec <= 0) {
        finishMock(true);
      }
    }, 1000);

    renderActiveMock();
  }

  function finishMock(timedOut = false) {
    if (!session || session.finished) return;
    stopTimer();
    session.finished = true;
    session.timedOut = timedOut;
    session.elapsedSec = Math.max(1, session.durationSec - Math.max(0, session.remainingSec));

    let score = 0;
    const avgPerQ = Math.max(1, Math.round(session.elapsedSec / session.questions.length));
    session.questions.forEach((q, idx) => {
      const ok = session.userAnswers[idx] === q.answer;
      if (ok) score++;
      if (session.userAnswers[idx] !== null) {
        recordQuestionAttempt(appState, q.id, ok, avgPerQ);
      }
    });

    const pct = Math.round((score / session.questions.length) * 100);
    recordMockResult(appState, {
      testId: session.testId,
      label: session.label,
      score,
      total: session.questions.length,
      pct,
      elapsedSec: session.elapsedSec,
    });
    if (onStateUpdated) onStateUpdated();

    renderResult(score, pct);
  }

  function renderSetup() {
    stopTimer();
    session = null;
    const cardsHtml = TEST_ORDER.map((tid) => {
      const m = TEST_META[tid];
      const totalAvail = getQuestionsByTest(tid).length;
      const mins = Math.round(m.mockConfig.durationSec / 60);
      const count = Math.min(m.mockConfig.count, totalAvail);
      return `<article class="mock-setup-card">
        <div class="mock-setup-top">
          <span class="test-pill pill-${m.color}">${m.name}</span>
          <span class="mock-duration-tag">${count}問 / ${mins}分</span>
        </div>
        <button type="button" class="btn btn-primary btn-sm btn-full" data-start-mock="${tid}">開始</button>
      </article>`;
    }).join('');

    const recentHtml =
      appState.mockHistory.length > 0
        ? `<section class="recent-mock-section">
            <h2 class="section-subtitle">履歴</h2>
            <div class="table-scroll">
              <table class="apt-table">
                <thead>
                  <tr><th>日時</th><th>テスト</th><th>得点</th><th>正答率</th><th>時間</th></tr>
                </thead>
                <tbody>
                  ${appState.mockHistory
                    .slice(0, 8)
                    .map((h) => {
                      const d = new Date(h.date);
                      const ds = `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
                      return `<tr>
                        <td>${ds}</td>
                        <td>${h.label}</td>
                        <td class="num-cell"><strong>${h.score}/${h.total}</strong></td>
                        <td class="num-cell"><span class="pct-pill ${h.pct >= 70 ? 'pct-good' : h.pct >= 50 ? 'pct-mid' : 'pct-low'}">${h.pct}%</span></td>
                        <td class="num-cell">${formatClock(h.elapsedSec)}</td>
                      </tr>`;
                    })
                    .join('')}
                </tbody>
              </table>
            </div>
          </section>`
        : '';

    container.innerHTML = `
      <div class="page-head">
        <h1 class="page-title">模擬テスト</h1>
        <button type="button" class="btn btn-primary" data-start-mock="mixed">総合ミックス（12問・12分）→</button>
      </div>

      <div class="mock-setup-grid">${cardsHtml}</div>
      ${recentHtml}
    `;

    container.querySelectorAll('[data-start-mock]').forEach((btn) => {
      btn.addEventListener('click', () => startMock(btn.dataset.startMock));
    });
  }

  function renderActiveMock() {
    const q = session.questions[session.currentIndex];
    const answeredCount = session.userAnswers.filter((v) => v !== null).length;

    const paletteHtml = session.questions
      .map((_, i) => {
        const isCur = i === session.currentIndex;
        const isAns = session.userAnswers[i] !== null;
        const isFlag = session.flagged.has(i);
        return `<button type="button" class="palette-btn ${isCur ? 'p-current' : ''} ${isAns ? 'p-answered' : ''} ${isFlag ? 'p-flagged' : ''}" data-jump="${i}" aria-label="第${i + 1}問">
          ${i + 1}${isFlag ? '<span class="p-flag-dot"></span>' : ''}
        </button>`;
      })
      .join('');

    container.innerHTML = `
      <div class="mock-active-bar">
        <div class="mock-bar-info">
          <strong>${session.label}</strong>
          <span class="mock-progress-text">${answeredCount}/${session.questions.length}</span>
        </div>
        <div class="mock-bar-controls">
          <div class="mock-clock-box">
            <span id="mock-clock" class="mock-clock ${session.remainingSec <= 60 ? 'clock-warn' : ''}">${formatClock(session.remainingSec)}</span>
          </div>
          <button type="button" class="btn btn-accent btn-sm" id="btn-finish-mock">採点</button>
          <button type="button" class="btn btn-ghost btn-sm" id="btn-abort-mock">中止</button>
        </div>
      </div>

      <div class="mock-palette-strip" aria-label="問題番号">
        ${paletteHtml}
      </div>

      <div id="mock-q-slot"></div>
    `;

    const slot = container.querySelector('#mock-q-slot');
    renderQuestionWorkspace(slot, {
      question: q,
      index: session.currentIndex,
      total: session.questions.length,
      selectedOption: session.userAnswers[session.currentIndex],
      revealed: false,
      isMock: true,
      isFlagged: session.flagged.has(session.currentIndex),
      scratchText: session.scratches[session.currentIndex],
      onSelect: (optIdx) => {
        session.userAnswers[session.currentIndex] = optIdx;
        renderActiveMock();
      },
      onPrev: () => {
        if (session.currentIndex > 0) {
          session.currentIndex--;
          renderActiveMock();
        }
      },
      onNext: () => {
        if (session.currentIndex + 1 < session.questions.length) {
          session.currentIndex++;
          renderActiveMock();
        } else {
          confirmFinish();
        }
      },
      onToggleFlag: () => {
        if (session.flagged.has(session.currentIndex)) session.flagged.delete(session.currentIndex);
        else session.flagged.add(session.currentIndex);
        renderActiveMock();
      },
      onToggleCalc,
      onScratchChange: (val) => {
        session.scratches[session.currentIndex] = val;
      },
    });

    container.querySelectorAll('[data-jump]').forEach((btn) => {
      btn.addEventListener('click', () => {
        session.currentIndex = Number(btn.dataset.jump);
        renderActiveMock();
      });
    });

    container.querySelector('#btn-finish-mock').addEventListener('click', confirmFinish);
    container.querySelector('#btn-abort-mock').addEventListener('click', () => renderSetup());
  }

  function confirmFinish() {
    const unanswered = session.userAnswers.filter((v) => v === null).length;
    if (unanswered > 0) {
      const ok = window.confirm(`未解答が ${unanswered} 問あります。採点しますか？`);
      if (!ok) return;
    }
    finishMock(false);
  }

  function renderResult(score, pct) {
    const total = session.questions.length;
    const avgSec = Math.round(session.elapsedSec / total);
    const grade =
      pct >= 85
        ? { rank: 'S', cls: 'rank-s' }
        : pct >= 70
        ? { rank: 'A', cls: 'rank-a' }
        : pct >= 50
        ? { rank: 'B', cls: 'rank-b' }
        : { rank: 'C', cls: 'rank-c' };

    const secMap = new Map();
    session.questions.forEach((q, idx) => {
      const key = `${TEST_META[q.test].name}・${q.section}`;
      const cur = secMap.get(key) || { total: 0, correct: 0 };
      cur.total++;
      if (session.userAnswers[idx] === q.answer) cur.correct++;
      secMap.set(key, cur);
    });

    const secBarsHtml = [...secMap.entries()]
      .map(([secName, stat]) => {
        const spct = Math.round((stat.correct / stat.total) * 100);
        return `<div class="stat-bar-row">
          <div class="stat-bar-head">
            <span>${secName}</span>
            <strong>${stat.correct}/${stat.total}（${spct}%）</strong>
          </div>
          <div class="progress-track"><div class="progress-fill" style="width:${spct}%"></div></div>
        </div>`;
      })
      .join('');

    const reviewHtml = session.questions
      .map((q, idx) => {
        const ua = session.userAnswers[idx];
        const ok = ua === q.answer;
        const userLetter = ua === null ? '—' : String.fromCharCode(65 + ua);
        const ansLetter = String.fromCharCode(65 + q.answer);
        const formatOpt = (opt) =>
          typeof opt === 'object' && opt !== null && opt.svg
            ? `<span class="inline-mini-svg">${opt.svg}</span>`
            : opt;

        return `<details class="review-item ${ok ? 'rev-ok' : 'rev-ng'}" ${!ok ? 'open' : ''}>
          <summary class="review-summary">
            <span class="verdict-pill ${ok ? 'pill-ok' : 'pill-ng'}">${ok ? '正解' : '不正解'}</span>
            <span class="review-q-num">Q${idx + 1}</span>
            <span class="review-q-title">${TEST_META[q.test].name} / ${q.category}</span>
            <span class="review-ans-pair">解答 ${userLetter} ／ 正解 ${ansLetter}</span>
          </summary>
          <div class="review-detail-body">
            ${q.passage ? renderPassageHtml(q.passage) : ''}
            ${q.table ? renderDataTableHtml(q.table) : ''}
            ${q.visualSvg ? `<div class="visual-box">${q.visualSvg}</div>` : ''}
            <div class="q-prompt">${q.question}</div>
            <div class="review-choice-compare">
              <div><strong>解答：</strong>${ua === null ? '未解答' : `(${userLetter}) ${formatOpt(q.options[ua])}`}</div>
              <div><strong>正解：</strong>(${ansLetter}) ${formatOpt(q.options[q.answer])}</div>
            </div>
            <div class="exp-box-inline">
              <strong>${q.explanation.summary}</strong>
              <ol class="exp-steps">${q.explanation.steps.map((s) => `<li>${s}</li>`).join('')}</ol>
            </div>
          </div>
        </details>`;
      })
      .join('');

    container.innerHTML = `
      <div class="result-hero">
        <div class="result-rank-badge ${grade.cls}">
          <span class="rank-letter">${grade.rank}</span>
        </div>
        <div class="result-metrics">
          <div class="result-label">${session.label}${session.timedOut ? '（時間切れ）' : ''}</div>
          <div class="result-score-big">${score} <span>/ ${total}（${pct}%）</span></div>
          <div class="result-submetrics">
            <span>時間 ${formatClock(session.elapsedSec)}</span>
            <span>平均 ${avgSec}秒/問</span>
          </div>
        </div>
        <div class="result-actions">
          <button type="button" class="btn btn-primary btn-sm" id="btn-retry-mock">再挑戦</button>
          <button type="button" class="btn btn-ghost btn-sm" id="btn-back-mock-list">一覧へ</button>
        </div>
      </div>

      <section class="result-breakdown-card">
        <h3>分野別</h3>
        <div class="stat-bars-list">${secBarsHtml}</div>
      </section>

      <section class="result-review-section">
        <h3>解説</h3>
        <div class="review-list">${reviewHtml}</div>
      </section>
    `;

    container.querySelector('#btn-retry-mock').addEventListener('click', () => startMock(session.testId));
    container.querySelector('#btn-back-mock-list').addEventListener('click', () => renderSetup());
  }

  return {
    showSetup: renderSetup,
    startMock,
    cleanup: stopTimer,
    isActive: () => Boolean(session && !session.finished),
  };
}
