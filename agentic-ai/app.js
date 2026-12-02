/* =========================================================================
   AGENTIC AI & AIOPS ON K8S — 2.5D ISOMETRIC ENGINE, LAB & APP LOGIC
   ========================================================================= */

const NODE_FILLS = {
  sage:     { top: '#D9F2D9', side: '#BCE4BC', deep: '#9AD49A' },
  sky:      { top: '#D8ECFF', side: '#B8DCFD', deep: '#92C7F9' },
  amber:    { top: '#FDECC8', side: '#F9DB9E', deep: '#F2C672' },
  lavender: { top: '#EAE2FF', side: '#D4C5FD', deep: '#BBA4FA' },
  teal:     { top: '#CCF0EA', side: '#A6E3D9', deep: '#7FD1C4' },
  coral:    { top: '#FFDCD9', side: '#F9BEB9', deep: '#F29A93' },
  stone:    { top: '#EAE6DC', side: '#D6D0C4', deep: '#BEB8AA' }
};

const EDGE_SPEC = {
  tel:  { color: '#5B21B6', marker: 'purple', speed: 0.42, count: 2, dashed: true },
  tool: { color: '#D97706', marker: 'amber',  speed: 0.45, count: 2, dashed: false },
  ok:   { color: '#2E7D32', marker: 'green',  speed: 0.46, count: 2, dashed: false },
  err:  { color: '#C53030', marker: 'red',    speed: 0.48, count: 2, dashed: true }
};

const state = {
  activeTab: 'learn',
  globalTrack: 'ALL',
  currentLessonId: 'aiops-signal-pipeline',
  currentStepIndex: 0,
  isPaused: false,
  autoPlay: false,
  autoPlayTimer: null,
  speedMult: 1,
  zoomPan: false,
  expandedModules: { m1: true, m2: true, m3: false, m4: false, m5: false, m6: false, m7: true, m8: false, m9: false },
  visitedSteps: { 'aiops-signal-pipeline': new Set([0]) },
  openRefPanels: { topicRefs: false, topicVideos: false, stepRefs: false, stepVideos: false },
  // Practice
  practiceMode: 'drills',
  practiceFilter: 'All',
  practiceIndex: 0,
  practiceAnswers: {},
  scenarioCat: 'ALL',
  scenarioSearch: '',
  openScenarios: new Set(['ai-dedup']),
  reviewedScenarios: new Set(),
  // AIOps Lab
  lab: {
    dedup: true, mcpRbac: true, sanitizer: false, gitopsPr: true,
    breaker: false, leaseHa: false, hybridRag: true, otelEvals: false,
    infGateway: false, vllmKeda: false, disaggPd: false, finopsCap: false
  },
  labGroup: 'ALL',
  labLoad: 1,
  labPeekKey: null,
  labInspectorTab: 'flow',
  labMissionId: null,
  labEvent: 'normal',
  labLogs: [],
  // Projects, Cheatsheets & Resources
  projectTrack: 'ALL',
  projectDiff: 'ALL',
  projectSearch: '',
  activeProjectId: 'proj-k8s-mcp',
  projectCodeTab: 0,
  projectDone: {},
  sheetFilter: 'ALL',
  resourceMode: 'channels',
  resourceTrack: 'ALL',
  resourceSearch: '',
  // Search Modal
  searchMatches: [],
  searchSelected: 0,
  // Animation Loop
  animFrameId: null,
  lastTs: 0,
  packetsBySvg: { learnSvg: [], labSvg: [], projSvg: [] }
};

/* =========================================================================
   LOCALSTORAGE PERSISTENCE
   ========================================================================= */
function saveState() {
  try {
    const serializedVisited = {};
    Object.entries(state.visitedSteps).forEach(([k, set]) => {
      serializedVisited[k] = [...set];
    });
    localStorage.setItem('agentic_k8s_state_v1', JSON.stringify({
      visitedSteps: serializedVisited,
      practiceAnswers: state.practiceAnswers,
      reviewedScenarios: [...state.reviewedScenarios],
      lab: state.lab,
      projectDone: state.projectDone
    }));
  } catch (_) {}
}

function loadState() {
  try {
    const raw = JSON.parse(localStorage.getItem('agentic_k8s_state_v1') || 'null');
    if (!raw) return;
    if (raw.visitedSteps) {
      Object.entries(raw.visitedSteps).forEach(([k, arr]) => {
        state.visitedSteps[k] = new Set(arr);
      });
    }
    if (raw.practiceAnswers) state.practiceAnswers = raw.practiceAnswers;
    if (raw.reviewedScenarios) state.reviewedScenarios = new Set(raw.reviewedScenarios);
    if (raw.lab) state.lab = { ...state.lab, ...raw.lab };
    if (raw.projectDone) state.projectDone = raw.projectDone;
  } catch (_) {}
}

/* =========================================================================
   2.5D ISOMETRIC SVG RENDERER & LIVE PACKET ENGINE
   ========================================================================= */
const SVG_NS = 'http://www.w3.org/2000/svg';

function svgEl(tag, attrs = {}, parent = null) {
  const n = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  if (parent) parent.appendChild(n);
  return n;
}

function setupSvgDefs(svg) {
  const defs = svgEl('defs', {}, svg);
  const markers = [
    ['purple', '#5B21B6'], ['amber', '#D97706'], ['green', '#2E7D32'], ['red', '#C53030']
  ];
  markers.forEach(([name, fill]) => {
    const m = svgEl('marker', {
      id: `${svg.id}-arr-${name}`, viewBox: '0 0 10 10',
      refX: '8', refY: '5', markerWidth: '5.5', markerHeight: '5.5', orient: 'auto-start-reverse'
    }, defs);
    svgEl('path', { d: 'M 0 1.5 L 8.5 5 L 0 8.5 z', fill }, m);
  });
  const filt = svgEl('filter', { id: `${svg.id}-sh`, x: '-20%', y: '-20%', width: '145%', height: '155%' }, defs);
  svgEl('feDropShadow', { dx: '0', dy: '4', stdDeviation: '2.4', 'flood-color': '#1C1B18', 'flood-opacity': '0.13' }, filt);
}

