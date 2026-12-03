/**
 * svg-helpers.js
 * Original programmatic SVG renderers for Aptitude Lab JP.
 * All graphics are 100% newly authored geometric primitives & data visualizations.
 */

// ---------- Shared Color Tokens (CSS-variable aware for light & dark themes) ----------
const C = {
  ink: 'var(--svg-ink, #1B2430)',
  muted: 'var(--svg-muted, #64748B)',
  bg: 'var(--svg-surface, #FFFFFF)',
  subtle: 'var(--svg-subtle, #F1F5F9)',
  grid: 'var(--svg-grid, #CBD5E1)',
  accent: 'var(--svg-accent, #1E40AF)',
  accent2: 'var(--svg-accent2, #0F766E)',
  accent3: 'var(--svg-accent3, #B45309)',
  accent4: 'var(--svg-accent4, #9F1239)',
};

// ---------- Basic Shape Primitive inside a local square [-r, r] centered at (cx, cy) ----------
function drawPrimitive(shape, cx, cy, r, fillMode = 'dark') {
  const fill =
    fillMode === 'dark'
      ? C.ink
      : fillMode === 'accent'
      ? C.accent
      : fillMode === 'accent2'
      ? C.accent2
      : fillMode === 'muted'
      ? C.muted
      : C.bg;
  const stroke = fillMode === 'accent' ? C.accent : fillMode === 'accent2' ? C.accent2 : C.ink;
  const sw = 2.2;

  switch (shape) {
    case 'circle':
      return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
    case 'square':
      return `<rect x="${cx - r}" y="${cy - r}" width="${r * 2}" height="${r * 2}" rx="2" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
    case 'diamond':
      return `<polygon points="${cx},${cy - r * 1.1} ${cx + r * 1.1},${cy} ${cx},${cy + r * 1.1} ${cx - r * 1.1},${cy}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    case 'triangle': {
      const h = r * 1.05;
      return `<polygon points="${cx},${cy - h} ${cx + r * 1.05},${cy + h * 0.85} ${cx - r * 1.05},${cy + h * 0.85}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    }
    case 'triDown': {
      const h = r * 1.05;
      return `<polygon points="${cx - r * 1.05},${cy - h * 0.85} ${cx + r * 1.05},${cy - h * 0.85} ${cx},${cy + h}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    }
    case 'cross': {
      const d = r * 0.82;
      return `<g stroke="${stroke}" stroke-width="${sw + 1.2}" stroke-linecap="round">
        <line x1="${cx - d}" y1="${cy - d}" x2="${cx + d}" y2="${cy + d}"/>
        <line x1="${cx + d}" y1="${cy - d}" x2="${cx - d}" y2="${cy + d}"/>
      </g>`;
    }
    case 'plus': {
      const d = r * 0.9;
      return `<g stroke="${stroke}" stroke-width="${sw + 1.2}" stroke-linecap="round">
        <line x1="${cx}" y1="${cy - d}" x2="${cx}" y2="${cy + d}"/>
        <line x1="${cx - d}" y1="${cy}" x2="${cx + d}" y2="${cy}"/>
      </g>`;
    }
    case 'star': {
      const pts = [];
      for (let i = 0; i < 10; i++) {
        const rad = i % 2 === 0 ? r * 1.15 : r * 0.48;
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        pts.push(`${(cx + rad * Math.cos(a)).toFixed(1)},${(cy + rad * Math.sin(a)).toFixed(1)}`);
      }
      return `<polygon points="${pts.join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="1.8" stroke-linejoin="round"/>`;
    }
    case 'ring':
      return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${stroke}" stroke-width="${sw + 0.8}"/><circle cx="${cx}" cy="${cy}" r="${r * 0.35}" fill="${stroke}"/>`;
    case 'halfCircle':
      return `<path d="M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy} Z" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
    case 'dot':
      return `<circle cx="${cx}" cy="${cy}" r="${r * 0.48}" fill="${fill === C.bg ? C.ink : fill}"/>`;
    case 'empty':
    default:
      return '';
  }
}

// ============================================================================
// 1. CAB 2x2 Quadrant Grid Renderer & Pure Transforms
//    cells: [TL, TR, BL, BR] where each cell is { shape, fill } or null
// ============================================================================
export function renderGrid2x2(cells, size = 84) {
  const centers = [
    [25, 25],
    [75, 25],
    [25, 75],
    [75, 75],
  ];
  const items = cells
    .map((cell, idx) => {
      if (!cell || cell.shape === 'empty') return '';
      const [cx, cy] = centers[idx];
      return drawPrimitive(cell.shape, cx, cy, 13, cell.fill || 'dark');
    })
    .join('');

  return `<svg viewBox="0 0 100 100" width="${size}" height="${size}" class="cab-svg" role="img" aria-label="2×2図形">
    <rect x="3" y="3" width="94" height="94" rx="8" fill="${C.bg}" stroke="${C.ink}" stroke-width="2.2"/>
    <line x1="50" y1="3" x2="50" y2="97" stroke="${C.grid}" stroke-width="1.3" stroke-dasharray="3 3"/>
    <line x1="3" y1="50" x2="97" y2="50" stroke="${C.grid}" stroke-width="1.3" stroke-dasharray="3 3"/>
    ${items}
  </svg>`;
}

export function transformGrid2x2(cells, op) {
  const clone = (c) => (c ? { ...c } : null);
  const [tl, tr, bl, br] = cells.map(clone);
  switch (op) {
    case 'rotCW':
      return [bl, tl, br, tr];
    case 'rotCCW':
      return [tr, br, tl, bl];
    case 'rot180':
      return [br, bl, tr, tl];
    case 'flipH':
      return [tr, tl, br, bl];
    case 'flipV':
      return [bl, br, tl, tr];
    case 'swapDiag':
      return [br, tr, bl, tl];
    case 'invert':
      return [tl, tr, bl, br].map((c) =>
        c && c.shape !== 'empty' ? { ...c, fill: c.fill === 'dark' ? 'light' : 'dark' } : c
      );
    default:
      return [tl, tr, bl, br];
  }
}

export function serializeGrid2x2(cells) {
  return cells.map((c) => (c ? `${c.shape}:${c.fill}` : 'none')).join('|');
}

// ============================================================================
// 2. CAB 3-Slot Row Renderer & Pure Transforms (Ideal for 命令表 & 暗号)
//    slots: [s0, s1, s2], each { shape, fill: 'dark'|'light', size: 'lg'|'sm' }
// ============================================================================
export function renderRow3(slots, width = 126, height = 56) {
  const xs = [26, 68, 110];
  const cy = 30;
  const shapes = slots
    .map((s, i) => {
      const r = s.size === 'sm' ? 9 : 14.5;
      return drawPrimitive(s.shape, xs[i], cy, r, s.fill || 'dark');
    })
    .join('');

  return `<svg viewBox="0 0 136 60" width="${width}" height="${height}" class="cab-svg cab-row-svg" role="img" aria-label="3要素図形">
    <rect x="2" y="2" width="132" height="56" rx="8" fill="${C.bg}" stroke="${C.ink}" stroke-width="2"/>
    ${shapes}
  </svg>`;
}

export function transformRow3(slots, op) {
  const arr = slots.map((s) => ({ ...s }));
  const cycleShape = (sh) => {
    const order = ['circle', 'square', 'triangle'];
    const i = order.indexOf(sh);
    return i >= 0 ? order[(i + 1) % order.length] : sh;
  };
  switch (op) {
    case 'reverse':
      return [arr[2], arr[1], arr[0]];
    case 'shiftR':
      return [arr[2], arr[0], arr[1]];
    case 'shiftL':
      return [arr[1], arr[2], arr[0]];
    case 'swap01':
      return [arr[1], arr[0], arr[2]];
    case 'swap12':
      return [arr[0], arr[2], arr[1]];
    case 'invertAll':
      return arr.map((s) => ({ ...s, fill: s.fill === 'dark' ? 'light' : 'dark' }));
    case 'invertCenter':
      return arr.map((s, i) =>
        i === 1 ? { ...s, fill: s.fill === 'dark' ? 'light' : 'dark' } : s
      );
    case 'invertEnds':
      return arr.map((s, i) =>
        i !== 1 ? { ...s, fill: s.fill === 'dark' ? 'light' : 'dark' } : s
      );
    case 'toggleSize':
      return arr.map((s) => ({ ...s, size: s.size === 'lg' ? 'sm' : 'lg' }));
    case 'cycleShape':
      return arr.map((s) => ({ ...s, shape: cycleShape(s.shape) }));
    default:
      return arr;
  }
}

export function serializeRow3(slots) {
  return slots.map((s) => `${s.shape}:${s.fill}:${s.size}`).join('|');
}

// ============================================================================
// 3. CAB Dial / Pointer Figure Renderer (Ideal for 法則性 Rotation & Count)
//    state: { outerShape, outerFill, pointerAngle (0,45..315 deg, 0=North),
//             markerCorner (0..7 or null), dotCount (0..4), innerShape, innerFill }
// ============================================================================
export function renderDialFigure(state, size = 84) {
  const {
    outerShape = 'circle',
    outerFill = 'light',
    pointerAngle = null,
    pointerStyle = 'arrow',
    dotCount = 0,
    cornerDot = null, // 0=TL, 1=TR, 2=BR, 3=BL
    innerShape = null,
    innerFill = 'dark',
    barAngle = null,
  } = state;

  let parts = [];

  // Optional corner marker dot (4 corners)
  if (cornerDot !== null && cornerDot !== undefined) {
    const corners = [
      [17, 17],
      [83, 17],
      [83, 83],
      [17, 83],
    ];
    const [kx, ky] = corners[((cornerDot % 4) + 4) % 4];
    parts.push(`<circle cx="${kx}" cy="${ky}" r="6.5" fill="${C.accent}"/>`);
  }

  // Outer shape centered at (50, 50), radius 28
  if (outerShape && outerShape !== 'none') {
    parts.push(drawPrimitive(outerShape, 50, 50, 26, outerFill));
  }

  // Rotating diameter bar
  if (barAngle !== null && barAngle !== undefined) {
    const rad = ((barAngle - 90) * Math.PI) / 180;
    const x1 = 50 + Math.cos(rad) * 32;
    const y1 = 50 + Math.sin(rad) * 32;
    const x2 = 50 - Math.cos(rad) * 32;
    const y2 = 50 - Math.sin(rad) * 32;
    parts.push(
      `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${C.ink}" stroke-width="3" stroke-linecap="round"/>`
    );
    parts.push(`<circle cx="${x1.toFixed(1)}" cy="${y1.toFixed(1)}" r="5" fill="${C.ink}"/>`);
  }

  // Pointer from center outward
  if (pointerAngle !== null && pointerAngle !== undefined) {
    const rad = ((pointerAngle - 90) * Math.PI) / 180;
    const len = 31;
    const x2 = 50 + Math.cos(rad) * len;
    const y2 = 50 + Math.sin(rad) * len;
    const strokeCol = outerFill === 'dark' ? C.bg : C.ink;
    if (pointerStyle === 'lobe') {
      parts.push(
        `<line x1="50" y1="50" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${C.ink}" stroke-width="2.6"/>`
      );
      parts.push(
        `<circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="6" fill="${C.ink}" stroke="${C.bg}" stroke-width="1.2"/>`
      );
    } else {
      parts.push(
        `<line x1="50" y1="50" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${strokeCol}" stroke-width="3" stroke-linecap="round"/>`
      );
      // Arrowhead
      const headLen = 8.5;
      const a1 = rad + Math.PI * 0.78;
      const a2 = rad - Math.PI * 0.78;
      const hx1 = x2 + Math.cos(a1) * headLen;
      const hy1 = y2 + Math.sin(a1) * headLen;
      const hx2 = x2 + Math.cos(a2) * headLen;
      const hy2 = y2 + Math.sin(a2) * headLen;
      parts.push(
        `<polyline points="${hx1.toFixed(1)},${hy1.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)} ${hx2.toFixed(1)},${hy2.toFixed(1)}" fill="none" stroke="${strokeCol}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`
      );
    }
  }

  // Optional inner shape
  if (innerShape) {
    parts.push(drawPrimitive(innerShape, 50, 50, 11, innerFill));
  }

  // Optional dots at bottom bar
  if (dotCount > 0) {
    const spacing = 12;
    const startX = 50 - ((dotCount - 1) * spacing) / 2;
    for (let i = 0; i < dotCount; i++) {
      parts.push(`<circle cx="${(startX + i * spacing).toFixed(1)}" cy="86" r="3.8" fill="${C.ink}"/>`);
    }
  }

  return `<svg viewBox="0 0 100 100" width="${size}" height="${size}" class="cab-svg" role="img" aria-label="図形パターン">
    <rect x="3" y="3" width="94" height="94" rx="8" fill="${C.bg}" stroke="${C.ink}" stroke-width="2.2"/>
    ${parts.join('')}
  </svg>`;
}

