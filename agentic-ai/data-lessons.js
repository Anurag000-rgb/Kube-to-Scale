/* =========================================================================
   AGENTIC AI & AIOPS ON K8S — CURRICULUM DATA (MODULES 01–03)
   ========================================================================= */

const CAT_STYLES = {
  AIOPS:       { bg: '#D8ECFF', fg: '#1E6091' },
  AGENTIC:     { bg: '#EAE2FF', fg: '#5B21B6' },
  MCP:         { bg: '#FDECC8', fg: '#B45309' },
  'GENAI K8S': { bg: '#D9F2D9', fg: '#2E7D32' },
  'RAG/OPS':   { bg: '#CCF0EA', fg: '#0F766E' },
  GUARDRAIL:   { bg: '#FFDCD9', fg: '#C53030' }
};

const TRACK_LABELS = {
  ALL: 'ALL',
  AIOPS: 'AIOPS',
  AGENTIC: 'AGENTIC',
  MCP: 'MCP',
  GENAI: 'GENAI',
  RAG: 'RAG',
  GUARDRAIL: 'GUARDRAIL'
};

const Z = (x, y, w, h, label, color = '#6B665C') => ({ x, y, w, h, label, color });
const N = (id, x, y, shape, col, label, sub, badge = null, tip = '', offline = false) =>
  ({ id, x, y, shape, col, label, sub, badge, tip, offline });
const E = (from, to, kind = 'tool', opts = {}) => ({ from, to, kind, ...opts });

const MODULES = [
  { id: 'm1', code: '01', title: 'AIOps Foundations & Signals', tracks: ['AIOPS', 'AGENTIC'], color: '#D8ECFF', lessons: ['aiops-signal-pipeline', 'anomaly-predictive-ops'] },
  { id: 'm2', code: '02', title: 'Agentic AI & MCP on K8s',     tracks: ['AGENTIC', 'MCP', 'GUARDRAIL'], color: '#EAE2FF', lessons: ['agent-reconcile-loop', 'mcp-k8s-tools', 'agent-k8s-controllers'] },
  { id: 'm3', code: '03', title: 'Autonomous Remediation',       tracks: ['AIOPS', 'AGENTIC', 'GUARDRAIL'], color: '#D9F2D9', lessons: ['k8s-rca-agent', 'gitops-self-healing'] },
  { id: 'm4', code: '04', title: 'GenAI Inference & GPU Infra',  tracks: ['GENAI'], color: '#FDECC8', lessons: ['gpu-scheduling-dra', 'llm-serving-vllm', 'disaggregated-kv-cache'] },
  { id: 'm5', code: '05', title: 'RAG, Memory & LLMOps',         tracks: ['RAG', 'AIOPS', 'AGENTIC'], color: '#CCF0EA', lessons: ['runbook-rag-memory', 'agent-evals-observability'] },
  { id: 'm6', code: '06', title: 'Guardrails & FinOps Safety',   tracks: ['GUARDRAIL', 'GENAI', 'MCP'], color: '#FFDCD9', lessons: ['agent-rbac-blast-radius', 'ai-gateway-finops'] },
  { id: 'm7', code: '07', title: 'Batch AI, Queuing & Multi-Cluster GPUs', tracks: ['GENAI', 'AIOPS'], color: '#D8ECFF', lessons: ['kueue-volcano-gang-scheduling', 'fluid-model-caching-karmada'] },
  { id: 'm8', code: '08', title: 'KServe, KAITO & AIBrix Inference Platforms', tracks: ['GENAI', 'AGENTIC', 'AIOPS'], color: '#FDECC8', lessons: ['kserve-kaito-aibrix', 'kubeflow-training-posttraining'] },
  { id: 'm9', code: '09', title: 'AI-Native Agents, Workflows & Observability Stack', tracks: ['AGENTIC', 'RAG', 'GUARDRAIL', 'AIOPS'], color: '#EAE2FF', lessons: ['langgraph-temporal-memory', 'nemo-guardrails-sandboxes', 'openlit-deepflow-evals'] }
];