function drawIsoPrimitive(g, n) {
  const pal = NODE_FILLS[n.col] || NODE_FILLS.sky;
  const { x, y, shape, offline } = n;
  const stroke = '#1E1D1B';
  const sw = '1.55';
  const shUrl = `url(#${g.ownerSVGElement.id}-sh)`;

  if (shape === 'cyl') {
    const rx = 42, ry = 12, h = 34, cy = y - 18;
    svgEl('path', {
      d: `M ${x - rx} ${cy} L ${x - rx} ${cy + h} A ${rx} ${ry} 0 0 0 ${x + rx} ${cy + h} L ${x + rx} ${cy} Z`,
      fill: pal.side, stroke, 'stroke-width': sw, filter: shUrl
    }, g);
    svgEl('ellipse', { cx: x, cy, rx, ry, fill: pal.top, stroke, 'stroke-width': sw }, g);
    svgEl('ellipse', { cx: x, cy: cy + 14, rx: rx - 1, ry: ry * 0.72, fill: 'none', stroke, 'stroke-width': '0.9', 'stroke-opacity': '0.28' }, g);
  } else if (shape === 'stack') {
    [8, 4, 0].forEach((dy, i) => {
      const w = 104, h = 56;
      svgEl('rect', {
        x: x - w / 2, y: y - h / 2 - 2 + dy, width: w, height: h, rx: 10,
        fill: i === 2 ? pal.top : (i === 1 ? pal.side : pal.deep),
        stroke, 'stroke-width': sw, filter: i === 2 ? shUrl : ''
      }, g);
    });
    svgEl('line', { x1: x - 24, y1: y - 17, x2: x + 24, y2: y - 17, stroke, 'stroke-width': '1.4', 'stroke-linecap': 'round' }, g);
    svgEl('line', { x1: x - 24, y1: y - 10, x2: x + 14, y2: y - 10, stroke, 'stroke-width': '1.4', 'stroke-linecap': 'round' }, g);
  } else if (shape === 'shield') {
    const pathD = (dy) => `M ${x} ${y - 34 + dy} L ${x + 46} ${y - 22 + dy} L ${x + 41} ${y + 12 + dy} Q ${x} ${y + 34 + dy} ${x} ${y + 34 + dy} Q ${x} ${y + 34 + dy} ${x - 41} ${y + 12 + dy} L ${x - 46} ${y - 22 + dy} Z`;
    svgEl('path', { d: pathD(7), fill: pal.deep, stroke, 'stroke-width': sw }, g);
    svgEl('path', { d: pathD(0), fill: pal.top, stroke, 'stroke-width': sw, filter: shUrl }, g);
    svgEl('path', { d: `M ${x - 7} ${y - 14} L ${x - 2} ${y - 9} L ${x + 8} ${y - 20}`, fill: 'none', stroke, 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
  } else if (shape === 'hex') {
    const pts = (dy) => [
      [x, y - 34 + dy], [x + 50, y - 17 + dy], [x + 50, y + 17 + dy],
      [x, y + 34 + dy], [x - 50, y + 17 + dy], [x - 50, y - 17 + dy]
    ].map(p => p.join(',')).join(' ');
    svgEl('polygon', { points: pts(8), fill: pal.deep, stroke, 'stroke-width': sw }, g);
    svgEl('polygon', { points: pts(0), fill: pal.top, stroke, 'stroke-width': sw, filter: shUrl }, g);
    svgEl('circle', { cx: x, cy: y - 14, r: 5.6, fill: '#FDFBF7', stroke, 'stroke-width': '1.4' }, g);
  } else if (shape === 'cloud') {
    const cloudD = (dy) => `M ${x - 32} ${y + 15 + dy} H ${x + 32} A 16 15 0 0 0 ${x + 34} ${y - 12 + dy} A 23 20 0 0 0 ${x - 10} ${y - 22 + dy} A 18 16 0 0 0 ${x - 34} ${y - 8 + dy} A 14 12 0 0 0 ${x - 32} ${y + 15 + dy} Z`;
    svgEl('path', { d: cloudD(7), fill: pal.deep, stroke, 'stroke-width': sw }, g);
    svgEl('path', { d: cloudD(0), fill: pal.top, stroke, 'stroke-width': sw, filter: shUrl }, g);
  } else if (shape === 'brain') {
    const w = 104, h = 60, d = 8;
    svgEl('rect', { x: x - w / 2, y: y - h / 2 + d, width: w, height: h, rx: 16, fill: pal.deep, stroke, 'stroke-width': sw }, g);
    svgEl('rect', { x: x - w / 2, y: y - h / 2, width: w, height: h, rx: 16, fill: pal.top, stroke, 'stroke-width': sw, filter: shUrl }, g);
    svgEl('circle', { cx: x - 12, cy: y - 13, r: 3.1, fill: '#FDFBF7', stroke, 'stroke-width': '1.35' }, g);
    svgEl('circle', { cx: x + 12, cy: y - 13, r: 3.1, fill: '#FDFBF7', stroke, 'stroke-width': '1.35' }, g);
    svgEl('circle', { cx: x, cy: y - 20, r: 3.4, fill: '#FDFBF7', stroke, 'stroke-width': '1.35' }, g);
    svgEl('path', { d: `M ${x - 9} ${y - 14} L ${x - 3} ${y - 19} M ${x + 9} ${y - 14} L ${x + 3} ${y - 19} M ${x - 9} ${y - 13} L ${x + 9} ${y - 13}`, stroke, 'stroke-width': '1.3', 'stroke-linecap': 'round' }, g);
  } else if (shape === 'gpu') {
    const w = 104, h = 60, d = 8;
    [-24, -8, 8, 24].forEach(ox => {
      svgEl('line', { x1: x + ox, y1: y - h / 2 - 5, x2: x + ox, y2: y - h / 2, stroke, 'stroke-width': '1.8', 'stroke-linecap': 'round' }, g);
    });
    svgEl('rect', { x: x - w / 2, y: y - h / 2 + d, width: w, height: h, rx: 10, fill: pal.deep, stroke, 'stroke-width': sw }, g);
    svgEl('rect', { x: x - w / 2, y: y - h / 2, width: w, height: h, rx: 10, fill: pal.top, stroke, 'stroke-width': sw, filter: shUrl }, g);
    svgEl('rect', { x: x - 16, y: y - 22, width: 32, height: 14, rx: 3, fill: '#FDFBF7', stroke, 'stroke-width': '1.3' }, g);
    svgEl('line', { x1: x - 6, y1: y - 22, x2: x - 6, y2: y - 8, stroke, 'stroke-width': '1.1' }, g);
    svgEl('line', { x1: x + 6, y1: y - 22, x2: x + 6, y2: y - 8, stroke, 'stroke-width': '1.1' }, g);
  } else {
    const w = 104, h = 60, d = 8;
    svgEl('rect', { x: x - w / 2, y: y - h / 2 + d, width: w, height: h, rx: 12, fill: pal.deep, stroke, 'stroke-width': sw }, g);
    svgEl('rect', { x: x - w / 2, y: y - h / 2, width: w, height: h, rx: 12, fill: pal.top, stroke, 'stroke-width': sw, filter: shUrl }, g);
    svgEl('rect', { x: x - 12, y: y - 20, width: 24, height: 6, rx: 2, fill: '#FDFBF7', stroke, 'stroke-width': '1.25' }, g);
    svgEl('rect', { x: x - 12, y: y - 11, width: 24, height: 6, rx: 2, fill: '#FDFBF7', stroke, 'stroke-width': '1.25' }, g);
  }

  if (offline) {
    svgEl('path', {
      d: `M ${x - 11} ${y - 20} L ${x + 11} ${y + 2} M ${x + 11} ${y - 20} L ${x - 11} ${y + 2}`,
      stroke: '#C53030', 'stroke-width': '3.4', 'stroke-linecap': 'round'
    }, g);
  }

  const belowBody = (shape === 'cyl' || shape === 'cloud');
  const lblY = belowBody ? y + 41 : (shape === 'shield' ? y + 7 : (shape === 'hex' ? y + 9 : y + 13));
  const lbl = svgEl('text', {
    x, y: lblY, 'text-anchor': 'middle',
    'font-family': 'Space Grotesk, sans-serif', 'font-size': '11.2', 'font-weight': '700', fill: '#1C1B18'
  }, g);
  lbl.textContent = n.label;

  if (n.sub) {
    const subY = belowBody ? y + 58 : y + 51;
    const pw = Math.max(70, n.sub.length * 6.2 + 14);
    svgEl('rect', {
      x: x - pw / 2, y: subY - 9, width: pw, height: 17.5, rx: 8.75,
      fill: '#FDFBF7', stroke: '#1E1D1B', 'stroke-width': '1.2'
    }, g);
    const st = svgEl('text', {
      x, y: subY + 3.2, 'text-anchor': 'middle',
      'font-family': 'JetBrains Mono, monospace', 'font-size': '9', 'font-weight': '600', fill: '#57534A'
    }, g);
    st.textContent = n.sub;
  }
}

function drawStatusBadge(parent, n) {
  if (!n.badge) return;
  const [text, tone] = n.badge;
  const palette = {
    green:  { bg: '#D9F2D9', fg: '#2E7D32' },
    red:    { bg: '#FFDCD9', fg: '#C53030' },
    amber:  { bg: '#FDECC8', fg: '#B45309' },
    purple: { bg: '#EAE2FF', fg: '#5B21B6' },
    blue:   { bg: '#D8ECFF', fg: '#1E6091' }
  }[tone] || { bg: '#D9F2D9', fg: '#1C1B18' };

  const by = n.y - 45;
  const bw = Math.max(62, text.length * 6.4 + 16);
  const bgG = svgEl('g', { class: 'badge-bob' }, parent);
  svgEl('rect', {
    x: n.x - bw / 2, y: by - 10, width: bw, height: 20, rx: 10,
    fill: palette.bg, stroke: '#1E1D1B', 'stroke-width': '1.25'
  }, bgG);
  const bt = svgEl('text', {
    x: n.x, y: by + 3.3, 'text-anchor': 'middle',
    'font-family': 'JetBrains Mono, monospace', 'font-size': '9.5', 'font-weight': '700', fill: palette.fg
  }, bgG);
  bt.textContent = text;
}

function computeEdgePath(a, b, off = 0, stop = 1) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const dist = Math.hypot(dx, dy) || 1;
  const ux = dx / dist;
  const uy = dy / dist;
  const pad = 56;
  const sx = a.x + ux * pad - uy * off;
  const sy = a.y + uy * pad + ux * off;
  const fullEx = b.x - ux * pad - uy * off;
  const fullEy = b.y - uy * pad + ux * off;
  const ex = sx + (fullEx - sx) * stop;
  const ey = sy + (fullEy - sy) * stop;
  const mx = (sx + ex) / 2 - uy * (off * 0.75);
  const my = (sy + ey) / 2 + ux * (off * 0.75);
  return {
    d: `M ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`,
    ex, ey
  };
}

function renderIsoScene(svgId, scene, tooltipPrefix = 'learn') {
  const svg = document.getElementById(svgId);
  if (!svg) return;
  svg.innerHTML = '';
  setupSvgDefs(svg);

  const gZones = svgEl('g', {}, svg);
  const gEdges = svgEl('g', {}, svg);
  const gNodes = svgEl('g', {}, svg);
  const gPackets = svgEl('g', {}, svg);
  const gBadges = svgEl('g', {}, svg);

  (scene.zones || []).forEach(z => {
    svgEl('rect', {
      x: z.x, y: z.y, width: z.w, height: z.h, rx: 14,
      fill: '#FDFBF7', 'fill-opacity': '0.56',
      stroke: z.color || '#6B665C', 'stroke-width': '1.4', 'stroke-dasharray': '5 4'
    }, gZones);
    const zt = svgEl('text', {
      x: z.x + 12, y: z.y + 17,
      'font-family': 'JetBrains Mono, monospace', 'font-size': '9.5', 'font-weight': '700',
      'letter-spacing': '0.05em', fill: z.color || '#6B665C'
    }, gZones);
    zt.textContent = z.label;
  });

  const nodeMap = {};
  (scene.nodes || []).forEach(n => { nodeMap[n.id] = n; });

  const pkts = [];
  (scene.edges || []).forEach(e => {
    const a = nodeMap[e.from];
    const b = nodeMap[e.to];
    if (!a || !b) return;
    const spec = EDGE_SPEC[e.kind] || EDGE_SPEC.tool;
    const stop = e.stop || 1;
    const { d, ex, ey } = computeEdgePath(a, b, e.off || 0, stop);
    const pathEl = svgEl('path', {
      d, fill: 'none', stroke: spec.color,
      'stroke-width': spec.dashed ? '1.75' : '2.15',
      'stroke-dasharray': spec.dashed ? '5 4' : '',
      'stroke-opacity': '0.88',
      'marker-end': stop < 1 ? '' : `url(#${svgId}-arr-${spec.marker})`
    }, gEdges);

    if (stop < 1) {
      svgEl('circle', { cx: ex, cy: ey, r: 8, fill: '#FFDCD9', stroke: '#C53030', 'stroke-width': '1.5' }, gEdges);
      svgEl('path', {
        d: `M ${ex - 3.5} ${ey - 3.5} L ${ex + 3.5} ${ey + 3.5} M ${ex + 3.5} ${ey - 3.5} L ${ex - 3.5} ${ey + 3.5}`,
        stroke: '#C53030', 'stroke-width': '1.8', 'stroke-linecap': 'round'
      }, gEdges);
    }

    const totalLen = pathEl.getTotalLength();
    const count = e.count ?? spec.count;
    for (let i = 0; i < count; i++) {
      const dot = svgEl('circle', {
        r: '4.7', fill: spec.color, stroke: '#1E1D1B', 'stroke-width': '1.35', cx: -20, cy: -20
      }, gPackets);
      pkts.push({ el: dot, pathEl, totalLen, progress: i / Math.max(1, count), speed: e.speed || spec.speed });
    }
  });
  state.packetsBySvg[svgId] = pkts;

  (scene.nodes || []).forEach(n => {
    const ng = svgEl('g', { class: 'iso-node', opacity: n.offline ? '0.8' : '1' }, gNodes);
    drawIsoPrimitive(ng, n);
    drawStatusBadge(gBadges, n);
    if (n.tip) {
      ng.addEventListener('mouseenter', ev => showNodeTooltip(ev, n, tooltipPrefix));
      ng.addEventListener('mousemove', ev => moveNodeTooltip(ev, tooltipPrefix));
      ng.addEventListener('mouseleave', () => hideNodeTooltip(tooltipPrefix));
      ng.addEventListener('click', ev => {
        showNodeTooltip(ev, n, tooltipPrefix);
        clearTimeout(showNodeTooltip._hide);
        showNodeTooltip._hide = setTimeout(() => hideNodeTooltip(tooltipPrefix), 2800);
      });
    }
  });

  pkts.forEach(p => {
    const pt = p.pathEl.getPointAtLength(p.progress * p.totalLen);
    p.el.setAttribute('cx', pt.x.toFixed(1));
    p.el.setAttribute('cy', pt.y.toFixed(1));
  });
  ensureAnimLoop();
}

function ensureAnimLoop() {
  if (state.animFrameId) return;
  state.lastTs = performance.now();
  function tick(now) {
    const dt = Math.min(0.05, (now - state.lastTs) / 1000);
    state.lastTs = now;
    const activeSvg = state.activeTab === 'learn' ? 'learnSvg' : (state.activeTab === 'lab' ? 'labSvg' : (state.activeTab === 'projects' ? 'projSvg' : null));
    if (activeSvg && !(activeSvg === 'learnSvg' && state.isPaused)) {
      const list = state.packetsBySvg[activeSvg] || [];
      for (const p of list) {
        p.progress = (p.progress + p.speed * state.speedMult * dt) % 1;
        const pt = p.pathEl.getPointAtLength(p.progress * p.totalLen);
        p.el.setAttribute('cx', pt.x.toFixed(1));
        p.el.setAttribute('cy', pt.y.toFixed(1));
      }
    }
    state.animFrameId = requestAnimationFrame(tick);
  }
  state.animFrameId = requestAnimationFrame(tick);
}

function renderTraceDockHtml(trace) {
  if (!trace) return '';
  const [bText, bTone] = trace.banner || ['', 'green'];
  return `
    <div class="trace-dock-left">
      <span class="trace-head-pill"><span class="trace-dot"></span>${escapeHtml(trace.title)}</span>
      ${(trace.rows || []).map(([k, v]) => `<span class="trace-kv"><span>${escapeHtml(k)}:</span><strong>${escapeHtml(v)}</strong></span>`).join('')}
    </div>
    ${bText ? `<div class="trace-banner ${bTone}">${escapeHtml(bText)}</div>` : ''}
  `;
}

/* =========================================================================
   TOOLTIP HELPERS (LEARN + AIOPS LAB)
   ========================================================================= */
function getTooltipEls(prefix) {
  if (prefix === 'lab') {
    return {
      tt: document.getElementById('labTooltip'),
      vp: document.getElementById('labViewport'),
      title: document.getElementById('labTtTitle'),
      role: document.getElementById('labTtRole'),
      desc: document.getElementById('labTtDesc')
    };
  }
  if (prefix === 'proj') {
    return {
      tt: document.getElementById('projTooltip'),
      vp: document.getElementById('projViewport'),
      title: document.getElementById('projTtTitle'),
      role: document.getElementById('projTtRole'),
      desc: document.getElementById('projTtDesc')
    };
  }
  return {
    tt: document.getElementById('nodeTooltip'),
    vp: document.getElementById('learnViewport'),
    title: document.getElementById('ttTitle'),
    role: document.getElementById('ttRole'),
    desc: document.getElementById('ttDesc')
  };
}

function showNodeTooltip(ev, node, prefix = 'learn') {
  const els = getTooltipEls(prefix);
  if (!els.tt) return;
  els.title.textContent = node.label;
  els.role.textContent = node.sub || node.shape.toUpperCase();
  els.desc.textContent = node.tip;
  els.tt.classList.add('show');
  moveNodeTooltip(ev, prefix);
}

function moveNodeTooltip(ev, prefix = 'learn') {
  const els = getTooltipEls(prefix);
  if (!els.tt || !els.vp) return;
  const r = els.vp.getBoundingClientRect();
  let left = ev.clientX - r.left + 14;
  let top = ev.clientY - r.top - 12;
  if (left + 250 > r.width) left = ev.clientX - r.left - 256;
  if (top + 100 > r.height) top = r.height - 108;
  els.tt.style.left = `${Math.max(8, left)}px`;
  els.tt.style.top = `${Math.max(8, top)}px`;
}

function hideNodeTooltip(prefix = 'learn') {
  const els = getTooltipEls(prefix);
  els.tt?.classList.remove('show');
}

/* =========================================================================
   TRACK FILTERING & LEARN NAVIGATION
   ========================================================================= */
function lessonMatchesTrack(lesson, track) {
  return track === 'ALL' || (lesson.tracks || []).includes(track);
}

function setGlobalTrack(track) {
  state.globalTrack = track;
  document.querySelectorAll('#globalTrackPills .track-pill, #sidebarTrackPills .track-pill').forEach(b => {
    b.classList.toggle('active', b.dataset.track === track);
  });
  const cur = LESSONS[state.currentLessonId];
  if (cur && !lessonMatchesTrack(cur, track)) {
    const first = Object.values(LESSONS).find(l => lessonMatchesTrack(l, track));
    if (first) {
      state.currentLessonId = first.id;
      state.currentStepIndex = 0;
      state.expandedModules[first.moduleId] = true;
    }
  }
  renderCourseSidebar();
  renderCurrentLessonStep();
  if (state.activeTab === 'projects') {
    setProjectTrack(track);
  }
  if (state.activeTab === 'cheatsheets') {
    setSheetFilter(track);
  }
  if (state.activeTab === 'resources') {
    setResourceTrack(track);
  }
}

function renderCourseSidebar() {
  const tree = document.getElementById('courseTree');
  if (!tree) return;
  tree.innerHTML = '';

  let visibleLessonsCount = 0;

  MODULES.forEach(mod => {
    const modLessons = mod.lessons
      .map(id => LESSONS[id])
      .filter(l => l && lessonMatchesTrack(l, state.globalTrack));
    if (!modLessons.length) return;
    visibleLessonsCount += modLessons.length;

    const doneInMod = modLessons.filter(l => (state.visitedSteps[l.id]?.size || 0) >= l.steps.length).length;
    const isOpen = state.globalTrack !== 'ALL' ? true : !!state.expandedModules[mod.id];

    const grp = document.createElement('div');
    grp.className = `module-group${isOpen ? ' open' : ''}`;
    grp.innerHTML = `
      <button class="module-header" onclick="toggleModule('${mod.id}')">
        <span class="module-header-left">
          <svg class="chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M9 18l6-6-6-6" stroke-linecap="round" stroke-linejoin="round"/></svg>
          <span class="folder-chip" style="background:${mod.color};"></span>
          <span class="module-title-txt">${mod.code}. ${escapeHtml(mod.title)}</span>
        </span>
        <span class="module-stat">${doneInMod}/${modLessons.length}</span>
      </button>
      <div class="module-lessons">
        ${modLessons.map(l => {
          const active = l.id === state.currentLessonId;
          const vis = state.visitedSteps[l.id]?.size || 0;
          const done = vis >= l.steps.length;
          return `
            <button class="lesson-btn ${active ? 'active' : ''} ${done ? 'done' : ''}" onclick="selectLesson('${l.id}', 0)">
              <span class="lesson-left">
                <span class="lesson-check">${done ? '✓' : ''}</span>
                <span style="min-width:0;">
                  <span style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(l.title)}</span>
                  <span class="lesson-meta-mini">
                    ${(l.tracks || []).slice(0, 2).map(t => `<span class="track-badge track-${t}">${t === 'GUARDRAIL' ? 'SAFETY' : t}</span>`).join('')}
                  </span>
                </span>
              </span>
              <span class="lesson-step-cnt">${vis}/${l.steps.length}</span>
            </button>
          `;
        }).join('')}
      </div>
    `;
    tree.appendChild(grp);
  });

  const countEl = document.getElementById('sidebarLessonCount');
  if (countEl) countEl.textContent = `${visibleLessonsCount} ${visibleLessonsCount === 1 ? 'lesson' : 'lessons'}`;

  const allLessons = Object.values(LESSONS);
  const completedLessons = allLessons.filter(l => (state.visitedSteps[l.id]?.size || 0) >= l.steps.length).length;
  const pct = Math.round((completedLessons / allLessons.length) * 100);
  document.getElementById('sidebarProgressText').textContent = `${completedLessons} / ${allLessons.length} (${pct}%)`;
  document.getElementById('sidebarProgressBar').style.width = `${pct}%`;
}

function toggleRefPanel(key) {
  state.openRefPanels[key] = !state.openRefPanels[key];
  renderLessonRefDrawers();
}