// ============================================================================
// 4. Composite Layout Wrappers for CAB Sequences, Commands, and Ciphers
// ============================================================================
export function renderSequenceHtml(svgStrings) {
  const items = svgStrings
    .map(
      (svg, i) => `
      <div class="seq-frame">
        <span class="seq-idx">${i + 1}</span>
        ${svg}
      </div>
      <span class="seq-arrow" aria-hidden="true">→</span>`
    )
    .join('');
  return `<div class="cab-sequence-strip">
    ${items}
    <div class="seq-frame seq-frame-q">
      <span class="seq-idx">5</span>
      <div class="seq-question-box">?</div>
    </div>
  </div>`;
}

export function renderCommandBoardHtml(inputSvg, commandsLegend, sequenceCodes) {
  const legendItems = commandsLegend
    .map(
      (cmd) => `
      <div class="cmd-legend-item">
        <span class="cmd-badge">${cmd.code}</span>
        <span class="cmd-desc">${cmd.label}</span>
      </div>`
    )
    .join('');

  const flowChips = sequenceCodes
    .map((code) => `<span class="cmd-flow-chip">${code}</span>`)
    .join('<span class="cmd-flow-arrow">→</span>');

  return `<div class="cab-command-board">
    <div class="cmd-legend-box">
      <div class="cmd-section-title">命令表</div>
      <div class="cmd-legend-grid">${legendItems}</div>
    </div>
    <div class="cmd-exec-row">
      <div class="cmd-io-box">${inputSvg}</div>
      <div class="cmd-pipeline">
        <div class="cmd-flow">${flowChips}</div>
      </div>
      <div class="cmd-io-box">
        <div class="seq-question-box seq-question-wide">?</div>
      </div>
    </div>
  </div>`;
}

