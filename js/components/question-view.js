/**
 * components/question-view.js
 * 1問分の問題表示・選択肢・図表/長文スプリット表示・メモ欄・即時解説レンダラー
 */

import { TEST_META } from '../data/index.js';

const DIFF_LABELS = { 1: '基礎', 2: '標準', 3: '発展' };
const CALC_BADGES = {
  allowed: { text: '電卓可', cls: 'badge-calc-ok' },
  optional: { text: '電卓任意', cls: 'badge-calc-opt' },
  forbidden: { text: '電卓不可', cls: 'badge-calc-no' },
  none: null,
};

export function renderDataTableHtml(table) {
  if (!table) return '';
  const headCells = table.headers.map((h) => `<th scope="col">${h}</th>`).join('');
  const bodyRows = table.rows
    .map((row) => {
      const isTotal = row[0] && (row[0].includes('合計') || row[0].includes('総計'));
      const cells = row
        .map((cell, idx) =>
          idx === 0 ? `<th scope="row">${cell}</th>` : `<td class="num-cell">${cell}</td>`
        )
        .join('');
      return `<tr class="${isTotal ? 'table-total-row' : ''}">${cells}</tr>`;
    })
    .join('');

  return `<div class="data-table-card">
    <div class="data-table-header">
      <span class="data-table-caption">${table.caption}</span>
      ${table.unit ? `<span class="data-table-unit">${table.unit}</span>` : ''}
    </div>
    <div class="table-scroll">
      <table class="apt-table">
        <thead><tr>${headCells}</tr></thead>
        <tbody>${bodyRows}</tbody>
      </table>
    </div>
  </div>`;
}

export function renderPassageHtml(passage) {
  if (!passage) return '';
  const paras = passage.body.map((p) => `<p>${p}</p>`).join('');
  return `<article class="passage-card">
    <div class="passage-header">
      <h3 class="passage-title">${passage.title}</h3>
      ${passage.sourceNote ? `<span class="passage-origin">${passage.sourceNote}</span>` : ''}
    </div>
    <div class="passage-body">${paras}</div>
  </article>`;
}

/**
 * Renders the question workspace into `container`.
 * @param {HTMLElement} container
 * @param {object} opts
 */