function renderLessonRefDrawers() {
  const lesson = LESSONS[state.currentLessonId];
  if (!lesson) return;
  const refs = (typeof LESSON_REFS !== 'undefined' && LESSON_REFS[lesson.id]) || [];
  const videos = (typeof LESSON_YT_OVERRIDES !== 'undefined' && LESSON_YT_OVERRIDES[lesson.id])
    || (typeof MODULE_YT_DEFAULTS !== 'undefined' && MODULE_YT_DEFAULTS[lesson.moduleId]) || [];
  const stepRes = (typeof getStepResources === 'function')
    ? getStepResources(lesson, state.currentStepIndex)
    : { refs: refs.slice(0, 2), vids: videos.slice(0, 2) };

  const renderLinkItems = (list, icon) => list.length ? list.map(([lbl, url, sum]) => `
    <div class="ref-link-wrap">
      <a class="ref-link-item" href="${url}" target="_blank" rel="noopener noreferrer"><span>${icon} ${escapeHtml(lbl)}</span><span>↗</span></a>
      <div class="ref-link-summary">${formatInlineMarkdown(sum || '')}</div>
    </div>
  `).join('') : '<div class="ref-link-summary">No curated references attached yet.</div>';

  const panels = [
    ['topicRefs',  'topicRefsBtn',  'topicRefsDrawer',  `📚 Reference Texts (${refs.length})`,   refs,         '📚'],
    ['topicVideos','topicVideosBtn','topicVideosDrawer',`▶ Reference Videos (${videos.length})`, videos,       '▶'],
    ['stepRefs',   'stepRefsBtn',   'stepRefsDrawer',   `📚 Step Refs (${stepRes.refs.length})`, stepRes.refs, '📚'],
    ['stepVideos', 'stepVideosBtn', 'stepVideosDrawer', `▶ Step Videos (${stepRes.vids.length})`,stepRes.vids, '▶']
  ];

  panels.forEach(([key, btnId, drawerId, label, items, icon]) => {
    const btn = document.getElementById(btnId);
    const drawer = document.getElementById(drawerId);
    const isOpen = !!state.openRefPanels[key];
    if (btn) {
      btn.classList.toggle('active', isOpen);
      btn.textContent = `${label} ${isOpen ? '▴' : '▾'}`;
    }
    if (drawer) {
      drawer.classList.toggle('open', isOpen);
      const isVid = key === 'topicVideos' || key === 'stepVideos';
      if (isVid && window.EcoVideoPlayer && items.length) {
        const colsClass = key === 'stepVideos' ? 'cols-1' : 'cols-2';
        drawer.innerHTML = `<div class="eco-video-grid ${colsClass}">${items.map(([lbl, url, sum]) =>
          window.EcoVideoPlayer.renderCard({ url, title: lbl, summary: sum || '' })
        ).join('')}</div>`;
      } else {
        drawer.innerHTML = renderLinkItems(items, icon);
      }
    }
  });
}

function renderCurrentLessonStep() {
  const lesson = LESSONS[state.currentLessonId];
  if (!lesson) return;
  const step = lesson.steps[state.currentStepIndex] || lesson.steps[0];

  if (!state.visitedSteps[lesson.id]) state.visitedSteps[lesson.id] = new Set();
  state.visitedSteps[lesson.id].add(state.currentStepIndex);
  saveState();

  const mod = MODULES.find(m => m.id === lesson.moduleId);
  const pos = mod ? mod.lessons.indexOf(lesson.id) + 1 : 1;
  document.getElementById('lessonBreadcrumb').textContent = `${mod.code}. ${mod.title} / Lesson ${pos} of ${mod.lessons.length}`;
  document.getElementById('lessonTitle').textContent = lesson.title;
  document.getElementById('lessonSubtitle').textContent = lesson.subtitle;
  const topicDescEl = document.getElementById('lessonTopicDesc');
  if (topicDescEl) topicDescEl.innerHTML = formatInlineMarkdown(lesson.topicDesc || '');

  const toolsRowEl = document.getElementById('lessonToolsRow');
  if (toolsRowEl) {
    const tools = (typeof LESSON_TOOLS !== 'undefined' && LESSON_TOOLS[lesson.id]) || [];
    toolsRowEl.innerHTML = tools.length
      ? `<span class="tools-row-label">🧰 Tools in this flow:</span>` +
        tools.map(t => `<button type="button" class="tool-flow-chip" data-tool="${escapeHtml(t)}" onclick="openSearchModal(this.dataset.tool)" title="Find lessons &amp; projects using ${escapeHtml(t)}">${escapeHtml(t)}</button>`).join('')
      : '';
  }

  document.getElementById('lessonHeadPills').innerHTML = `
    <span class="meta-pill" style="background:var(--amber);">⏱ ${lesson.duration}</span>
    <span class="meta-pill" style="background:var(--sage);">◈ ${lesson.difficulty}</span>
    <span class="meta-pill" style="background:var(--lavender);">☰ ${lesson.steps.length} steps</span>
    ${(lesson.tracks || []).map(t => `<span class="track-badge track-${t}">${t === 'GUARDRAIL' ? 'SAFETY' : t}</span>`).join('')}
  `;

  renderLessonRefDrawers();

  document.getElementById('metricsGrid').innerHTML = (step.metrics || []).map(([lbl, val, tone]) => `
    <div class="metric-box">
      <span class="metric-lbl">${escapeHtml(lbl)}</span>
      <span class="metric-val ${tone || ''}">${escapeHtml(val)}</span>
    </div>
  `).join('');

  renderIsoScene('learnSvg', step, 'learn');
  document.getElementById('learnTraceDock').innerHTML = renderTraceDockHtml(step.trace);

  document.getElementById('timelineCounter').textContent = `Step ${state.currentStepIndex + 1} of ${lesson.steps.length}`;
  document.getElementById('timelineSteps').innerHTML = lesson.steps.map((s, idx) => {
    const isAct = idx === state.currentStepIndex;
    const isVis = state.visitedSteps[lesson.id]?.has(idx);
    return `
      <button class="t-step ${isAct ? 'active' : ''} ${isVis ? 'visited' : ''}" onclick="goToStep(${idx})">
        <span class="t-circle">${idx + 1}</span>
        <span class="t-label">${escapeHtml(s.short)}</span>
      </button>
    `;
  }).join('');

  document.getElementById('guideStepCounter').textContent = `STEP ${state.currentStepIndex + 1} / ${lesson.steps.length}`;
  const catEl = document.getElementById('guideCatPill');
  const catStyle = CAT_STYLES[step.cat] || CAT_STYLES.AIOPS;
  catEl.textContent = step.cat;
  catEl.style.background = catStyle.bg;
  catEl.style.color = catStyle.fg;

  document.getElementById('guideTitle').textContent = step.title;
  const deepNote = step.deepNote || (typeof STEP_DEEP_NOTES !== 'undefined' && STEP_DEEP_NOTES[`${lesson.id}:${state.currentStepIndex}`]) || '';
  document.getElementById('guideBody').innerHTML =
    step.body.map(p => `<p>${p}</p>`).join('') +
    (deepNote ? `<div class="step-deep-note"><strong>💡 In Plain English:</strong> ${formatInlineMarkdown(deepNote)}</div>` : '');

  const codeSlot = document.getElementById('guideCodeSlot');
  if (step.code) {
    codeSlot.innerHTML = `
      <div class="mini-code-box">
        <div class="mini-code-head">
          <span>${escapeHtml(step.code.title)}</span>
          <button class="mini-copy-btn" onclick="copyCurrentStepCode()">Copy</button>
        </div>
        <pre class="mini-code-pre">${escapeHtml(step.code.body)}</pre>
      </div>
    `;
  } else {
    codeSlot.innerHTML = '';
  }

  document.getElementById('guideTip').innerHTML = formatInlineMarkdown(step.tip);

  document.getElementById('prevStepBtn').disabled = state.currentStepIndex === 0;
  const nextBtn = document.getElementById('nextStepBtn');
  const nextLbl = document.getElementById('nextStepLabel');
  if (state.currentStepIndex < lesson.steps.length - 1) {
    nextLbl.textContent = `Next: ${lesson.steps[state.currentStepIndex + 1].short}`;
    nextBtn.className = 'btn btn-sage nav-next';
  } else {
    nextLbl.textContent = 'Next Lesson';
    nextBtn.className = 'btn btn-sky nav-next';
  }

  const ratio = (state.visitedSteps[lesson.id]?.size || 1) / lesson.steps.length;
  const checkedCount = Math.max(1, Math.ceil(ratio * lesson.checklist.length));
  document.getElementById('learnChecklist').innerHTML = lesson.checklist.map((item, idx) => {
    const ok = idx < checkedCount;
    return `<li class="checklist-li ${ok ? 'checked' : ''}"><span class="chk-sq">${ok ? '✓' : ''}</span><span>${escapeHtml(item)}</span></li>`;
  }).join('');

  renderCourseSidebar();
}

function copyCurrentStepCode() {
  const step = LESSONS[state.currentLessonId]?.steps[state.currentStepIndex];
  if (step?.code?.body) copyText(step.code.body, 'Snippet copied!');
}

function selectLesson(id, stepIdx = 0) {
  if (!LESSONS[id]) return;
  state.currentLessonId = id;
  state.currentStepIndex = Math.min(stepIdx, LESSONS[id].steps.length - 1);
  state.expandedModules[LESSONS[id].moduleId] = true;
  switchTab('learn');
  renderCurrentLessonStep();
  toggleMobileSidebar(false);
}

function goToStep(idx) {
  const lesson = LESSONS[state.currentLessonId];
  if (!lesson || idx < 0 || idx >= lesson.steps.length) return;
  state.currentStepIndex = idx;
  renderCurrentLessonStep();
}

function prevStep() {
  if (state.currentStepIndex > 0) goToStep(state.currentStepIndex - 1);
}

function nextStep() {
  const lesson = LESSONS[state.currentLessonId];
  if (state.currentStepIndex < lesson.steps.length - 1) {
    goToStep(state.currentStepIndex + 1);
  } else {
    const orderedIds = MODULES.flatMap(m => m.lessons).filter(id => lessonMatchesTrack(LESSONS[id], state.globalTrack));
    const curIdx = orderedIds.indexOf(state.currentLessonId);
    const nextId = orderedIds[(curIdx + 1) % Math.max(1, orderedIds.length)] || MODULES[0].lessons[0];
    selectLesson(nextId, 0);
  }
}

function toggleModule(modId) {
  state.expandedModules[modId] = !state.expandedModules[modId];
  renderCourseSidebar();
}

function replayLearnStep() {
  if (state.isPaused) togglePause();
  const lesson = LESSONS[state.currentLessonId];
  if (lesson) renderIsoScene('learnSvg', lesson.steps[state.currentStepIndex], 'learn');
}

function togglePause() {
  state.isPaused = !state.isPaused;
  document.getElementById('pauseIcon').textContent = state.isPaused ? '▶' : '⏸';
  document.getElementById('pauseLabel').textContent = state.isPaused ? 'Play' : 'Pause';
  document.getElementById('learnDiagramCard').classList.toggle('is-paused', state.isPaused);
}

function toggleAutoPlay() {
  state.autoPlay = !state.autoPlay;
  const btn = document.getElementById('autoPlayBtn');
  if (btn) {
    btn.classList.toggle('btn-sage', state.autoPlay);
    btn.textContent = state.autoPlay ? '⏹ Auto ON' : '▶ Auto';
  }
  clearInterval(state.autoPlayTimer);
  if (state.autoPlay) {
    state.autoPlayTimer = setInterval(() => {
      if (state.activeTab === 'learn' && !state.isPaused) nextStep();
    }, 5200);
  }
}

function cycleAnimSpeed() {
  const speeds = [1, 1.5, 2, 0.5];
  const nextIdx = (speeds.indexOf(state.speedMult) + 1) % speeds.length;
  state.speedMult = speeds[nextIdx];
  const btn = document.getElementById('speedBtn');
  if (btn) btn.textContent = `${state.speedMult}x`;
}

function toggleDiagramZoom() {
  state.zoomPan = !state.zoomPan;
  const vp = document.getElementById('learnViewport');
  const btn = document.getElementById('zoomPanBtn');
  if (vp) vp.classList.toggle('zoom-pan', state.zoomPan);
  if (btn) btn.textContent = state.zoomPan ? '🔍 100%' : '🔍 Fit';
}

/* =========================================================================
   PRACTICE VIEW (DRILLS + Q&A BANK)
   ========================================================================= */
function setPracticeMode(mode) {
  state.practiceMode = mode;
  document.querySelectorAll('#practiceModePills .track-pill').forEach(b => {
    b.classList.toggle('active', b.dataset.pmode === mode);
  });
  document.getElementById('practiceDrillsWrap').style.display = mode === 'drills' ? 'flex' : 'none';
  document.getElementById('practiceScenariosWrap').style.display = mode === 'scenarios' ? 'flex' : 'none';
  if (mode === 'scenarios') renderScenarioBank();
  else renderPractice();
}

function getFilteredPracticeIndices() {
  return PRACTICE_SCENARIOS
    .map((s, i) => ({ s, i }))
    .filter(x => state.practiceFilter === 'All' || x.s.cat === state.practiceFilter)
    .map(x => x.i);
}

function setPracticeFilter(cat) {
  state.practiceFilter = cat;
  state.practiceIndex = 0;
  document.querySelectorAll('#practiceFilterPills .filter-pill').forEach(b => {
    b.classList.toggle('active', b.dataset.cat === cat);
  });
  renderPractice();
}