export function renderCipherBoardHtml(examples, targetInputSvg, targetCodes) {
  const rows = examples
    .map(
      (ex, idx) => `
      <div class="cipher-row">
        <span class="cipher-tag">例${idx + 1}</span>
        <div class="cipher-fig">${ex.inputSvg}</div>
        <div class="cipher-code-arrow">
          <div class="cipher-codes">${ex.codes.map((c) => `<span class="cipher-sym">${c}</span>`).join('')}</div>
          <div class="cipher-line">━━━━▶</div>
        </div>
        <div class="cipher-fig">${ex.outputSvg}</div>
      </div>`
    )
    .join('');

  const targetRow = targetInputSvg
    ? `<div class="cipher-row cipher-row-target">
      <span class="cipher-tag cipher-tag-q">問</span>
      <div class="cipher-fig">${targetInputSvg}</div>
      <div class="cipher-code-arrow">
        <div class="cipher-codes">${targetCodes.map((c) => `<span class="cipher-sym cipher-sym-q">${c}</span>`).join('')}</div>
        <div class="cipher-line">━━━━▶</div>
      </div>
      <div class="seq-question-box seq-question-wide">?</div>
    </div>`
    : '';

  return `<div class="cab-cipher-board">
    <div class="cipher-examples">${rows}</div>
    ${targetRow}
  </div>`;
}