export function renderQuestionWorkspace(
  container,
  {
    question,
    index,
    total,
    selectedOption = null,
    revealed = false,
    isBookmarked = false,
    elapsedSec = 0,
    isMock = false,
    isFlagged = false,
    showScratchpad = false,
    scratchText = '',
    onSelect,
    onSubmit,
    onNext,
    onPrev,
    onToggleBookmark,
    onToggleFlag,
    onToggleCalc,
    onScratchChange,
  }
) {
  const testInfo = TEST_META[question.test] || { name: question.test, color: 'spi' };
  const calcBadge = CALC_BADGES[question.calculator];
  const hasReferencePane = Boolean(question.passage || question.table || question.visualSvg);
  const isSvgOptions = question.options.some((o) => typeof o === 'object' && o !== null && o.svg);

  const optionsHtml = question.options
    .map((opt, idx) => {
      const letter = String.fromCharCode(65 + idx);
      const isSelected = selectedOption === idx;
      const isCorrect = idx === question.answer;
      let stateCls = '';
      if (revealed) {
        if (isCorrect) stateCls = 'opt-correct';
        else if (isSelected && !isCorrect) stateCls = 'opt-wrong';
        else stateCls = 'opt-dim';
      } else if (isSelected) {
        stateCls = 'opt-selected';
      }

      if (typeof opt === 'object' && opt !== null && opt.svg) {
        return `<button type="button" class="option-card option-card-svg ${stateCls}" data-opt-idx="${idx}" ${
          revealed ? 'disabled' : ''
        }>
          <span class="opt-letter">${opt.label || letter}</span>
          <div class="opt-svg-wrap">${opt.svg}</div>
          ${opt.text ? `<span class="opt-subtext">${opt.text}</span>` : ''}
        </button>`;
      }

      return `<button type="button" class="option-card ${stateCls}" data-opt-idx="${idx}" ${
        revealed ? 'disabled' : ''
      }>
        <span class="opt-letter">${letter}</span>
        <span class="opt-text">${opt}</span>
        ${
          revealed && isCorrect
            ? '<span class="opt-status-icon" aria-label="正解">✓</span>'
            : revealed && isSelected && !isCorrect
            ? '<span class="opt-status-icon" aria-label="不正解">✕</span>'
            : ''
        }
      </button>`;
    })
    .join('');

  const explanationHtml = revealed
    ? `<section class="explanation-box ${selectedOption === question.answer ? 'exp-correct' : 'exp-wrong'}" aria-live="polite">
        <div class="exp-header">
          <div class="exp-verdict">
            <span class="verdict-pill ${selectedOption === question.answer ? 'pill-ok' : 'pill-ng'}">
              ${selectedOption === question.answer ? '正解' : '不正解'}
            </span>
            <strong class="exp-summary">${question.explanation.summary}</strong>
          </div>
          ${
            !isMock
              ? `<span class="exp-time-compare">解答時間：<strong>${elapsedSec}秒</strong>（目安 ${question.targetSec}秒）</span>`
              : ''
          }
        </div>
        <ol class="exp-steps">
          ${question.explanation.steps.map((s) => `<li>${s}</li>`).join('')}
        </ol>
        ${
          question.explanation.tip
            ? `<div class="exp-tip">
                <span class="exp-tip-label">攻略・時短のコツ</span>
                <p>${question.explanation.tip}</p>
              </div>`
            : ''
        }
      </section>`
    : '';

  const referencePaneHtml = hasReferencePane
    ? `<div class="q-reference-pane">
        ${renderPassageHtml(question.passage)}
        ${renderDataTableHtml(question.table)}
        ${question.visualSvg ? `<div class="visual-box">${question.visualSvg}</div>` : ''}
      </div>`
    : '';

  container.innerHTML = `
    <div class="q-card">
      <div class="q-meta-bar">
        <div class="q-meta-left">
          <span class="test-pill pill-${testInfo.color}">${testInfo.name}</span>
          <span class="meta-chip">${question.section}</span>
          <span class="meta-chip">${question.category}</span>
          <span class="meta-chip diff-chip diff-${question.difficulty}">${DIFF_LABELS[question.difficulty] || '標準'}</span>
          ${calcBadge ? `<span class="meta-chip ${calcBadge.cls}">${calcBadge.text}</span>` : ''}
        </div>
        <div class="q-meta-right">
          <span class="q-counter">第 <strong>${index + 1}</strong> 問 / ${total}</span>
          ${
            !isMock
              ? `<span class="q-timer-badge" id="practice-timer-display" title="経過時間 / 目安時間">⏱ ${elapsedSec}秒 <span class="muted">/ 目安${question.targetSec}秒</span></span>`
              : ''
          }
        </div>
      </div>

      <div class="q-toolbar">
        <h2 class="q-title">${question.title}</h2>
        <div class="q-tool-actions">
          ${
            question.calculator === 'allowed' || question.calculator === 'optional'
              ? `<button type="button" class="tool-btn" data-action="calc" title="簡易電卓を開く (C)">🧮 電卓</button>`
              : question.calculator === 'forbidden'
              ? `<span class="calc-forbid-note" title="この問題形式は電卓なしでの演習が推奨されています">暗算推奨</span>`
              : ''
          }
          <button type="button" class="tool-btn ${showScratchpad ? 'active' : ''}" data-action="scratch" title="計算・推理用メモを開閉">📝 メモ</button>
          ${
            isMock
              ? `<button type="button" class="tool-btn ${isFlagged ? 'active-flag' : ''}" data-action="flag">🚩 ${isFlagged ? '見直し中' : '見直し'}</button>`
              : `<button type="button" class="tool-btn ${isBookmarked ? 'active-bm' : ''}" data-action="bookmark" title="ブックマーク (B)">${isBookmarked ? '★ 保存済' : '☆ 保存'}</button>`
          }
        </div>
      </div>

      <div class="q-body ${hasReferencePane ? 'q-body-split' : 'q-body-single'}">
        ${referencePaneHtml}
        <div class="q-solve-pane">
          <div class="q-prompt">${question.question}</div>

          <div class="options-list ${isSvgOptions ? 'options-svg-grid' : ''}" role="radiogroup" aria-label="選択肢">
            ${optionsHtml}
          </div>

          <div class="scratchpad-wrap ${showScratchpad ? '' : 'hidden'}">
            <label class="scratchpad-label" for="q-scratchpad">計算・条件整理メモ（自動消去）</label>
            <textarea id="q-scratchpad" class="scratchpad-area" rows="3" placeholder="例：R > S > T > P > Q、原価100→定価140...">${scratchText}</textarea>
          </div>

          <div class="q-action-bar">
            <div class="q-nav-left">
              ${
                onPrev
                  ? `<button type="button" class="btn btn-ghost" data-action="prev" ${index === 0 ? 'disabled' : ''}>← 前の問題</button>`
                  : ''
              }
            </div>
            <div class="q-nav-right">
              ${
                !isMock && !revealed
                  ? `<button type="button" class="btn btn-primary" data-action="submit" ${
                      selectedOption === null ? 'disabled' : ''
                    }>解答を確認する</button>`
                  : ''
              }
              ${
                (revealed || isMock) && onNext
                  ? `<button type="button" class="btn btn-primary" data-action="next">${
                      index + 1 >= total ? (isMock ? '採点画面へ →' : '結果を見る →') : '次の問題へ →'
                    }</button>`
                  : ''
              }
            </div>
          </div>

          ${explanationHtml}
        </div>
      </div>
    </div>
  `;

  // Bind events
  container.querySelectorAll('[data-opt-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.optIdx);
      if (onSelect) onSelect(idx);
    });
  });

  const submitBtn = container.querySelector('[data-action="submit"]');
  if (submitBtn && onSubmit) submitBtn.addEventListener('click', onSubmit);

  const nextBtn = container.querySelector('[data-action="next"]');
  if (nextBtn && onNext) nextBtn.addEventListener('click', onNext);

  const prevBtn = container.querySelector('[data-action="prev"]');
  if (prevBtn && onPrev) prevBtn.addEventListener('click', onPrev);

  const bmBtn = container.querySelector('[data-action="bookmark"]');
  if (bmBtn && onToggleBookmark) bmBtn.addEventListener('click', onToggleBookmark);

  const flagBtn = container.querySelector('[data-action="flag"]');
  if (flagBtn && onToggleFlag) flagBtn.addEventListener('click', onToggleFlag);

  const calcBtn = container.querySelector('[data-action="calc"]');
  if (calcBtn && onToggleCalc) calcBtn.addEventListener('click', onToggleCalc);

  const scratchBtn = container.querySelector('[data-action="scratch"]');
  const scratchWrap = container.querySelector('.scratchpad-wrap');
  const scratchArea = container.querySelector('#q-scratchpad');
  if (scratchBtn && scratchWrap) {
    scratchBtn.addEventListener('click', () => {
      scratchWrap.classList.toggle('hidden');
      scratchBtn.classList.toggle('active');
      if (!scratchWrap.classList.contains('hidden') && scratchArea) {
        scratchArea.focus();
      }
    });
  }
  if (scratchArea && onScratchChange) {
    scratchArea.addEventListener('input', (e) => onScratchChange(e.target.value));
  }
}