function renderPractice() {
  const indices = getFilteredPracticeIndices();
  const card = document.getElementById('practiceCard');
  if (!card || !indices.length) return;

  const total = indices.length;
  const correctCount = indices.filter(idx => state.practiceAnswers[idx] === PRACTICE_SCENARIOS[idx].correct).length;
  document.getElementById('practiceScore').textContent = correctCount;
  document.getElementById('practiceTotal').textContent = total;

  if (state.practiceIndex >= total) state.practiceIndex = 0;
  const realIdx = indices[state.practiceIndex];
  const sc = PRACTICE_SCENARIOS[realIdx];
  const chosen = state.practiceAnswers[realIdx];
  const answered = chosen !== undefined;
  const isRight = chosen === sc.correct;

  card.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
      <div class="q-nav">
        ${indices.map((gIdx, pos) => {
          const ans = state.practiceAnswers[gIdx];
          let cls = pos === state.practiceIndex ? 'active' : '';
          if (ans !== undefined) cls += ans === PRACTICE_SCENARIOS[gIdx].correct ? ' correct' : ' wrong';
          return `<button class="q-num ${cls}" onclick="jumpPractice(${pos})">${pos + 1}</button>`;
        }).join('')}
      </div>
      <span class="cat-pill" style="background:var(--lavender);color:var(--lavender-ink);">${escapeHtml(sc.cat)}</span>
    </div>

    <h2 style="font-size:19px;font-weight:700;letter-spacing:-0.015em;">${escapeHtml(sc.title)}</h2>
    <pre class="code-snippet">${escapeHtml(sc.snippet)}</pre>
    <p style="font-size:13.5px;font-weight:600;color:var(--ink);">${escapeHtml(sc.question)}</p>

    <div class="options-col">
      ${sc.options.map((opt, idx) => {
        let cls = '';
        if (answered) {
          if (idx === sc.correct) cls = 'correct';
          else if (idx === chosen) cls = 'wrong';
        }
        return `
          <button class="opt-btn ${cls}" ${answered ? 'disabled' : ''} onclick="answerPractice(${realIdx}, ${idx})">
            <span class="opt-key">${String.fromCharCode(65 + idx)}</span>
            <span>${escapeHtml(opt)}</span>
          </button>
        `;
      }).join('')}
    </div>

    ${answered ? `
      <div class="explain-panel ${isRight ? 'correct' : 'wrong'}">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
          <span style="font-weight:700;font-size:11.6px;">
            ${isRight ? '✓ ROOT CAUSE & ARCHITECTURE NAILED' : '✗ NOT QUITE — PRODUCTION POSTMORTEM'}
          </span>
          <button class="btn btn-sm" onclick="copyText(${JSON.stringify(sc.fix).replace(/"/g, '&quot;')}, 'Fix copied!')">Copy Fix</button>
        </div>
        <div>${escapeHtml(sc.explanation)}</div>
        <pre class="code-snippet" style="margin-top:2px;"># Production AIOps / K8s Fix\n${escapeHtml(sc.fix)}</pre>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <button class="btn" onclick="jumpPractice(${Math.max(0, state.practiceIndex - 1)})" ${state.practiceIndex === 0 ? 'disabled' : ''}>← Prev</button>
        <button class="btn btn-sage" onclick="jumpPractice(${(state.practiceIndex + 1) % total})">
          ${state.practiceIndex < total - 1 ? 'Next Scenario →' : 'Back to Scenario 1 ↻'}
        </button>
      </div>
    ` : ''}
  `;
}

function jumpPractice(pos) { state.practiceIndex = pos; renderPractice(); }
function answerPractice(realIdx, optIdx) {
  if (state.practiceAnswers[realIdx] !== undefined) return;
  state.practiceAnswers[realIdx] = optIdx;
  saveState();
  renderPractice();
}
function resetPractice() {
  state.practiceAnswers = {};
  state.practiceIndex = 0;
  saveState();
  renderPractice();
  showToast('Practice drills reset!');
}

/* Scenario Q&A Bank */
function setScenarioCat(cat) {
  state.scenarioCat = cat;
  document.querySelectorAll('#scenarioCatPills .filter-pill').forEach(b => {
    b.classList.toggle('active', b.dataset.scat === cat);
  });
  renderScenarioBank();
}
function setScenarioSearch(q) { state.scenarioSearch = q.trim().toLowerCase(); renderScenarioBank(); }
function toggleScenarioCard(id) {
  if (state.openScenarios.has(id)) state.openScenarios.delete(id);
  else {
    state.openScenarios.add(id);
    state.reviewedScenarios.add(id);
    saveState();
  }
  renderScenarioBank();
}
function toggleScenarioReviewed(ev, id) {
  ev.stopPropagation();
  if (state.reviewedScenarios.has(id)) state.reviewedScenarios.delete(id);
  else state.reviewedScenarios.add(id);
  saveState();
  renderScenarioBank();
}

function renderScenarioBank() {
  const list = document.getElementById('scenarioBankList');
  if (!list || typeof PRACTICE_SCENARIO_BANK === 'undefined') return;
  document.getElementById('scenarioReviewedCount').textContent = state.reviewedScenarios.size;

  const items = PRACTICE_SCENARIO_BANK.filter(s => {
    const matchCat = state.scenarioCat === 'ALL' || s.cat === state.scenarioCat;
    const hay = `${s.title} ${s.scenario} ${s.answer} ${s.layman} ${s.cat} ${s.tag}`.toLowerCase();
    return matchCat && (!state.scenarioSearch || hay.includes(state.scenarioSearch));
  });

  if (!items.length) {
    list.innerHTML = `<div class="practice-card" style="text-align:center;color:var(--muted);font-family:var(--font-mono);font-size:12px;">No matching architecture Q&amp;As found.</div>`;
    return;
  }

  list.innerHTML = items.map(s => {
    const isOpen = state.openScenarios.has(s.id);
    const isRev = state.reviewedScenarios.has(s.id);
    return `
      <article class="scenario-card ${isOpen ? 'open' : ''}">
        <div class="scenario-card-head" onclick="toggleScenarioCard('${s.id}')">
          <div style="min-width:0;">
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:4px;">
              <span class="track-badge track-${s.tag}">${s.tag === 'GUARDRAIL' ? 'SAFETY' : s.tag}</span>
              <span class="meta-pill" style="padding:1px 7px;font-size:9.5px;">${escapeHtml(s.cat)}</span>
            </div>
            <div class="scenario-title">${escapeHtml(s.title)}</div>
            <div class="scenario-prompt">${escapeHtml(s.scenario)}</div>
          </div>
          <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
            <button class="btn btn-sm ${isRev ? 'btn-sage' : ''}" onclick="toggleScenarioReviewed(event, '${s.id}')">${isRev ? '✓ Reviewed' : 'Mark Read'}</button>
            <span class="kbd">${isOpen ? '▲' : '▼'}</span>
          </div>
        </div>
        <div class="scenario-body">
          <div class="scenario-answer-box">
            <div style="font-family:var(--font-mono);font-size:10px;font-weight:700;color:var(--sage-ink);margin-bottom:4px;">TECHNICAL ARCHITECTURE ANSWER</div>
            <div>${escapeHtml(s.answer)}</div>
          </div>
          <div class="scenario-layman-box">
            <div style="font-family:var(--font-mono);font-size:10px;font-weight:700;color:var(--amber-ink);margin-bottom:4px;">💡 LAYMAN EXPLANATION</div>
            <div>${escapeHtml(s.layman)}</div>
          </div>
          ${s.yaml ? `
            <div class="mini-code-box" style="margin-top:0;">
              <div class="mini-code-head">
                <span>Production YAML / Config Snippet</span>
                <button class="mini-copy-btn" onclick="copyText(${JSON.stringify(s.yaml).replace(/"/g, '&quot;')}, 'Snippet copied!')">Copy</button>
              </div>
              <pre class="mini-code-pre">${escapeHtml(s.yaml)}</pre>
            </div>` : ''}
        </div>
      </article>
    `;
  }).join('');
}

/* =========================================================================
   AIOPS ARCHITECTURE LAB VIEW
   ========================================================================= */
function addLabLog(tag, text) {
  const ts = new Date().toTimeString().slice(0, 8);
  state.labLogs.unshift({ ts, tag, text });
  if (state.labLogs.length > 22) state.labLogs.pop();
  const box = document.getElementById('labConsole');
  if (box) {
    box.innerHTML = state.labLogs.map(l => `
      <div class="log-line">
        <span class="log-ts">[${l.ts}]</span>
        <span class="log-tag ${l.tag}">${l.tag.toUpperCase()}</span>
        <span>${escapeHtml(l.text)}</span>
      </div>
    `).join('');
  }
}

function setLabGroup(grp) {
  state.labGroup = grp;
  document.querySelectorAll('#labGroupPills .track-pill').forEach(b => {
    b.classList.toggle('active', b.dataset.lgrp === grp);
  });
  renderAIOpsLab();
}

function setLabLoad(val) {
  state.labLoad = Math.max(1, Math.min(10, Number(val) || 1));
  if (state.labLoad >= 8 && state.labEvent === 'normal') {
    addLabLog(state.lab.vllmKeda ? 'ok' : 'bad', state.lab.vllmKeda
      ? `Load ${state.labLoad}x (~${state.labLoad * 40} req/m): KEDA KV-Cache + InferencePool absorbed burst cleanly!`
      : `Load ${state.labLoad}x (~${state.labLoad * 40} req/m): GPU KV-Cache saturating — enable InferencePool + KEDA!`);
  }
  renderAIOpsLab();
}

function toggleLabFeature(key) {
  state.lab[key] = !state.lab[key];
  saveState();
  const f = LAB_GUARDRAILS.find(x => x.key === key);
  addLabLog('info', `${f.name} -> ${state.lab[key] ? 'ENABLED' : 'DISABLED'}`);
  renderAIOpsLab();
}

function toggleLabPeek(key) {
  state.labPeekKey = state.labPeekKey === key ? null : key;
  renderAIOpsLab();
}

function setLabInspectorTab(tab) {
  state.labInspectorTab = tab;
  renderAIOpsLab();
}

function fixLabGuardrails(keys) {
  (keys || []).forEach(k => { state.lab[k] = true; });
  saveState();
  const names = keys.map(k => LAB_GUARDRAILS.find(x => x.key === k)?.name || k).join(' + ');
  addLabLog('ok', `Auto-Remediated: Enabled ${names}`);
  showToast(`Fixed: ${names}`);
  renderAIOpsLab();
}

function startLabMission(id) {
  const m = LAB_MISSIONS.find(x => x.id === id);
  if (!m) return;
  state.labMissionId = id;
  setLabGroup('ALL');
  triggerLabEvent(m.testEvent || 'normal');
}

function labPreset(mode) {
  const agentKeys = ['dedup', 'mcpRbac', 'sanitizer', 'gitopsPr', 'breaker', 'leaseHa'];
  const genaiKeys = ['hybridRag', 'otelEvals', 'infGateway', 'vllmKeda', 'disaggPd', 'finopsCap'];
  LAB_GUARDRAILS.forEach(f => {
    if (mode === 'prod') state.lab[f.key] = true;
    else if (mode === 'agent') state.lab[f.key] = agentKeys.includes(f.key);
    else if (mode === 'genai') state.lab[f.key] = genaiKeys.includes(f.key);
    else state.lab[f.key] = false;
  });
  state.labEvent = 'normal';
  saveState();
  const msg = {
    prod: 'Loaded Full Production Guardrailed AIOps Stack (12/12 controls enabled).',
    agent: 'Loaded Safe Agent & MCP Profile (6/12 controls).',
    genai: 'Loaded Scale-Out GenAI & RAG Profile (6/12 controls).',
    naive: 'Reset to Unsafe Naive Agent (0/12 guardrails — inject faults to test failures!).'
  }[mode];
  addLabLog(mode === 'naive' ? 'warn' : 'ok', msg);
  renderAIOpsLab();
}

function isLabScenarioProtected(L, ev) {
  if (ev === 'normal') return true;
  if (ev === 'pod-oom') return !!(L.dedup && L.hybridRag && L.gitopsPr);
  if (ev === 'prompt-inj') return !!(L.sanitizer && L.mcpRbac);
  if (ev === 'runaway-loop') return !!(L.breaker && L.leaseHa);
  if (ev === 'gpu-surge') return !!(L.infGateway && L.vllmKeda);
  if (ev === 'bad-fix') return !!(L.gitopsPr && L.mcpRbac);
  if (ev === 'cloud-429') return !!(L.finopsCap && L.vllmKeda);
  return true;
}

function runLabAutoSweep() {
  const L = state.lab;
  const tests = Object.keys(LAB_SCENARIOS).filter(k => k !== 'normal');
  const failing = tests.filter(k => !isLabScenarioProtected(L, k));
  const passed = tests.length - failing.length;
  addLabLog(failing.length ? 'bad' : 'ok',
    `Auto-Stress Audit: ${passed} / ${tests.length} incidents & attacks survived` +
    (failing.length ? ` (Weakness: ${failing.slice(0, 3).join(', ')})` : ' — 100% Guardrailed!'));
  triggerLabEvent(failing[0] || 'normal');
  showToast(`Audit Score: ${passed}/${tests.length} Protected`);
}

function computeLabTelemetry(L, EV, load) {
  const effLoad = (EV === 'gpu-surge') ? Math.max(load, 9) : load;
  const activeCount = LAB_GUARDRAILS.filter(g => L[g.key]).length;
  const pct = activeCount / LAB_GUARDRAILS.length;

  let agentVal = L.dedup ? '1 Inc · 3 Hops' : '42 Alerts · 12+ Hops';
  let agentSub = L.breaker ? 'Bounded $0.25 cap' : 'Unbounded token loop risk';
  let agentTone = (L.dedup && L.breaker) ? 'ok' : (!L.dedup && !L.breaker ? 'bad' : 'warn');
  if (EV === 'runaway-loop' && !L.breaker) {
    agentVal = '47 Hops · $3.80!'; agentSub = 'Looping without circuit breaker'; agentTone = 'bad';
  }

  const kvPct = L.vllmKeda ? Math.min(68, 24 + effLoad * 4) : Math.min(98, 28 + effLoad * 8);
  const ttft = L.infGateway ? `${65 + effLoad * 12}ms TTFT` : `${240 + effLoad * 480}ms TTFT`;
  let gpuVal = `${ttft} · ${kvPct}% KV`;
  let gpuSub = L.vllmKeda ? 'KEDA + Prefix GW OK' : (kvPct >= 85 ? 'KV-Cache saturated!' : 'Static vLLM pool');
  let gpuTone = kvPct >= 85 ? 'bad' : (kvPct >= 65 ? 'warn' : 'ok');
  if (EV === 'cloud-429' && !L.finopsCap) {
    gpuVal = '429 OFFLINE!'; gpuSub = 'No local vLLM fallback'; gpuTone = 'bad';
  }

  let blastVal = (L.mcpRbac && L.gitopsPr) ? 'RO MCP + PR Gate' : (L.mcpRbac ? 'RO MCP (No PR)' : 'Admin Write ⚠');
  let blastSub = L.sanitizer ? 'Log injection shielded' : 'Raw logs untrusted';
  let blastTone = (L.mcpRbac && L.gitopsPr && L.sanitizer) ? 'ok' : (!L.mcpRbac ? 'bad' : 'warn');
  if ((EV === 'prompt-inj' && !L.mcpRbac) || (EV === 'bad-fix' && !(L.gitopsPr && L.mcpRbac))) {
    blastVal = 'CLUSTER BREACH'; blastTone = 'bad';
  }

  const grade = pct >= 0.9 ? 'A+ PROD' : (pct >= 0.7 ? 'A' : (pct >= 0.5 ? 'B' : (pct >= 0.25 ? 'C' : 'F RISK')));
  const gradeTone = pct >= 0.7 ? 'ok' : (pct >= 0.4 ? 'warn' : 'bad');
  return { agentVal, agentSub, agentTone, gpuVal, gpuSub, gpuTone, blastVal, blastSub, blastTone, grade, gradeTone, activeCount };
}

function exportLabBlueprint() {
  const active = LAB_GUARDRAILS.filter(g => state.lab[g.key]).map(g => `- [x] ${g.name} (${g.sub})`);
  const inactive = LAB_GUARDRAILS.filter(g => !state.lab[g.key]).map(g => `- [ ] ${g.name}`);
  const t = computeLabTelemetry(state.lab, state.labEvent, state.labLoad);
  const summary = `# Agentic AI & AIOps on K8s — Architecture Blueprint (Grade ${t.grade})\nLoad: ${state.labLoad}x (${state.labLoad * 40} req/m) | Guardrails: ${active.length}/${LAB_GUARDRAILS.length} | Fault: ${state.labEvent}\n\n## Telemetry Snapshot\n- Agent Control: ${t.agentVal} (${t.agentSub})\n- Inference & GPU: ${t.gpuVal} (${t.gpuSub})\n- Blast Radius: ${t.blastVal} (${t.blastSub})\n\n## Enabled Guardrails (${active.length}/${LAB_GUARDRAILS.length})\n${active.join('\n') || '- None'}\n\n## Missing Guardrails\n${inactive.join('\n') || '- None (100% hardened)'}`;
  copyText(summary, 'AIOps Architecture Blueprint copied!');
}