// ============================================================================
// 5. TG-WEB Cube Net & True Isometric 3D Cube Renderer
//    Each face symbol is drawn in local coords [0..100, 0..100]
//    and mapped onto 3D faces with exact SVG affine matrices!
// ============================================================================
function drawCubeFaceArtwork(pattern) {
  // pattern: string token
  // All designs sit inside [0,0]..[100,100] so orientation is visually unmistakable
  switch (pattern) {
    case 'blank':
      return '';
    case 'dot':
      return `<circle cx="50" cy="50" r="15" fill="${C.ink}"/>`;
    case 'ring':
      return `<circle cx="50" cy="50" r="24" fill="none" stroke="${C.ink}" stroke-width="6"/>`;
    case 'cross':
      return `<g stroke="${C.ink}" stroke-width="7" stroke-linecap="round">
        <line x1="24" y1="24" x2="76" y2="76"/>
        <line x1="76" y1="24" x2="24" y2="76"/>
      </g>`;
    case 'plus':
      return `<g stroke="${C.ink}" stroke-width="7" stroke-linecap="round">
        <line x1="50" y1="20" x2="50" y2="80"/>
        <line x1="20" y1="50" x2="80" y2="50"/>
      </g>`;
    case 'diagTLBR':
      return `<line x1="0" y1="0" x2="100" y2="100" stroke="${C.ink}" stroke-width="8"/>`;
    case 'diagBLTR':
      return `<line x1="0" y1="100" x2="100" y2="0" stroke="${C.ink}" stroke-width="8"/>`;
    case 'halfTop':
      return `<rect x="0" y="0" width="100" height="50" fill="${C.ink}"/>`;
    case 'halfBottom':
      return `<rect x="0" y="50" width="100" height="50" fill="${C.ink}"/>`;
    case 'halfLeft':
      return `<rect x="0" y="0" width="50" height="100" fill="${C.ink}"/>`;
    case 'halfRight':
      return `<rect x="50" y="0" width="50" height="100" fill="${C.ink}"/>`;
    case 'triTL':
      return `<polygon points="0,0 100,0 0,100" fill="${C.ink}"/>`;
    case 'triTR':
      return `<polygon points="0,0 100,0 100,100" fill="${C.ink}"/>`;
    case 'triBR':
      return `<polygon points="100,0 100,100 0,100" fill="${C.ink}"/>`;
    case 'triBL':
      return `<polygon points="0,0 100,100 0,100" fill="${C.ink}"/>`;
    case 'arrowUp':
      return `<path d="M50 16 L76 46 L60 46 L60 84 L40 84 L40 46 L24 46 Z" fill="${C.accent}"/>`;
    case 'arrowRight':
      return `<path d="M84 50 L54 76 L54 60 L16 60 L16 40 L54 40 L54 24 Z" fill="${C.accent}"/>`;
    case 'arrowDown':
      return `<path d="M50 84 L24 54 L40 54 L40 16 L60 16 L60 54 L76 54 Z" fill="${C.accent}"/>`;
    case 'arrowLeft':
      return `<path d="M16 50 L46 24 L46 40 L84 40 L84 60 L46 60 L46 76 Z" fill="${C.accent}"/>`;
    case 'stripeV':
      return `<rect x="38" y="0" width="24" height="100" fill="${C.accent2}"/>`;
    case 'stripeH':
      return `<rect x="0" y="38" width="100" height="24" fill="${C.accent2}"/>`;
    case 'cornerDotTL':
      return `<circle cx="24" cy="24" r="13" fill="${C.accent3}"/>`;
    case 'cornerDotTR':
      return `<circle cx="76" cy="24" r="13" fill="${C.accent3}"/>`;
    case 'cornerDotBR':
      return `<circle cx="76" cy="76" r="13" fill="${C.accent3}"/>`;
    case 'cornerDotBL':
      return `<circle cx="24" cy="76" r="13" fill="${C.accent3}"/>`;
    default:
      // Render single letter / number
      return `<text x="50" y="65" text-anchor="middle" font-family="Noto Sans JP, sans-serif" font-size="48" font-weight="700" fill="${C.ink}">${pattern}</text>`;
  }
}

