/**
 * components/calculator.js
 * 玉手箱・GAB・Web-SPI対策用の安全な組み込み電卓ウィジェット（eval不使用）
 */

export function createCalculatorWidget(containerEl) {
  let display = '0';
  let prevVal = null;
  let pendingOp = null;
  let resetNext = false;
  let expressionText = '';

  function formatDisplay(val) {
    if (!Number.isFinite(val)) return 'Error';
    const rounded = Math.round(val * 1e9) / 1e9;
    return String(rounded);
  }

  function compute(a, op, b) {
    switch (op) {
      case '+':
        return a + b;
      case '-':
        return a - b;
      case '*':
        return a * b;
      case '/':
        return b === 0 ? NaN : a / b;
      default:
        return b;
    }
  }

  const opSymbol = (op) => ({ '+': '＋', '-': '−', '*': '×', '/': '÷' }[op] || '');

  function updateUI() {
    const valEl = containerEl.querySelector('.calc-display-value');
    const exprEl = containerEl.querySelector('.calc-display-expr');
    if (valEl) valEl.textContent = display;
    if (exprEl) exprEl.textContent = expressionText;
  }

  function pressKey(key) {
    if (key >= '0' && key <= '9') {
      if (display === 'Error' || resetNext) {
        display = key;
        resetNext = false;
      } else {
        display = display === '0' ? key : display.length < 14 ? display + key : display;
      }
    } else if (key === '.') {
      if (display === 'Error' || resetNext) {
        display = '0.';
        resetNext = false;
      } else if (!display.includes('.')) {
        display += '.';
      }
    } else if (key === 'C') {
      display = '0';
      prevVal = null;
      pendingOp = null;
      resetNext = false;
      expressionText = '';
    } else if (key === 'BS') {
      if (display === 'Error' || resetNext) {
        display = '0';
        resetNext = false;
      } else {
        display = display.length > 1 ? display.slice(0, -1) : '0';
      }
    } else if (key === '%') {
      const cur = parseFloat(display);
      if (Number.isFinite(cur)) {
        display = formatDisplay(cur / 100);
        resetNext = true;
      }
    } else if (key === 'SIGN') {
      const cur = parseFloat(display);
      if (Number.isFinite(cur) && cur !== 0) {
        display = formatDisplay(-cur);
      }
    } else if (['+', '-', '*', '/'].includes(key)) {
      const cur = parseFloat(display);
      if (!Number.isFinite(cur)) return;
      if (prevVal !== null && pendingOp && !resetNext) {
        const res = compute(prevVal, pendingOp, cur);
        display = formatDisplay(res);
        prevVal = Number.isFinite(res) ? res : null;
      } else {
        prevVal = cur;
      }
      pendingOp = key;
      resetNext = true;
      expressionText = prevVal !== null ? `${formatDisplay(prevVal)} ${opSymbol(key)}` : '';
    } else if (key === '=') {
      const cur = parseFloat(display);
      if (prevVal !== null && pendingOp && Number.isFinite(cur)) {
        expressionText = `${formatDisplay(prevVal)} ${opSymbol(pendingOp)} ${formatDisplay(cur)} =`;
        const res = compute(prevVal, pendingOp, cur);
        display = formatDisplay(res);
        prevVal = null;
        pendingOp = null;
        resetNext = true;
      }
    }
    updateUI();
  }

  containerEl.innerHTML = `
    <div class="calc-panel" role="dialog" aria-label="簡易電卓">
      <div class="calc-header">
        <span class="calc-title">簡易電卓</span>
        <button type="button" class="calc-close-btn" data-calc-close aria-label="電卓を閉じる">✕</button>
      </div>
      <div class="calc-screen">
        <div class="calc-display-expr"></div>
        <div class="calc-display-value">0</div>
      </div>
      <div class="calc-grid">
        <button type="button" class="calc-key calc-key-fn" data-key="C">C</button>
        <button type="button" class="calc-key calc-key-fn" data-key="BS">⌫</button>
        <button type="button" class="calc-key calc-key-fn" data-key="%">%</button>
        <button type="button" class="calc-key calc-key-op" data-key="/">÷</button>

        <button type="button" class="calc-key" data-key="7">7</button>
        <button type="button" class="calc-key" data-key="8">8</button>
        <button type="button" class="calc-key" data-key="9">9</button>
        <button type="button" class="calc-key calc-key-op" data-key="*">×</button>

        <button type="button" class="calc-key" data-key="4">4</button>
        <button type="button" class="calc-key" data-key="5">5</button>
        <button type="button" class="calc-key" data-key="6">6</button>
        <button type="button" class="calc-key calc-key-op" data-key="-">−</button>

        <button type="button" class="calc-key" data-key="1">1</button>
        <button type="button" class="calc-key" data-key="2">2</button>
        <button type="button" class="calc-key" data-key="3">3</button>
        <button type="button" class="calc-key calc-key-op" data-key="+">＋</button>

        <button type="button" class="calc-key calc-key-fn" data-key="SIGN">±</button>
        <button type="button" class="calc-key" data-key="0">0</button>
        <button type="button" class="calc-key" data-key=".">.</button>
        <button type="button" class="calc-key calc-key-eq" data-key="=">=</button>
      </div>
    </div>
  `;

  containerEl.addEventListener('click', (e) => {
    const keyBtn = e.target.closest('[data-key]');
    if (keyBtn) {
      pressKey(keyBtn.dataset.key);
    }
  });

  return {
    reset: () => pressKey('C'),
    pressKey,
  };
}