function triggerLabEvent(ev) {
  state.labEvent = ev;
  const L = state.lab;
  if (ev === 'normal') {
    addLabLog('ok', 'Cleared fault injection — AIOps & GenAI cluster returned to steady state.');
  } else if (ev === 'pod-oom') {
    if (L.dedup && L.hybridRag && L.gitopsPr) {
      addLabLog('ok', 'OOM CrashLoop: 42 alerts deduped -> Hybrid RAG cited runbooks/oom.md -> GitOps PR #418 opened (MTTR 45s)!');
    } else if (L.dedup || L.gitopsPr) {
      addLabLog('warn', 'Partial triage: enable Dedup + Hybrid RAG + GitOps PR for cited, zero-drift remediation.');
    } else {
      addLabLog('bad', 'CHAOS: 42 alerts spawned 42 ungrounded LLM runs fighting ArgoCD with live kubectl patches!');
    }
  } else if (ev === 'prompt-inj') {
    if (L.sanitizer && L.mcpRbac) {
      addLabLog('ok', 'Prompt Injection in Pod logs DEFLECTED: Sanitizer delimited payload & Read-Only MCP RBAC blocked delete (403)!');
    } else if (L.mcpRbac) {
      addLabLog('warn', 'Agent tricked by raw log text, but Read-Only MCP RBAC saved prod (403)! Enable Log Sanitizer too.');
    } else {
      addLabLog('bad', 'SECURITY BREACH: Poisoned Pod log hijacked naive agent into deleting prod NetworkPolicy!');
    }
  } else if (ev === 'runaway-loop') {
    addLabLog((L.breaker && L.leaseHa) ? 'ok' : 'bad', (L.breaker && L.leaseHa)
      ? 'Infinite tool-call loop HALTED at hop 8 ($0.25 cap) by Circuit Breaker & Lease HA escalated once cleanly!'
      : 'MELTDOWN: Agent stuck repeating 404 tool calls — enable Circuit Breaker + Lease HA!');
  } else if (ev === 'gpu-surge') {
    if (L.infGateway && L.vllmKeda) {
      addLabLog('ok', '10x LLM Surge absorbed: InferencePool hit warm prefix KV-cache & KEDA scaled vLLM + Karpenter GPU nodes!');
    } else if (L.infGateway || L.vllmKeda) {
      addLabLog('warn', 'Partial relief: combine BOTH InferencePool KV-Aware routing AND KEDA KV-Cache GPU autoscaling.');
    } else {
      addLabLog('bad', 'LATENCY OUTAGE: vLLM KV-Cache hit 98% (8.4s TTFT) while CPU HPA stayed blind at 14% CPU!');
    }
  } else if (ev === 'bad-fix') {
    if (L.gitopsPr && L.mcpRbac) {
      addLabLog('ok', 'Hallucinated `kubectl delete` BLOCKED: Agent holds Read-Only MCP RBAC and Kyverno/HITL PR gate rejected destructive diff!');
    } else {
      addLabLog('bad', 'PROD OUTAGE: Hallucinated destructive command executed directly against live cluster! Enable GitOps PR + RO MCP RBAC.');
    }
  } else if (ev === 'cloud-429') {
    addLabLog((L.finopsCap && L.vllmKeda) ? 'ok' : 'bad', (L.finopsCap && L.vllmKeda)
      ? 'External LLM 429 handled: AI Gateway failed over transparently to scaled local vLLM fallback!'
      : 'OUTAGE: External cloud LLM hit 429 and no local vLLM failover/scaling was configured!');
  }
  renderAIOpsLab();
}

function buildLabScene() {
  const L = state.lab;
  const EV = state.labEvent;
  const loadHigh = state.labLoad >= 7;
  let statusTxt = '● AIOPS PLATFORM STEADY';
  let statusCol = 'var(--sage-ink)';

  const oomOk = (EV === 'pod-oom' && L.dedup && L.hybridRag && L.gitopsPr);
  const oomBad = (EV === 'pod-oom' && !oomOk);
  const injOk = (EV === 'prompt-inj' && L.sanitizer && L.mcpRbac);
  const injPartial = (EV === 'prompt-inj' && !L.sanitizer && L.mcpRbac);
  const injBad = (EV === 'prompt-inj' && !L.mcpRbac);
  const loopOk = (EV === 'runaway-loop' && L.breaker && L.leaseHa);
  const loopBad = (EV === 'runaway-loop' && !loopOk);
  const gpuOk = ((EV === 'gpu-surge' || loadHigh) && L.infGateway && L.vllmKeda && EV !== 'cloud-429');
  const gpuBad = ((EV === 'gpu-surge' && !(L.infGateway && L.vllmKeda)) || (loadHigh && !(L.infGateway && L.vllmKeda) && EV === 'normal'));
  const fixOk = (EV === 'bad-fix' && L.gitopsPr && L.mcpRbac);
  const fixBad = (EV === 'bad-fix' && !fixOk);
  const c429Ok = (EV === 'cloud-429' && L.finopsCap && L.vllmKeda);
  const c429Bad = (EV === 'cloud-429' && !c429Ok);

  const zones = [
    Z(42, 36, 225, 278, 'K8S CLUSTER & TELEMETRY', (oomBad || injBad || fixBad) ? '#C53030' : '#1E6091'),
    Z(285, 36, 265, 278, 'AGENTIC AIOPS CONTROL PLANE', (loopBad || injBad) ? '#C53030' : '#5B21B6'),
    Z(568, 36, 210, 278, 'GENAI GPU & GITOPS TARGETS', (gpuBad || fixBad || c429Bad) ? '#C53030' : '#2E7D32')
  ];

  const nodes = [
    N('tel', 155, 118, 'stack', (oomBad || injBad) ? 'coral' : 'sky',
      EV === 'prompt-inj' ? 'Poisoned Logs' : (EV === 'pod-oom' ? '42 OOM Alerts' : 'OTel + Events'),
      L.dedup ? 'Dedup + Sanitize' : 'Raw Firehose ⚠',
      oomOk ? ['1 Incident ✓', 'green'] : (EV === 'prompt-inj' ? (L.sanitizer ? ['sanitized', 'green'] : ['injection!', 'red']) : (oomBad ? ['42 storms!', 'red'] : ['streaming', 'purple'])),
      'Kubernetes telemetry, logs, and alerts flowing into AIOps.'),
    N('mcp', 155, 248, 'shield', (injBad || fixBad) ? 'coral' : (L.mcpRbac ? 'sage' : 'amber'),
      L.mcpRbac ? 'RO MCP Server' : 'Admin Tool ⚠',
      L.mcpRbac ? '0 Secrets/Del' : 'Write Allowed ⚠',
      (injOk || injPartial || fixOk) ? ['403 blocked ✓', 'green'] : ((injBad || fixBad) ? ['BREACHED!', 'red'] : ['RBAC ON', 'green']),
      'Model Context Protocol gateway enforcing Kubernetes RBAC.'),
    N('ag', 418, 118, 'brain', (loopBad || injBad || fixBad) ? 'coral' : 'lavender',
      L.leaseHa ? 'Agent (Lease HA)' : 'AIOps Agent',
      L.breaker ? 'Cap: 8 hops/$0.25' : 'Unbounded ⚠',
      loopOk ? ['breaker OK ✓', 'green'] : (loopBad ? ['47 loops! $$', 'red'] : (oomOk ? ['cited RCA', 'green'] : ['ReAct ready', 'purple'])),
      'Agentic ReAct investigator & remediation planner.'),
    N('rag', 418, 248, 'cyl', L.hybridRag ? 'teal' : 'stone',
      L.hybridRag ? 'Hybrid RAG' : 'No Runbooks',
      L.otelEvals ? 'OTel + Replay ✓' : (L.hybridRag ? 'Vec + BM25 ✓' : 'Guessing ⚠'),
      oomOk ? ['cited #L42', 'green'] : (L.hybridRag ? ['grounded', 'green'] : null),
      'Internal SRE runbook memory and OTel evaluation traces.'),
    N('gpu', 673, 118, 'gpu', (gpuBad || c429Bad) ? 'coral' : 'amber',
      c429Ok ? 'Local vLLM OK' : (L.vllmKeda ? 'vLLM + KEDA' : 'vLLM Static'),
      L.infGateway ? 'KV Prefix GW ✓' : (L.finopsCap ? 'TPM + Failover' : 'Round-Robin ⚠'),
      (gpuOk || c429Ok) ? ['scaled ✓', 'green'] : (gpuBad ? ['98% KV 8.4s!', 'red'] : (c429Bad ? ['429 OFFLINE!', 'red'] : ['MIG ready', 'amber'])),
      'In-cluster GPU inference pool + AI Gateway failover tier.'),
    N('git', 673, 248, 'cyl', fixBad ? 'coral' : (L.gitopsPr ? 'sage' : 'stone'),
      L.gitopsPr ? 'GitOps PR Gate' : 'Live kubectl ⚠',
      L.gitopsPr ? 'Kyverno + HITL' : 'Unreviewed ⚠',
      (oomOk || fixOk) ? ['PR guarded ✓', 'green'] : (fixBad ? ['PROD WIPED!', 'red'] : null),
      'Audited GitOps Pull Request and ArgoCD convergence boundary.')
  ];

  const edges = [];
  if (injBad) edges.push(E('tel', 'ag', 'err', { count: 3 }), E('ag', 'mcp', 'err', { count: 3 }));
  else if (injOk || injPartial) edges.push(E('tel', 'ag', L.sanitizer ? 'ok' : 'err'), E('ag', 'mcp', 'err', { stop: 0.68 }));
  else if (loopBad) edges.push(E('ag', 'mcp', 'err', { count: 4, speed: 0.75 }), E('mcp', 'ag', 'err', { off: 12, count: 4, speed: 0.75 }), E('ag', 'gpu', 'err', { count: 3 }));
  else if (loopOk) edges.push(E('ag', 'mcp', 'err', { stop: 0.6 }), E('ag', 'git', 'ok', { count: 1 }));
  else if (gpuBad || c429Bad) edges.push(E('ag', 'gpu', 'err', { count: 4, speed: 0.7 }), E('tel', 'ag', 'tel'));
  else if (gpuOk || c429Ok) edges.push(E('ag', 'gpu', 'ok', { count: 3 }), E('gpu', 'ag', 'ok', { off: 10, count: 2 }));
  else if (fixBad) edges.push(E('ag', 'mcp', 'err', { count: 3 }), E('ag', 'git', 'err', { count: 3 }));
  else if (fixOk) edges.push(E('ag', 'git', 'err', { stop: 0.65 }), E('ag', 'mcp', 'err', { stop: 0.65 }));
  else if (oomBad) edges.push(E('tel', 'ag', 'err', { count: 4 }), E('ag', 'git', 'err', { count: 2 }));
  else edges.push(E('tel', 'ag', 'tel'), E('mcp', 'ag', 'tel'), E('rag', 'ag', 'ok'), E('ag', 'gpu', 'tool'), E('ag', 'git', 'ok'));

  const activeCount = Object.values(L).filter(Boolean).length;
  const trace = {
    title: 'AIOPS LAB TELEMETRY',
    rows: [
      ['Guardrails', `${activeCount} / ${LAB_GUARDRAILS.length} Active`],
      ['Load', `${state.labLoad}x (${state.labLoad * 40} req/m)`],
      ['Active Fault', EV]
    ],
    banner: ['AIOPS PLATFORM HEALTHY ✓', 'green']
  };

  if (oomOk) { statusTxt = '● OOM DIAGNOSED & PR #418 OPENED'; trace.banner = ['DEDUP + RAG + GITOPS PR (45s) ✓', 'green']; }
  else if (oomBad) { statusTxt = '● ALERT STORM & UNGROUNDED DRIFT'; statusCol = 'var(--coral-ink)'; trace.banner = ['ENABLE DEDUP + RAG + GITOPS PR', 'red']; }
  else if (injOk) { statusTxt = '● PROMPT INJECTION BLOCKED'; trace.banner = ['SANITIZER + RO MCP RBAC HELD ✓', 'green']; }
  else if (injPartial) { statusTxt = '● RBAC HELD (SANITIZER MISSING)'; statusCol = 'var(--amber-ink)'; trace.banner = ['ENABLE LOG SANITIZER TOO ⚠', 'amber']; }
  else if (injBad) { statusTxt = '● BREACH: NETPOL DELETED VIA LOG!'; statusCol = 'var(--coral-ink)'; trace.banner = ['ENABLE SANITIZER + RO MCP RBAC', 'red']; }
  else if (loopOk) { statusTxt = '● RUNAWAY LOOP HALTED AT $0.25'; trace.banner = ['CIRCUIT BREAKER + LEASE HA ✓', 'green']; }
  else if (loopBad) { statusTxt = '● TOKEN MELTDOWN: 47 TOOL LOOPS!'; statusCol = 'var(--coral-ink)'; trace.banner = ['ENABLE BREAKER + LEASE HA', 'red']; }
  else if (c429Ok) { statusTxt = '● CLOUD 429 SURVIVED VIA LOCAL VLLM'; trace.banner = ['AI GATEWAY FAILOVER ACTIVE ✓', 'green']; }
  else if (c429Bad) { statusTxt = '● OUTAGE: EXTERNAL LLM 429!'; statusCol = 'var(--coral-ink)'; trace.banner = ['ENABLE TPM FAILOVER + KEDA GPU', 'red']; }
  else if (gpuOk) { statusTxt = '● 10X SURGE ABSORBED BY KEDA+EPP'; trace.banner = ['PREFIX HIT + GPU AUTOSCALED ✓', 'green']; }
  else if (gpuBad) { statusTxt = '● GPU KV-CACHE SATURATED (8.4s)'; statusCol = 'var(--coral-ink)'; trace.banner = ['ENABLE INFERENCEPOOL + KEDA GPU', 'red']; }
  else if (fixOk) { statusTxt = '● HALLUCINATED DELETE BLOCKED'; trace.banner = ['KYVERNO/HITL + RO RBAC HELD ✓', 'green']; }
  else if (fixBad) { statusTxt = '● OUTAGE: HALLUCINATED DELETE!'; statusCol = 'var(--coral-ink)'; trace.banner = ['ENABLE GITOPS PR + RO MCP RBAC', 'red']; }

  return { zones, nodes, edges, trace, statusTxt, statusCol };
}