/**
 * Renders a 2D cube net.
 * cells: Array of { col, row, pattern, rotDeg? }
 */
export function renderCubeNet(cells, cellPx = 50) {
  const maxCol = Math.max(...cells.map((c) => c.col));
  const maxRow = Math.max(...cells.map((c) => c.row));
  const pad = 12;
  const w = (maxCol + 1) * cellPx + pad * 2;
  const h = (maxRow + 1) * cellPx + pad * 2;

  const rects = cells
    .map((c) => {
      const x = pad + c.col * cellPx;
      const y = pad + c.row * cellPx;
      const scale = cellPx / 100;
      const rot = c.rotDeg ? ` rotate(${c.rotDeg} 50 50)` : '';
      return `<g transform="translate(${x} ${y}) scale(${scale})">
        <rect x="0" y="0" width="100" height="100" fill="${C.bg}" stroke="${C.ink}" stroke-width="3.5"/>
        <g transform="${rot}">${drawCubeFaceArtwork(c.pattern)}</g>
      </g>`;
    })
    .join('');

  return `<svg viewBox="0 0 ${w} ${h}" width="${Math.min(w, 260)}" height="${Math.min(h, 210)}" class="cube-net-svg" role="img" aria-label="立方体の展開図">
    ${rects}
  </svg>`;
}

