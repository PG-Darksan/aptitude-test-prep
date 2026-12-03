/**
 * components/personality-view.js
 * 企業性格検査練習・6軸レーダーチャート＆一貫性チェックUI（簡潔設計）
 */

import { getPersonalityItems, evaluatePersonality } from '../data/personality.js';
import { renderRadarChart } from '../svg-helpers.js';
import { savePersonalityResult } from '../storage.js';

const SCALE_CHOICES = [
  { val: 3, label: 'Aに近い', key: '1' },
  { val: 2, label: 'ややA', key: '2' },
  { val: 1, label: 'ややB', key: '3' },
  { val: 0, label: 'Bに近い', key: '4' },
];

export function createPersonalityController({ container, appState }) {
  let session = null;

  function start(mode) {
    const items = getPersonalityItems(mode);
    session = {
      mode,
      items,
      index: 0,
      answers: {},
      startedAt: Date.now(),
      finished: false,
      result: null,
    };
    renderActive();
  }

  function renderIntro() {
    session = null;
    const saved = appState.personalityResult;

    const savedHtml = saved
      ? `<section class="panel-card p-last-result">
          <div class="p-last-head">
            <div>
              <span class="meta-chip">前回の診断</span>
              <h3>${saved.archetypeName}</h3>
            </div>
            <span class="verdict-pill ${saved.consistencyCls}">一貫性 ${saved.consistencyPct}%（${saved.consistencyGrade}）</span>
          </div>
          <div class="p-last-body">
            <div class="p-radar-wrap">${renderRadarChart(saved.axesData, 240)}</div>
            <div class="p-axis-bars">
              ${saved.axesData
                .map(
                  (a) => `<div class="stat-bar-row">
                  <div class="stat-bar-head"><span>${a.label}</span><strong>${a.score}</strong></div>
                  <div class="progress-track"><div class="progress-fill" style="width:${a.score}%"></div></div>
                </div>`
                )
                .join('')}
            </div>
          </div>
        </section>`
      : '';

    container.innerHTML = `
      <div class="page-head">
        <h1 class="page-title">性格診断（性格検査練習）</h1>
      </div>

      <div class="p-mode-grid">
        <article class="p-mode-card">
          <div class="p-mode-top">
            <span class="test-pill pill-spi">簡易版</span>
            <span class="mock-duration-tag">20問 / 約2分</span>
          </div>
          <h3>クイック性格診断</h3>
          <p class="p-mode-meta">6軸プロファイル＋基本一貫性チェック</p>
          <button type="button" class="btn btn-outline btn-sm btn-full" data-p-start="quick">20問を開始</button>
        </article>

        <article class="p-mode-card p-mode-featured">
          <div class="p-mode-top">
            <span class="test-pill pill-tamatebako">本番想定</span>
            <span class="mock-duration-tag">36問 / 約4分</span>
          </div>
          <h3>総合性格検査（一貫性・虚偽傾向チェック付）</h3>
          <p class="p-mode-meta">6軸レーダー＋対比ペア矛盾検出＋ライスケール判定</p>
          <button type="button" class="btn btn-primary btn-sm btn-full" data-p-start="full">36問を開始</button>
        </article>
      </div>

      ${savedHtml}
    `;

    container.querySelectorAll('[data-p-start]').forEach((btn) => {
      btn.addEventListener('click', () => start(btn.dataset.pStart));
    });
  }

  function selectValue(val) {
    if (!session || session.finished) return;
    const item = session.items[session.index];
    session.answers[item.id] = val;
    if (session.index + 1 < session.items.length) {
      session.index++;
      renderActive();
    } else {
      finish();
    }
  }

  function finish() {
    session.finished = true;
    const elapsedSec = Math.max(1, Math.round((Date.now() - session.startedAt) / 1000));
    const res = evaluatePersonality(session.items, session.answers);
    session.result = { ...res, elapsedSec };

    savePersonalityResult(appState, {
      date: new Date().toISOString(),
      mode: session.mode,
      archetypeName: res.archetype.name,
      axesData: res.axesData,
      consistencyPct: res.consistencyPct,
      consistencyGrade: res.consistencyStatus.grade,
      consistencyCls: res.consistencyStatus.cls,
      elapsedSec,
    });

    renderReport();
  }

  function renderActive() {
    const item = session.items[session.index];
    const total = session.items.length;
    const pct = Math.round(((session.index + 1) / total) * 100);
    const prevVal = session.answers[item.id];

    container.innerHTML = `
      <div class="workspace-top-bar">
        <button type="button" class="btn btn-ghost btn-sm" id="p-abort">← 戻る</button>
        <span class="workspace-progress-pill"><strong>${session.index + 1}</strong> / ${total}</span>
      </div>

      <div class="p-progress-wrap">
        <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
      </div>

      <div class="p-card">
        <div class="p-pair-grid">
          <div class="p-side p-side-a">
            <span class="p-side-badge">A</span>
            <p>${item.a}</p>
          </div>
          <div class="p-side p-side-b">
            <span class="p-side-badge">B</span>
            <p>${item.b}</p>
          </div>
        </div>

        <div class="p-scale-row" role="radiogroup" aria-label="4段階選択">
          ${SCALE_CHOICES.map(
            (c) => `<button type="button" class="p-scale-btn ${prevVal === c.val ? 'selected' : ''}" data-p-val="${c.val}">
              <span class="p-scale-key">${c.key}</span>
              <span>${c.label}</span>
            </button>`
          ).join('')}
        </div>

        <div class="p-card-foot">
          <button type="button" class="btn btn-ghost btn-sm" id="p-prev" ${session.index === 0 ? 'disabled' : ''}>← 前の質問</button>
          <span class="p-pace-hint">直感でテンポよく選択</span>
        </div>
      </div>
    `;

    container.querySelector('#p-abort').addEventListener('click', () => renderIntro());
    container.querySelector('#p-prev').addEventListener('click', () => {
      if (session.index > 0) {
        session.index--;
        renderActive();
      }
    });
    container.querySelectorAll('[data-p-val]').forEach((btn) => {
      btn.addEventListener('click', () => selectValue(Number(btn.dataset.pVal)));
    });
  }

  function renderReport() {
    const r = session.result;
    const avgSec = (r.elapsedSec / session.items.length).toFixed(1);

    container.innerHTML = `
      <div class="page-head">
        <div>
          <span class="meta-chip">診断結果</span>
          <h1 class="page-title">${r.archetype.name}</h1>
        </div>
        <div class="page-head-actions">
          <button type="button" class="btn btn-primary btn-sm" id="p-retry">もう一度</button>
          <button type="button" class="btn btn-ghost btn-sm" id="p-top">メニューへ</button>
        </div>
      </div>

      <div class="p-report-top">
        <div class="panel-card p-chart-panel">
          ${renderRadarChart(r.axesData, 290)}
        </div>

        <div class="panel-card p-detail-panel">
          <div class="p-consistency-box">
            <div class="p-consistency-head">
              <strong>回答の一貫性・信頼度</strong>
              <span class="verdict-pill ${r.consistencyStatus.cls}">${r.consistencyStatus.grade}（${r.consistencyPct}%）</span>
            </div>
            <p class="p-consistency-note">${r.consistencyStatus.note}</p>
            <span class="p-pace-stat">所要 ${r.elapsedSec}秒（平均 ${avgSec}秒/問）</span>
          </div>

          <div class="p-axis-bars">
            ${r.axesData
              .map(
                (a) => `<div class="stat-bar-row">
                <div class="stat-bar-head"><span><strong>${a.label}</strong> <small class="muted">${a.short}</small></span><strong>${a.score}</strong></div>
                <div class="progress-track"><div class="progress-fill" style="width:${a.score}%"></div></div>
              </div>`
              )
              .join('')}
          </div>
        </div>
      </div>

      <div class="p-traits-grid">
        <article class="panel-card">
          <h3>相性の良い職種・環境</h3>
          <div class="p-role-tags">
            ${r.archetype.roles.map((role) => `<span class="test-pill pill-spi">${role}</span>`).join('')}
          </div>
          <h3 class="p-subhead">強み</h3>
          <ul class="p-bullet-list">
            ${r.archetype.strengths.map((s) => `<li>${s}</li>`).join('')}
          </ul>
        </article>

        <article class="panel-card">
          <h3>面接・ESでの意識ポイント</h3>
          <ul class="p-bullet-list">
            ${r.archetype.cautions.map((c) => `<li>${c}</li>`).join('')}
          </ul>
        </article>
      </div>
    `;

    container.querySelector('#p-retry').addEventListener('click', () => start(session.mode));
    container.querySelector('#p-top').addEventListener('click', () => renderIntro());
  }

  return {
    showIntro: renderIntro,
    isActive: () => Boolean(session && !session.finished),
    handleKey: (key) => {
      if (!session || session.finished) return false;
      const found = SCALE_CHOICES.find((c) => c.key === key);
      if (found) {
        selectValue(found.val);
        return true;
      }
      return false;
    },
  };
}