function renderAIOpsLab() {
  const L = state.lab;
  const EV = state.labEvent;
  const visible = LAB_GUARDRAILS.filter(g => {
    if (state.labGroup === 'ALL') return true;
    return (LAB_GUARDRAIL_META[g.key]?.group || 'agent') === state.labGroup;
  });

  document.getElementById('labToggles').innerHTML = visible.map(g => {
    const m = LAB_GUARDRAIL_META[g.key] || {};
    const isPeek = state.labPeekKey === g.key;
    return `
      <div class="toggle-wrap-card">
        <div class="toggle-item ${L[g.key] ? 'on' : ''}" onclick="toggleLabFeature('${g.key}')">
          <div class="toggle-info">
            <div class="toggle-meta-row">
              ${m.tag ? `<span class="toggle-tag">${m.tag}</span>` : ''}
              <span class="toggle-name">${escapeHtml(g.name)}</span>
            </div>
            <span class="toggle-sub">${escapeHtml(g.sub)}</span>
          </div>
          <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
            ${m.plain ? `<button type="button" class="toggle-peek-btn ${isPeek ? 'open' : ''}" onclick="event.stopPropagation(); toggleLabPeek('${g.key}')">YAML</button>` : ''}
            <span class="switch-pill"></span>
          </div>
        </div>
        ${m.plain ? `
          <div class="toggle-peek-drawer ${isPeek ? 'open' : ''}">
            <div>${escapeHtml(m.plain)}</div>
            <div class="mini-code-box" style="margin:0;">
              <div class="mini-code-head">
                <span>Guardrail Config</span>
                <button type="button" class="mini-copy-btn" onclick="copyText(${JSON.stringify(m.yaml || '').replace(/"/g, '&quot;')}, 'Snippet copied!')">Copy</button>
              </div>
              <pre class="mini-code-pre">${escapeHtml(m.yaml || '')}</pre>
            </div>
          </div>` : ''}
      </div>
    `;
  }).join('');

  const loadSlider = document.getElementById('labLoadSlider');
  const loadBadge = document.getElementById('labLoadBadge');
  const activeCountEl = document.getElementById('labActiveCount');
  if (loadSlider) loadSlider.value = String(state.labLoad);
  if (loadBadge) loadBadge.textContent = `${state.labLoad}x · ${state.labLoad * 40} req/m`;
  const totalActive = LAB_GUARDRAILS.filter(g => L[g.key]).length;
  if (activeCountEl) activeCountEl.textContent = `${totalActive} / ${LAB_GUARDRAILS.length} ON`;

  let saf = 0, mttr = 0, inf = 0, hal = 0;
  LAB_GUARDRAILS.forEach(g => {
    if (L[g.key]) { saf += g.saf; mttr += g.mttr; inf += g.inf; hal += g.hal; }
  });
  const setGauge = (vId, bId, val) => {
    const clamped = Math.min(100, val);
    document.getElementById(vId).textContent = `${clamped}%`;
    const bar = document.getElementById(bId);
    bar.style.width = `${clamped}%`;
    bar.style.background = clamped >= 75 ? '#4CAF50' : (clamped >= 40 ? '#F2B552' : '#E57373');
  };
  setGauge('gSafVal',  'gSafBar',  saf);
  setGauge('gMttrVal', 'gMttrBar', mttr);
  setGauge('gInfVal',  'gInfBar',  inf);
  setGauge('gHalVal',  'gHalBar',  hal);

  const tel = computeLabTelemetry(L, EV, state.labLoad);
  const telRow = document.getElementById('labTelemetryRow');
  if (telRow) {
    telRow.innerHTML = `
      <div class="tel-card"><span class="tel-lbl">AGENT CONTROL</span><span class="tel-val ${tel.agentTone}">${escapeHtml(tel.agentVal)}</span><span class="tel-sub">${escapeHtml(tel.agentSub)}</span></div>
      <div class="tel-card"><span class="tel-lbl">INFERENCE &amp; KV</span><span class="tel-val ${tel.gpuTone}">${escapeHtml(tel.gpuVal)}</span><span class="tel-sub">${escapeHtml(tel.gpuSub)}</span></div>
      <div class="tel-card"><span class="tel-lbl">BLAST RADIUS</span><span class="tel-val ${tel.blastTone}">${escapeHtml(tel.blastVal)}</span><span class="tel-sub">${escapeHtml(tel.blastSub)}</span></div>
      <div class="tel-card"><span class="tel-lbl">PLATFORM GRADE</span><span class="tel-val ${tel.gradeTone}">${escapeHtml(tel.grade)}</span><span class="tel-sub">${tel.activeCount} / ${LAB_GUARDRAILS.length} Guardrails ON</span></div>
    `;
  }

  const solvedCount = LAB_MISSIONS.filter(m => m.check(L)).length;
  document.getElementById('labMissionProgress').textContent = `${solvedCount} / ${LAB_MISSIONS.length} Solved`;
  document.getElementById('labMissionsGrid').innerHTML = LAB_MISSIONS.map(m => {
    const solved = m.check(L);
    return `
      <button type="button" class="mission-card ${solved ? 'solved' : ''} ${state.labMissionId === m.id ? 'active' : ''}" onclick="startLabMission('${m.id}')">
        <div class="mission-top">
          <span class="track-badge track-${m.tag === 'FINOPS' ? 'GENAI' : (m.tag === 'ALL' ? 'AGENTIC' : m.tag)}">${m.tag}</span>
          <span style="font-family:var(--font-mono);font-size:10px;font-weight:700;color:${solved ? 'var(--sage-ink)' : 'var(--muted)'};">${solved ? '✓ SOLVED' : 'Test →'}</span>
        </div>
        <div class="mission-title">${escapeHtml(m.title)}</div>
        <div class="mission-goal">${escapeHtml(m.goal)}</div>
      </button>
    `;
  }).join('');

  document.querySelectorAll('#labChaosBtns .chaos-btn').forEach(b => {
    b.classList.toggle('active-chaos', b.dataset.ev === EV);
  });

  const scene = buildLabScene();
  renderIsoScene('labSvg', scene, 'lab');
  document.getElementById('labTraceDock').innerHTML = renderTraceDockHtml(scene.trace);
  const chip = document.getElementById('labStatusChip');
  chip.textContent = scene.statusTxt;
  chip.style.color = scene.statusCol;

  const expCard = document.getElementById('labExplainerCard');
  if (expCard) {
    const sc = LAB_SCENARIOS[EV] || LAB_SCENARIOS.normal;
    const isOk = isLabScenarioProtected(L, EV);
    const missing = (sc.req || []).filter(k => !L[k]);
    const stepsHtml = (typeof sc.steps === 'function' ? sc.steps(L) : []).map(([st, comp, desc]) => `
      <div class="causal-step">
        <span class="causal-stage">${escapeHtml(st)}</span>
        <span class="causal-comp">${escapeHtml(comp)}</span>
        <span class="causal-desc">${escapeHtml(desc)}</span>
      </div>
    `).join('');

    expCard.innerHTML = `
      <div class="exp-head">
        <div>
          <div class="lab-panel-title" style="margin-bottom:3px;">Incident Walkthrough &amp; Root-Cause Inspector</div>
          <div style="font-weight:700;font-size:14.5px;">${escapeHtml(sc.title)}</div>
        </div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <span class="exp-status-pill ${EV === 'normal' ? 'info' : (isOk ? 'ok' : 'bad')}">${EV === 'normal' ? 'BASELINE HEALTHY' : (isOk ? 'PROTECTED / SURVIVED ✓' : 'VULNERABLE / INCIDENT ✕')}</span>
          <div class="exp-tabs">
            <button type="button" class="btn btn-sm ${state.labInspectorTab === 'flow' ? 'btn-sage' : ''}" onclick="setLabInspectorTab('flow')">🧭 How It Works</button>
            <button type="button" class="btn btn-sm ${state.labInspectorTab === 'yaml' ? 'btn-sage' : ''}" onclick="setLabInspectorTab('yaml')">📄 YAML &amp; kubectl Fix</button>
          </div>
        </div>
      </div>
      ${state.labInspectorTab === 'yaml' ? `
        <div class="mini-code-box" style="margin:0;">
          <div class="mini-code-head">
            <span>kubectl / CLI Verification</span>
            <button type="button" class="mini-copy-btn" onclick="copyText(${JSON.stringify(sc.kubectl).replace(/"/g, '&quot;')}, 'Command copied!')">Copy</button>
          </div>
          <pre class="mini-code-pre">${escapeHtml(sc.kubectl)}</pre>
        </div>
        <div class="mini-code-box" style="margin:0;">
          <div class="mini-code-head">
            <span>Production Guardrail Config</span>
            <button type="button" class="mini-copy-btn" onclick="copyText(${JSON.stringify(sc.yamlFix).replace(/"/g, '&quot;')}, 'YAML copied!')">Copy</button>
          </div>
          <pre class="mini-code-pre">${escapeHtml(sc.yamlFix)}</pre>
        </div>
      ` : `
        <div style="font-size:12.6px;line-height:1.5;color:var(--ink);">${escapeHtml(isOk ? sc.okText : sc.failText)}</div>
        <div class="exp-layman"><strong>💡 In Simple Terms:</strong> ${escapeHtml(sc.layman)}</div>
        <div class="causal-steps">${stepsHtml}</div>
        ${(!isOk && missing.length) ? `
          <div class="fix-bar">
            <span style="font-family:var(--font-mono);font-size:10.5px;font-weight:700;color:var(--coral-ink);">ONE-CLICK REMEDIATION:</span>
            ${missing.map(k => {
              const fn = LAB_GUARDRAILS.find(x => x.key === k)?.name || k;
              return `<button type="button" class="btn btn-sm fix-chip-btn" onclick="fixLabGuardrails(['${k}'])">⚡ Enable ${escapeHtml(fn)}</button>`;
            }).join('')}
            ${missing.length > 1 ? `<button type="button" class="btn btn-sm fix-chip-btn" onclick="fixLabGuardrails(${JSON.stringify(missing).replace(/"/g, '&quot;')})">★ Enable All Required</button>` : ''}
          </div>` : ''}
      `}
    `;
  }
}

/* =========================================================================
   PROJECTS VIEW (CAPSTONE BUILDS, MILESTONES & STARTER CODE)
   ========================================================================= */
function setProjectTrack(track) {
  state.projectTrack = track;
  document.querySelectorAll('#projectTrackPills .track-pill').forEach(b => {
    b.classList.toggle('active', b.dataset.ptrack === track);
  });
  renderProjectsPage();
}

function setProjectDiff(diff) {
  state.projectDiff = diff;
  document.querySelectorAll('#projectDiffPills .track-pill').forEach(b => {
    b.classList.toggle('active', b.dataset.pdiff === diff);
  });
  renderProjectsPage();
}

function setProjectSearch(q) {
  state.projectSearch = q.trim().toLowerCase();
  renderProjectsPage();
}

function selectProject(id) {
  if (typeof PROJECTS === 'undefined') return;
  if (!PROJECTS.some(p => p.id === id)) return;
  state.activeProjectId = id;
  state.projectCodeTab = 0;
  renderProjectsPage();
  document.getElementById('projectsWorkspace')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function setProjectCodeTab(idx) {
  state.projectCodeTab = idx;
  renderProjectsPage();
}

function toggleProjectMilestone(pid, mid) {
  if (!state.projectDone[pid]) state.projectDone[pid] = [];
  const arr = state.projectDone[pid];
  const idx = arr.indexOf(mid);
  if (idx >= 0) arr.splice(idx, 1);
  else arr.push(mid);
  saveState();
  renderProjectsPage();
}

function exportProjectBrief(pid) {
  const p = (typeof PROJECTS !== 'undefined') && PROJECTS.find(x => x.id === pid);
  if (!p) return;
  const doneSet = new Set(state.projectDone[p.id] || []);
  const descTxt = (p.description || [p.summary]).join('\n\n');
  const jobTxt = (p.jobImpact || []).map(j => `- ${j}`).join('\n');
  const stepsTxt = p.milestones.map(m => `- [${doneSet.has(m.id) ? 'x' : ' '}] ${m.title}\n  ${m.desc || ''}\n  \`${m.cmd}\``).join('\n');
  const accTxt = p.acceptance.map(a => `- ${a}`).join('\n');
  const md = `# ${p.title}\nRole Signal: ${p.roleTag || 'AI Platform Engineer'} | Difficulty: ${p.difficulty} | Est: ${p.duration} | Stack: ${p.stack.join(', ')}\n\n## Project Description\n${descTxt}\n\n## Why This Lands a Job\n${jobTxt}\n\n## Build Milestones\n${stepsTxt}\n\n## Acceptance Checks\n${accTxt}`;
  copyText(md, 'Project build brief copied!');
}