/**
 * Renders an isometric 3D cube with exact affine projection of 3 visible faces:
 * - top: [0,0]=Back, [100,0]=RightTop, [100,100]=FrontCenter, [0,100]=LeftTop
 * - left (Front-Left): [0,0]=LeftTop, [100,0]=FrontCenter, [100,100]=BottomCenter, [0,100]=LeftBottom
 * - right (Front-Right): [0,0]=FrontCenter, [100,0]=RightTop, [100,100]=RightBottom, [0,100]=BottomCenter
 *
 * Each face spec is { pattern, rotDeg? } where rotDeg rotates the 100x100 square clockwise BEFORE projecting.
 */
export function renderIsoCube(topSpec, leftSpec, rightSpec, size = 104) {
  // Isometric coordinates in a 120x120 viewBox centered at (60, 60), edge length L = 42
  // dx = L * cos(30°) = 36.373, dy = L * sin(30°) = 21
  // Center front vertex F = (60, 60)
  // Back top vertex B = (60, 18)
  // Left top vertex LT = (23.63, 39)
  // Right top vertex RT = (96.37, 39)
  // Bottom front vertex BF = (60, 102)
  // Left bottom vertex LB = (23.63, 81)
  // Right bottom vertex RB = (96.37, 81)
  //
  // Affine mapping from (u, v) in [0,100]x[0,100]:
  // Top face:
  //   (0,0)->B(60,18), (100,0)->RT(96.37,39), (0,100)->LT(23.63,39), (100,100)->F(60,60)
  //   x = 60 + 0.3637*u - 0.3637*v
  //   y = 18 + 0.21*u + 0.21*v
  //   matrix(0.3637, 0.21, -0.3637, 0.21, 60, 18)
  //
  // Left face:
  //   (0,0)->LT(23.63,39), (100,0)->F(60,60), (0,100)->LB(23.63,81), (100,100)->BF(60,102)
  //   x = 23.63 + 0.3637*u + 0*v
  //   y = 39 + 0.21*u + 0.42*v
  //   matrix(0.3637, 0.21, 0, 0.42, 23.63, 39)
  //
  // Right face:
  //   (0,0)->F(60,60), (100,0)->RT(96.37,39), (0,100)->BF(60,102), (100,100)->RB(96.37,81)
  //   x = 60 + 0.3637*u + 0*v
  //   y = 60 - 0.21*u + 0.42*v
  //   matrix(0.3637, -0.21, 0, 0.42, 60, 60)

  const renderFace = (spec, mat, shadeFill) => {
    const rot = spec.rotDeg ? ` rotate(${spec.rotDeg} 50 50)` : '';
    return `<g transform="matrix(${mat})">
      <rect x="0" y="0" width="100" height="100" fill="${shadeFill}" stroke="${C.ink}" stroke-width="4" stroke-linejoin="round"/>
      <g transform="${rot}">${drawCubeFaceArtwork(spec.pattern)}</g>
    </g>`;
  };

  return `<svg viewBox="0 0 120 120" width="${size}" height="${size}" class="iso-cube-svg" role="img" aria-label="立方体見取り図">
    ${renderFace(topSpec, '0.3637 0.21 -0.3637 0.21 60 18', C.bg)}
    ${renderFace(leftSpec, '0.3637 0.21 0 0.42 23.63 39', C.subtle)}
    ${renderFace(rightSpec, '0.3637 -0.21 0 0.42 60 60', C.bg)}
  </svg>`;
}

