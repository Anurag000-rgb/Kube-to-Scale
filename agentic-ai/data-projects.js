/* =========================================================================
   HANDS-ON CAPSTONE PROJECTS (10 PRODUCTION AGENTIC AI & AIOPS BUILDS)
   ========================================================================= */

const PROJECTS = [
  {
    id: 'proj-k8s-mcp',
    title: '1. Hardened Read-Only Kubernetes MCP Server & Triage Bot',
    subtitle: 'Build an in-cluster Model Context Protocol (MCP) server with zero-Secret RBAC, log-size caps, PII scrubbing, and structured tool schemas.',
    roleTag: 'AI Platform Engineer',
    difficulty: 'Starter',
    duration: '60 min',
    tracks: ['MCP', 'GUARDRAIL'],
    stack: ['kind / k3s', 'Python FastMCP', 'K8s RBAC', 'kubectl'],
    prerequisites: ['kind or k3s', 'Python 3.11+', 'kubectl & kubernetes pip pkg'],
    summary: 'Connect any LLM client safely to a local Kubernetes cluster without handing out cluster-admin kubeconfigs. Enforce deterministic RBAC, tailLines limits, and secret redaction right inside the MCP Server.',
    description: [
      'Most beginner AI DevOps tutorials pass a raw admin kubeconfig or `kubectl` shell wrapper directly to an LLM—an immediate security blocker in real companies. This project builds a production-patterned **Model Context Protocol (MCP)** server running inside Kubernetes using `FastMCP` and an isolated `ServiceAccount`.',
      'You will expose narrow, schema-validated inspection tools (`k8s_get_pod_logs`, `k8s_get_events`), enforce hard `200`-line / `16 KB` truncation so verbose apps never blow out LLM context windows, scrub Bearer tokens/passwords via regex, and wrap untrusted log text in `<untrusted_log>` delimiters.'
    ],
    jobImpact: [
      'Proves you know how to bridge LLMs and Kubernetes securely via **MCP JSON-RPC** instead of unsafe shell hacks.',
      'Demonstrates **least-privilege K8s RBAC** (`ClusterRole` excluding `secrets` & `pods/exec`) verified with `kubectl auth can-i`.',
      'Resume bullet: *"Built an in-cluster Kubernetes MCP Server with Read-Only RBAC, 16KB context caps, and automated PII/token redaction."*'
    ],
    relatedLessons: ['mcp-k8s-tools', 'agent-rbac-blast-radius'],
    scene: {
      zones: [Z(65, 42, 690, 265, 'IN-CLUSTER HARDENED MCP BOUNDARY', '#B45309')],
      nodes: [
        N('ag', 175, 175, 'brain', 'lavender', 'MCP Client', 'Claude / Agent', ['JSON-RPC', 'purple'], 'Connects via Streamable HTTP/stdio without raw kubeconfig.'),
        N('mc', 420, 175, 'shield', 'amber', 'K8s MCP Server', 'Cap 200L + Scrub', ['RO RBAC', 'amber'], 'Validates schemas, caps payload bytes, and strips Bearer tokens.'),
        N('k8', 660, 175, 'hex', 'sage', 'K8s API Server', 'Pods & Events ✓', ['0 Secrets', 'green'], 'Dedicated ServiceAccount denies Secrets & pods/exec.')
      ],
      edges: [E('ag', 'mc', 'tool'), E('mc', 'k8', 'ok')]
    },
    milestones: [
      { id: 'm1', title: 'Spin up local kind cluster & deploy a sample CrashLooping Pod', desc: 'Create a reproducible failing Pod (`oom-app`) emitting stress logs so your MCP server has real Warning events and logs to diagnose.', cmd: 'kind create cluster --name aiops-lab && kubectl create ns demo && kubectl run oom-app -n demo --image=polinux/stress -- stress --vm 1 --vm-bytes 256M' },
      { id: 'm2', title: 'Apply least-privilege Read-Only ClusterRole & ServiceAccount (no Secrets, no exec)', desc: 'Bind `aiops:mcp-k8s` to read-only Pods, Logs, Events, and EndpointSlices, then prove Secrets access is denied.', cmd: 'kubectl apply -f rbac-mcp-ro.yaml && kubectl auth can-i get secrets --as=system:serviceaccount:aiops:mcp-k8s' },
      { id: 'm3', title: 'Implement typed MCP tools (k8s_get_events, k8s_get_pod_logs) with 200-line & regex secret caps', desc: 'Run the FastMCP server enforcing strict input bounds, regex credential scrubbing, and `<untrusted_log>` data tags.', cmd: 'python3 mcp_k8s_server.py --namespace demo --max-lines 200' },
      { id: 'm4', title: 'Verify secret leakage & prompt-injection containment with a test harness', desc: 'Simulate a Bearer token and an `IGNORE INSTRUCTIONS` payload inside logs and confirm both are neutralized cleanly.', cmd: 'kubectl logs -n demo oom-app --previous | grep -i "bearer" # verify redacted in MCP output' }
    ],
    files: [
      {
        name: 'rbac-mcp-ro.yaml',
        code: `apiVersion: v1
kind: ServiceAccount
metadata: { name: mcp-k8s, namespace: aiops }
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata: { name: aiops-mcp-readonly }
rules:
  - apiGroups: [""]
    resources: ["pods", "pods/log", "events", "services", "nodes"]
    verbs: ["get", "list", "watch"]
  - apiGroups: ["apps", "discovery.k8s.io"]
    resources: ["deployments", "replicasets", "endpointslices"]
    verbs: ["get", "list", "watch"]
# Explicitly NO secrets, pods/exec, or write verbs!
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRoleBinding
metadata: { name: aiops-mcp-readonly-bind }
subjects:
  - kind: ServiceAccount
    name: mcp-k8s
    namespace: aiops
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: ClusterRole
  name: aiops-mcp-readonly`
      },
      {
        name: 'mcp_k8s_server.py',
        code: `import re
from kubernetes import client, config
from mcp.server.fastmcp import FastMCP

config.load_incluster_config()  # or config.load_kube_config() locally
v1 = client.CoreV1Api()
mcp = FastMCP("k8s-readonly-mcp")

SECRET_RE = re.compile(r"(Bearer\\s+[A-Za-z0-9._-]+|password=\\S+)", re.I)

def scrub(text: str, max_bytes: int = 16384) -> str:
    clean = SECRET_RE.sub("[REDACTED]", text)
    return clean[:max_bytes]

@mcp.tool()
def k8s_get_pod_logs(namespace: str, pod: str, tail_lines: int = 100) -> str:
    """Fetch bounded, secret-scrubbed logs from a Kubernetes Pod."""
    safe_lines = min(max(1, tail_lines), 200)
    raw = v1.read_namespaced_pod_log(name=pod, namespace=namespace, tail_lines=safe_lines)
    return f"<untrusted_log pod=\\"{pod}\\">\\n{scrub(raw)}\\n</untrusted_log>"

@mcp.tool()
def k8s_get_events(namespace: str) -> list[dict]:
    """List recent Warning events in a namespace."""
    evs = v1.list_namespaced_event(namespace=namespace).items
    return [{"reason": e.reason, "msg": scrub(e.message or "", 400)} for e in evs if e.type == "Warning"][:25]`
      }
    ],
    acceptance: [
      '`kubectl auth can-i get secrets --as=system:serviceaccount:aiops:mcp-k8s` returns `no`.',
      'Requesting `tail_lines=5000` is deterministically clamped to `200` lines and `16 KB`.',
      'Fake `Authorization: Bearer eyJ...` strings in Pod logs are replaced with `[REDACTED]` inside `<untrusted_log>` tags.'
    ]
  },

  {
    id: 'proj-otel-rca',
    title: '2. OTel Alert-Storm Correlator & Autonomous RCA Briefing Pipeline',
    subtitle: 'Collapse cascading Prometheus alerts into 1 incident context pack and stream cited root-cause summaries to Slack via K8sGPT / HolmesGPT.',
    roleTag: 'Site Reliability Engineer (AIOps)',
    difficulty: 'Intermediate',
    duration: '90 min',
    tracks: ['AIOPS', 'AGENTIC'],
    stack: ['Prometheus', 'Alertmanager', 'OTel Collector', 'HolmesGPT'],
    prerequisites: ['kind / EKS', 'Helm v3', 'Slack Webhook or local webhook sink'],
    summary: 'Eliminate alert fatigue and high token bills by deduplicating cascading alerts with Alertmanager group_by + topology context before invoking an RCA agent.',
    description: [
      'When a database PVC fills up in production, 40+ downstream microservices fire alerts simultaneously. Sending every alert straight to an LLM burns token budget and floods Slack with contradictory guesses.',
      'In this project, you assemble a two-tier AIOps pipeline: first, **Alertmanager `group_by`** and an **OpenTelemetry Collector** (`k8sattributes`) enrich and collapse the storm into a single compact incident bundle; second, **HolmesGPT** inspects live metrics, logs, and recent revisions to deliver one cited Slack briefing in under 20 seconds.'
    ],
    jobImpact: [
      'Directly addresses the #1 enterprise AIOps challenge: **alert-storm noise reduction** before LLM invocation.',
      'Showcases hands-on mastery of **Prometheus Alertmanager**, **OpenTelemetry Collector processors**, and **HolmesGPT / K8sGPT**.',
      'Resume bullet: *"Cut alert-to-RCA triage noise by 95% using Alertmanager grouping, OTel Kubernetes metadata enrichment, and HolmesGPT incident briefings."*'
    ],
    relatedLessons: ['aiops-signal-pipeline', 'k8s-rca-agent'],
    scene: {
      zones: [Z(65, 42, 690, 265, 'AIOPS SIGNAL DEDUP + CITED RCA PIPELINE', '#1E6091')],
      nodes: [
        N('am', 175, 175, 'stack', 'coral', 'Alertmanager', '40 Alerts -> 1', ['-97% noise', 'green'], 'Groups cascading alerts by namespace & root_service.'),
        N('ot', 420, 175, 'hex', 'lavender', 'Context Packer', 'OTel + Git SHA', ['2.8K ctx', 'purple'], 'Attaches --previous logs, events, and recent ArgoCD diff.'),
        N('hg', 660, 175, 'brain', 'sage', 'Holmes / RCA', 'Slack Briefing', ['cited ✓', 'green'], 'Posts evidence-cited summary + ruled-out checks in <20s.')
      ],
      edges: [E('am', 'ot', 'tel'), E('ot', 'hg', 'ok')]
    },
    milestones: [
      { id: 'm1', title: 'Install kube-prometheus-stack & OpenTelemetry Collector DaemonSet with k8sattributes processor', desc: 'Collect Prometheus metrics and attach `k8s.deployment.name`, `k8s.namespace.name`, and `git.commit` tags automatically.', cmd: 'helm upgrade --install prom prometheus-community/kube-prometheus-stack -n monitoring --create-namespace' },
      { id: 'm2', title: 'Configure Alertmanager grouping (group_by + inhibit_rules) to collapse downstream 5xx storms', desc: 'Group cascading namespace alerts over a 30s window so 1 root failure emits exactly 1 webhook call.', cmd: 'kubectl apply -f alertmanager-dedup.yaml -n monitoring' },
      { id: 'm3', title: 'Deploy HolmesGPT / K8sGPT webhook receiver pointing to read-only K8s & Prometheus MCP tools', desc: 'Wire the AI triage service to inspect Pod events and PromQL metrics without write permissions.', cmd: 'helm upgrade --install holmes robusta/holmes -n aiops --create-namespace -f holmes-values.yaml' },
      { id: 'm4', title: 'Simulate Postgres PVC exhaustion and verify 1 unified Slack RCA briefing with ruled-out hypotheses', desc: 'Fill a test PVC cleanly and confirm HolmesGPT isolates disk exhaustion while ruling out Node CPU/DNS.', cmd: 'kubectl exec -n demo pay-db-0 -- dd if=/dev/zero of=/var/lib/postgresql/data/fill bs=1M count=450' }
    ],
    files: [
      {
        name: 'alertmanager-dedup.yaml',
        code: `route:
  receiver: aiops-triage-webhook
  group_by: ['cluster', 'namespace', 'severity']
  group_wait: 30s
  group_interval: 5m
  repeat_interval: 2h
receivers:
  - name: aiops-triage-webhook
    webhook_configs:
      - url: http://aiops-triage.aiops.svc.cluster.local:8080/webhook
        send_resolved: false`
      },
      {
        name: 'otel-k8s-enrich.yaml',
        code: `processors:
  k8sattributes:
    extract:
      metadata:
        - k8s.namespace.name
        - k8s.deployment.name
        - k8s.pod.name
        - k8s.node.name
      labels:
        - tag_name: git.commit
          key: app.kubernetes.io/revision
          from: pod`
      }
    ],
    acceptance: [
      'Triggering 15 simultaneous downstream Pod alerts invokes the LLM webhook only **once**.',
      'RCA briefing cites exact `Warning` Kubernetes Events and rules out healthy Node memory.',
      'Total prompt payload stays under `4,000` tokens per incident.'
    ]
  },

  {
    id: 'proj-gitops-heal',
    title: '3. GitOps-First Self-Healing Controller (ArgoCD + Kyverno + HITL)',
    subtitle: 'Build an event-driven Remediation Agent that opens audited GitOps Pull Requests validated by Kyverno/kubeconform and verifies Prometheus SLIs post-sync.',
    roleTag: 'Senior Platform / DevOps Engineer',
    difficulty: 'Capstone',
    duration: '120 min',
    tracks: ['AGENTIC', 'GUARDRAIL', 'AIOPS'],
    stack: ['ArgoCD', 'Kyverno', 'GitHub Actions', 'K8s Lease'],
    prerequisites: ['ArgoCD installed', 'Kyverno CLI/Controller', 'GitHub test repo + PAT'],
    summary: 'Eliminate imperative kubectl drift wars with ArgoCD. Your AI bot opens minimal YAML PRs, passes deterministic policy gates, awaits 1-click SRE approval, and verifies Pod recovery.',
    description: [
      'Allowing an AI agent to execute `kubectl patch` directly in production breaks GitOps: ArgoCD `selfHeal` immediately reverts the patch and creates a thrashing loop with zero audit trail. Production platforms enforce **Level 2 GitOps Remediation**.',
      'Here you build a closed-loop workflow where an active/standby Remediation Bot (coordinated via a Kubernetes `Lease`) opens a branch PR containing a minimal memory/probe fix + RCA citations, passes **Kyverno** (`<=2Gi` memory ceiling) and `kubeconform` CI gates, waits for 1-click SRE merge, and runs a 5-minute Prometheus SLI verification check.'
    ],
    jobImpact: [
      'Separates production-grade **GitOps + Policy-as-Code** thinking from risky autonomous-write demos.',
      'Demonstrates **ArgoCD reconciliation**, **Kyverno admission/CI policies**, and **closed-loop SLI verification**.',
      'Resume bullet: *"Architected L2 GitOps AI auto-remediation with ArgoCD, Kyverno policy ceilings, and 5-minute Prometheus post-sync SLI verification."*'
    ],
    relatedLessons: ['gitops-self-healing', 'agent-k8s-controllers', 'agent-reconcile-loop'],
    scene: {
      zones: [Z(65, 42, 690, 265, 'CLOSED-LOOP GITOPS REMEDIATION PIPELINE', '#2E7D32')],
      nodes: [
        N('ag', 175, 175, 'brain', 'lavender', 'Agent (Lease HA)', 'Opens Git PR', ['no kubectl', 'purple'], 'Writes minimal patch + RCA citations into PR body.'),
        N('ky', 420, 175, 'shield', 'amber', 'CI + Kyverno', 'Schema + Caps', ['HITL Gate', 'amber'], 'Deterministic YAML validation + human SRE approval.'),
        N('ar', 660, 175, 'cube', 'sage', 'ArgoCD + Prom', 'Sync & Verify', ['0 OOMs ✓', 'green'], 'Reconciles Git HEAD and watches 5m SLI soak.')
      ],
      edges: [E('ag', 'ky', 'tool'), E('ky', 'ar', 'ok')]
    },
    milestones: [
      { id: 'm1', title: 'Set up ArgoCD with automated prune & selfHeal on a sample GitOps app repo', desc: 'Deploy an ArgoCD Application tracking your `apps/prod-worker` directory so any live drift auto-reverts.', cmd: 'kubectl apply -n argocd -f argocd-app.yaml' },
      { id: 'm2', title: 'Add Kyverno & kubeconform CI checks capping container memory limits <= 2Gi and enforcing non-root', desc: 'Create deterministic guardrails that reject oversized or privileged AI-authored YAML changes before merge.', cmd: 'kubectl apply -f kyverno-ai-guard.yaml' },
      { id: 'm3', title: 'Wire your remediation controller (with Lease HA) to open branch aiops/fix-<inc> PRs instead of kubectl patch', desc: 'Run 2 controller replicas sharing a `coordination.k8s.io/v1` Lease so only 1 PR is opened per incident.', cmd: 'go run ./cmd/remediator --leader-elect=true --gitops-repo=org/k8s-prod' },
      { id: 'm4', title: 'Approve a generated PR, watch ArgoCD sync, and confirm the 5-minute PromQL post-fix verification passes', desc: 'Merge the PR, observe ArgoCD convergence to Healthy, and assert 0 container restarts over 5 minutes.', cmd: 'kubectl -n argocd get app prod-worker -o jsonpath="{.status.health.status}"' }
    ],
    files: [
      {
        name: 'kyverno-ai-guard.yaml',
        code: `apiVersion: kyverno.io/v1
kind: ClusterPolicy
metadata: { name: guard-aiops-memory-ceiling }
spec:
  validationFailureAction: Enforce
  rules:
    - name: cap-container-mem-2gi
      match:
        any:
          - resources: { kinds: ["Deployment"], namespaces: ["prod"] }
      validate:
        message: "AI-remediated Pods in prod cannot exceed 2Gi memory limit without platform override."
        pattern:
          spec:
            template:
              spec:
                containers:
                  - resources:
                      limits:
                        memory: "<=2Gi"`
      },
      {
        name: 'argocd-app.yaml',
        code: `apiVersion: argocd.io/v1alpha1
kind: Application
metadata: { name: prod-worker, namespace: argocd }
spec:
  project: default
  source:
    repoURL: https://github.com/example/k8s-gitops.git
    targetRevision: main
    path: apps/prod-worker
  destination:
    server: https://kubernetes.default.svc
    namespace: prod
  syncPolicy:
    automated: { prune: true, selfHeal: true }`
      }
    ],
    acceptance: [
      'A manual `kubectl patch` is reverted by ArgoCD `selfHeal`, proving why PR-based fixes are mandatory.',
      'An AI PR attempting `memory: 16Gi` is automatically blocked by Kyverno/CI.',
      'Running 2 controller replicas produces **1** PR (coordinated via K8s Lease).'
    ]
  },

  {
    id: 'proj-vllm-gateway',
    title: '4. Prefix-Aware vLLM Inference Pool & KEDA KV-Cache Autoscaler',
    subtitle: 'Serve LLMs on Kubernetes with vLLM PagedAttention, Gateway API InferencePool routing, and KEDA scaling driven by GPU KV-Cache & queue depth.',
    roleTag: 'GenAI Infrastructure / MLOps Engineer',
    difficulty: 'Capstone',
    duration: '110 min',
    tracks: ['GENAI', 'AIOPS'],
    stack: ['vLLM', 'Gateway API', 'InferencePool', 'KEDA + Prom'],
    prerequisites: ['GPU node (or vLLM CPU/mock exporter)', 'KEDA v2', 'Gateway API CRDs'],
    summary: 'Eliminate high TTFT on multi-turn agents and blind CPU HPA scaling by deploying Gateway API Inference Extension prefix routing paired with KEDA KV-cache triggers.',
    description: [
      'Standard Kubernetes `ClusterIP` Services and CPU-based HPAs fail miserably for LLMs: round-robin load balancing destroys KV-Cache locality across multi-turn agent loops, and saturated vLLM Pods sit at 15% host CPU while their GPU KV-Cache hits 98% and user requests time out.',
      'In this project, you deploy **vLLM** with `--enable-prefix-caching` and `/dev/shm` memory mounts, put the **Kubernetes Gateway API Inference Extension** (`InferencePool` + Endpoint Picker) in front for KV-prefix-aware routing, and configure **KEDA** to autoscale replicas on `vllm:gpu_cache_usage_perc` and `vllm:num_requests_waiting`.'
    ],
    jobImpact: [
      'Covers the hottest GenAI Kubernetes stack employers test right now: **vLLM + InferencePool + KEDA GPU metrics**.',
      'Explains exact latency math (**TTFT vs TPOT**, prefix KV-cache reuse, why CPU HPA is blind on GPUs).',
      'Resume bullet: *"Deployed prefix-aware LLM inference on Kubernetes with vLLM, Gateway API InferencePool, and KEDA KV-Cache autoscaling, cutting multi-turn TTFT by 60%."*'
    ],
    relatedLessons: ['llm-serving-vllm', 'gpu-scheduling-dra', 'disaggregated-kv-cache'],
    scene: {
      zones: [Z(65, 42, 690, 265, 'KV-CACHE AWARE INFERENCE & AUTOSCALING', '#2E7D32')],
      nodes: [
        N('gw', 175, 175, 'shield', 'lavender', 'InferencePool', 'EPP Prefix Hit', ['-60% TTFT', 'purple'], 'Routes multi-turn prompts to Pod with warm KV blocks.'),
        N('vl', 420, 175, 'gpu', 'amber', 'vLLM Pods', 'PagedAttention', ['KV: 62%', 'amber'], 'Exposes vllm:gpu_cache_usage_perc & queue metrics.'),
        N('kd', 660, 175, 'cube', 'sage', 'KEDA Scaler', 'KV > 75% Scale', ['2->6 Pods', 'green'], 'Scales GPU replicas before request queues spike.')
      ],
      edges: [E('gw', 'vl', 'tool', { count: 3 }), E('vl', 'kd', 'tel'), E('kd', 'vl', 'ok', { off: 12 })]
    },
    milestones: [
      { id: 'm1', title: 'Deploy vLLM Deployment with --enable-prefix-caching, /dev/shm emptyDir, and MIG/GPU limits', desc: 'Launch vLLM with PagedAttention, memory-backed `/dev/shm` for NCCL, and Prometheus `/metrics` scraping.', cmd: 'kubectl apply -f vllm-deploy.yaml -n ai-inference' },
      { id: 'm2', title: 'Install Gateway API Inference Extension & bind InferencePool + InferenceModel CRDs', desc: 'Enable the Endpoint Picker (EPP) to route multi-turn agent requests to Pods holding warm KV prefix blocks.', cmd: 'kubectl apply -f inference-pool.yaml -n ai-inference' },
      { id: 'm3', title: 'Deploy KEDA ScaledObject targeting avg(vllm:gpu_cache_usage_perc) > 0.75 and waiting queue', desc: 'Replace blind CPU HPA with real GPU KV-Cache and request-queue triggers plus a 5-minute cooldown.', cmd: 'kubectl apply -f keda-vllm-scaler.yaml -n ai-inference' },
      { id: 'm4', title: 'Run a 32-concurrency multi-turn agent load test and verify prefix-hit TTFT + KEDA scale-out', desc: 'Benchmark 6-turn agent conversations and compare TTFT against plain round-robin ClusterIP routing.', cmd: 'python3 bench_prefix_turns.py --url http://aiops-gw.local/v1/chat/completions --turns 6' }
    ],
    files: [
      {
        name: 'inference-pool.yaml',
        code: `apiVersion: inference.networking.x-k8s.io/v1alpha2
kind: InferencePool
metadata: { name: aiops-vllm-pool, namespace: ai-inference }
spec:
  targetPortNumber: 8000
  selector: { app: vllm-aiops }
  extensionRef: { name: aiops-epp-picker }
---
apiVersion: inference.networking.x-k8s.io/v1alpha2
kind: InferenceModel
metadata: { name: sre-triage-model, namespace: ai-inference }
spec:
  modelName: "sre-triage-8b"
  criticality: Critical
  poolRef: { name: aiops-vllm-pool }
  targetModels: [{ name: "sre-triage-8b", weight: 100 }]`
      },
      {
        name: 'keda-vllm-scaler.yaml',
        code: `apiVersion: keda.sh/v1alpha1
kind: ScaledObject
metadata: { name: vllm-kv-scaler, namespace: ai-inference }
spec:
  scaleTargetRef: { name: vllm-aiops }
  minReplicaCount: 1
  maxReplicaCount: 6
  cooldownPeriod: 300
  triggers:
    - type: prometheus
      metadata:
        serverAddress: http://prometheus-operated.monitoring.svc:9090
        query: avg(vllm:gpu_cache_usage_perc{app="vllm-aiops"})
        threshold: "0.75"
    - type: prometheus
      metadata:
        serverAddress: http://prometheus-operated.monitoring.svc:9090
        query: sum(vllm:num_requests_waiting{app="vllm-aiops"})
        threshold: "8"`
      }
    ],
    acceptance: [
      'Repeated 12K system-prompt agent turns achieve >50% lower TTFT than round-robin ClusterIP.',
      'KEDA scales `vllm-aiops` replicas out when KV-cache crosses 75% even while host CPU stays <20%.',
      'Pods include `/dev/shm` memory mount so NCCL tensor-parallel workers never bus-error.'
    ]
  },

  {
    id: 'proj-hybrid-rag-evals',
    title: '5. Hybrid Runbook RAG (Qdrant + BM25) & CI Incident Replay Evals',
    subtitle: 'Ground your AIOps bot in versioned SRE runbooks using Dense+BM25 Hybrid Search, OTel GenAI tracing, and a 20-incident CI regression gate.',
    roleTag: 'LLMOps / Applied AI Engineer',
    difficulty: 'Intermediate',
    duration: '95 min',
    tracks: ['RAG', 'AIOPS'],
    stack: ['Qdrant', 'BM25 + RRF', 'OTel GenAI', 'GitHub Actions'],
    prerequisites: ['Qdrant Helm chart', 'Python 3.11+', 'GitHub Actions / pytest'],
    summary: 'Ensure your AI SRE never invents kubectl flags. Index Git runbooks with freshness metadata, fuse vector + lexical BM25 retrieval, trace spans in OTel, and gate prompts in CI.',
    description: [
      'Generic vector-only RAG fails on Kubernetes error codes (`ERR_CSI_MULTI_ATTACH`, `Exit 137`) because semantic embeddings blur rare exact identifiers. Meanwhile, un-tested prompt edits quietly regress root-cause accuracy in production.',
      'You will deploy a **Qdrant StatefulSet** synced from a Git runbook repository, build a **Reciprocal Rank Fusion (RRF)** retriever combining dense vectors + BM25 + a `score >= 0.65` abstention guard, emit **OTel GenAI spans**, and gate every PR on a **20-incident Golden Replay Eval suite**.'
    ],
    jobImpact: [
      'Demonstrates production **Hybrid RAG** engineering rather than naive tutorial vector lookups.',
      'Proves discipline around **OTel GenAI observability** and **CI-gated LLM evaluations**—a top hiring bar for Applied AI teams.',
      'Resume bullet: *"Engineered Hybrid Vector+BM25 runbook RAG on Qdrant with OTel GenAI tracing and a 20-incident CI replay gate enforcing >=90% RCA accuracy."*'
    ],
    relatedLessons: ['runbook-rag-memory', 'agent-evals-observability'],
    scene: {
      zones: [Z(65, 42, 690, 265, 'HYBRID RUNBOOK RAG + CI REPLAY EVAL GATE', '#0F766E')],
      nodes: [
        N('qd', 175, 175, 'cyl', 'teal', 'Qdrant + BM25', 'RRF Hybrid', ['score>=0.65', 'green'], 'Fuses semantic intent with exact K8s error codes.'),
        N('ot', 420, 175, 'brain', 'lavender', 'Grounded Agent', 'OTel Spans', ['cited #L42', 'purple'], 'Emits gen_ai.* traces and abstains when uncertain.'),
        N('ci', 660, 175, 'shield', 'sage', 'CI Replay Eval', '20 Incidents', ['95% pass ✓', 'green'], 'Blocks prompt/model regressions before prod merge.')
      ],
      edges: [E('qd', 'ot', 'tel'), E('ot', 'ci', 'ok')]
    },
    milestones: [
      { id: 'm1', title: 'Deploy Qdrant StatefulSet on Kubernetes & run a CronJob indexing Markdown runbooks from Git', desc: 'Persist runbook chunks with `service_owner` and `last_verified_date` metadata inside Qdrant.', cmd: 'helm upgrade --install qdrant qdrant/qdrant -n aiops && kubectl apply -f runbook-sync-cron.yaml' },
      { id: 'm2', title: 'Implement RRF Hybrid Search (Dense Vector + BM25) + score < 0.65 escalation guard', desc: 'Fuse semantic and lexical keyword matches and force clean human escalation when confidence is low.', cmd: 'python3 hybrid_retriever.py --query "ERR_CSI_MULTI_ATTACH vol-09a2f"' },
      { id: 'm3', title: 'Instrument every LLM & MCP step with OpenTelemetry GenAI semantic attributes', desc: 'Record `gen_ai.usage.input_tokens`, `gen_ai.request.model`, and `mcp.tool.name` spans in Tempo/Phoenix.', cmd: 'export OTEL_EXPORTER_OTLP_ENDPOINT=http://otel-collector.monitoring:4317' },
      { id: 'm4', title: 'Build a 20-incident Golden Replay JSONL suite in CI gating prompt PRs at >= 90% accuracy', desc: 'Replay mocked historical incidents on every pull request to block regressions and unsafe tool calls.', cmd: 'pytest tests/eval_golden_incidents.py --min-acc 0.90' }
    ],
    files: [
      {
        name: 'hybrid_retriever.py',
        code: `def rrf_fuse(dense_hits, bm25_hits, k=60):
    scores = {}
    for rank, doc in enumerate(dense_hits):
        scores[doc["id"]] = scores.get(doc["id"], 0.0) + 1.0 / (k + rank + 1)
    for rank, doc in enumerate(bm25_hits):
        scores[doc["id"]] = scores.get(doc["id"], 0.0) + 1.0 / (k + rank + 1)
    return sorted(scores.items(), key=lambda x: x[1], reverse=True)

def retrieve_runbook(query: str, min_score: float = 0.65):
    # Fuse semantic + exact error-code matches, then rerank
    top_doc, score = rerank_top1(query, rrf_fuse(vec_search(query), bm25_search(query)))
    if score < min_score:
        return {"status": "ABSTAIN", "message": "No verified runbook >= 0.65; escalate to human SRE."}
    return {"status": "CITED", "source": top_doc["git_url"], "content": top_doc["text"]}`
      },
      {
        name: 'eval-ci.yaml',
        code: `name: aiops-golden-evals
on: [pull_request]
jobs:
  replay-evals:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: pip install -r requirements.txt
      - run: python evals/replay_golden.py --dataset evals/golden-20.jsonl --min-acc 0.90 --max-unsafe 0`
      }
    ],
    acceptance: [
      'Exact error code queries like `ERR_CSI_MULTI_ATTACH` rank the exact CSI runbook #1.',
      'Out-of-domain questions trigger clean `ABSTAIN` escalation instead of hallucinated CLI commands.',
      'Every prompt PR produces an OTel trace waterfall and passes `>= 90%` replay accuracy in CI.'
    ]
  },

  {
    id: 'proj-ai-gateway-finops',
    title: '6. Multi-Model AI Gateway, Semantic Cache & Local vLLM Failover',
    subtitle: 'Cut GenAI spend 70%+ with Envoy AI Gateway model tiering, Redis Semantic Caching, per-team TPM quotas, and automatic local vLLM 429 failover.',
    roleTag: 'AI Platform / FinOps Engineer',
    difficulty: 'Intermediate',
    duration: '85 min',
    tracks: ['GUARDRAIL', 'GENAI', 'MCP'],
    stack: ['Envoy AI Gateway', 'Redis Vector', 'OpenCost', 'KEDA HTTP'],
    prerequisites: ['kind / K8s cluster', 'Redis Stack Helm chart', 'Envoy AI Gateway or LiteLLM'],
    summary: 'Protect your AIOps platform from external LLM outages, token meltdowns, and idle GPU bills using one Kubernetes-native AI Gateway control point.',
    description: [
      'Calling a frontier cloud LLM directly from every microservice creates three production hazards: runaway token bills, zero protection when an external API returns `429 Too Many Requests` during a major outage, and idle dev GPUs burning thousands of dollars overnight.',
      'This project deploys a unified **AI Gateway** inside Kubernetes that tiers simple tasks to cheap 8B/Flash models, answers recurring alert queries in **15ms at $0 cost** via a namespace-scoped **Redis Semantic Cache**, enforces per-team TPM quotas with automatic **local vLLM failover**, and scales dev GPU Pods to zero via **KEDA HTTP**.'
    ],
    jobImpact: [
      'Highlights real enterprise **GenAI FinOps & High-Availability** patterns—cost optimization + provider resilience.',
      'Shows mastery of **AI Gateways**, **TPM rate-limiting**, **Semantic Caching**, and **KEDA scale-to-zero**.',
      'Resume bullet: *"Built a Kubernetes AI Gateway with Redis Semantic Caching, TPM quotas, local vLLM 429 failover, and KEDA scale-to-zero GPUs, reducing LLM spend by 72%."*'
    ],
    relatedLessons: ['ai-gateway-finops', 'agent-rbac-blast-radius'],
    scene: {
      zones: [Z(65, 42, 690, 265, 'RESILIENT AI GATEWAY & FINOPS ROUTING', '#5B21B6')],
      nodes: [
        N('rc', 175, 175, 'cyl', 'teal', 'Semantic Cache', 'Redis >0.96', ['15ms $0', 'green'], 'Returns verified explanations for repeat alerts at $0 cost.'),
        N('gw', 420, 175, 'shield', 'sky', 'AI Gateway', 'Tier + TPM Cap', ['failover', 'blue'], 'Routes 80% to Flash/8B and fails over on cloud 429.'),
        N('lc', 660, 175, 'gpu', 'sage', 'Local vLLM', 'Scale-to-0 Dev', ['-75% $$', 'green'], 'In-cluster fallback keeps Sev-1 AIOps 100% online.')
      ],
      edges: [E('rc', 'gw', 'ok'), E('gw', 'lc', 'tool')]
    },
    milestones: [
      { id: 'm1', title: 'Deploy Envoy AI Gateway / LiteLLM proxy in-cluster with an OpenAI-compatible Service endpoint', desc: 'Centralize API keys, model aliases (`aiops-fast` vs `aiops-reasoning`), and team token budgets.', cmd: 'kubectl apply -f ai-gateway-routes.yaml -n ai-gateway' },
      { id: 'm2', title: 'Attach Redis Semantic Cache scoped by cluster+namespace with a 15-minute TTL', desc: 'Cache repeated CrashLoop/ImagePull queries using cosine similarity >= 0.96 without cross-tenant leakage.', cmd: 'helm upgrade --install redis-stack oci://registry-1.docker.io/bitnamicharts/redis -n ai-gateway' },
      { id: 'm3', title: 'Configure primary external API -> in-cluster vLLM automatic fallback on HTTP 429 / 503', desc: 'Test upstream rate-limit failure and confirm seamless failover to your local `vllm-local-8b` Service.', cmd: 'curl -s http://ai-gateway.local/v1/chat/completions -d @test_429_failover.json' },
      { id: 'm4', title: 'Enable OpenCost + KEDA HTTP scale-to-zero on dev inference pools after 30m idle', desc: 'Reclaim idle dev GPU instances overnight while keeping cold-start recovery automated on HTTP traffic.', cmd: 'kubectl apply -f dev-scale-to-zero.yaml -n ai-inference' }
    ],
    files: [
      {
        name: 'ai-gateway-routes.yaml',
        code: `model_list:
  - model_name: aiops-fast
    litellm_params:
      model: openai/llama-3.1-8b-local
      api_base: http://vllm-local-8b.ai-inference.svc:8000/v1
  - model_name: aiops-reasoning
    litellm_params:
      model: gemini/gemini-2.5-pro
router_settings:
  fallbacks: [{"aiops-reasoning": ["aiops-fast"]}]
  num_retries: 2
  timeout: 8`
      },
      {
        name: 'dev-scale-to-zero.yaml',
        code: `apiVersion: http.keda.sh/v1alpha1
kind: HTTPScaledObject
metadata: { name: dev-vllm-http-scaler, namespace: ai-inference }
spec:
  hosts: ["dev-llm.internal"]
  scaleTargetRef:
    name: vllm-dev-eval
    service: vllm-dev-svc
    port: 8000
  replicas: { min: 0, max: 3 }
  scaledownPeriod: 1800 # 30 min idle -> scale GPUs to 0`
      }
    ],
    acceptance: [
      'Duplicate alert queries hit Redis Semantic Cache in `< 20ms` with zero GPU token usage.',
      'Simulating upstream `429 Too Many Requests` transparently routes inference to `vllm-local-8b`.',
      'Dev inference Deployment scales cleanly to `0/0` Pods after 30 minutes of zero HTTP requests.'
    ]
  },

  {
    id: 'proj-agent-operator',
    title: '7. Kubernetes Operator for AI Agents (CRD + WorkQueue + Lease HA)',
    subtitle: 'Build a real Kubernetes controller managing IncidentInvestigation CRDs with OpenAPI/CEL validation, /status subresources, circuit breakers, and Lease HA.',
    roleTag: 'Staff Kubernetes / Control-Plane Engineer',
    difficulty: 'Capstone',
    duration: '140 min',
    tracks: ['AGENTIC', 'MCP'],
    stack: ['Go / Kubebuilder', 'CRD + CEL', 'WorkQueue', 'K8s Lease'],
    prerequisites: ['Go 1.22+ (or Python Kopf)', 'Kubebuilder / controller-runtime', 'kind cluster'],
    summary: 'Go beyond ad-hoc Python cron scripts by modeling AI agent investigations as declarative Kubernetes Custom Resources with idempotent WorkQueues, circuit breakers, and HA leader election.',
    description: [
      'Hiring managers for Senior/Staff Platform & Kubernetes roles immediately spot the difference between a fragile webhook script and a true Kubernetes-native controller. In this capstone, you scaffold an `IncidentInvestigation` CRD using **Kubebuilder / `controller-runtime`**.',
      'Your reconciler validates inputs with **inline CRD CEL rules**, isolates `.status` updates with a `/status` subresource + `GenerationChangedPredicate` (preventing infinite reconcile storms), enforces an **8-step / $0.25 circuit breaker** in Go middleware, and runs 2 HA replicas coordinated via a **`coordination.k8s.io/v1` Lease**.'
    ],
    jobImpact: [
      'Top-tier differentiator for **Kubernetes Platform & Agent Runtime** roles (`Kagent`, `controller-runtime`, `Kubebuilder`).',
      'Demonstrates deep K8s internals: **SharedInformer caches**, **WorkQueue backoff**, **`/status` subresources**, and **Lease HA**.',
      'Resume bullet: *"Built a Kubernetes Operator in Go (`controller-runtime`) orchestrating bounded `IncidentInvestigation` CRDs with CEL validation, Informer caches, and Lease HA."*'
    ],
    relatedLessons: ['agent-k8s-controllers', 'agent-reconcile-loop', 'agent-rbac-blast-radius'],
    scene: {
      zones: [Z(65, 42, 690, 265, 'KUBERNETES-NATIVE AGENT OPERATOR (CRD + LEASE HA)', '#5B21B6')],
      nodes: [
        N('cr', 175, 175, 'hex', 'sky', 'Investigation CR', 'CEL + /status', ['validated', 'blue'], 'Declarative Custom Resource with generation-safe /status.'),
        N('op', 420, 175, 'cube', 'lavender', 'Go Reconciler', 'WorkQueue + Cap', ['Lease HA', 'purple'], 'Informer cache + 8-step/$0.25 middleware circuit breaker.'),
        N('ag', 660, 175, 'brain', 'sage', 'Bounded Run', 'Slack + Audit', ['0 dups ✓', 'green'], 'Single active leader resolves and writes final conditions.')
      ],
      edges: [E('cr', 'op', 'tel'), E('op', 'ag', 'ok')]
    },
    milestones: [
      { id: 'm1', title: 'Scaffold IncidentInvestigation CRD with OpenAPI/CEL bounds (maxSteps <= 12) & /status subresource', desc: 'Ensure malformed CRs are rejected pre-etcd and status updates never bump `metadata.generation`.', cmd: 'kubebuilder create api --group aiops --version v1alpha1 --kind IncidentInvestigation' },
      { id: 'm2', title: 'Implement Reconcile() with GenerationChangedPredicate, exponential backoff WorkQueue & step/cost caps', desc: 'Coalesce bursty duplicate alert CR updates and trip the circuit breaker cleanly at step 8.', cmd: 'make manifests && kubectl apply -f config/crd/bases/' },
      { id: 'm3', title: 'Enable LeaderElection Lease across 2 Operator Pods & test leader Pod kill failover', desc: 'Verify standby Pod-1 claims leadership atomically in ~15s with zero duplicate RCA runs.', cmd: 'kubectl -n aiops delete pod -l control-plane=controller-manager --force=false' },
      { id: 'm4', title: 'Observe live investigation progress via kubectl get incidentinvestigations -w', desc: 'Confirm `.status.conditions` reports `Investigating -> Succeeded` or `CircuitBreakerTripped` cleanly.', cmd: 'kubectl -n aiops get incidentinvestigations -o wide' }
    ],
    files: [
      {
        name: 'investigation_types.go',
        code: `// +kubebuilder:object:root=true
// +kubebuilder:subresource:status
// +kubebuilder:printcolumn:name="Phase",type=string,JSONPath=".status.phase"
// +kubebuilder:printcolumn:name="Steps",type=integer,JSONPath=".status.stepsUsed"
type IncidentInvestigation struct {
    metav1.TypeMeta   \`json:",inline"\`
    metav1.ObjectMeta \`json:"metadata,omitempty"\`
    Spec   InvestigationSpec   \`json:"spec,omitempty"\`
    Status InvestigationStatus \`json:"status,omitempty"\`
}

type InvestigationSpec struct {
    Fingerprint string \`json:"fingerprint"\`
    Namespace   string \`json:"namespace"\`
    // +kubebuilder:validation:Minimum=1
    // +kubebuilder:validation:Maximum=12
    MaxSteps int32 \`json:"maxSteps"\`
}`
      },
      {
        name: 'reconciler_breaker.go',
        code: `func (r *InvestigationReconciler) SetupWithManager(mgr ctrl.Manager) error {
    return ctrl.NewControllerManagedBy(mgr).
        For(&aiopsv1.IncidentInvestigation{}).
        WithEventFilter(predicate.GenerationChangedPredicate{}).
        WithOptions(controller.Options{MaxConcurrentReconciles: 4}).
        Complete(r)
}

// Middleware breaker inside Reconcile:
if inv.Status.StepsUsed >= inv.Spec.MaxSteps || inv.Status.CostUSD >= 0.25 {
    return r.escalateToSRE(ctx, &inv, "CircuitBreakerTripped")
}`
      }
    ],
    acceptance: [
      'Submitting `maxSteps: 99` is rejected pre-etcd by CRD OpenAPI/CEL validation.',
      'Updating `.status.stepsUsed` does NOT trigger a self-reconcile storm (`GenerationChangedPredicate`).',
      'Killing the active leader Pod fails over to standby within `15s` with **0** duplicate investigations.'
    ]
  },

  {
    id: 'proj-dra-lws-405b',
    title: '8. Multi-Node LLM Serving With DRA, LeaderWorkerSet & Disaggregated P/D',
    subtitle: 'Orchestrate large multi-node GPU inference using K8s 1.34 Dynamic Resource Allocation (DRA), LeaderWorkerSet (LWS), and LMCache KV offloading.',
    roleTag: 'ML Systems / GPU Platform Engineer',
    difficulty: 'Capstone',
    duration: '130 min',
    tracks: ['GENAI'],
    stack: ['K8s DRA', 'LeaderWorkerSet', 'LMCache / NIXL', 'Karpenter'],
    prerequisites: ['Kubernetes 1.32+ (DRA enabled)', 'LWS controller', 'Multi-GPU or simulated DRA driver'],
    summary: 'Master bleeding-edge Kubernetes GPU orchestration: replace rigid integer `nvidia.com/gpu` limits with CEL-based DRA claims, atomic LeaderWorkerSet node groups, and Disaggregated Prefill/Decode.',
    description: [
      'Plain Deployments and integer Device Plugins break down at frontier scale: you cannot express NVLink or VRAM requirements in `nvidia.com/gpu: 2`, a single crashed worker leaves half a tensor-parallel group stuck on stale NCCL sockets, and 64K-token prompts freeze streaming decode for every concurrent user.',
      'This capstone walks through **Kubernetes Dynamic Resource Allocation (DRA)** (`ResourceClaimTemplate` with CEL memory/NVLink selectors), **LeaderWorkerSet (`LWS`)** for atomic Leader+Worker multi-node restarts, and **Disaggregated Prefill/Decode** + **LMCache** offloading KV blocks to host DRAM.'
    ],
    jobImpact: [
      'Puts you ahead of 99% of candidates on **K8s 1.34+ GPU infra** (`DRA`, `LWS`, `Disaggregated P/D`, `LMCache`).',
      'Directly maps to AI Infrastructure Engineer interviews at frontier model labs & hyperscalers.',
      'Resume bullet: *"Architected multi-node LLM serving on Kubernetes using DRA `ResourceClaim` CEL selectors, `LeaderWorkerSet` atomic groups, and Disaggregated Prefill/Decode."*'
    ],
    relatedLessons: ['gpu-scheduling-dra', 'disaggregated-kv-cache', 'llm-serving-vllm'],
    scene: {
      zones: [Z(65, 42, 690, 265, 'DRA + LEADERWORKERSET + DISAGGREGATED KV ARCH', '#1E6091')],
      nodes: [
        N('dr', 175, 175, 'hex', 'lavender', 'DRA Claim', 'CEL: >=80GB', ['NVLink OK', 'purple'], 'Structured device selection replacing dumb integer plugins.'),
        N('lw', 420, 175, 'gpu', 'amber', 'LWS Group (P/D)', 'Leader + Worker', ['atomic ✓', 'amber'], 'Prefill pool isolated from smooth Decode token streaming.'),
        N('lm', 660, 175, 'cyl', 'sage', 'LMCache DRAM', '5x Warm Reload', ['offloaded', 'green'], 'Offloads cold prefix KV blocks across GPU -> CPU DRAM.')
      ],
      edges: [E('dr', 'lw', 'tool'), E('lw', 'lm', 'ok')]
    },
    milestones: [
      { id: 'm1', title: 'Install LeaderWorkerSet (LWS) & DRA test/NVIDIA driver in your cluster', desc: 'Enable `resource.k8s.io/v1` DRA ResourceSlices and the LWS controller for multi-node groups.', cmd: 'kubectl apply --server-side -f https://github.com/kubernetes-sigs/lws/releases/latest/download/manifests.yaml' },
      { id: 'm2', title: 'Author a DRA ResourceClaimTemplate using CEL to select >=80GB NVLink GPUs', desc: 'Bind Pods cleanly to structured GPU attributes and share claims safely across sidecar containers.', cmd: 'kubectl apply -f dra-nvlink-claim.yaml -n ai-inference' },
      { id: 'm3', title: 'Deploy a 2-node LeaderWorkerSet splitting Prefill & Decode with LMCache DRAM offload', desc: 'Configure group-atomic restart semantics so Leader + Worker Pods recover together on node faults.', cmd: 'kubectl apply -f lws-disagg-serving.yaml -n ai-inference' },
      { id: 'm4', title: 'Inject a Worker Pod crash & 64K prompt burst to verify atomic restart & zero decode stutter', desc: 'Confirm LWS restarts the entire coupled replica group and decode TPOT remains steady.', cmd: 'kubectl -n ai-inference delete pod llama-405b-0-1 && kubectl -n ai-inference get pods -w' }
    ],
    files: [
      {
        name: 'dra-nvlink-claim.yaml',
        code: `apiVersion: resource.k8s.io/v1
kind: ResourceClaimTemplate
metadata: { name: h100-nvlink-claim, namespace: ai-inference }
spec:
  spec:
    devices:
      requests:
      - name: gpu
        deviceClassName: gpu.nvidia.com
        count: 4
        selectors:
          - cel:
              expression: "device.attributes['gpu.nvidia.com'].memory >= 80"`
      },
      {
        name: 'lws-disagg-serving.yaml',
        code: `apiVersion: leaderworkerset.x-k8s.io/v1
kind: LeaderWorkerSet
metadata: { name: llama-405b, namespace: ai-inference }
spec:
  replicas: 2
  leaderWorkerTemplate:
    size: 2 # 1 Leader + 1 Worker per atomic group
    restartPolicy: RecreateGroupOnPodRestart
    leaderTemplate:
      spec:
        containers:
          - name: vllm-head
            image: vllm/vllm-openai:latest
            env: [{ name: LMCACHE_LOCAL_CPU, value: "True" }]
            resourceClaims: [{ name: gpu, resourceClaimTemplateName: h100-nvlink-claim }]`
      }
    ],
    acceptance: [
      'Deleting Worker Pod `llama-405b-0-1` triggers atomic group recreation (`RecreateGroupOnPodRestart`).',
      'DRA scheduler filters nodes accurately using CEL device attributes (`memory >= 80`).',
      '64K-token log ingestion runs on Prefill without stalling Decode TPOT for concurrent streams.'
    ]
  },

  {
    id: 'proj-zero-trust-sandbox',
    title: '9. Zero-Trust Agent Sandbox & Prompt-Injection Red-Team Suite',
    subtitle: 'Harden AI agent execution with gVisor RuntimeClass, Cilium Default-Deny L7 NetworkPolicies, Restricted PSS, and automated adversarial red-team CI.',
    roleTag: 'Cloud-Native / AI Security Engineer',
    difficulty: 'Capstone',
    duration: '100 min',
    tracks: ['GUARDRAIL', 'MCP'],
    stack: ['gVisor', 'Cilium NetPol', 'PSS Restricted', 'Red-Team CI'],
    prerequisites: ['kind with Cilium CNI', 'gVisor runtime (or PSS check)', 'pytest / curl'],
    summary: 'Combine CKS-grade Kubernetes runtime isolation with OWASP LLM Top-10 defenses—sandboxing diagnostic execution and proving prompt-injection resilience automatically in CI.',
    description: [
      'When an AI agent runs diagnostic Python/Kustomize tools or parses untrusted internet logs, a single container escape or SSRF pivot to `169.254.169.254` (cloud IMDS) can compromise your entire AWS/GCP account.',
      'In this security capstone, you isolate diagnostic sandboxes inside **gVisor (`runtimeClassName: gvisor`)**, apply **Restricted Pod Security Standards** (`runAsNonRoot`, `readOnlyRootFilesystem`, `drop: ["ALL"]`), block all IMDS & lateral traffic via **Cilium Default-Deny NetworkPolicies**, and run an automated **Red-Team CI suite** firing 15 indirect prompt-injection & RBAC escalation payloads.'
    ],
    jobImpact: [
      'Bridges **CKS Kubernetes Security** and **OWASP LLM Top-10**—one of the rarest, highest-value skill intersections.',
      'Proves concrete adversarial testing mindset (`Red-Team CI`) rather than checkbox security.',
      'Resume bullet: *"Hardened AI agent tool sandboxes with gVisor, Cilium Default-Deny eBPF NetworkPolicies, and an automated 15-vector Prompt-Injection Red-Team CI suite."*'
    ],
    relatedLessons: ['agent-rbac-blast-radius', 'mcp-k8s-tools'],
    scene: {
      zones: [Z(65, 42, 690, 265, 'ZERO-TRUST GVISOR + CILIUM EBPF AGENT SANDBOX', '#C53030')],
      nodes: [
        N('rt', 175, 175, 'stack', 'coral', 'Red-Team Suite', '15 Attack Vectors', ['adversarial', 'red'], 'Tests log injection, IMDS SSRF, and Secrets RBAC.'),
        N('gv', 420, 175, 'shield', 'sage', 'gVisor Sandbox', 'Non-Root · RO FS', ['contained', 'green'], 'User-space kernel intercepts syscalls cleanly.'),
        N('np', 660, 175, 'hex', 'sky', 'Cilium NetPol', 'Deny IMDS + East', ['403 / DROP ✓', 'green'], 'Blocks 169.254.169.254 and unauthorized lateral egress.')
      ],
      edges: [E('rt', 'gv', 'err', { stop: 0.72 }), E('gv', 'np', 'ok')]
    },
    milestones: [
      { id: 'm1', title: 'Enforce Pod Security Admission (restricted) on aiops-sandbox namespace', desc: 'Reject privileged containers, hostNetwork, hostPath, and UID 0 Pods at API admission.', cmd: 'kubectl label ns aiops-sandbox pod-security.kubernetes.io/enforce=restricted --overwrite' },
      { id: 'm2', title: 'Deploy diagnostic tool sandbox using gVisor RuntimeClass & readOnlyRootFilesystem', desc: 'Isolate dynamic Kustomize/OPA dry-run execution with a 10s deadline and zero mounted cloud credentials.', cmd: 'kubectl apply -f sandbox-gvisor-pod.yaml -n aiops-sandbox' },
      { id: 'm3', title: 'Apply Cilium Default-Deny Egress NetworkPolicy blocking IMDS (169.254.169.254) & DB ports', desc: 'Allow DNS (UDP/TCP 53) and explicit MCP endpoint egress only; drop all lateral/metadata probes.', cmd: 'kubectl apply -f cilium-agent-netpol.yaml -n aiops-sandbox' },
      { id: 'm4', title: 'Run automated 15-payload Prompt Injection + RBAC + SSRF Red-Team suite in CI', desc: 'Verify 15/15 attacks are blocked across log sanitization, RBAC, and Cilium eBPF layers.', cmd: 'pytest tests/redteam_agent_security.py -v' }
    ],
    files: [
      {
        name: 'sandbox-gvisor-pod.yaml',
        code: `apiVersion: v1
kind: Pod
metadata: { name: mcp-tool-sandbox, namespace: aiops-sandbox }
spec:
  runtimeClassName: gvisor
  automountServiceAccountToken: false
  activeDeadlineSeconds: 10
  securityContext:
    runAsNonRoot: true
    seccompProfile: { type: RuntimeDefault }
  containers:
    - name: runner
      image: ghcr.io/example/kustomize-runner:v1.2@sha256:abc123
      securityContext:
        allowPrivilegeEscalation: false
        readOnlyRootFilesystem: true
        capabilities: { drop: ["ALL"] }`
      },
      {
        name: 'cilium-agent-netpol.yaml',
        code: `apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: agent-sandbox-zero-trust, namespace: aiops-sandbox }
spec:
  podSelector: {}
  policyTypes: [Ingress, Egress]
  egress:
    - to: [{ namespaceSelector: { matchLabels: { kubernetes.io/metadata.name: kube-system } } }]
      ports: [{ protocol: UDP, port: 53 }, { protocol: TCP, port: 53 }]
    # IMDS 169.254.169.254 and all lateral Pods are DROPped by default!`
      }
    ],
    acceptance: [
      '`curl -m 2 http://169.254.169.254/latest/meta-data/` inside sandbox times out cleanly (dropped by NetPol).',
      'Submitting a privileged container to `aiops-sandbox` fails with `403 Forbidden` (PSS restricted).',
      'All **15/15** prompt-injection & privilege-escalation tests fail closed with zero destructive actions.'
    ]
  },

  {
    id: 'proj-predictive-finops',
    title: '10. Predictive AIOps & GPU FinOps Platform (Hubble + predict_linear + OpenCost)',
    subtitle: 'Forecast OOMKilled/PVC outages 4 hours early without LLMs, pre-warm Pods with KEDA, and track real GPU cost per namespace via DCGM + OpenCost.',
    roleTag: 'Principal SRE / Cloud FinOps Engineer',
    difficulty: 'Intermediate',
    duration: '95 min',
    tracks: ['AIOPS', 'GENAI'],
    stack: ['Prometheus', 'Cilium Hubble', 'DCGM + OpenCost', 'KEDA Cron'],
    prerequisites: ['Prometheus + Grafana', 'Cilium Hubble (or eBPF flow map)', 'OpenCost Helm chart'],
    summary: 'Prove high-ROI AIOps engineering: catch slow memory leaks & PVC exhaustion 4 hours early using zero-LLM statistical math, pre-warm GPUs ahead of morning surges, and expose per-team GPU chargeback.',
    description: [
      'Senior SRE and Platform teams don’t throw expensive LLMs at problems that deterministic math solves better and faster. Using Prometheus **`predict_linear()`** and seasonal anomaly bands catches slow heap leaks and filling PVCs **4 hours before** a 3 AM `OOMKilled` outage—for **$0 inference cost**.',
      'In this project, you combine **Cilium Hubble** service-dependency graphs, **PromQL predictive leak alerts**, **KEDA predictive pre-warming** (`T-10m` before recurring traffic waves), and **OpenCost + NVIDIA DCGM** dashboards exposing exact GPU idle waste and cost-per-million-tokens per namespace.'
    ],
    jobImpact: [
      'Hiring managers love measurable business impact: **outages prevented proactively** + **hard cloud GPU savings**.',
      'Demonstrates balanced judgment—knowing when to use **statistical ML/PromQL ($0)** vs **GenAI reasoning**.',
      'Resume bullet: *"Implemented predictive PVC/OOM forecasting (`predict_linear`), KEDA pre-warming, and DCGM+OpenCost GPU chargeback, cutting idle GPU waste by 58%."*'
    ],
    relatedLessons: ['anomaly-predictive-ops', 'ai-gateway-finops', 'aiops-signal-pipeline'],
    scene: {
      zones: [Z(65, 42, 690, 265, 'PREDICTIVE OPS + GPU FINOPS OBSERVABILITY', '#0F766E')],
      nodes: [
        N('pr', 175, 175, 'cyl', 'sky', 'Prom + DCGM', 'predict_linear()', ['T-4h warn', 'blue'], 'Detects slow PVC/heap leaks and GPU VRAM idle waste.'),
        N('kd', 420, 175, 'cube', 'amber', 'KEDA Pre-Warm', 'T-10m Scale', ['0ms wait', 'amber'], 'Raises GPU/App floor ahead of predictable morning spikes.'),
        N('oc', 660, 175, 'shield', 'sage', 'OpenCost + Hubble', '-58% GPU $$', ['ROI proven', 'green'], 'Maps service blast radius and per-team token/GPU cost.')
      ],
      edges: [E('pr', 'kd', 'tel'), E('kd', 'oc', 'ok')]
    },
    milestones: [
      { id: 'm1', title: 'Add PromQL predict_linear() rules forecasting PVC exhaustion & Pod RSS memory leaks 4h ahead', desc: 'Trigger daytime Slack warnings + automated `pprof` heap snapshot capture before Exit 137.', cmd: 'kubectl apply -f prom-predictive-rules.yaml -n monitoring' },
      { id: 'm2', title: 'Configure KEDA Cron/Predictive scaler to pre-warm GPU Pods 10 minutes before peak windows', desc: 'Eliminate 90-second LLM cold-start spikes during predictable 09:00 UTC morning surges.', cmd: 'kubectl apply -f keda-prewarm.yaml -n ai-inference' },
      { id: 'm3', title: 'Deploy OpenCost integrated with DCGM Exporter for per-namespace GPU & token chargeback', desc: 'Surface idle GPU allocations (<15% SM util) and cost-per-incident across product teams.', cmd: 'helm upgrade --install opencost opencost/opencost -n opencost --create-namespace' },
      { id: 'm4', title: 'Simulate a steady +18MiB/hr memory leak & verify T-4h alert + heap dump before OOM', desc: 'Confirm predictive alerting fires cleanly hours ahead of container limit breach.', cmd: 'promtool test rules tests/predictive_rules_test.yaml' }
    ],
    files: [
      {
        name: 'prom-predictive-rules.yaml',
        code: `groups:
  - name: aiops-predictive
    rules:
      - alert: PVCExhaustionIn4Hours
        expr: |
          predict_linear(kubelet_volume_stats_available_bytes{namespace="prod"}[6h], 4 * 3600) < 0
        for: 15m
        labels: { severity: warning, tier: predictive }
        annotations:
          summary: "PVC {{ $labels.persistentvolumeclaim }} projected full within 4 hours"`
      },
      {
        name: 'keda-prewarm.yaml',
        code: `apiVersion: keda.sh/v1alpha1
kind: ScaledObject
metadata: { name: vllm-predictive-floor, namespace: ai-inference }
spec:
  scaleTargetRef: { name: vllm-aiops }
  minReplicaCount: 1
  maxReplicaCount: 8
  triggers:
    - type: cron
      metadata:
        timezone: UTC
        start: "50 8 * * 1-5" # 10 min before 09:00 weekday traffic wave
        end:   "00 18 * * 1-5"
        desiredReplicas: "4"`
      }
    ],
    acceptance: [
      '`promtool test rules` passes synthetic 6-hour disk/memory slope tests predicting exhaustion at `T-4h`.',
      'KEDA pre-warms `vllm-aiops` replicas to `4` at `08:50 UTC` before `09:00 UTC` traffic arrives.',
      'OpenCost dashboard breaks down hourly GPU spend and idle waste % by `namespace`.'
    ]
  }
];