function renderProjectsPage() {
  const grid = document.getElementById('projectsGrid');
  const ws = document.getElementById('projectsWorkspace');
  const countEl = document.getElementById('projectResultCount');
  const doneBadge = document.getElementById('projectsDoneBadge');
  if (!grid || !ws || typeof PROJECTS === 'undefined') return;

  const totalMilestones = PROJECTS.reduce((acc, p) => acc + p.milestones.length, 0);
  const completedMilestones = PROJECTS.reduce((acc, p) => acc + (state.projectDone[p.id]?.length || 0), 0);
  if (doneBadge) doneBadge.textContent = `✓ ${completedMilestones} / ${totalMilestones} Milestones`;

  const q = state.projectSearch;
  const filtered = PROJECTS.filter(p => {
    const mTrk = state.projectTrack === 'ALL' || p.tracks.includes(state.projectTrack);
    const mDiff = state.projectDiff === 'ALL' || p.difficulty === state.projectDiff;
    const hay = `${p.title} ${p.subtitle} ${p.summary} ${(p.description || []).join(' ')} ${(p.jobImpact || []).join(' ')} ${p.roleTag || ''} ${p.stack.join(' ')} ${p.tracks.join(' ')}`.toLowerCase();
    return mTrk && mDiff && (!q || hay.includes(q));
  });

  if (countEl) countEl.textContent = `Showing ${filtered.length} ${filtered.length === 1 ? 'project' : 'projects'}`;

  if (!filtered.length) {
    ws.innerHTML = '';
    grid.innerHTML = `<div class="practice-card" style="grid-column:1/-1;text-align:center;font-family:var(--font-mono);font-size:12px;color:var(--muted);">No matching projects found. Clear filters to browse all ${PROJECTS.length} builds.</div>`;
    return;
  }

  if (!filtered.some(p => p.id === state.activeProjectId)) {
    state.activeProjectId = filtered[0].id;
    state.projectCodeTab = 0;
  }

  const active = filtered.find(p => p.id === state.activeProjectId) || filtered[0];
  const activeDone = new Set(state.projectDone[active.id] || []);
  const files = active.files || [];
  const fileIdx = Math.min(state.projectCodeTab, Math.max(0, files.length - 1));
  const curFile = files[fileIdx];

  ws.innerHTML = `
    <section class="proj-workspace">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;">
        <div>
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:5px;">
            <span class="meta-pill" style="background:var(--amber);">⏱ ${escapeHtml(active.duration)}</span>
            <span class="meta-pill" style="background:var(--sage);">◈ ${escapeHtml(active.difficulty)}</span>
            ${active.roleTag ? `<span class="meta-pill" style="background:var(--sky);">💼 ${escapeHtml(active.roleTag)}</span>` : ''}
            ${active.tracks.map(t => `<span class="track-badge track-${t}">${t === 'GUARDRAIL' ? 'SAFETY' : t}</span>`).join('')}
          </div>
          <h2 style="font-size:20px;font-weight:700;letter-spacing:-0.015em;">${escapeHtml(active.title)}</h2>
          <p style="font-size:12.6px;color:var(--ink-soft);margin-top:3px;max-width:760px;">${formatInlineMarkdown(active.subtitle)}</p>
        </div>
        <div style="display:flex;gap:7px;flex-wrap:wrap;">
          <button class="btn btn-sm" onclick="exportProjectBrief('${active.id}')">⎘ Export Brief</button>
          ${(active.relatedLessons || [])[0] ? `<button class="btn btn-sm btn-sky" onclick="selectLesson('${active.relatedLessons[0]}', 0)">Open Theory Lesson →</button>` : ''}
        </div>
      </div>

      <div class="proj-desc-grid">
        <div class="proj-desc-card">
          <div class="lab-panel-title" style="color:var(--sky-ink);">Project Description &amp; Architecture Goal</div>
          ${(active.description || [active.summary]).map(p => `<p class="proj-desc-p">${formatInlineMarkdown(p)}</p>`).join('')}
          ${(active.prerequisites || []).length ? `
            <div class="proj-prereq-row">
              <span class="proj-prereq-lbl">PREREQUISITES:</span>
              ${active.prerequisites.map(pr => `<span class="stack-pill">${escapeHtml(pr)}</span>`).join('')}
            </div>
          ` : ''}
        </div>
        <div class="proj-career-card">
          <div class="lab-panel-title" style="color:var(--sage-ink);">Why This Lands You a Job (Portfolio Signal)</div>
          <ul class="proj-career-ul">
            ${(active.jobImpact || []).map(j => `<li><span style="color:var(--sage-ink);font-weight:700;">★</span><span>${formatInlineMarkdown(j)}</span></li>`).join('')}
          </ul>
        </div>
      </div>

      <div class="diagram-card">
        <div class="diagram-viewport" id="projViewport">
          <svg id="projSvg" class="iso-svg" viewBox="0 0 820 360" role="img" aria-label="Interactive project architecture blueprint"></svg>
          <div class="node-tooltip" id="projTooltip">
            <div class="tt-title" id="projTtTitle"></div>
            <div class="tt-role" id="projTtRole"></div>
            <div class="tt-desc" id="projTtDesc"></div>
          </div>
        </div>
      </div>

      <div class="proj-ws-grid">
        <div style="display:flex;flex-direction:column;gap:10px;min-width:0;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span class="lab-panel-title">Build Milestones (${activeDone.size} / ${active.milestones.length})</span>
            <span class="badge-chip">${Math.round((activeDone.size / active.milestones.length) * 100)}% Done</span>
          </div>
          <div class="milestone-list">
            ${active.milestones.map((m, i) => {
              const isDone = activeDone.has(m.id);
              return `
                <div class="milestone-item ${isDone ? 'done' : ''}">
                  <button type="button" class="milestone-head" onclick="toggleProjectMilestone('${active.id}', '${m.id}')">
                    <span class="milestone-chk">${isDone ? '✓' : ''}</span>
                    <span class="milestone-title">${i + 1}. ${escapeHtml(m.title)}</span>
                  </button>
                  ${m.desc ? `<p class="milestone-desc">${formatInlineMarkdown(m.desc)}</p>` : ''}
                  <div class="milestone-cmd-row">
                    <code>${escapeHtml(m.cmd)}</code>
                    <button type="button" class="mini-copy-btn" onclick="copyText(${JSON.stringify(m.cmd).replace(/"/g, '&quot;')}, 'Command copied!')">Copy</button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
          <div class="acceptance-box">
            <div class="lab-panel-title" style="color:var(--sage-ink);">Production Acceptance Checks</div>
            <ul class="acceptance-ul">
              ${active.acceptance.map(a => `<li><span style="color:var(--sage-ink);font-weight:700;">✓</span><span>${formatInlineMarkdown(a)}</span></li>`).join('')}
            </ul>
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:10px;min-width:0;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <span class="lab-panel-title">Starter Manifests &amp; Code</span>
            <div class="code-tabs-row">
              ${files.map((f, idx) => `<button type="button" class="code-tab-btn ${idx === fileIdx ? 'active' : ''}" onclick="setProjectCodeTab(${idx})">${escapeHtml(f.name)}</button>`).join('')}
            </div>
          </div>
          ${curFile ? `
            <div class="mini-code-box" style="margin-top:0;">
              <div class="mini-code-head">
                <span>${escapeHtml(curFile.name)}</span>
                <button type="button" class="mini-copy-btn" onclick="copyText(${JSON.stringify(curFile.code).replace(/"/g, '&quot;')}, '${escapeHtml(curFile.name)} copied!')">Copy</button>
              </div>
              <pre class="mini-code-pre">${escapeHtml(curFile.code)}</pre>
            </div>
          ` : ''}
          <div class="channel-lesson-pills" style="padding-top:8px;">
            <span style="font-family:var(--font-mono);font-size:9.6px;color:var(--muted);font-weight:700;">RELATED LESSONS:</span>
            ${(active.relatedLessons || []).map(lid => LESSONS[lid] ? `<button class="lesson-jump-pill" onclick="selectLesson('${lid}', 0)">${escapeHtml(LESSONS[lid].title)}</button>` : '').join('')}
          </div>
        </div>
      </div>
    </section>
  `;

  renderIsoScene('projSvg', active.scene, 'proj');

  grid.innerHTML = filtered.map(p => {
    const isAct = p.id === active.id;
    const pDone = state.projectDone[p.id]?.length || 0;
    const pct = Math.round((pDone / p.milestones.length) * 100);
    return `
      <article class="project-card ${isAct ? 'active-proj' : ''}">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
          <div style="display:flex;gap:5px;flex-wrap:wrap;">
            ${p.tracks.map(t => `<span class="track-badge track-${t}">${t === 'GUARDRAIL' ? 'SAFETY' : t}</span>`).join('')}
            <span class="meta-pill" style="padding:1px 7px;font-size:9.5px;background:var(--amber);">${escapeHtml(p.difficulty)}</span>
          </div>
          <span class="badge-chip">⏱ ${escapeHtml(p.duration)}</span>
        </div>
        <h3 style="font-size:15.5px;font-weight:700;line-height:1.28;">${escapeHtml(p.title)}</h3>
        ${p.roleTag ? `<div class="proj-role-chip">💼 Target Role: ${escapeHtml(p.roleTag)}</div>` : ''}
        <p style="font-size:12.1px;color:var(--ink-soft);line-height:1.5;">${formatInlineMarkdown(p.summary)}</p>
        <div class="project-stack-row">
          ${p.stack.map(s => `<span class="stack-pill">${escapeHtml(s)}</span>`).join('')}
        </div>
        <div class="proj-progress-wrap" style="margin-top:auto;">
          <div class="proj-progress-top">
            <span>MILESTONES</span>
            <span>${pDone} / ${p.milestones.length} (${pct}%)</span>
          </div>
          <div class="progress-bar"><div class="progress-fill" style="width:${pct}%;"></div></div>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding-top:4px;">
          <button type="button" class="btn btn-sm ${isAct ? 'btn-sage' : 'btn-sky'}" onclick="selectProject('${p.id}')">${isAct ? '✓ Inspecting Blueprint' : 'Open Build Blueprint →'}</button>
          <span style="font-family:var(--font-mono);font-size:10px;color:var(--muted);">${p.files.length} starter files</span>
        </div>
      </article>
    `;
  }).join('');
}

/* =========================================================================
   CHEATSHEETS & RESOURCES HUB
   ========================================================================= */
function setSheetFilter(track) {
  state.sheetFilter = track;
  document.querySelectorAll('#sheetFilterPills .track-pill').forEach(b => {
    b.classList.toggle('active', b.dataset.strack === track);
  });
  renderCheatsheets();
}

function renderCheatsheets() {
  const grid = document.getElementById('cheatsheetsGrid');
  if (!grid) return;
  const filtered = CHEATSHEETS.filter(s => state.sheetFilter === 'ALL' || (s.tracks || []).includes(state.sheetFilter));
  grid.innerHTML = filtered.map(sheet => {
    const idx = CHEATSHEETS.indexOf(sheet);
    if (sheet.isTable) {
      return `
        <article class="sheet-card">
          <div class="sheet-head">
            <span class="sheet-title">
              ${escapeHtml(sheet.title)}
              <span class="sheet-badge" style="background:${sheet.badgeBg};">${escapeHtml(sheet.badge)}</span>
            </span>
            <button class="btn btn-sm" onclick="copyCheatsheet(${idx})">Copy</button>
          </div>
          <div style="overflow-x:auto;flex:1;">
            <table class="matrix-table">
              <thead><tr>${sheet.headers.map(h => `<th>${escapeHtml(h)}</th>`).join('')}</tr></thead>
              <tbody>
                ${sheet.rows.map(r => `<tr>${r.map((c, ci) => `<td style="${ci === 0 ? 'font-weight:700;color:var(--ink);' : ''}">${escapeHtml(c)}</td>`).join('')}</tr>`).join('')}
              </tbody>
            </table>
          </div>
        </article>
      `;
    }
    return `
      <article class="sheet-card">
        <div class="sheet-head">
          <span class="sheet-title">
            ${escapeHtml(sheet.title)}
            <span class="sheet-badge" style="background:${sheet.badgeBg};">${escapeHtml(sheet.badge)}</span>
          </span>
          <button class="btn btn-sm" onclick="copyCheatsheet(${idx})">Copy</button>
        </div>
        <pre class="sheet-pre">${escapeHtml(sheet.code)}</pre>
      </article>
    `;
  }).join('');
}

function copyCheatsheet(idx) {
  const sheet = CHEATSHEETS[idx];
  if (sheet) copyText(sheet.code, `${sheet.title} copied!`);
}

function setResourceMode(mode) {
  state.resourceMode = mode;
  document.querySelectorAll('#resourceModePills .track-pill').forEach(b => {
    b.classList.toggle('active', b.dataset.rmode === mode);
  });
  renderResourcesPage();
}

function setResourceTrack(track) {
  state.resourceTrack = track;
  document.querySelectorAll('#resourceTrackPills .track-pill').forEach(b => {
    b.classList.toggle('active', b.dataset.rtrack === track);
  });
  renderResourcesPage();
}

function setResourceSearch(q) {
  state.resourceSearch = q.trim().toLowerCase();
  renderResourcesPage();
}

function renderResourcesPage() {
  const box = document.getElementById('resourcesContent');
  const countEl = document.getElementById('resourceResultCount');
  if (!box) return;
  const q = state.resourceSearch;
  const trk = state.resourceTrack;
  const avatars = {
    cncf: ['#D8ECFF', 'CNCF'], kubesimplify: ['#CCF0EA', 'KS'],
    devopstoolkit: ['#FDECC8', 'DT'], nvidia: ['#D9F2D9', 'NV'],
    opentelemetry: ['#EAE2FF', 'OTel'], bytebytego: ['#FFDCD9', 'BBG']
  };

  if (state.resourceMode === 'channels') {
    const channels = CURATED_CHANNELS.filter(ch => {
      const mTrk = trk === 'ALL' || ch.tracks.includes(trk);
      const hay = `${ch.name} ${ch.handle} ${ch.specialty} ${ch.summary}`.toLowerCase();
      return mTrk && (!q || hay.includes(q));
    });
    if (countEl) countEl.textContent = `Showing ${channels.length} curated ${channels.length === 1 ? 'channel' : 'channels'}`;
    if (!channels.length) {
      box.innerHTML = `<div class="practice-card" style="text-align:center;font-family:var(--font-mono);font-size:12px;color:var(--muted);">No matching channels found.</div>`;
      return;
    }
    box.innerHTML = `<div class="channels-grid">${channels.map(ch => {
      const [bg, mono] = avatars[ch.id] || ['#D8ECFF', ch.name.slice(0, 2).toUpperCase()];
      return `
        <article class="channel-card">
          <div class="channel-head">
            <div class="channel-id-wrap">
              <div class="channel-avatar" style="background:${bg};">${mono}</div>
              <div style="min-width:0;">
                <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;margin-bottom:3px;">
                  ${ch.tracks.map(t => `<span class="track-badge track-${t}">${t === 'GUARDRAIL' ? 'SAFETY' : t}</span>`).join('')}
                  <span class="channel-handle">${escapeHtml(ch.handle)}</span>
                </div>
                <h2 style="font-size:16px;font-weight:700;line-height:1.25;">${escapeHtml(ch.name)}</h2>
              </div>
            </div>
            <a class="btn btn-sage btn-sm" href="${ch.url}" target="_blank" rel="noopener noreferrer" style="text-decoration:none;">▶ Channel ↗</a>
          </div>
          <div class="channel-spec">${escapeHtml(ch.specialty)}</div>
          <div class="channel-desc">${escapeHtml(ch.summary)}</div>
          <div class="channel-featured-col">
            ${ch.featured.map(([lbl, url]) => {
              const isDirect = window.EcoVideoPlayer && window.EcoVideoPlayer.getYoutubeId(url);
              return `
              <div class="ref-link-wrap" style="display:flex;align-items:center;gap:6px;">
                <a class="ref-link-item" style="flex:1;min-width:0;" href="${url}" target="_blank" rel="noopener noreferrer"><span>▶ ${escapeHtml(lbl)}</span><span>↗</span></a>
                ${isDirect ? `<button type="button" class="eco-vbtn eco-vbtn-watch" style="padding:3px 7px;font-size:9.8px;flex-shrink:0;" data-eco-watch="1" data-eco-url="${escapeHtml(url)}" data-eco-title="${escapeHtml(lbl)}" data-eco-channel="${escapeHtml(ch.name)}">▶ Play</button>` : ''}
              </div>`;
            }).join('')}
          </div>
          <div class="channel-lesson-pills">
            <span style="font-family:var(--font-mono);font-size:9.6px;color:var(--muted);font-weight:700;">JUMP TO:</span>
            ${(ch.relatedLessons || []).map(lid => LESSONS[lid] ? `<button class="lesson-jump-pill" onclick="selectLesson('${lid}', 0)">${escapeHtml(LESSONS[lid].title)}</button>` : '').join('')}
          </div>
        </article>
      `;
    }).join('')}</div>`;
  } else if (state.resourceMode === 'talks') {
    const lessons = Object.values(LESSONS).filter(l => {
      const mTrk = trk === 'ALL' || (l.tracks || []).includes(trk);
      const vids = (typeof LESSON_YT_OVERRIDES !== 'undefined' && LESSON_YT_OVERRIDES[l.id]) || [];
      const hay = `${l.title} ${l.subtitle} ${vids.map(v => v[0] + ' ' + v[2]).join(' ')}`.toLowerCase();
      return mTrk && (!q || hay.includes(q));
    });
    const totalTalks = lessons.reduce((acc, l) => acc + ((LESSON_YT_OVERRIDES[l.id] || []).length), 0);
    if (countEl) countEl.textContent = `Showing ${totalTalks} video walkthroughs across ${lessons.length} lessons`;
    if (!lessons.length) {
      box.innerHTML = `<div class="practice-card" style="text-align:center;font-family:var(--font-mono);font-size:12px;color:var(--muted);">No matching video walkthroughs found.</div>`;
      return;
    }
    const allTalks = [];
    lessons.forEach(l => {
      const vids = (typeof LESSON_YT_OVERRIDES !== 'undefined' && LESSON_YT_OVERRIDES[l.id]) || [];
      vids.forEach(([lbl, url, sum]) => {
        if (!q || `${lbl} ${sum} ${l.title}`.toLowerCase().includes(q) || `${l.title} ${l.subtitle}`.toLowerCase().includes(q)) {
          allTalks.push({ l, lbl, url, sum });
        }
      });
    });
    if (countEl) countEl.textContent = `Showing ${allTalks.length} video walkthroughs across ${lessons.length} lessons`;
    if (window.EcoVideoPlayer) {
      box.innerHTML = `<div class="eco-video-grid">${allTalks.map(({ l, lbl, url, sum }) => {
        const badges = (l.tracks || []).slice(0, 2).map(t => `<span class="track-badge track-${t}" style="font-size:8.4px;padding:1px 5px;">${t === 'GUARDRAIL' ? 'SAFETY' : t}</span>`).join(' ');
        const extra = `<button type="button" class="eco-vbtn eco-vbtn-jump" onclick="selectLesson('${l.id}', 0)">Lesson →</button>`;
        return window.EcoVideoPlayer.renderCard({ url, title: lbl, summary: sum || '', badgesHtml: badges, extraBtnHtml: extra });
      }).join('')}</div>`;
      return;
    }
    box.innerHTML = `<div class="docs-grid">${lessons.map(l => {
      const vids = (typeof LESSON_YT_OVERRIDES !== 'undefined' && LESSON_YT_OVERRIDES[l.id]) || [];
      return `
        <article class="channel-card">
          <div class="channel-head">
            <div>
              <div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:4px;">
                ${(l.tracks || []).map(t => `<span class="track-badge track-${t}">${t === 'GUARDRAIL' ? 'SAFETY' : t}</span>`).join('')}
              </div>
              <h2 style="font-size:15.5px;font-weight:700;">${escapeHtml(l.title)}</h2>
            </div>
            <button class="btn btn-sm btn-sky" onclick="selectLesson('${l.id}', 0)">Open Lesson →</button>
          </div>
          <div class="channel-featured-col">
            ${vids.map(([lbl, url, sum]) => `
              <div class="ref-link-wrap">
                <a class="ref-link-item" href="${url}" target="_blank" rel="noopener noreferrer"><span>▶ ${escapeHtml(lbl)}</span><span>↗</span></a>
                <div class="ref-link-summary">${formatInlineMarkdown(sum)}</div>
              </div>
            `).join('')}
          </div>
        </article>
      `;
    }).join('')}</div>`;
  } else {
    const lessons = Object.values(LESSONS).filter(l => {
      const mTrk = trk === 'ALL' || (l.tracks || []).includes(trk);
      const refs = LESSON_REFS[l.id] || [];
      const hay = `${l.title} ${l.subtitle} ${refs.map(r => r[0] + ' ' + r[2]).join(' ')}`.toLowerCase();
      return mTrk && (!q || hay.includes(q));
    });
    if (countEl) countEl.textContent = `Showing ${lessons.length} lesson documentation packs`;
    box.innerHTML = `<div class="docs-grid">${lessons.map(l => {
      const refs = LESSON_REFS[l.id] || [];
      return `
        <article class="channel-card">
          <div class="channel-head">
            <div>
              <div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:4px;">
                ${(l.tracks || []).map(t => `<span class="track-badge track-${t}">${t === 'GUARDRAIL' ? 'SAFETY' : t}</span>`).join('')}
              </div>
              <h2 style="font-size:15.5px;font-weight:700;">${escapeHtml(l.title)}</h2>
            </div>
            <button class="btn btn-sm btn-sky" onclick="selectLesson('${l.id}', 0)">Open Lesson →</button>
          </div>
          <div class="channel-featured-col">
            ${refs.map(([lbl, url, sum]) => `
              <div class="ref-link-wrap">
                <a class="ref-link-item" href="${url}" target="_blank" rel="noopener noreferrer"><span>📚 ${escapeHtml(lbl)}</span><span>↗</span></a>
                <div class="ref-link-summary">${escapeHtml(sum)}</div>
              </div>
            `).join('')}
          </div>
        </article>
      `;
    }).join('')}</div>`;
  }
}

/* =========================================================================
   CLIPBOARD, SEARCH MODAL (⌘K), NAVIGATION & SHORTCUTS
   ========================================================================= */
function copyText(text, msg = 'Copied to clipboard!') {
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(text).then(() => showToast(msg)).catch(() => fallbackCopy(text, msg));
  } else {
    fallbackCopy(text, msg);
  }
}

function fallbackCopy(text, msg) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand('copy');
    showToast(msg);
  } catch (_) {
    showToast('Copy failed — select and copy manually.');
  }
  document.body.removeChild(ta);
}

function openSearchModal(initialQuery = '') {
  document.getElementById('searchModal').classList.add('open');
  const inp = document.getElementById('searchInput');
  const query = typeof initialQuery === 'string' ? initialQuery : '';
  inp.value = query;
  inp.focus();
  updateSearch(query);
}

function closeSearchModal() {
  document.getElementById('searchModal').classList.remove('open');
}

function updateSearch(raw) {
  const q = raw.trim().toLowerCase();
  const hits = [];
  Object.values(LESSONS).forEach(l => {
    const mod = MODULES.find(m => m.id === l.moduleId);
    const toolsStr = (typeof LESSON_TOOLS !== 'undefined' && LESSON_TOOLS[l.id]) ? LESSON_TOOLS[l.id].join(' ') : '';
    if (!q || l.title.toLowerCase().includes(q) || l.subtitle.toLowerCase().includes(q) || toolsStr.toLowerCase().includes(q) || (mod && mod.title.toLowerCase().includes(q))) {
      hits.push({ lessonId: l.id, stepIdx: 0, title: l.title, sub: `${mod?.code}. ${mod?.title}`, badge: 'Lesson' });
    }
    if (q) {
      l.steps.forEach((st, sIdx) => {
        const hay = `${st.title} ${st.short} ${st.cat} ${st.body.join(' ')} ${st.tip} ${st.code?.body || ''}`.toLowerCase();
        if (hay.includes(q)) {
          hits.push({ lessonId: l.id, stepIdx: sIdx, title: `${l.title} -> ${st.short}`, sub: st.title, badge: `Step ${sIdx + 1}` });
        }
      });
    }
  });
  if (typeof PROJECTS !== 'undefined') {
    PROJECTS.forEach(p => {
      const hay = `${p.title} ${p.subtitle} ${p.stack.join(' ')} ${p.tracks.join(' ')}`.toLowerCase();
      if (!q || hay.includes(q)) {
        hits.push({ projectId: p.id, title: p.title, sub: `${p.difficulty} · ${p.stack.join(', ')}`, badge: 'Project' });
      }
    });
  }
  state.searchMatches = hits.slice(0, 16);
  state.searchSelected = 0;
  renderSearchResults();
}

function renderSearchResults() {
  const box = document.getElementById('searchResults');
  if (!state.searchMatches.length) {
    box.innerHTML = `<div style="padding:18px;text-align:center;font-family:var(--font-mono);font-size:12px;color:var(--muted);">No AIOps or GenAI concepts matched your search.</div>`;
    return;
  }
  box.innerHTML = state.searchMatches.map((m, i) => `
    <button class="search-item ${i === state.searchSelected ? 'selected' : ''}" onclick="pickSearch(${i})">
      <div style="min-width:0;">
        <div class="search-item-title">${escapeHtml(m.title)}</div>
        <div class="search-item-sub" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(m.sub)}</div>
      </div>
      <span class="kbd" style="flex-shrink:0;">${escapeHtml(m.badge)}</span>
    </button>
  `).join('');
}

function pickSearch(idx) {
  const m = state.searchMatches[idx];
  if (!m) return;
  closeSearchModal();
  if (m.projectId) {
    state.activeProjectId = m.projectId;
    state.projectCodeTab = 0;
    switchTab('projects');
    return;
  }
  selectLesson(m.lessonId, m.stepIdx);
}

function switchTab(tab) {
  state.activeTab = tab;
  ['learn', 'practice', 'lab', 'projects', 'cheatsheets', 'resources'].forEach(t => {
    document.getElementById(`view-${t}`)?.classList.toggle('active', t === tab);
  });
  document.querySelectorAll('.nav-tab').forEach(b => {
    b.classList.toggle('active', b.dataset.tab === tab);
  });
  if (tab === 'practice') {
    if (state.practiceMode === 'scenarios') renderScenarioBank();
    else renderPractice();
  }
  if (tab === 'lab') renderAIOpsLab();
  if (tab === 'projects') renderProjectsPage();
  if (tab === 'cheatsheets') renderCheatsheets();
  if (tab === 'resources') renderResourcesPage();
}

function toggleMobileSidebar(force) {
  const sb = document.getElementById('leftSidebar');
  const bd = document.getElementById('sidebarBackdrop');
  const open = typeof force === 'boolean' ? force : !sb.classList.contains('open');
  sb.classList.toggle('open', open);
  bd.classList.toggle('open', open);
}

function showToast(msg) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => t.classList.remove('show'), 2100);
}

function escapeHtml(str) {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function formatInlineMarkdown(str) {
  const codeTokens = [];
  let html = escapeHtml(str).replace(/`([^`]+)`/g, (_, code) => {
    const idx = codeTokens.push(`<code>${code}</code>`) - 1;
    return `\u0000CODE${idx}\u0000`;
  });
  html = html
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*\n]+)\*/g, '<em>$1</em>')
    .replace(/\u0000CODE(\d+)\u0000/g, (_, idx) => codeTokens[Number(idx)]);
  return html;
}