// ============================================================================
// 6. GAB / SPI Editorial Data Charts (Bar, Grouped Bar, Line)
// ============================================================================
export function renderBarChart({ title, unit, labels, series, maxVal, height = 220 }) {
  const width = 460;
  const padL = 52;
  const padR = 20;
  const padT = 36;
  const padB = 42;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const colors = [C.accent, C.accent2, C.accent3, C.accent4];
  const ticks = 4;

  let gridLines = '';
  for (let i = 0; i <= ticks; i++) {
    const val = (maxVal / ticks) * i;
    const y = padT + plotH - (val / maxVal) * plotH;
    gridLines += `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${width - padR}" y2="${y.toFixed(1)}" stroke="${C.grid}" stroke-width="1" ${i === 0 ? '' : 'stroke-dasharray="3 3"'}/>`;
    gridLines += `<text x="${padL - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-size="11" fill="${C.muted}" font-family="JetBrains Mono, monospace">${Number.isInteger(val) ? val : val.toFixed(1)}</text>`;
  }

  const groupW = plotW / labels.length;
  const barGap = 4;
  const barW = Math.min(28, (groupW - 18 - (series.length - 1) * barGap) / series.length);

  let bars = '';
  labels.forEach((lbl, gi) => {
    const groupCenter = padL + groupW * gi + groupW / 2;
    const totalW = series.length * barW + (series.length - 1) * barGap;
    const startX = groupCenter - totalW / 2;

    series.forEach((s, si) => {
      const val = s.values[gi];
      const bh = (val / maxVal) * plotH;
      const x = startX + si * (barW + barGap);
      const y = padT + plotH - bh;
      bars += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${bh.toFixed(1)}" rx="2" fill="${colors[si % colors.length]}"/>`;
      bars += `<text x="${(x + barW / 2).toFixed(1)}" y="${(y - 4).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="600" fill="${C.ink}" font-family="JetBrains Mono, monospace">${val}</text>`;
    });

    bars += `<text x="${groupCenter.toFixed(1)}" y="${padT + plotH + 18}" text-anchor="middle" font-size="11" fill="${C.ink}" font-family="Noto Sans JP, sans-serif">${lbl}</text>`;
  });

  const legend = series
    .map(
      (s, i) => `
      <span class="chart-legend-item">
        <span class="chart-legend-dot" style="background:${colors[i % colors.length]}"></span>
        ${s.name}
      </span>`
    )
    .join('');

  return `<div class="chart-card">
    <div class="chart-header">
      <span class="chart-title">${title}</span>
      <span class="chart-unit">単位：${unit}</span>
    </div>
    ${series.length > 1 ? `<div class="chart-legend">${legend}</div>` : ''}
    <svg viewBox="0 0 ${width} ${height}" class="data-chart-svg" role="img" aria-label="${title}">
      ${gridLines}
      ${bars}
    </svg>
  </div>`;
}

export function renderLineChart({ title, unit, labels, series, minVal = 0, maxVal, height = 220 }) {
  const width = 460;
  const padL = 52;
  const padR = 24;
  const padT = 30;
  const padB = 42;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const colors = [C.accent, C.accent2, C.accent3];
  const ticks = 4;

  let gridLines = '';
  for (let i = 0; i <= ticks; i++) {
    const val = minVal + ((maxVal - minVal) / ticks) * i;
    const y = padT + plotH - ((val - minVal) / (maxVal - minVal)) * plotH;
    gridLines += `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${width - padR}" y2="${y.toFixed(1)}" stroke="${C.grid}" stroke-width="1" ${i === 0 ? '' : 'stroke-dasharray="3 3"'}/>`;
    gridLines += `<text x="${padL - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-size="11" fill="${C.muted}" font-family="JetBrains Mono, monospace">${Number.isInteger(val) ? val : val.toFixed(1)}</text>`;
  }

  const stepX = plotW / Math.max(1, labels.length - 1);
  let xLabels = '';
  labels.forEach((lbl, i) => {
    const x = padL + stepX * i;
    xLabels += `<text x="${x.toFixed(1)}" y="${padT + plotH + 20}" text-anchor="middle" font-size="11" fill="${C.ink}" font-family="Noto Sans JP, sans-serif">${lbl}</text>`;
  });

  let paths = '';
  series.forEach((s, si) => {
    const col = colors[si % colors.length];
    const pts = s.values.map((v, i) => {
      const x = padL + stepX * i;
      const y = padT + plotH - ((v - minVal) / (maxVal - minVal)) * plotH;
      return { x, y, v };
    });
    const d = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
    paths += `<path d="${d}" fill="none" stroke="${col}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>`;
    pts.forEach((p) => {
      paths += `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4.2" fill="${C.bg}" stroke="${col}" stroke-width="2.4"/>`;
      const dy = si % 2 === 0 ? -9 : 15;
      paths += `<text x="${p.x.toFixed(1)}" y="${(p.y + dy).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="600" fill="${col}" font-family="JetBrains Mono, monospace">${p.v}</text>`;
    });
  });

  const legend = series
    .map(
      (s, i) => `
      <span class="chart-legend-item">
        <span class="chart-legend-dot" style="background:${colors[i % colors.length]}"></span>
        ${s.name}
      </span>`
    )
    .join('');

  return `<div class="chart-card">
    <div class="chart-header">
      <span class="chart-title">${title}</span>
      <span class="chart-unit">単位：${unit}</span>
    </div>
    <div class="chart-legend">${legend}</div>
    <svg viewBox="0 0 ${width} ${height}" class="data-chart-svg" role="img" aria-label="${title}">
      ${gridLines}
      ${xLabels}
      ${paths}
    </svg>
  </div>`;
}