const LESSONS = {
  /* ---------------------- 01. AIOPS FOUNDATIONS ---------------------- */
  'aiops-signal-pipeline': {
    id: 'aiops-signal-pipeline', moduleId: 'm1', tracks: ['AIOPS', 'AGENTIC'],
    title: 'AIOps Signal Pipeline',
    subtitle: 'Turning noisy Kubernetes alerts, OTel traces, and Pod events into a single correlated incident context before an LLM ever sees it.',
    topicDesc: 'Effective AIOps is 80% signal hygiene and 20% LLM reasoning. Before invoking an AI model, deterministic collectors join OpenTelemetry metrics, logs, traces, and Kubernetes Events, collapse cascading alert storms, walk live topology graphs, and scrub PII.',
    duration: '9 min', difficulty: 'Core',
    checklist: [
      'Unify OTel metrics, logs, traces & K8s Events cleanly',
      'Collapse alert storms by 95% via fingerprint deduplication',
      'Enrich alerts with live service-topology dependency graphs',
      'Assemble compact token-efficient incident bundles for AI'
    ],
    steps: [
      {
        short: 'Telemetry Ingest', cat: 'AIOPS',
        title: 'Unified OTel + Kubernetes Event Ingestion',
        body: ['AIOps fails when an LLM only sees a vague alert title. An <strong>OpenTelemetry Collector</strong> DaemonSet streams Prometheus metrics, structured JSON logs, distributed traces, and <strong>Kubernetes Events</strong> (<code>OOMKilled</code>, <code>FailedScheduling</code>) with shared pod & commit metadata.'],
        deepNote: 'Like giving a doctor vital signs, lab results, and medical history in one folder instead of making them guess from a fever alone.',
        tip: 'Always attach `k8s.deployment.name`, `k8s.namespace.name`, and `git.commit.sha` as OTel resource attributes so AIOps correlates code deploys to Pod crashes automatically.',
        metrics: [['SIGNALS', '4 Pillars + K8s'], ['SCHEMA', 'OTel Unified ✓', 'green'], ['INGEST LAG', '1.4 sec'], ['STATE', 'Streaming', 'purple']],
        trace: { title: 'OTEL COLLECTOR STREAM', rows: [['Prometheus', '5xx spike on checkout'], ['Loki / Logs', 'ERROR: conn refused'], ['K8s Events', 'BackOff pod/pay-db-0']], banner: ['4-PILLAR CONTEXT STREAMING ✓', 'purple'] },
        zones: [Z(280, 38, 485, 275, 'UNIFIED AIOPS TELEMETRY PIPELINE', '#5B21B6')],
        nodes: [
          N('k8s', 140, 110, 'stack', 'sky', 'K8s Workloads', 'Metrics + Logs', null, 'Pods emitting OTel telemetry and Kubernetes events.'),
          N('ev', 140, 245, 'cube', 'amber', 'K8s Events', 'Warning: OOM', ['alert', 'amber'], 'API Server event stream capturing scheduling & crash reasons.'),
          N('ot', 435, 175, 'hex', 'lavender', 'OTel Collector', 'Enrich + Tag', ['correlating', 'purple'], 'Joins namespace, pod, node, and Git SHA labels.'),
          N('st', 665, 175, 'cyl', 'sage', 'Signal Store', 'Prom + Tempo', ['indexed', 'green'], 'Queryable observability lake ready for AIOps.')
        ],
        edges: [E('k8s', 'ot', 'tel'), E('ev', 'ot', 'err'), E('ot', 'st', 'ok')]
      },
      {
        short: 'Noise Reduction', cat: 'AIOPS',
        title: 'Deduplication Collapses 84 Alert-Storm Pages Into 1 Incident',
        body: ['When <code>postgres-0</code> goes down, 84 downstream microservices fire alerts simultaneously. Feeding 84 raw alerts to an LLM burns tokens and confuses diagnosis.', 'An <strong>AIOps Correlator</strong> groups alerts by time window, namespace, and fingerprint into <strong>1 Incident</strong>!'],
        deepNote: 'Deterministic grouping happens in milliseconds at $0 inference cost before any AI agent wakes up.',
        tip: 'Deterministic clustering (Alertmanager grouping + topology rules) BEFORE invoking an LLM saves >90% in LLM inference costs and cuts false positives dramatically.',
        metrics: [['RAW ALERTS', '84 Firing 🔥', 'red'], ['GROUPED INCIDENTS', '1 Incident ✓', 'green'], ['NOISE CUT', '-98.8%', 'green'], ['TOKEN SAVED', '94% Less LLM']],
        trace: { title: 'ALERT DEDUPLICATION', rows: [['inbound storm', '84 alerts in 30s'], ['fingerprint', 'shared root: pay-db-0'], ['emitted', '1 Incident -> Agent ✓']], banner: ['84 ALERTS -> 1 CLEAN INCIDENT ✓', 'green'] },
        zones: [Z(275, 38, 490, 275, 'DETERMINISTIC ALERT CORRELATOR', '#2E7D32')],
        nodes: [
          N('st', 140, 175, 'stack', 'coral', 'Alert Storm', '84 noisy pages', ['84 firing', 'red'], 'Cascading timeouts across frontend, cart, and billing.'),
          N('cr', 425, 175, 'shield', 'lavender', 'Correlator', 'Cluster + Dedup', ['-98% noise', 'purple'], 'Groups alerts by trace/service blast radius before LLM.'),
          N('in', 665, 175, 'cube', 'sage', '1 Incident', 'Root: pay-db', ['prioritized', 'green'], 'Single high-signal incident payload.')
        ],
        edges: [E('st', 'cr', 'err', { count: 4 }), E('cr', 'in', 'ok', { count: 1 })]
      },
      {
        short: 'Topology Graph', cat: 'AIOPS',
        title: 'Live Service & Kubernetes Dependency Graph',
        body: ['By combining eBPF/Service Mesh flows with Kubernetes <code>ownerReferences</code> (<code>Ingress -> Service -> Deployment -> Pod -> Node/PVC</code>), AIOps builds a live dependency graph.', 'Traversing upstream immediately isolates <strong>cause</strong> (full PVC on <code>pay-db-0</code>) from <strong>symptoms</strong> (checkout 502s)!'],
        tip: 'Topology-aware RCA is why eBPF tools (Cilium Hubble / Pixie) pair so powerfully with Agentic AIOps.',
        metrics: [['GRAPH ENGINE', 'eBPF + K8s API'], ['SYMPTOM', 'checkout 502'], ['ROOT NODE', 'pay-db-0 PVC', 'red'], ['HOPS TRACED', '4 Layers ✓', 'green']],
        trace: { title: 'TOPOLOGY GRAPH WALK', rows: [['symptom', 'checkout-api (502)'], ['upstream', 'payments -> pay-db-0'], ['root cause', 'PVC 100% full (node-3)']], banner: ['CAUSE ISOLATED FROM SYMPTOMS ✓', 'green'] },
        zones: [Z(65, 42, 690, 265, 'SERVICE & INFRASTRUCTURE DEPENDENCY GRAPH', '#1E6091')],
        nodes: [
          N('fe', 160, 175, 'cube', 'amber', 'Checkout', '502 symptom', ['symptom', 'amber'], 'Failing downstream because DB writes stall.'),
          N('sv', 410, 175, 'cube', 'sky', 'Payments Svc', 'timeout 5s', null, 'Waiting on Postgres primary.'),
          N('db', 660, 175, 'cyl', 'coral', 'pay-db-0', 'PVC 100% Full', ['ROOT CAUSE', 'red'], 'Disk exhaustion halting WAL writes.')
        ],
        edges: [E('fe', 'sv', 'tel'), E('sv', 'db', 'err')]
      },
      {
        short: 'Context Pack', cat: 'AGENTIC',
        title: 'Compacting Evidence Into a Deterministic LLM Context Pack',
        body: ['Before calling an AI Agent, the AIOps pipeline packages ONLY high-signal facts: top 20 error log lines (redacted of PII/secrets), recent Git commit diffs, K8s Events, and topology neighbors—fitting cleanly inside ~3K tokens for fast, accurate reasoning!'],
        code: { title: 'JSON — Compact AIOps Incident Bundle', lang: 'json', body: `{\n  "incident_id": "inc-9042",\n  "root_candidate": "prod/pay-db-0",\n  "recent_deploy": "git sha 8f2a1 (12m ago)",\n  "k8s_events": ["Warning FailedMount: disk 100%"],\n  "pii_redacted": true\n}` },
        tip: 'Never dump 5MB of raw container logs into a prompt! Pre-filter with Drain/log-clustering and scrub JWTs/API keys first.',
        metrics: [['CONTEXT SIZE', '2.8K Tokens ✓', 'green'], ['PII SCRUBBED', '100% Clean ✓', 'green'], ['GIT DIFF', 'Attached'], ['AGENT READY', 'Yes ✓', 'green']],
        trace: { title: 'CONTEXT ASSEMBLY', rows: [['logs clustered', '12,000 -> 14 lines'], ['secrets/PII', 'redacted cleanly ✓'], ['handoff', '-> AIOps ReAct Agent']], banner: ['HIGH-SIGNAL PROMPT PACK READY ✓', 'green'] },
        zones: [Z(75, 42, 675, 265, 'TOKEN-EFFICIENT EVIDENCE HANDOFF', '#2E7D32')],
        nodes: [
          N('gr', 180, 175, 'cyl', 'lavender', 'Topology + Logs', 'clustered facts', null, 'Pre-filtered high-signal telemetry.'),
          N('rd', 415, 175, 'shield', 'teal', 'PII Redactor', 'scrubs tokens', ['sanitized', 'green'], 'Strips Bearer tokens, passwords & emails.'),
          N('ag', 650, 175, 'brain', 'sage', 'AIOps Agent', '2.8K ctx ready', ['triage', 'green'], 'Begins grounded root-cause reasoning.')
        ],
        edges: [E('gr', 'rd', 'tel'), E('rd', 'ag', 'ok')]
      }
    ]
  },

  'anomaly-predictive-ops': {
    id: 'anomaly-predictive-ops', moduleId: 'm1', tracks: ['AIOPS', 'GENAI'],
    title: 'Anomaly & Predictive Ops',
    subtitle: 'Replacing brittle static alert thresholds with seasonal ML baselines, slow memory-leak forecasting, and predictive K8s scaling.',
    topicDesc: 'Static thresholds fire nonstop during normal Monday traffic spikes and miss silent slow-burn leaks. Combining lightweight CPU time-series ML with PromQL predict_linear() prevents OOMKilled outages and pre-warms heavy GPU Pods ahead of surges.',
    duration: '8 min', difficulty: 'Core',
    checklist: [
      'Replace static CPU thresholds with seasonal ML baselines',
      'Forecast OOM & disk exhaustion hours before outages',
      'Trigger predictive Pod & GPU scaling ahead of traffic',
      'Combine fast statistical ML with GenAI explanation'
    ],
    steps: [
      {
        short: 'Static vs ML', cat: 'AIOPS',
        title: 'Dynamic Seasonal Baselines Eliminate Alert Fatigue',
        body: ['A static rule like <code>CPU > 80%</code> pages every Monday at 9 AM (normal login rush) yet misses a silent 40% drop in checkout traffic at 2 PM!', 'Lightweight time-series ML learns weekly/daily seasonality bands and fires ONLY on genuine statistical anomalies.'],
        tip: 'Use cheap statistical models (EWMA, Holt-Winters, Isolation Forest) for continuous 24/7 anomaly detection—save expensive LLMs for reasoning AFTER an anomaly fires!',
        metrics: [['FALSE PAGES', '-82% Fewer ✓', 'green'], ['MODEL COST', 'CPU Only ($0 GPU)'], ['SEASONALITY', 'Daily + Weekly'], ['DETECT', '24/7 Stream']],
        trace: { title: 'SEASONAL BASELINE', rows: [['Mon 9AM 82% CPU', 'within normal band ✓'], ['Tue 2PM -40% RPS', 'ANOMALY (3.8 sigma) ⚠'], ['action', 'wake AIOps Agent']], banner: ['TRUE ANOMALY ISOLATED ✓', 'green'] },
        zones: [Z(75, 42, 675, 265, 'STATISTICAL ML + GENAI TWO-TIER ARCHITECTURE', '#1E6091')],
        nodes: [
          N('pr', 180, 175, 'cyl', 'sky', 'Prometheus', '15s metrics', null, 'Time-series metrics stream.'),
          N('ml', 420, 175, 'cube', 'teal', 'Anomaly ML', '3.8σ detector', ['fast CPU ML', 'green'], 'Zero-LLM continuous seasonal baseline engine.'),
          N('ag', 655, 175, 'brain', 'lavender', 'GenAI Triage', 'woken on 3.8σ', ['reasoning', 'purple'], 'Invoked only when real anomalies occur.')
        ],
        edges: [E('pr', 'ml', 'tel'), E('ml', 'ag', 'tool')]
      },
      {
        short: 'Leak Forecast', cat: 'AIOPS',
        title: 'Predicting OOMKilled & PVC Disk Full 4 Hours Early',
        body: ['Instead of waiting for <code>Exit Code 137</code> at 3 AM, PromQL linear regression (<code>predict_linear()</code>) and ML slope trackers detect slow Go/Java heap leaks and growing PVC usage hours ahead—opening a daytime ticket or proactive graceful restart!'],
        code: { title: 'PromQL — 4-Hour PVC Exhaustion Forecast', lang: 'promql', body: `predict_linear(\n  kubelet_volume_stats_available_bytes{namespace="prod"}[6h],\n  4 * 3600\n) < 0` },
        tip: '`predict_linear()` works out of the box in Prometheus with zero extra infrastructure—always pair it with a 6h+ lookback window to avoid short-spike false alarms.',
        metrics: [['LEAD TIME', '4 Hours Early', 'green'], ['OUTAGE RISK', 'Prevented ✓', 'green'], ['TARGET', 'RAM + PVC'], ['MODE', 'Proactive Ops']],
        trace: { title: 'PREDICTIVE FORECAST', rows: [['pod/api-7c', '+18 MiB/hr leak slope'], ['predicted OOM', 'in 3h 40m ⚠'], ['action', 'PR + heap pprof capture']], banner: ['OOM PREVENTED 4 HOURS EARLY ✓', 'green'] },
        zones: [Z(280, 38, 485, 275, 'PROACTIVE FAILURE PREVENTION', '#2E7D32')],
        nodes: [
          N('pd', 145, 175, 'stack', 'amber', 'Leaky Pod', '+18MiB/hr', ['drift', 'amber'], 'Slow memory leak creeping toward 2Gi limit.'),
          N('fc', 425, 175, 'cube', 'teal', 'Forecast Engine', 'predict_linear', ['T-4h warn', 'purple'], 'Captures pprof heap dump before crash.'),
          N('pr', 665, 175, 'shield', 'sage', 'Safe Action', 'Ticket + Dump', ['0 downtime', 'green'], 'Engineers fix leak during business hours.')
        ],
        edges: [E('pd', 'fc', 'tel'), E('fc', 'pr', 'ok')]
      },
      {
        short: 'Predictive Scale', cat: 'GENAI K8S',
        title: 'Predictive Scaling Pre-Warms Pods & GPUs Before Spikes',
        body: ['Reactive HPA waits for CPU/latency to spike—too slow when loading a 14GB LLM weights image takes 90 seconds!', 'Predictive scalers (KEDA Predictive / ML Cron forecasts) pre-warm Pods and Karpenter nodes <strong>10 minutes before</strong> predictable traffic waves hit!'],
        deepNote: 'Reactive scaling fixes congestion after users already feel it; predictive scaling opens extra lanes before the tour bus arrives.',
        tip: 'Combine Predictive Scaling (proactive floor) with reactive HPA/KEDA (handles unexpected viral spikes) for zero cold-start latency.',
        metrics: [['COLD START', '0 ms (Pre-Warm)', 'green'], ['LEAD WINDOW', 'T-10 min'], ['GPU READY', 'Loaded ✓', 'green'], ['P99 SPIKE', 'Eliminated ✓', 'green']],
        trace: { title: 'PREDICTIVE PRE-WARM', rows: [['forecast', '09:00 UTC +4x traffic'], ['08:50 UTC', 'KEDA floor 2 -> 6 Pods'], ['09:00 UTC', '0 cold starts · 38ms p99']], banner: ['PRE-WARMED AHEAD OF SURGE ✓', 'green'] },
        zones: [Z(75, 42, 675, 265, 'PREDICTIVE KEDA + KARPENTER PRE-WARMING', '#2E7D32')],
        nodes: [
          N('fc', 180, 175, 'cube', 'lavender', 'Traffic Forecast', '09:00 +4x', ['T-10m', 'purple'], 'Predicts recurring morning/campaign surge.'),
          N('kd', 420, 175, 'cube', 'amber', 'KEDA Scaler', 'minReplicas: 6', ['pre-warm', 'amber'], 'Raises minimum replica floor ahead of spike.'),
          N('gp', 655, 175, 'gpu', 'sage', 'Warm Pods/GPU', 'weights loaded', ['0ms wait', 'green'], 'Ready to serve peak traffic immediately.')
        ],
        edges: [E('fc', 'kd', 'tel'), E('kd', 'gp', 'ok')]
      },
      {
        short: 'Auto-Triage', cat: 'AGENTIC',
        title: 'Anomaly-to-Agent Handoff With Auto-Captured Artifacts',
        body: ['The moment an anomaly triggers, automation grabs ephemeral evidence (last Pod logs before restart, eBPF flamegraph, recent ArgoCD sync) and hands it to your <strong>AIOps Agent</strong>—ensuring vital debugging clues aren’t lost when Kubernetes recycles Pods!'],
        tip: 'Always capture `kubectl logs --previous` automatically on CrashLoop alerts before kubelet garbage-collects dead container logs.',
        metrics: [['ARTIFACTS', 'Logs + pprof'], ['CAPTURE TIME', '< 3 sec ✓', 'green'], ['EVIDENCE LOSS', '0% ✓', 'green'], ['HANDOFF', 'Agent Ready']],
        trace: { title: 'ARTIFACT CAPTURE', rows: [['trigger', 'latency 3.8σ anomaly'], ['captured', '--previous logs + diff'], ['dispatched', '-> ReAct Triage Agent']], banner: ['EPHEMERAL EVIDENCE PRESERVED ✓', 'green'] },
        zones: [Z(75, 42, 675, 265, 'AUTOMATED EVIDENCE SNAPSHOTTING', '#5B21B6')],
        nodes: [
          N('an', 180, 175, 'shield', 'coral', 'Anomaly Event', 'p99 spike', ['firing', 'red'], 'Verified statistical deviation.'),
          N('sn', 420, 175, 'cube', 'sky', 'Evidence Bot', 'logs + diffs', ['snapshot', 'blue'], 'Captures ephemeral pod state before restart.'),
          N('ag', 655, 175, 'brain', 'lavender', 'AIOps Agent', 'starts ReAct', ['grounded', 'purple'], 'Investigates with complete evidence.')
        ],
        edges: [E('an', 'sn', 'err'), E('sn', 'ag', 'tel')]
      }
    ]
  },

  /* ---------------------- 02. AGENTIC AI & MCP ON K8S ---------------------- */
  'agent-reconcile-loop': {
    id: 'agent-reconcile-loop', moduleId: 'm2', tracks: ['AGENTIC', 'GUARDRAIL'],
    title: 'Agentic ReAct & OODA Loop',
    subtitle: 'How an Agentic AIOps controller combines Kubernetes’ control loop with LLM Reason -> Act -> Observe iterations and human approval.',
    topicDesc: 'Unlike a single-shot prompt, an Agentic ReAct loop reasons step-by-step, calls scoped Kubernetes inspection tools, verifies observations against live state, and gates production fixes behind Human-in-the-Loop approval.',
    duration: '10 min', difficulty: 'Intermediate',
    checklist: [
      'Map the Agentic ReAct loop onto Kubernetes OODA ops',
      'Constrain multi-step reasoning with step & token budgets',
      'Execute read-only diagnostic tool calls iteratively',
      'Require Human-in-the-Loop approval for mutating fixes'
    ],
    steps: [
      {
        short: 'Observe Trigger', cat: 'AGENTIC',
        title: '1. Observe: Event-Driven Wake-Up (Zero Idle Token Burn)',
        body: ['Just like a Kubernetes Controller, an <strong>AIOps Agent</strong> stays asleep at 0 tokens/sec until woken by a high-signal Alert, Webhook, or Slack mention (<code>@sre-bot why is checkout 503?</code>).', 'It initializes a bounded <code>AgentRun</code> state with a strict cap (e.g., max <code>8 tool steps</code>, max <code>$0.25</code> token budget).'],
        tip: 'Model every agent investigation as a Kubernetes Custom Resource (`AgentInvestigation`) so retries, audit logs, and timeouts are natively observable!',
        metrics: [['IDLE COST', '$0.00 / hr ✓', 'green'], ['MAX STEPS', '8 Tool Hops'], ['BUDGET CAP', '$0.25 / Run'], ['STATE', 'Observing', 'purple']],
        trace: { title: 'AGENT RUN INIT', rows: [['trigger', 'Alert: Checkout5xxHigh'], ['run budget', 'max 8 steps · 90s TTL'], ['phase', '1. OBSERVE -> REASON']], banner: ['BOUNDED AGENT RUN STARTED ✓', 'purple'] },
        zones: [Z(275, 38, 490, 275, 'BOUNDED AGENT EXECUTION SANDBOX', '#5B21B6')],
        nodes: [
          N('al', 140, 175, 'stack', 'coral', 'PagerDuty / Alert', 'Checkout 503', ['incident', 'red'], 'Wakes agent cleanly on verified incident.'),
          N('ag', 435, 175, 'brain', 'lavender', 'AIOps Agent', 'ReAct Engine', ['step 1/8', 'purple'], 'Plans investigation using bounded budget.'),
          N('st', 665, 175, 'cyl', 'sky', 'Run State', 'TTL 90s', ['tracked', 'blue'], 'Checkpoints every thought & tool output.')
        ],
        edges: [E('al', 'ag', 'err'), E('ag', 'st', 'tel')]
      },
      {
        short: 'Reason & Plan', cat: 'AGENTIC',
        title: '2. Reason: Hypothesis-Driven Investigation Plan',
        body: ['Instead of randomly dumping cluster state, the LLM forms a crisp hypothesis: <em>"Checkout returns 503 -> check EndpointSlices -> inspect Pod readiness & recent Deployments."</em>', 'It selects specific read-only tools via structured function calling rather than generating arbitrary bash strings!'],
        tip: 'Use structured tool schemas (JSON Schema) instead of raw shell `bash -c` execution—it eliminates command-injection bugs and makes audit logs crystal clear.',
        metrics: [['HYPOTHESIS', '503 -> Endpoints'], ['TOOL CHOICE', 'Structured JSON', 'green'], ['RAW SHELL', 'Disabled ✓', 'green'], ['STEP', '2 / 8']],
        trace: { title: 'LLM THOUGHT TRACE', rows: [['thought', '503 implies 0 endpoints'], ['call #1', 'k8s_get_endpointslices'], ['call #2', 'k8s_get_pod_events']], banner: ['HYPOTHESIS & PLAN GENERATED ✓', 'amber'] },
        zones: [Z(75, 42, 675, 265, 'HYPOTHESIS-DRIVEN TOOL PLANNING', '#B45309')],
        nodes: [
          N('ag', 180, 175, 'brain', 'lavender', 'AIOps Agent', 'LLM Planner', ['reasoning', 'purple'], 'Decides minimal diagnostic queries needed.'),
          N('t1', 435, 108, 'cube', 'amber', 'Tool: Slices', 'read-only', ['JSON call', 'amber'], 'Checks Service EndpointSlices.'),
          N('t2', 435, 245, 'cube', 'amber', 'Tool: Events', 'read-only', ['JSON call', 'amber'], 'Checks Warning events on checkout Pods.'),
          N('k8', 665, 175, 'hex', 'sky', 'K8s API', 'Scoped RO', null, 'Returns ground-truth cluster data.')
        ],
        edges: [E('ag', 't1', 'tool'), E('ag', 't2', 'tool'), E('t1', 'k8', 'tool'), E('t2', 'k8', 'tool')]
      },
      {
        short: 'Tool & Observe', cat: 'AGENTIC',
        title: '3. Act & Observe: Grounding Every Claim in Live Telemetry',
        body: ['The read-only tool returns real cluster truth: <code>EndpointSlice has 0 Ready IPs</code> because <code>readinessProbe /healthz</code> fails after commit <code>9e4b1</code> changed port <code>8080 -> 8081</code>!', 'The Agent observes this exact mismatch and stops looping—total investigation time: <strong>11 seconds</strong>!'],
        tip: 'Prompt your AIOps agent with a strict rule: "Every root-cause claim MUST cite an exact tool output (event, metric, or commit SHA); if uncertain, say Unknown."',
        metrics: [['TOOL HOPS', '3 / 8 Used ✓', 'green'], ['RCA TIME', '11 sec ✓', 'green'], ['CONFIDENCE', '98% Cited', 'green'], ['HALLUCINATION', '0% Grounded']],
        trace: { title: 'GROUNDED OBSERVATION', rows: [['EndpointSlice', '0 Ready IPs found'], ['Event', 'Probe :8080 conn refused'], ['Git diff 9e4b1', 'app moved to :8081 ✓']], banner: ['ROOT CAUSE PROVEN IN 11 SEC ✓', 'green'] },
        zones: [Z(280, 38, 485, 275, 'GROUNDED EVIDENCE LOOP', '#2E7D32')],
        nodes: [
          N('k8', 145, 175, 'hex', 'sky', 'K8s + Git API', 'real evidence', null, 'Provides indisputable runtime & commit facts.'),
          N('ag', 435, 175, 'brain', 'sage', 'AIOps Agent', 'Synthesizes RCA', ['3/8 hops', 'green'], 'Connects probe failure directly to commit 9e4b1.'),
          N('rp', 665, 175, 'stack', 'teal', 'Cited RCA', 'Port 8080!=8081', ['verified', 'green'], 'Evidence-backed report with exact fix.')
        ],
        edges: [E('k8', 'ag', 'tel', { count: 3 }), E('ag', 'rp', 'ok')]
      },
      {
        short: 'HITL Gate', cat: 'GUARDRAIL',
        title: '4. Human-in-the-Loop (HITL) Approval Before Prod Mutation',
        body: ['The Agent posts the cited RCA + exact Git PR diff to Slack with <strong>[Approve PR]</strong> and <strong>[Reject]</strong> buttons.', 'An on-call SRE verifies the 2-line fix in 15 seconds and approves—merging via GitOps with full human accountability!'],
        deepNote: 'Humans review a 2-line pull request 10x faster than hunting through 12 dashboards from scratch.',
        tip: 'HITL gives you 90% of the MTTR speedup with 0% autonomous-outage risk.',
        metrics: [['MTTR', '45 sec (vs 28m)', 'green'], ['APPROVAL', 'SRE Signed ✓', 'green'], ['MUTATION', 'GitOps PR Only'], ['SAFETY', 'High ✓', 'green']],
        trace: { title: 'HITL HANDOFF', rows: [['Slack Card', 'RCA + PR #812 diff'], ['SRE On-Call', 'clicked [Approve] ✓'], ['ArgoCD', 'synced :8081 -> Healthy']], banner: ['HUMAN-VERIFIED REMEDIATION ✓', 'green'] },
        zones: [Z(75, 42, 675, 265, 'HUMAN-IN-THE-LOOP APPROVAL GATE', '#2E7D32')],
        nodes: [
          N('ag', 180, 175, 'brain', 'lavender', 'AIOps Agent', 'Drafts PR #812', null, 'Proposes minimal fix without touching prod directly.'),
          N('sl', 420, 175, 'shield', 'amber', 'SRE Approval', 'Slack / GitHub', ['✓ approved', 'green'], 'Human verifies diff before merge.'),
          N('cd', 655, 175, 'cube', 'sage', 'ArgoCD Sync', 'Pods Ready ✓', ['healed', 'green'], 'Reconciles cluster cleanly from Git.')
        ],
        edges: [E('ag', 'sl', 'tool'), E('sl', 'cd', 'ok')]
      }
    ]
  },

  'mcp-k8s-tools': {
    id: 'mcp-k8s-tools', moduleId: 'm2', tracks: ['MCP', 'AGENTIC', 'GUARDRAIL'],
    title: 'MCP & Tool-Calling for K8s',
    subtitle: 'Standardizing how AI agents securely inspect Kubernetes, Prometheus, and Git using the Model Context Protocol (MCP).',
    topicDesc: 'The Model Context Protocol (MCP) replaces brittle custom API wrappers with a standard JSON-RPC interface. In production Kubernetes, MCP Servers act as strict RBAC & pagination firewalls between LLMs and cluster APIs.',
    duration: '9 min', difficulty: 'Intermediate',
    checklist: [
      'Connect AI agents to K8s via standardized MCP Servers',
      'Enforce read-only allowlists & RBAC inside MCP Servers',
      'Isolate tool execution in sandboxes with timeouts',
      'Route specialized domains across multi-agent MCP teams'
    ],
    steps: [
      {
        short: 'MCP Bridge', cat: 'MCP',
        title: 'Model Context Protocol (MCP): The USB-C Port for DevOps AI',
        body: ['Previously, every AI bot needed custom glue code for Kubernetes, Prometheus, Loki, and GitHub. <strong>MCP</strong> provides one open protocol (JSON-RPC over stdio / Streamable HTTP) exposing typed <strong>Tools</strong>, <strong>Resources</strong>, and <strong>Prompts</strong> to any LLM client!'],
        tip: 'Run your Kubernetes MCP Server inside the cluster as a hardened Deployment so kubeconfig secrets never leave the cluster boundary.',
        metrics: [['PROTOCOL', 'MCP (JSON-RPC)'], ['TRANSPORT', 'Stream HTTP/TLS'], ['GLUE CODE', '-80% Custom', 'green'], ['REUSE', 'Any LLM Client']],
        trace: { title: 'MCP DISCOVERY', rows: [['tools/list', 'k8s, prom, loki, git'], ['transport', 'mTLS Streamable HTTP'], ['client', 'SRE Agent connected ✓']], banner: ['STANDARDIZED MCP TOOL FABRIC ✓', 'purple'] },
        zones: [Z(275, 36, 490, 278, 'IN-CLUSTER MCP SERVER MESH', '#B45309')],
        nodes: [
          N('ag', 140, 175, 'brain', 'lavender', 'AIOps Agent', 'MCP Host', ['connected', 'purple'], 'Discovers available DevOps tools dynamically via MCP.'),
          N('m1', 440, 102, 'cube', 'sky', 'K8s MCP Svr', 'pods/events/logs', ['RO RBAC', 'green'], 'Exposes typed Kubernetes inspection tools.'),
          N('m2', 440, 248, 'cube', 'teal', 'Prom/Git MCP', 'PromQL + Diffs', ['RO tokens', 'green'], 'Exposes metrics queries and commit history.'),
          N('cl', 670, 175, 'hex', 'sage', 'Cluster APIs', 'K8s + Prom', null, 'Underlying cluster telemetry & state.')
        ],
        edges: [E('ag', 'm1', 'tool'), E('ag', 'm2', 'tool'), E('m1', 'cl', 'tel'), E('m2', 'cl', 'tel')]
      },
      {
        short: 'Scoped Tools', cat: 'MCP',
        title: 'Design Safe MCP Tools: Read-Only, Paginated & Secret-Blocked',
        body: ['Never expose a raw <code>kubectl_exec</code> tool! A production <strong>Kubernetes MCP Server</strong> exposes narrow, typed tools like <code>get_pod_logs(ns, pod, tailLines=100)</code> and binds to a <strong>ClusterRole that explicitly excludes Secrets</strong>!'],
        code: { title: 'JSON — Safe MCP Tool Schema', lang: 'json', body: `{\n  "name": "k8s_get_pod_logs",\n  "inputSchema": {\n    "properties": {\n      "namespace": { "enum": ["prod", "staging"] },\n      "pod": { "type": "string" },\n      "tailLines": { "type": "integer", "maximum": 200 }\n    }\n  }\n}` },
        tip: 'Always cap `tailLines` and byte size inside the MCP Server itself so a verbose app can never blow out your LLM context window!',
        metrics: [['SECRETS RBAC', 'Denied (403) ✓', 'green'], ['LOG CAP', 'Max 200 Lines'], ['WRITE VERBS', '0 Granted ✓', 'green'], ['SAFETY', 'Hardened']],
        trace: { title: 'MCP POLICY CHECK', rows: [['k8s_get_pod_logs', '200 lines -> ALLOW ✓'], ['get_secret(db)', '403 RBAC DENIED ✕'], ['raw kubectl exec', 'not exposed ✓']], banner: ['LEAST-PRIVILEGE MCP TOOLS ✓', 'green'] },
        zones: [Z(280, 38, 485, 275, 'MCP SERVER GUARDRAIL BOUNDARY', '#2E7D32')],
        nodes: [
          N('ag', 145, 175, 'brain', 'lavender', 'Agent Call', 'get_logs / secret', null, 'Requests tool invocations via JSON-RPC.'),
          N('mc', 430, 175, 'shield', 'amber', 'K8s MCP Svr', 'Schema + RBAC', ['enforcing', 'amber'], 'Validates parameters and enforces K8s RBAC.'),
          N('ok', 665, 108, 'stack', 'sage', 'Pod Logs', '200 lines OK', ['allowed', 'green'], 'Safe diagnostic text returned.'),
          N('no', 665, 245, 'cyl', 'coral', 'K8s Secrets', '403 Forbidden', ['blocked', 'red'], 'Secrets completely inaccessible to agent.', true)
        ],
        edges: [E('ag', 'mc', 'tool'), E('mc', 'ok', 'ok'), E('mc', 'no', 'err', { stop: 0.72 })]
      },
      {
        short: 'Sandbox Exec', cat: 'GUARDRAIL',
        title: 'Sandboxed Diagnostic Execution & Per-Call Timeouts',
        body: ['When an agent runs heavier analysis (e.g., parsing a Prometheus query, validating Kustomize YAML, or running a dry-run diff), execute it inside an ephemeral <strong>non-root, network-isolated container/gVisor sandbox</strong> with a 10s timeout.'],
        tip: 'Never let an AI agent execute dynamically generated Python/YAML scripts inside the same Pod holding your Git or Cloud credentials!',
        metrics: [['RUNTIME', 'gVisor Sandbox', 'green'], ['TIMEOUT', '10 sec Hard Cap'], ['EGRESS', 'Denied ✓', 'green'], ['ISOLATION', 'Zero Creds']],
        trace: { title: 'SANDBOX RUN', rows: [['task', 'kustomize build + diff'], ['sandbox', 'gVisor · RO fs · no net'], ['result', 'valid YAML diff (1.2s)']], banner: ['ZERO-TRUST TOOL SANDBOX ✓', 'green'] },
        zones: [Z(285, 38, 480, 275, 'EPHEMERAL GVISOR TOOL SANDBOX', '#C53030')],
        nodes: [
          N('mc', 145, 175, 'cube', 'amber', 'MCP Server', 'dispatches job', null, 'Validates schema before spawning sandbox.'),
          N('sb', 435, 175, 'shield', 'sage', 'gVisor Pod', 'no net · 10s cap', ['isolated', 'green'], 'Runs kustomize/OPA dry-run safely.'),
          N('rs', 670, 175, 'stack', 'sky', 'Clean Output', 'diff verified', null, 'Returns structured output to agent.')
        ],
        edges: [E('mc', 'sb', 'tool'), E('sb', 'rs', 'ok')]
      },
      {
        short: 'Multi-Agent', cat: 'AGENTIC',
        title: 'Supervisor + Specialist Multi-Agent Routing on K8s',
        body: ['A single giant prompt with 60 tools hallucinates tool choices. Instead, a lightweight <strong>Supervisor Agent</strong> delegates to focused specialists—each with only 4–5 MCP tools: a <strong>Network/Cilium Agent</strong>, a <strong>Storage/DB Agent</strong>, and a <strong>GitOps Release Agent</strong>!'],
        tip: 'Keep each specialist agent under 8 tools—tool-selection accuracy drops sharply once a single model sees >15 tool schemas.',
        metrics: [['TOOLS / AGENT', '4-5 Focused ✓', 'green'], ['ACCURACY', '+34% Better', 'green'], ['PARALLEL', 'Yes (Faster)'], ['PATTERN', 'Supervisor']],
        trace: { title: 'MULTI-AGENT ROUTING', rows: [['Supervisor', 'routes 503 + DNS alert'], ['NetPol Agent', 'checks Cilium Hubble ✓'], ['GitOps Agent', 'checks recent Argo sync']], banner: ['FOCUSED SPECIALIST ROUTING ✓', 'purple'] },
        zones: [Z(285, 34, 480, 282, 'SPECIALIST AIOPS AGENT TEAM', '#5B21B6')],
        nodes: [
          N('sp', 145, 175, 'brain', 'lavender', 'Supervisor', 'Router LLM', ['delegating', 'purple'], 'Decomposes incident and synthesizes final RCA.'),
          N('n1', 455, 92, 'cube', 'sky', 'NetPol Agent', 'Hubble + NetPol', null, 'Diagnoses DNS, Services, and CNI drops.'),
          N('n2', 455, 180, 'cube', 'teal', 'DB/PVC Agent', 'Postgres + CSI', null, 'Checks PVCs, slow queries, and WAL lag.'),
          N('n3', 455, 268, 'cube', 'sage', 'GitOps Agent', 'ArgoCD + Git', null, 'Correlates recent commits & rollouts.'),
          N('ok', 680, 175, 'stack', 'sage', 'Unified RCA', 'Merged Truth', ['cited', 'green'], 'Single coherent root cause for on-call.')
        ],
        edges: [E('sp', 'n1', 'tool'), E('sp', 'n2', 'tool'), E('sp', 'n3', 'tool'), E('n1', 'ok', 'ok'), E('n2', 'ok', 'ok'), E('n3', 'ok', 'ok')]
      }
    ]
  },

  'agent-k8s-controllers': {
    id: 'agent-k8s-controllers', moduleId: 'm2', tracks: ['AGENTIC', 'MCP'],
    title: 'K8s-Native Agent Controllers',
    subtitle: 'Running declarative AI agents as Kubernetes Custom Resources (Kagent / AgentRun CRDs) with Informer watches, Lease HA, and Agentgateway.',
    topicDesc: 'Instead of ad-hoc Python cron scripts, Kubernetes-native agent frameworks (like CNCF Kagent & Agentgateway) model Agents, MCP ToolServers, and Investigations as declarative CRDs reconciled by Go/Python operators with native Lease leader election and status conditions.',
    duration: '10 min', difficulty: 'Advanced',
    checklist: [
      'Declare Agents & MCPToolServers as Kubernetes CRDs',
      'Reconcile incidents asynchronously via WorkQueues',
      'Expose multi-agent A2A & MCP traffic via Agentgateway',
      'Guarantee single-active agent runs via Lease HA'
    ],
    steps: [
      {
        short: 'Agent CRD', cat: 'AGENTIC',
        title: 'Declarative Agent & MCPToolServer Custom Resources',
        body: ['In Kubernetes-native agent platforms (e.g. <strong>Kagent</strong>), you declare an <code>Agent</code> CRD referencing a <code>ModelConfig</code>, system prompt, and <code>ToolServer</code> CRDs in Git—meaning GitOps manages your AI SRE fleet just like any Deployment!'],
        code: { title: 'YAML — Declarative K8s Agent CRD', lang: 'yaml', body: `apiVersion: kagent.dev/v1alpha2\nkind: Agent\nmetadata: { name: k8s-rca-specialist, namespace: aiops }\nspec:\n  modelConfig: flash-gateway\n  tools:\n    - type: McpServer\n      mcpServer: { name: k8s-readonly-mcp }\n  maxSteps: 8` },
        tip: 'Managing Agents as CRDs means every prompt edit, model swap, or tool addition goes through Git PR review and ArgoCD sync!',
        metrics: [['API', 'Agent CRD'], ['GITOPS', 'Declarative ✓', 'green'], ['TOOLS', 'MCPToolServer'], ['BUDGET', 'maxSteps: 8']],
        trace: { title: 'CRD RECONCILE', rows: [['Agent CR', 'k8s-rca-specialist'], ['ModelConfig', 'flash-gateway Ready ✓'], ['McpServer', '12 RO tools bound']], banner: ['DECLARATIVE AGENT RECONCILED ✓', 'green'] },
        zones: [Z(75, 42, 675, 265, 'KUBERNETES-NATIVE AGENT CONTROL PLANE', '#5B21B6')],
        nodes: [
          N('gt', 175, 175, 'cyl', 'sky', 'GitOps / CRs', 'Agent + Tool CR', null, 'Declarative agent definitions stored in etcd.'),
          N('op', 420, 175, 'hex', 'lavender', 'Agent Operator', 'Reconcile()', ['watching', 'purple'], 'Links ModelConfig, MCP servers & RBAC.'),
          N('pd', 655, 175, 'brain', 'sage', 'Agent Runtime', 'Pods Ready ✓', ['active', 'green'], 'Serves A2A & incident investigations.')
        ],
        edges: [E('gt', 'op', 'tel'), E('op', 'pd', 'ok')]
      },
      {
        short: 'WorkQueue Jobs', cat: 'AIOPS',
        title: 'Event-Driven Incident WorkQueue & Idempotent Status',
        body: ['When Alertmanager fires a webhook, an <code>IncidentInvestigation</code> CR is created. The controller enqueues it into a rate-limited <strong>WorkQueue</strong>, writes intermediate findings to <code>.status.conditions</code>, and deduplicates repeat alerts on the same incident key!'],
        tip: 'Always store the `fingerprint` as the CR name or label so duplicate alert webhooks hit 409 Conflict instead of spawning duplicate LLM runs.',
        metrics: [['QUEUE', 'WorkQueue Dedup', 'green'], ['STATUS', '/status Subres'], ['DUPLICATES', '0 Extra Runs ✓', 'green'], ['OBSERVABLE', 'kubectl get inv']],
        trace: { title: 'INVESTIGATION QUEUE', rows: [['cr/inc-9042', 'enqueued (1 worker)'], ['status', 'Phase=Investigating (3/8)'], ['duplicate', 'coalesced by key ✓']], banner: ['IDEMPOTENT AGENT QUEUE ✓', 'green'] },
        zones: [Z(280, 38, 485, 275, 'CONTROLLER WORKQUEUE + /STATUS', '#1E6091')],
        nodes: [
          N('al', 140, 175, 'stack', 'amber', 'Alert Webhook', 'creates CR', ['dedup key', 'amber'], 'Creates deterministic IncidentInvestigation CR.'),
          N('wq', 435, 175, 'cube', 'sky', 'WorkQueue', 'Coalesce + Cap', ['idempotent', 'blue'], 'Deduplicates retries & enforces concurrency.'),
          N('ag', 670, 175, 'brain', 'sage', 'Worker Pool', 'writes /status', ['tracked ✓', 'green'], 'Updates CR status cleanly without re-triggering.')
        ],
        edges: [E('al', 'wq', 'tool'), E('wq', 'ag', 'ok')]
      },
      {
        short: 'Agentgateway', cat: 'MCP',
        title: 'Agentgateway: Unified Policy Proxy for MCP & A2A Traffic',
        body: ['As agent fleets grow, point-to-point secrets become messy. An <strong>Agentgateway</strong> sits in front of MCP servers and Agent-to-Agent (A2A) endpoints—handling mTLS identity, JWT/OAuth token exchange, per-tool RBAC, and OTel audit logging in one data plane!'],
        tip: 'Think of Agentgateway as Envoy/Ingress purpose-built for stateful MCP JSON-RPC streams and A2A agent handshakes.',
        metrics: [['DATA PLANE', 'Agentgateway'], ['AUTH', 'mTLS + OAuth2', 'green'], ['PROTOCOLS', 'MCP + A2A ✓', 'green'], ['AUDIT', 'OTel Spans']],
        trace: { title: 'AGENTGATEWAY PROXY', rows: [['caller', 'spiffe://aiops/triage'], ['policy', 'allow k8s-ro-mcp ✓'], ['audit', 'logged trace_id=7f19']], banner: ['ZERO-TRUST MCP & A2A GATEWAY ✓', 'purple'] },
        zones: [Z(280, 38, 485, 275, 'AGENTGATEWAY DATA PLANE', '#B45309')],
        nodes: [
          N('a1', 145, 175, 'brain', 'lavender', 'Triage Agent', 'SPIFFE ID', null, 'Authenticated agent workload.'),
          N('ag', 430, 175, 'shield', 'amber', 'Agentgateway', 'MCP + A2A AuthZ', ['mTLS + RBAC', 'amber'], 'Enforces tool-level ACLs & token limits.'),
          N('m1', 665, 108, 'cube', 'sky', 'K8s MCP', 'RO Tools', null, 'Cluster diagnostic server.'),
          N('a2', 665, 245, 'brain', 'sage', 'GitOps Agent', 'A2A Handoff', ['verified', 'green'], 'Specialist remediation agent.')
        ],
        edges: [E('a1', 'ag', 'tool'), E('ag', 'm1', 'ok'), E('ag', 'a2', 'ok')]
      },
      {
        short: 'Lease Failover', cat: 'GUARDRAIL',
        title: 'HA Leader Election Prevents Split-Brain Auto-Remediation',
        body: ['If you run 2 replicas of an active AIOps remediation controller without coordination, both replicas could open duplicate PRs or restart the same Pod!', 'Enable standard <code>coordination.k8s.io/v1</code> <strong>Lease</strong> leader election so one replica holds the lock and standby fails over in ~15s on crash.'],
        tip: 'Pair Lease HA with `PodDisruptionBudget: minAvailable: 1` so cluster upgrades never take down your on-call AIOps controller.',
        metrics: [['REPLICAS', '2x Active/Stdby'], ['LOCK', 'K8s Lease ✓', 'green'], ['SPLIT-BRAIN', '0% Possible ✓', 'green'], ['FAILOVER', '~15 sec']],
        trace: { title: 'AGENT LEASE HA', rows: [['Pod-0', 'OOMKilled -> Lease expired'], ['Pod-1', 'CAS acquired Lease ✓'], ['Outcome', '0 duplicate PRs/actions']], banner: ['HIGH-AVAILABILITY AGENT CONTROLLER ✓', 'green'] },
        zones: [Z(75, 42, 675, 265, 'LEASE-COORDINATED AGENT HA', '#2E7D32')],
        nodes: [
          N('p0', 175, 110, 'brain', 'coral', 'Agent Pod-0', 'OOMKilled', ['lost lease', 'red'], 'Former leader crashed mid-shift.', true),
          N('ls', 420, 175, 'cyl', 'lavender', 'K8s Lease', 'aiops-lock', ['CAS 15s', 'purple'], 'Single source of truth for active controller.'),
          N('p1', 175, 245, 'brain', 'sage', 'Agent Pod-1', 'Promoted ✓', ['active', 'green'], 'Standby takes over cleanly without split-brain.'),
          N('cl', 660, 175, 'hex', 'sky', 'Cluster Ops', 'Single Writer', ['safe ✓', 'green'], 'Exactly one controller reconciles incidents.')
        ],
        edges: [E('p0', 'ls', 'err', { stop: 0.65 }), E('p1', 'ls', 'ok'), E('ls', 'cl', 'ok')]
      }
    ]
  },

  /* ---------------------- 03. AUTONOMOUS REMEDIATION ---------------------- */
  'k8s-rca-agent': {
    id: 'k8s-rca-agent', moduleId: 'm3', tracks: ['AIOPS', 'AGENTIC'],
    title: 'Autonomous RCA (K8sGPT / Holmes)',
    subtitle: 'How open-source Kubernetes AIOps analyzers (K8sGPT, HolmesGPT) combine deterministic analyzers with LLMs for rapid root-cause triage.',
    topicDesc: 'Production Kubernetes RCA tools pair fast deterministic structural scanners (catching broken selectors, Pending PVCs, OOMKilled Pods in <100ms for $0) with multi-source investigative agents that correlate crashes to Git/ArgoCD commits and post evidence-cited briefings.',
    duration: '9 min', difficulty: 'Intermediate',
    checklist: [
      'Run fast deterministic K8s analyzers before calling an LLM',
      'Correlate Pod crashes with recent Git commits & Helm diffs',
      'Produce evidence-cited RCA reports in seconds',
      'Deliver actionable triage directly into Slack/PagerDuty'
    ],
    steps: [
      {
        short: 'Deterministic Scan', cat: 'AIOPS',
        title: 'Step 1: Deterministic Analyzers (K8sGPT Style) Filter First',
        body: ['Tools like <strong>K8sGPT</strong> run fast, zero-cost Go analyzers across your cluster first—checking broken Service selectors, ImagePullBackOff, Pending PVCs, and OOMKilled containers—and send ONLY structured fault objects (anonymized!) to the LLM for explanation.'],
        tip: 'Never pay an LLM to list healthy Pods! Deterministic Go/OPA rules find 90% of structural Kubernetes faults in < 100ms for $0.',
        metrics: [['SCANNER', 'Go Analyzers'], ['COST', '$0 Pre-Filter', 'green'], ['ANONYMIZED', 'Pod/NS Masked'], ['DETECTED', 'OOM Exit 137', 'red']],
        trace: { title: 'K8SGPT ANALYZER', rows: [['scanned', '412 Pods (80ms)'], ['fault #1', 'prod/worker OOMKilled'], ['anonymizer', 'masked IPs -> LLM ✓']], banner: ['STRUCTURED FAULT EXTRACTED ✓', 'amber'] },
        zones: [Z(75, 42, 675, 265, 'DETERMINISTIC PRE-ANALYSIS PIPELINE', '#1E6091')],
        nodes: [
          N('cl', 180, 175, 'stack', 'coral', '412 Pods', '1 OOMKilled', ['1 fault', 'red'], 'Live Kubernetes cluster workloads.'),
          N('an', 420, 175, 'cube', 'sky', 'Go Analyzers', '80ms · $0 LLM', ['filtered', 'blue'], 'Deterministic checks extract only broken resources.'),
          N('ll', 655, 175, 'brain', 'lavender', 'LLM Explainer', 'anonymized', ['explaining', 'purple'], 'Generates human-readable remediation steps.')
        ],
        edges: [E('cl', 'an', 'tel'), E('an', 'll', 'tool')]
      },
      {
        short: 'Change Correlation', cat: 'AGENTIC',
        title: 'Step 2: Correlate Runtime Crash With Recent Git/Argo Changes',
        body: ['Most production outages start within 15 minutes of a change! An investigative agent like <strong>HolmesGPT</strong> automatically queries ArgoCD sync history and recent Git diffs alongside Pod logs—spotting that PR #412 bumped cache size above the <code>512Mi</code> Pod memory limit!'],
        tip: 'Giving your RCA agent read-only access to Git/ArgoCD history is the #1 multiplier for accurate root-cause identification.',
        metrics: [['TIME WINDOW', 'Last 15 min'], ['MATCHED PR', 'PR #412 (98%)', 'amber'], ['EXACT CAUSE', 'Cache > 512Mi'], ['SPEED', '9 sec ✓', 'green']],
        trace: { title: 'CHANGE CORRELATION', rows: [['Pod crash', 'Exit 137 @ 14:12 UTC'], ['ArgoCD sync', 'PR #412 @ 14:04 UTC'], ['Diff match', 'CACHE_MB: 256 -> 600!']], banner: ['EXACT REGRESSION COMMIT FOUND ✓', 'green'] },
        zones: [Z(285, 36, 480, 278, 'MULTI-SOURCE RCA CORRELATION', '#5B21B6')],
        nodes: [
          N('cr', 145, 108, 'stack', 'coral', 'OOM Event', '14:12 · 512Mi', ['Exit 137', 'red'], 'Kernel OOMKilled worker container.'),
          N('gt', 145, 245, 'cyl', 'lavender', 'ArgoCD / Git', '14:04 · PR #412', ['diff', 'purple'], 'Recent manifest change raised cache to 600MB.'),
          N('ag', 450, 175, 'brain', 'sage', 'Holmes Agent', 'Cross-Checks', ['98% match', 'green'], 'Connects timestamp + config diff + OOM log.'),
          N('rc', 670, 175, 'shield', 'sage', 'Root Cause', 'PR #412 Cache', ['proven', 'green'], 'Actionable, verified root cause.')
        ],
        edges: [E('cr', 'ag', 'err'), E('gt', 'ag', 'tel'), E('ag', 'rc', 'ok')]
      },
      {
        short: 'Cited Evidence', cat: 'GUARDRAIL',
        title: 'Step 3: Require Citations & Confidence Scores (No Guessing)',
        body: ['Hallucinated advice during an outage wastes precious minutes. Production RCA templates enforce structured output: <strong>Symptom</strong>, <strong>Cited Evidence</strong> (links to exact PromQL/log lines), <strong>Confidence Score</strong>, and <strong>Ruled-Out Hypotheses</strong>.'],
        tip: 'Asking the model to list "Ruled-Out Hypotheses" (e.g., "Checked Node memory: healthy at 42%") saves on-call SREs from re-checking the same dashboards!',
        metrics: [['CITATIONS', '3 Live Links ✓', 'green'], ['RULED OUT', 'Node / DNS OK'], ['CONFIDENCE', 'High (0.96)', 'green'], ['TRUST', 'Verifiable ✓', 'green']],
        trace: { title: 'STRUCTURED RCA CARD', rows: [['Evidence 1', 'Pod mem: 512/512 MiB'], ['Evidence 2', 'PR #412 CACHE_MB=600'], ['Ruled out', 'Node RAM OK (42%) ✓']], banner: ['CITED & AUDITABLE RCA REPORT ✓', 'green'] },
        zones: [Z(75, 42, 675, 265, 'EVIDENCE-GROUNDED RCA SYNTHESIS', '#2E7D32')],
        nodes: [
          N('ev', 180, 175, 'stack', 'sky', 'Raw Tool Data', 'logs + diffs', null, 'Timestamped tool call outputs.'),
          N('vr', 420, 175, 'shield', 'teal', 'Citation Gate', 'checks links', ['grounded', 'green'], 'Ensures every claim maps to a tool result.'),
          N('cd', 655, 175, 'cube', 'sage', 'RCA Report', 'Score: 0.96', ['ready', 'green'], 'Clean summary ready for Slack/PagerDuty.')
        ],
        edges: [E('ev', 'vr', 'tel'), E('vr', 'cd', 'ok')]
      },
      {
        short: 'Slack Handoff', cat: 'AIOPS',
        title: 'Step 4: Instant Incident-Channel Briefing Before SRE Opens Laptop',
        body: ['By the time the paged engineer opens Slack 45 seconds later, the RCA briefing, Grafana links, and a ready-to-review rollback/resize PR are already waiting—shrinking Mean Time To Detect & Diagnose from 30 minutes to under 2 minutes!'],
        tip: 'Track two real AIOps KPIs: "RCA Thumbs-Up Accuracy %" from on-call SREs and "Time-to-First-Correct-Hypothesis".',
        metrics: [['MTTD / DIAG', '1.5 min ✓', 'green'], ['SRE RATING', '92% Helpful', 'green'], ['NEXT ACTION', '1-Click PR'], ['TOIL CUT', '-70% Triage']],
        trace: { title: 'INCIDENT BRIEFING', rows: [['Slack #inc-412', 'posted in 18 sec ✓'], ['Suggested Fix', 'PR #413 (revert / 1Gi)'], ['SRE Feedback', '👍 Accurate RCA']], banner: ['ON-CALL READY IN 18 SECONDS ✓', 'green'] },
        zones: [Z(75, 42, 675, 265, 'CHATOPS INCIDENT HANDOFF', '#1E6091')],
        nodes: [
          N('ag', 180, 175, 'brain', 'lavender', 'RCA Agent', '18s turnaround', null, 'Completes automated first-responder triage.'),
          N('sl', 420, 175, 'cube', 'sky', 'Slack / PD', 'Rich Briefing', ['notified', 'blue'], 'Delivers cited summary + graphs to #incidents.'),
          N('sr', 655, 175, 'shield', 'sage', 'On-Call SRE', 'Reviews & Acts', ['fast MTTR', 'green'], 'Resolves incident calmly with full context.')
        ],
        edges: [E('ag', 'sl', 'ok'), E('sl', 'sr', 'ok')]
      }
    ]
  },

  'gitops-self-healing': {
    id: 'gitops-self-healing', moduleId: 'm3', tracks: ['AGENTIC', 'GUARDRAIL', 'AIOPS'],
    title: 'Safe GitOps Auto-Remediation',
    subtitle: 'Why AIOps agents should remediate via Git PRs + Policy Gates + ArgoCD—never live imperative kubectl patches in production.',
    topicDesc: 'Imperative kubectl edits from AI bots collide with ArgoCD selfHeal and leave zero review trail. Safe self-healing treats AI agents like junior engineers: open minimal GitOps PRs, validate deterministically with Kyverno/kubeconform, and verify SLIs post-sync.',
    duration: '9 min', difficulty: 'Advanced',
    checklist: [
      'Avoid imperative live kubectl drift from AI agents',
      'Have agents open audited GitOps Pull Requests',
      'Validate AI-generated YAML with CI, Kyverno & CEL gates',
      'Verify post-reconcile SLIs & auto-revert if metrics fail'
    ],
    steps: [
      {
        short: 'No Live Edits', cat: 'GUARDRAIL',
        title: 'Anti-Pattern: Letting AI Agents Run Live kubectl patch',
        body: ['If an AI agent runs <code>kubectl patch deploy/worker</code> directly on prod, two disasters happen: (1) <strong>ArgoCD selfHeal immediately reverts it</strong>, causing an infinite war between GitOps and the AI, and (2) zero peer review or Git audit trail exists!'],
        tip: 'Golden Rule of Agentic AIOps: Treat AI agents like junior engineers—they open Pull Requests, they do NOT SSH into production!',
        metrics: [['LIVE PATCH', 'Anti-Pattern ✕', 'red'], ['ARGOCD WAR', 'Drift Loop ⚠', 'red'], ['AUDIT TRAIL', 'Missing ✕', 'red'], ['FIX', 'GitOps PRs']],
        trace: { title: 'AGENT vs GITOPS WAR', rows: [['AI Agent', 'kubectl patch -> 1Gi'], ['ArgoCD', 'selfHeal reverts -> 512Mi'], ['Outcome', 'infinite loop + no audit']], banner: ['NEVER MUTATE PROD IMPERATIVELY ✕', 'red'] },
        zones: [Z(285, 38, 480, 275, 'IMPERATIVE DRIFT COLLISION', '#C53030')],
        nodes: [
          N('ag', 145, 108, 'brain', 'coral', 'Naive Agent', 'kubectl patch', ['drift!', 'red'], 'Mutates live cluster outside Git.'),
          N('ar', 145, 245, 'cube', 'sky', 'ArgoCD', 'selfHeal: true', ['reverts', 'blue'], 'Overwrites agent change back to Git HEAD.'),
          N('dp', 475, 175, 'stack', 'amber', 'Prod Deploy', 'flapping spec', ['thrashing', 'red'], 'Stuck fighting between Agent and GitOps.')
        ],
        edges: [E('ag', 'dp', 'err'), E('ar', 'dp', 'tel')]
      },
      {
        short: 'Agent Opens PR', cat: 'AGENTIC',
        title: 'Safe Pattern: Agent Opens an Audited GitOps Pull Request',
        body: ['Instead of touching kube-apiserver, the Remediation Agent creates branch <code>aiops/fix-worker-oom-413</code>, patches <code>kustomize/prod/worker.yaml</code> (or reverts bad PR #412), and opens a Pull Request with full RCA evidence in the PR body!'],
        code: { title: 'YAML — Agent-Generated GitOps Patch', lang: 'yaml', body: `# PR #413 opened by aiops-bot (grounded in inc-9042)\nresources:\n  requests: { memory: "768Mi" }\n  limits:   { memory: "1Gi" } # bumped from 512Mi after OOM Exit 137` },
        tip: 'Configure GitHub CODEOWNERS so low-risk bounded PRs (e.g., +25% memory bump) require 1 SRE click while sensitive changes (RBAC/NetPol) require Security review.',
        metrics: [['ACTION', 'Git PR #413 ✓', 'green'], ['DIFF SIZE', '2 Lines YAML'], ['AUDIT', '100% Signed', 'green'], ['DRIFT', 'Zero ✓', 'green']],
        trace: { title: 'GITOPS PR CREATED', rows: [['branch', 'aiops/fix-oom-413'], ['change', 'mem limit 512Mi -> 1Gi'], ['PR body', 'cited PromQL + Event ✓']], banner: ['CLEAN AUDITED PR OPENED ✓', 'green'] },
        zones: [Z(75, 42, 675, 265, 'GITOPS-FIRST REMEDIATION FLOW', '#2E7D32')],
        nodes: [
          N('ag', 180, 175, 'brain', 'lavender', 'Remediation Bot', 'writes patch', ['PR #413', 'purple'], 'Generates minimal declarative YAML fix.'),
          N('gt', 420, 175, 'cyl', 'sky', 'GitOps Repo', 'Pull Request', ['auditable', 'blue'], 'Tracks author, diff, and linked incident.'),
          N('ci', 655, 175, 'shield', 'amber', 'CI + Policy Gate', 'validates PR', ['checking', 'amber'], 'Runs deterministic safety checks before merge.')
        ],
        edges: [E('ag', 'gt', 'tool'), E('gt', 'ci', 'ok')]
      },
      {
        short: 'Policy Gates', cat: 'GUARDRAIL',
        title: 'Deterministic CI & Policy Gates Catch Bad AI YAML',
        body: ['Before any AI-authored PR can merge, deterministic checks run automatically: <code>kubeconform</code> schema check, <strong>Kyverno / OPA</strong> policy tests (blocking root or >4Gi runaway limits), and <strong>ArgoCD dry-run diff</strong>!', 'Even if the LLM hallucinates bad YAML, deterministic gates block it cold.'],
        tip: 'Never rely on an LLM to "double-check" its own YAML security—always enforce hard boundaries with deterministic policy engines (Kyverno, CEL, Conftest).',
        metrics: [['SCHEMA', 'kubeconform ✓', 'green'], ['POLICY', 'Kyverno PASS ✓', 'green'], ['MAX CAP', '<= 2Gi Guard'], ['LLM TRUST', 'Zero Needed ✓', 'green']],
        trace: { title: 'CI SAFETY GATES', rows: [['kubeconform', 'valid K8s schema ✓'], ['Kyverno', 'Restricted PSS PASS ✓'], ['bounds check', '1Gi <= 2Gi cap OK ✓']], banner: ['ALL DETERMINISTIC GATES PASSED ✓', 'green'] },
        zones: [Z(275, 38, 490, 275, 'DETERMINISTIC PR VALIDATION', '#2E7D32')],
        nodes: [
          N('pr', 140, 175, 'stack', 'amber', 'AI PR #413', 'mem -> 1Gi', null, 'Candidate fix authored by AIOps agent.'),
          N('ky', 435, 175, 'shield', 'sage', 'Kyverno + CI', 'Schema + Caps', ['100% PASS', 'green'], 'Hard-coded guardrails AI cannot bypass.'),
          N('mg', 670, 175, 'cyl', 'lavender', 'Merge to main', 'approved ✓', ['merged', 'green'], 'Ready for ArgoCD reconciliation.')
        ],
        edges: [E('pr', 'ky', 'tool'), E('ky', 'mg', 'ok')]
      },
      {
        short: 'Verify & Close', cat: 'AIOPS',
        title: 'Closed-Loop Post-Fix Verification via Prometheus SLIs',
        body: ['ArgoCD syncs the merged fix to production. The AIOps Agent does NOT declare victory yet—it watches <strong>Prometheus &amp; Pod Readiness</strong> for 5 minutes!', 'If restarts drop to 0, it closes the incident; if errors persist, it automatically triggers a Git revert and escalates to a human SRE!'],
        tip: 'Closed-loop verification is what separates true self-healing AIOps from blind fire-and-forget automation.',
        metrics: [['ARGOCD', 'Synced ✓', 'green'], ['RESTARTS (5m)', '0 Crashes ✓', 'green'], ['AUTO-VERIFY', 'SLIs Green ✓', 'green'], ['STATUS', 'Resolved']],
        trace: { title: 'POST-FIX VERIFICATION', rows: [['ArgoCD sync', 'worker Pod 1Gi Ready ✓'], ['5m soak check', '0 OOMs · 0.00% 5xx ✓'], ['incident', 'auto-resolved + logged']], banner: ['CLOSED-LOOP HEALING VERIFIED ✓', 'green'] },
        zones: [Z(70, 42, 690, 265, 'RECONCILE & CLOSED-LOOP VERIFICATION', '#2E7D32')],
        nodes: [
          N('cd', 170, 175, 'cube', 'sage', 'ArgoCD', 'syncs main', ['synced', 'green'], 'Reconciles merged PR cleanly to cluster.'),
          N('pd', 415, 175, 'stack', 'sky', 'Worker Pods', '1Gi · 0 OOM', ['healthy', 'green'], 'Running cleanly without crashes.'),
          N('ag', 660, 175, 'brain', 'lavender', 'Verify Loop', '5m Prom check', ['resolved ✓', 'green'], 'Confirms SLIs recovered and closes incident.')
        ],
        edges: [E('cd', 'pd', 'ok'), E('pd', 'ag', 'tel')]
      }
    ]
  }
};