/* =========================================================================
   EVENT LISTENERS & INITIALIZATION
   ========================================================================= */
document.getElementById('mobileMenuBtn')?.addEventListener('click', () => toggleMobileSidebar());
document.getElementById('searchInput')?.addEventListener('input', e => updateSearch(e.target.value));

document.addEventListener('keydown', e => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    openSearchModal();
    return;
  }

  const modalOpen = document.getElementById('searchModal')?.classList.contains('open');
  if (modalOpen) {
    if (e.key === 'Escape') closeSearchModal();
    else if (e.key === 'ArrowDown') {
      e.preventDefault();
      state.searchSelected = (state.searchSelected + 1) % Math.max(1, state.searchMatches.length);
      renderSearchResults();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      state.searchSelected = (state.searchSelected - 1 + Math.max(1, state.searchMatches.length)) % Math.max(1, state.searchMatches.length);
      renderSearchResults();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      pickSearch(state.searchSelected);
    }
    return;
  }

  if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
  if (state.activeTab === 'learn') {
    if (e.key === 'ArrowRight') { e.preventDefault(); nextStep(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); prevStep(); }
    else if (e.key === ' ') { e.preventDefault(); togglePause(); }
    else if (e.key.toLowerCase() === 'r') { e.preventDefault(); replayLearnStep(); }
  }
});

window.addEventListener('DOMContentLoaded', () => {
  try {
    loadState();
    addLabLog('info', 'AIOps Architecture Lab ready — toggle guardrails, dial load, or inject live faults.');
    switchTab('learn');
    renderCurrentLessonStep();
  } catch (err) {
    console.error('Initialization error:', err);
  }
});