// ============================================================================
// 7. TG-WEB Orthographic 3-View Block Grid Renderer (正面図・右側面図・上面図)
//    views: Array of { title, rows: number[][] (1=filled, 0=empty) }
// ============================================================================
export function renderOrthoViews(views) {
  const cell = 24;
  const blocks = views
    .map((v) => {
      const nRow = v.rows.length;
      const nCol = v.rows[0].length;
      const w = nCol * cell + 8;
      const h = nRow * cell + 8;
      let rects = '';
      for (let r = 0; r < nRow; r++) {
        for (let c = 0; c < nCol; c++) {
          const x = 4 + c * cell;
          const y = 4 + r * cell;
          if (v.rows[r][c]) {
            rects += `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" fill="${C.accent}" fill-opacity="0.18" stroke="${C.ink}" stroke-width="2"/>`;
          } else {
            rects += `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" fill="none" stroke="${C.grid}" stroke-width="1" stroke-dasharray="2 2"/>`;
          }
        }
      }
      return `<div class="ortho-item">
        <div class="ortho-label">${v.title}</div>
        <svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${v.title}">${rects}</svg>
      </div>`;
    })
    .join('');

  return `<div class="ortho-board">${blocks}</div>`;
}

// ============================================================================
// 8. 6-Axis Radar Chart Renderer (性格診断レポート用)
//    axes: Array of { label: string, score: number (0..100) }
// ============================================================================
export function renderRadarChart(axes, size = 290) {
  const cx = 150;
  const cy = 148;
  const maxR = 96;
  const n = axes.length;

  const pt = (idx, ratio) => {
    const a = -Math.PI / 2 + (idx * 2 * Math.PI) / n;
    return [cx + Math.cos(a) * maxR * ratio, cy + Math.sin(a) * maxR * ratio];
  };

  let grid = '';
  [0.25, 0.5, 0.75, 1].forEach((r) => {
    const pts = axes.map((_, i) => pt(i, r).map((v) => v.toFixed(1)).join(',')).join(' ');
    grid += `<polygon points="${pts}" fill="none" stroke="${C.grid}" stroke-width="${r === 1 ? 1.5 : 1}"/>`;
  });

  let spokes = '';
  let labels = '';
  axes.forEach((ax, i) => {
    const [ex, ey] = pt(i, 1);
    spokes += `<line x1="${cx}" y1="${cy}" x2="${ex.toFixed(1)}" y2="${ey.toFixed(1)}" stroke="${C.grid}" stroke-width="1"/>`;
    const [lx, ly] = pt(i, 1.24);
    const anchor = Math.abs(lx - cx) < 10 ? 'middle' : lx > cx ? 'start' : 'end';
    labels += `<text x="${lx.toFixed(1)}" y="${(ly + 4).toFixed(1)}" text-anchor="${anchor}" font-size="11.5" font-weight="700" fill="${C.ink}" font-family="Noto Sans JP, sans-serif">${ax.label}</text>`;
  });

  const dataPts = axes.map((ax, i) => pt(i, Math.max(0.08, Math.min(1, ax.score / 100))));
  const poly = dataPts.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ');
  const dots = dataPts
    .map(
      (p) =>
        `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4.2" fill="${C.accent}" stroke="${C.bg}" stroke-width="1.8"/>`
    )
    .join('');

  return `<svg viewBox="0 0 300 296" width="${size}" height="${size}" class="radar-svg" role="img" aria-label="性格診断6軸レーダーチャート">
    ${grid}
    ${spokes}
    <polygon points="${poly}" fill="${C.accent}" fill-opacity="0.22" stroke="${C.accent}" stroke-width="2.4" stroke-linejoin="round"/>
    ${dots}
    ${labels}
  </svg>`;
}


