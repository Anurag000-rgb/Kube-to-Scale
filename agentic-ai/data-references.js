/* =========================================================================
   CURATED DOCUMENTATION REFERENCES, VIDEO WALKTHROUGHS & STEP STUDY NOTES
   ========================================================================= */

const ytSearch = q => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;

const LESSON_REFS = {
  'aiops-signal-pipeline': [
    ['OpenTelemetry Collector on Kubernetes', 'https://opentelemetry.io/docs/kubernetes/collector/', 'Official guide for DaemonSet & Deployment OTel Collectors enriching Pod, Deployment, and Git SHA metadata.'],
    ['OTel k8sattributes Processor Spec', 'https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/processor/k8sattributesprocessor', 'How the Collector watches kube-apiserver to automatically tag logs, metrics, and traces with K8s ownership labels.'],
    ['Prometheus Alertmanager Grouping & Inhibition', 'https://prometheus.io/docs/alerting/latest/configuration/', 'How group_by, group_wait, and inhibit_rules collapse 100-alert storms into 1 root incident cleanly.'],
    ['Cilium Hubble Service Dependency Visibility', 'https://docs.cilium.io/en/stable/observability/hubble/', 'eBPF-based L3/L4/L7 flow graphs showing upstream root causes vs downstream 5xx symptoms.']
  ],
  'anomaly-predictive-ops': [
    ['Prometheus predict_linear() Function', 'https://prometheus.io/docs/prometheus/latest/querying/functions/#predict_linear', 'Built-in linear regression forecasting disk exhaustion and slow memory leaks hours before Exit Code 137.'],
    ['KEDA Event-Driven Autoscaling Concepts', 'https://keda.sh/docs/latest/concepts/', 'Pre-warming Pods and GPU workloads via Prometheus queries, Cron schedules, and predictive scalers.'],
    ['Kubernetes Container OOMKilled & Exit Codes', 'https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/', 'How kubelet records termination reasons and why capturing --previous logs preserves crash evidence.']
  ],
  'agent-reconcile-loop': [
    ['Kubernetes Controllers & Control Loops', 'https://kubernetes.io/docs/concepts/architecture/controller/', 'The foundational Observe-Diff-Act reconciliation model mirrored by bounded Agentic ReAct loops.'],
    ['CNCF Kagent — Kubernetes-Native AI Agents', 'https://kagent.dev/docs', 'Open-source CNCF project for running declarative AI SRE agents with structured tool calling on Kubernetes.'],
    ['Kubernetes EndpointSlices API', 'https://kubernetes.io/docs/concepts/services-networking/endpoint-slices/', 'Understanding Ready/Serving/Terminating Pod IPs when diagnosing 503 Service outages.']
  ],
  'mcp-k8s-tools': [
    ['Model Context Protocol (MCP) Specification', 'https://modelcontextprotocol.io/specification', 'Official JSON-RPC specification for standardized Tools, Resources, Prompts, and Streamable HTTP transports.'],
    ['Kubernetes RBAC Authorization', 'https://kubernetes.io/docs/reference/access-authn-authz/rbac/', 'Designing least-privilege Read-Only ClusterRoles that explicitly exclude Secrets and pods/exec.'],
    ['gVisor Sandboxed Containers on Kubernetes', 'https://gvisor.dev/docs/user_guide/quick_start/kubernetes/', 'Isolating ephemeral agent diagnostic containers with user-space kernel RuntimeClass sandboxing.']
  ],
  'agent-k8s-controllers': [
    ['CNCF Kagent Architecture & CRDs', 'https://kagent.dev/docs', 'Declarative Agent, ModelConfig, and MCPToolServer Custom Resources reconciled in Kubernetes.'],
    ['Agentgateway — MCP & A2A Data Plane', 'https://agentgateway.dev/docs/', 'Open-source proxy providing mTLS, RBAC, and OTel audit telemetry for MCP and A2A traffic.'],
    ['Kubernetes Leases (Leader Election)', 'https://kubernetes.io/docs/concepts/architecture/leases/', 'Using coordination.k8s.io/v1 Lease locks for active/standby controller HA without split-brain writes.'],
    ['controller-runtime WorkQueues & Predicates', 'https://pkg.go.dev/sigs.k8s.io/controller-runtime/pkg/predicate', 'Preventing infinite status-update reconcile loops via /status subresources and GenerationChangedPredicate.']
  ],
  'k8s-rca-agent': [
    ['K8sGPT Documentation & Analyzers', 'https://docs.k8sgpt.ai/', 'Deterministic Go Kubernetes analyzers paired with anonymized LLM root-cause explanations.'],
    ['HolmesGPT — AI Agent for Alert Investigation', 'https://holmesgpt.dev/', 'Open-source AIOps agent correlating Prometheus, logs, K8s events, and recent Git/Argo changes.'],
    ['ArgoCD Application Revision & Sync History', 'https://argo-cd.readthedocs.io/en/stable/user-guide/commands/argocd_app_history/', 'How AIOps correlates crash timestamps against recent Kubernetes manifest deployments.']
  ],
  'gitops-self-healing': [
    ['ArgoCD Automated Sync & Self-Heal', 'https://argo-cd.readthedocs.io/en/stable/user-guide/auto_sync/', 'Why GitOps reconciliation conflicts with imperative kubectl edits and how PR-based fixes converge cleanly.'],
    ['Kyverno Policy Engine for Kubernetes', 'https://kyverno.io/docs/', 'Deterministic admission and CI YAML validation gating AI-generated remediation pull requests.'],
    ['kubeconform — Fast Kubernetes YAML Validator', 'https://github.com/yannh/kubeconform', 'Validating AI-authored Kubernetes manifests against strict OpenAPI schemas in CI before merge.']
  ],
  'gpu-scheduling-dra': [
    ['NVIDIA GPU Operator on Kubernetes', 'https://docs.nvidia.com/datacenter/cloud-native/gpu-operator/latest/index.html', 'Automated CUDA drivers, Device Plugin, MIG manager, and DCGM Exporter GPU telemetry.'],
    ['NVIDIA MIG (Multi-Instance GPU) Guide', 'https://docs.nvidia.com/datacenter/tesla/mig-user-guide/', 'Hardware-isolated GPU slicing for packing multiple AIOps and embedding models safely onto one H100/A100.'],
    ['Kubernetes Dynamic Resource Allocation (DRA)', 'https://kubernetes.io/docs/concepts/scheduling-eviction/dynamic-resource-allocation/', 'ResourceClaim, DeviceClass, and CEL selectors replacing rigid integer Device Plugins (GA in K8s 1.34).'],
    ['Karpenter NodePools for GPU Burst', 'https://karpenter.sh/docs/concepts/nodepools/', 'Just-in-time Spot GPU provisioning with taints, multi-SKU fallback, and scale-to-zero reclamation.']
  ],
  'llm-serving-vllm': [
    ['vLLM Engine & Prometheus Metrics', 'https://docs.vllm.ai/en/latest/serving/metrics.html', 'PagedAttention, Continuous Batching, Multi-LoRA, and KV-Cache usage metrics exposed for KEDA.'],
    ['Kubernetes Gateway API Inference Extension', 'https://gateway-api-inference-extension.sigs.k8s.io/', 'InferencePool, InferenceModel, and Endpoint Picker (EPP) for prefix-cache-aware routing.'],
    ['KEDA Prometheus Scaler', 'https://keda.sh/docs/latest/scalers/prometheus/', 'Scaling vLLM replicas on vllm:gpu_cache_usage_perc and waiting queue depth instead of host CPU.']
  ],
  'disaggregated-kv-cache': [
    ['Kubernetes LeaderWorkerSet (LWS)', 'https://lws.sigs.k8s.io/docs/overview/', 'Managing atomic Leader+Worker multi-node distributed inference groups with gang scheduling.'],
    ['LMCache Distributed KV-Cache Offload', 'https://docs.lmcache.ai/', 'Offloading and sharing cold KV-Cache chunks across GPU HBM, CPU DRAM, and NVMe via NIXL.'],
    ['vLLM Disaggregated Prefill/Decode Guide', 'https://docs.vllm.ai/en/latest/features/disagg_prefill.html', 'Separating compute-bound Prefill workers from bandwidth-bound Decode workers to eliminate TTFT/TPOT jitter.']
  ],
  'runbook-rag-memory': [
    ['Qdrant Vector & Hybrid Search on K8s', 'https://qdrant.tech/documentation/concepts/hybrid-queries/', 'Running StatefulSet vector + sparse/BM25 hybrid retrieval with Reciprocal Rank Fusion inside Kubernetes.'],
    ['pgvector Hybrid Search Architecture', 'https://github.com/pgvector/pgvector', 'Combining PostgreSQL full-text BM25 ranking with HNSW vector similarity for DevOps runbooks.'],
    ['GraphRAG Concepts & Architecture', 'https://microsoft.github.io/graphrag/', 'Linking static operational documentation to live service dependency graphs for multi-hop RCA.']
  ],
  'agent-evals-observability': [
    ['OpenTelemetry GenAI Semantic Conventions', 'https://opentelemetry.io/docs/specs/semconv/gen-ai/', 'Standard span and metric attributes for LLM prompts, token counts, model names, and tool calls.'],
    ['Arize Phoenix — Agent Tracing & Evals', 'https://docs.arize.com/phoenix', 'Inspecting multi-turn ReAct agent waterfalls and running deterministic offline replay evaluations.'],
    ['Kubernetes Shadow / Canary Rollout Patterns', 'https://argo-cd.readthedocs.io/en/stable/operator-manual/architecture/', 'Mirroring live incident alerts to candidate models silently before promoting them to production.']
  ],
  'agent-rbac-blast-radius': [
    ['OWASP Top 10 for LLM Applications', 'https://genai.owasp.org/llm-top-10/', 'Prompt injection, excessive agency, and sensitive information disclosure mitigations for AI agents.'],
    ['Kubernetes Pod Security Standards', 'https://kubernetes.io/docs/concepts/security/pod-security-standards/', 'Enforcing Restricted non-root Pod profiles for agent runtimes and diagnostic tool sandboxes.'],
    ['Auditing Kubernetes ServiceAccount Permissions', 'https://kubernetes.io/docs/reference/access-authn-authz/authorization/#checking-api-access', 'Verifying least-privilege agent RBAC in CI using kubectl auth can-i.']
  ],
  'ai-gateway-finops': [
    ['Envoy AI Gateway Documentation', 'https://aigateway.envoyproxy.io/', 'Kubernetes-native Gateway API proxy for model tiering, TPM rate limits, and multi-provider failover.'],
    ['OpenCost GPU & Cloud Cost Visibility', 'https://www.opencost.io/docs/', 'Tracking GPU and namespace FinOps chargeback metrics alongside NVIDIA DCGM utilization.'],
    ['KEDA HTTP Add-on (Scale-to-Zero)', 'https://github.com/kedacore/http-add-on', 'Automatically scaling dev/eval inference Deployments down to 0 replicas after idle windows.']
  ],
  'kueue-volcano-gang-scheduling': [
    ['Kueue Official Docs — Quotas & Cohort Borrowing', 'https://kueue.sigs.k8s.io/docs/concepts/cluster_queue/', 'Kubernetes SIG Scheduling guide on ClusterQueue, LocalQueue, preemption, and multi-tenant GPU borrowing.'],
    ['Volcano (CNCF Incubating) — Batch & Gang Scheduling', 'https://volcano.sh/en/docs/', 'PodGroup gang coscheduling, DRF fairness, and InfiniBand/NVLink topology-aware batch scheduling on K8s.'],
    ['HAMi (CNCF Incubating) — Fractional vGPU Sharing', 'https://project-hami.io/docs/userguide/configure', 'User-space CUDA memory (gpumem) & SM core (gpucores) hard isolation across multi-tenant AI containers.'],
    ['Koordinator & Topograph GPU Topology Scheduling', 'https://koordinator.sh/docs/user-manuals/device-scheduling/', 'Co-scheduling heterogeneous AI & batch workloads with fine-grained NVLink and NUMA hardware affinity.']
  ],
  'fluid-model-caching-karmada': [
    ['Fluid (CNCF Incubating) — Dataset & AlluxioRuntime', 'https://docs.fluid-project.io/en/docs/userguide/overview/', 'Mounting S3/OSS model weights and Parquet datasets as NVMe/RAM-backed Kubernetes PVCs for 30x faster startups.'],
    ['ModelPack Specification — OCI Model Packaging', 'https://github.com/modelpack/model-spec', 'Cloud-native OCI artifact specification for separating versioned weights from lightweight application images.'],
    ['CubeFS (CNCF Graduated) & JuiceFS on K8s', 'https://cubefs.io/docs/master/overview/introduction.html', 'High-throughput POSIX + S3 distributed storage CSI for petabyte-scale LLM checkpoints and RAG corpora.'],
    ['Karmada (CNCF Graduated) — Multi-Cluster Propagation', 'https://karmada.io/docs/userguide/scheduling/resource-propagating', 'Federating InferenceService and Batch AI workloads with aggregated on-prem packing and cloud GPU spillover.']
  ],
  'kserve-kaito-aibrix': [
    ['KServe (CNCF Incubating) — InferenceService Architecture', 'https://kserve.github.io/website/latest/modelserving/v1beta1/serving_runtime/', 'Standardized Kubernetes serving CRDs covering Predictor, Transformer, Knative scale-to-zero, and canary rollouts.'],
    ['KAITO (CNCF Sandbox) — Kubernetes AI Toolchain Operator', 'https://kaito-project.github.io/kaito/docs/', 'Automating GPU VM provisioning and tuned preset vLLM/Qwen inference + LoRA fine-tuning via Workspace CRDs.'],
    ['AIBrix — vLLM Multi-LoRA & KV-Aware Control Plane', 'https://aibrix.readthedocs.io/latest/', 'Envoy ExtProc routing, ModelAdapter dynamic multi-LoRA loading, and GPU/KV autoscaling for vLLM fleets.'],
    ['SGLang RadixAttention & Structured Decoding', 'https://docs.sglang.ai/', 'High-throughput FSM JSON decoding and prefix-tree KV sharing for multi-turn Kubernetes agent backends.']
  ],
  'kubeflow-training-posttraining': [
    ['Kubeflow Training Operator — PyTorchJob & TrainJob', 'https://www.kubeflow.org/docs/components/trainer/getting-started/', 'Orchestrating fault-tolerant distributed PyTorch, FSDP, and DeepSpeed jobs natively on Kubernetes.'],
    ['KubeRay — RayCluster & RayJob on Kubernetes', 'https://docs.ray.io/en/latest/cluster/kubernetes/index.html', 'Running heterogeneous Actor/Rollout/Trainer GPU pools for post-training RLHF frameworks like verl.'],
    ['verl (Volcano Engine RLHF) & Axolotl Fine-Tuning', 'https://verl.readthedocs.io/en/latest/', 'Production RLHF/GRPO and LoRA post-training pipelines deployed across Ray and Kubernetes batch queues.'],
    ['Kubeflow Model Registry & Feast Feature Store', 'https://www.kubeflow.org/docs/components/model-registry/overview/', 'Tracking sha256 OCI digests, DeepEval scores, and training-serving feature parity with Valkey & Iceberg.']
  ],
  'langgraph-temporal-memory': [
    ['Temporal on Kubernetes — Durable AI Agent Execution', 'https://docs.temporal.io/evaluate/development-production-features/failure-detection', 'Persisting LangGraph & CrewAI LLM/tool step history so spot pod evictions resume without re-running work.'],
    ['LangGraph, CrewAI & Google A2A Protocol Spec', 'https://a2a-protocol.org/latest/', 'Running Python agent frameworks as K8s microservices collaborating via MCP and A2A agent cards.'],
    ['Mem0 & Letta (MemGPT) Stateful Agent Memory', 'https://docs.mem0.ai/open-source/overview', 'Wiring Kubernetes pgvector, Qdrant, and Milvus StatefulSets into persistent long-term agent memory services.'],
    ['Neo4j / FalkorDB Knowledge Graphs on Kubernetes', 'https://neo4j.com/docs/operations-manual/current/kubernetes/', 'Multi-hop GraphRAG retrieval modeling Service -> Pod -> Node -> PVC incident causality.']
  ],
  'nemo-guardrails-sandboxes': [
    ['NVIDIA NeMo Guardrails — Server & Colang Rails', 'https://docs.nvidia.com/nemo/guardrails/latest/index.html', 'Running deterministic topical, jailbreak, and PII Colang guardrails in Kubernetes between Gateway and vLLM.'],
    ['Kata Containers, Firecracker & gVisor RuntimeClass', 'https://katacontainers.io/docs/', 'Hardware microVM and user-space kernel isolation for untrusted LLM-generated Python & shell sandboxes.'],
    ['Keycloak (CNCF) & Kyverno Agent Governance', 'https://kyverno.io/docs/policy-types/cluster-policy/', 'Combining short-lived OIDC On-Behalf-Of tokens with Kubernetes admission policies on agent YAML.'],
    ['Envoy AI Gateway, kgateway & Higress Overview', 'https://kgateway.dev/docs/about/overview/', 'Unified Kubernetes gateways terminating OpenAI & MCP protocols with TPM limits and automatic failover.']
  ],
  'openlit-deepflow-evals': [
    ['DeepFlow (eBPF) — Zero-Code Kubernetes & LLM Tracing', 'https://deepflow.io/docs/', 'Passively capturing HTTP/SSE/gRPC/DNS spans across unmodified inference and vector pods via eBPF DaemonSets.'],
    ['OpenLIT & OpenLLMetry — OTel GenAI Observability', 'https://docs.openlit.io/latest/overview', 'Instrumenting LangGraph, Qdrant, OpenAI & vLLM tokens directly into OpenTelemetry, Prometheus & Phoenix.'],
    ['DeepEval, Ragas & Promptfoo CI Quality Gates', 'https://docs.confident-ai.com/docs/getting-started', 'Automated Faithfulness, Context Recall, and red-team prompt regression jobs running in Kubernetes CI.'],
    ['Arize Phoenix & TruLens Trace-to-Eval Loops', 'https://docs.arize.com/phoenix', 'Curating production LLM failure traces into golden regression datasets and alignment fine-tuning sets.']
  ]
};

const LESSON_YT_OVERRIDES = {
  'aiops-signal-pipeline': [
    ['OpenTelemetry Collector: Metrics, Traces & Logs Pipeline Setup', 'https://www.youtube.com/watch?v=NqxZ-HtWT98', 'Step-by-step walkthrough showing how OTel Collectors configure receivers, batching, and K8s attribute enrichment across metrics, logs, and traces.'],
    ['Automatic Logs, Traces & Metrics in K8s with OpenTelemetry', 'https://www.youtube.com/watch?v=L4i3iFtHbhQ', 'KCD Bengaluru demo deploying OTel Collectors on Kubernetes for unified end-to-end signal ingestion.'],
    ['What Are Cilium & Hubble? (eBPF Service Map — Thomas Graf)', 'https://www.youtube.com/watch?v=H5RqSAX-eo4', 'Deep dive explaining how eBPF & Hubble map L4/L7 Kubernetes pod dependencies and isolate upstream bottlenecks.']
  ],
  'anomaly-predictive-ops': [
    ['Predictive Autoscaling in K8s with KEDA & Prophet (CNCF)', 'https://www.youtube.com/watch?v=VQNo4c1cHDc', 'KubeCon lightning talk showing how predictive time-series forecasting pre-warms Kubernetes workloads ahead of spikes.'],
    ['KEDA Autoscaling with Prometheus Scaler Tutorial', 'https://www.youtube.com/watch?v=ehWdqDOBKCM', 'Hands-on walkthrough connecting Prometheus queries (such as predict_linear forecasts) to KEDA ScaledObjects.'],
    ['Kubernetes OOMKilled & Exit Code 137 Explained & Fixed', 'https://www.youtube.com/watch?v=gLfCUGHKnDs', 'Clear breakdown of cgroup memory limits (128+9), kubectl logs --previous diagnostics, and catching memory leaks early.']
  ],
  'agent-reconcile-loop': [
    ['The AI Agent ReAct Loop Explained in 10 Minutes', 'https://www.youtube.com/watch?v=G4j3BsnEy7Q', 'Visual explanation of how Reason -> Act -> Observe loops work under the hood without hallucinating state.'],
    ['Human-in-the-Loop with CNCF Kagent in Action (Solo.io)', 'https://www.youtube.com/watch?v=Ymseqkn_yow', 'Live demo of Kubernetes-native ReAct agents pausing safely for operator approval before mutating cluster resources.'],
    ['How AI Agents Reason, Act & Observe (ReAct Step-by-Step)', 'https://www.youtube.com/watch?v=-CAQXKoqGo8', 'Detailed walkthrough of structured tool calling and iterative observation feedback inside agent control loops.']
  ],
  'mcp-k8s-tools': [
    ['How to Run MCP Servers: Docker vs Kubernetes (DevOps Toolkit)', 'https://www.youtube.com/watch?v=MHf-M8qOogY', 'Viktor Farcic compares local stdio vs remote HTTP/SSE MCP servers running securely inside Kubernetes clusters.'],
    ['Model Context Protocol (MCP) for DevOps & Infra Engineers', 'https://www.youtube.com/watch?v=4J77PDKsLUQ', 'Practical breakdown of MCP Hosts, Clients, Servers, read-only RBAC boundaries, and infra tool schemas.'],
    ['Troubleshooting K8s with MCP, RAG & K8sGPT (KubeCon NA)', 'https://www.youtube.com/watch?v=Zj3dhIX2F4Q', 'KubeCon session combining MCP Kubernetes tools with runbook RAG playbooks for safe autonomous triage.']
  ],
  'agent-k8s-controllers': [
    ['Tutorial: How to Write a K8s Reconciler with controller-runtime (CNCF)', 'https://www.youtube.com/watch?v=Npvz84HpO3o', 'Official CNCF tutorial explaining Kubernetes Watch streams, Reconcile loops, and CRD controller mechanics.'],
    ['Custom K8s Controllers: Informers & WorkQueues Explained', 'https://www.youtube.com/watch?v=wkNmu9tcttU', 'Deep dive into SharedInformer caches, WorkQueue coalescing/deduplication, and idempotent status updates.'],
    ['kagent Explained: Orchestrating AI Agent Crews in Kubernetes', 'https://www.youtube.com/watch?v=9e2VAKmHft8', 'Architectural walkthrough modeling Agents & MCPToolServers natively as Kubernetes Custom Resources.']
  ],
  'k8s-rca-agent': [
    ['How K8sGPT Is Transforming Enterprise K8s Ops (KubeCon)', 'https://www.youtube.com/watch?v=EXtCejkOJB0', 'KubeCon talk showing how K8sGPT deterministic Go analyzers pre-filter cluster failures before calling an LLM.'],
    ['Kubernetes Troubleshooting Made Easy with HolmesGPT', 'https://www.youtube.com/watch?v=uUyLLOM0Ht4', 'Demo correlating Prometheus alerts, Pod logs, and recent Git changes with HolmesGPT root-cause analysis.'],
    ['Headlamp + HolmesGPT AI Assistant (KubeCon Keynote)', 'https://www.youtube.com/watch?v=3jBSrGR9VEA', 'KubeCon keynote showing evidence-cited AI incident diagnosis embedded inside the Headlamp Kubernetes UI.']
  ],
  'gitops-self-healing': [
    ['Argo CD Auto Sync, Self-Healing & Rollbacks Explained', 'https://www.youtube.com/watch?v=GLay2GCwVVY', 'Shows why imperative kubectl edits conflict with Argo CD selfHeal and how declarative Git PRs converge cleanly.'],
    ['How to Secure GitOps with Argo CD & Kyverno (Akuity)', 'https://www.youtube.com/watch?v=umb18amHFvo', 'Policy-as-code GitOps pipeline validating AI/dev manifests with Kyverno admission gates before cluster sync.'],
    ['GitOps with Argo CD Self-Healing Walkthrough', 'https://www.youtube.com/watch?v=ynX0e_qn34k', 'Practical demo showing drift detection, auto-sync reconciliation, and safe rollback loops on Kubernetes.']
  ],
  'gpu-scheduling-dra': [
    ['Deep Dive Into the NVIDIA DRA Driver on Kubernetes (KubeCon)', 'https://www.youtube.com/watch?v=vYDpOV7IvEc', 'NVIDIA engineers explain Dynamic Resource Allocation (DRA), CEL GPU claims, NVLink topology & MIG sharing.'],
    ['Mastering GPU Management in K8s with NVIDIA GPU Operator (CNCF)', 'https://www.youtube.com/watch?v=jbpIFCkEEng', 'Official CNCF talk covering NVIDIA GPU Operator drivers, Device Plugin, DCGM telemetry & multi-tenancy.'],
    ['Device Plugins 2.0: Dynamic Resource Allocation & MIG (KubeCon)', 'https://www.youtube.com/watch?v=_fi9asserLE', 'How DRA replaces legacy integer GPU plugins with structured dynamic MIG & heterogeneous accelerator claims.']
  ],
  'llm-serving-vllm': [
    ['Gateway API Inference Extension (InferencePool) Walkthrough', 'https://www.youtube.com/watch?v=5sAB9_fScMo', 'How Endpoint Picker (EPP) inspects vLLM KV-cache utilization & queue depth to route multi-turn requests smartly.'],
    ['Deploying vLLM on Kubernetes: High-Throughput Serving', 'https://www.youtube.com/watch?v=Rk-VdzOAiv8', 'Walkthrough of vLLM PagedAttention, continuous batching, GPU VRAM flags, and K8s Service exposure.'],
    ['vLLM Scalable GPU Inference Tutorial on Kubernetes', 'https://www.youtube.com/watch?v=FjBEgpTCC28', 'Step-by-step setup running vLLM on Kubernetes GPUs with autoscaling and OpenAI-compatible endpoints.']
  ],
  'disaggregated-kv-cache': [
    ['Distributed Multi-Node Inference Using LeaderWorkerSet (CNCF)', 'https://www.youtube.com/watch?v=Al51wafTrRE', 'Google engineers explain LWS for atomic multi-node 70B/405B inference groups with group-level restarts.'],
    ['LLM Inference at Scale: Prefill-Decode Disaggregation (CNCF)', 'https://www.youtube.com/watch?v=KtnD-wILqb0', 'How separating Prefill compute pools from Decode streaming pools stops 64K-token prompts from stalling TTFT/TPOT.'],
    ['LLMs on K8s: Squeeze 5x GPU Efficiency with LMCache (CNCF)', 'https://www.youtube.com/watch?v=2YCDvZokqnk', 'Offloading and sharing cold KV-cache prefix blocks across CPU RAM/NVMe clusters via LMCache.']
  ],
  'runbook-rag-memory': [
    ['The Complete Guide to Hybrid Search in RAG (BM25 + Vectors + Reranker)', 'https://www.youtube.com/watch?v=XvKiTfd6Xvo&vl=en', 'End-to-end engineering guide on why dense vectors + sparse BM25 + cross-encoder reranking beats vector-only RAG.'],
    ['Qdrant Hybrid Search in Python: BM25 + Dense Vectors (RRF)', 'https://www.youtube.com/watch?v=t0h2-F1AHqA', 'Full implementation combining dense embeddings and BM25 sparse vectors inside Qdrant using Reciprocal Rank Fusion.'],
    ['Qdrant Hybrid Search Implementation Tutorial', 'https://www.youtube.com/watch?v=QuDGpV9Nhzc', 'Hands-on indexing and querying walkthrough for production vector + keyword retrieval pipelines.']
  ],
  'agent-evals-observability': [
    ['Ultimate OpenTelemetry Guide for Tracing AI Applications (Arize)', 'https://www.youtube.com/watch?v=fHGSxOhWO-g', 'Complete walkthrough of OTel GenAI spans, trace waterfalls, LLM-as-a-judge evals & regression scoring.'],
    ['How to Set Up LLM Tracing in Minutes with OpenTelemetry', 'https://www.youtube.com/watch?v=GRuItd_7raY', 'Capturing multi-turn agent tool calls, token counts & latencies via OpenTelemetry semantic conventions.'],
    ['Arize Phoenix: Open-Source Agent Tracing & Evals', 'https://www.youtube.com/watch?v=5PXRRXM8Iqo', 'Inspecting multi-step agent failures and running deterministic offline golden-dataset evaluations locally.']
  ],
  'agent-rbac-blast-radius': [
    ['Integrating Envoy AI Gateway & Kyverno Authz (KubeCon)', 'https://www.youtube.com/watch?v=RdiFmPCYOg4', 'KubeCon session enforcing policy guardrails and authorization checks on AI agents and gateway payloads.'],
    ['10 Layers Deep: Securing an AI Agent Gateway on K8s (DevConf)', 'https://www.youtube.com/watch?v=qKoNIOoXftU', 'Defense-in-depth blueprint covering prompt injection filtering, RBAC scoping, circuit breakers & runtime isolation.'],
    ['AI on K8s Is Just a Pod With a GPU — Architecture & Safety (CNCF)', 'https://www.youtube.com/watch?v=obUur2Nckes', 'Why standard Pod assumptions fail for AI workloads and how to harden multi-tenant agent boundaries.']
  ],
  'ai-gateway-finops': [
    ['Taming AI Sprawl: First Look at Envoy AI Gateway (CNCF)', 'https://www.youtube.com/watch?v=T9RX7cgeYKA', 'How Envoy AI Gateway implements model tiering, token-per-minute (TPM) limits, and automated 429 failover on K8s.'],
    ['Semantic Caching with Redis & Valkey: Cut LLM Cost & Latency', 'https://www.youtube.com/watch?v=7vdFUJgGOSs', 'Using vector similarity caching in Redis/Valkey to answer repeat queries in milliseconds at zero token cost.'],
    ['Learn Kubernetes Cost Best Practices With OpenCost (CNCF)', 'https://www.youtube.com/watch?v=xzff3lWGnPQ', 'CNCF OpenCost maintainer talk on granular namespace/GPU cost allocation and eliminating idle compute waste.']
  ],
  'kueue-volcano-gang-scheduling': [
    ['Topology-Aware Scheduling for AI Training & Inference With Kueue (CNCF)', 'https://www.youtube.com/watch?v=yvIW_fx2ms8', 'Google & Meta maintainers explain Kueue ClusterQueues, Cohort GPU borrowing & topology-aware batch admission.'],
    ['Volcano Intro & Deep Dive: Gang Scheduling on Kubernetes (CNCF)', 'https://www.youtube.com/watch?v=a76CajRhsX0', 'Klaus Ma walks through Volcano PodGroup all-or-nothing coscheduling and preventing distributed NCCL deadlocks.'],
    ['HAMi + Volcano/Kueue: Scheduling Seven AI Chips on K8s (CNCF)', 'https://www.youtube.com/watch?v=VAWw5CujiR8', 'Deep dive into HAMi fractional vGPU memory/core isolation and collaborative scheduling with Volcano & Kueue.']
  ],
  'fluid-model-caching-karmada': [
    ['Fluid: K8s-Native Distributed Dataset Orchestrator & Accelerator (CNCF)', 'https://www.youtube.com/watch?v=ZXWI7oEBYek', 'KubeCon session showing how Fluid Dataset + AlluxioRuntime mounts S3 weights into NVMe cache PVCs for fast boots.'],
    ['Karmada in Action: Scaling AI Workloads Across Multi-Cluster (CNCF)', 'https://www.youtube.com/watch?v=M1-yTjC2hTI', 'Huawei & Bloomberg demonstrate Karmada multi-cluster AI scheduling and cross-region GPU spillover.'],
    ['Efficient Multi-Cluster GPU Management with Karmada & Volcano (CNCF)', 'https://www.youtube.com/watch?v=fqERIe_qWLs', 'Solving GPU fragmentation across hybrid on-prem & cloud clusters using federated scheduling policies.']
  ],
  'kserve-kaito-aibrix': [
    ['Fast Inference, Furious Scaling: vLLM With KServe (Linux Foundation)', 'https://www.youtube.com/watch?v=Q4OkkBiO95c', 'How KServe InferenceService combines Transformers, vLLM Predictors, canary traffic & scale-to-zero on K8s.'],
    ['KAITO: Zero-Ops AI/ML Inference & Tuning in Kubernetes (AKS)', 'https://www.youtube.com/watch?v=ItVNurreU-g', 'Deploying auto-sized GPU nodes and preset-tuned vLLM runtimes using a single KAITO Workspace CRD.'],
    ['Introducing AIBrix: Cost-Effective K8s Control Plane for vLLM (CNCF)', 'https://www.youtube.com/watch?v=QAhx8kdzvEI', 'ByteDance / CNCF talk on AIBrix dynamic Multi-LoRA ModelAdapters, Envoy ExtProc routing & KV-aware autoscaling.']
  ],
  'kubeflow-training-posttraining': [
    ['Democratizing AI Model Training on K8s with Kubeflow TrainJob (CNCF)', 'https://www.youtube.com/watch?v=Lgy4ir1AhYw', 'How Kubeflow Training Operator orchestrates fault-tolerant distributed PyTorch/FSDP jobs on Kubernetes.'],
    ['KubeRay Is Joining CNCF: Scaling Ray & Post-Training on K8s (CNCF)', 'https://www.youtube.com/watch?v=UXnxJc813rk', 'Running elastic RayClusters on Kubernetes for distributed post-training, RLHF rollout pools, and batch data.'],
    ['Building a Cloud-Native Feature Store with Feast on Kubeflow (CNCF)', 'https://www.youtube.com/watch?v=OMCV9aE5SYU', 'Ensuring offline training & real-time Valkey/Redis serving feature parity on Kubernetes with Feast.']
  ],
  'langgraph-temporal-memory': [
    ['Building Distributed Agents with LangGraph + Temporal (Temporal)', 'https://www.youtube.com/watch?v=jCHWup7-m8o', 'Official Temporal walkthrough making multi-step LangGraph workflows crash-proof across Pod evictions & HITL waits.'],
    ['Durable Workflows for AI Agents: Temporal & LangGraph Architecture', 'https://www.youtube.com/watch?v=JcXzGsHb9KE', 'Deep dive comparing deterministic event-history replay in Temporal against fragile in-memory agent loops.'],
    ['How AI Agent Memory Actually Works (Mem0, Letta, Zep)', 'https://www.youtube.com/watch?v=x1fawQEJXEQ', 'Engineering breakdown of persistent core/archival memory architectures (Mem0 & Letta) backed by vector & graph DBs.']
  ],
  'nemo-guardrails-sandboxes': [
    ['How Kata Containers Reinvents the Sandbox for AI Agents (CNCF)', 'https://www.youtube.com/watch?v=mmDKe9nOBnU', 'KubeCon session on hardware-isolated Firecracker/Kata microVM RuntimeClasses booting in ~100ms for agent code.'],
    ['AI Agent Sandboxes: Your Container Isn’t One (MicroVMs vs runc)', 'https://www.youtube.com/watch?v=pvh4lbc0Ssc', 'Why untrusted LLM-written Python escapes standard runc namespaces and how Kata/Firecracker/gVisor stops it.'],
    ['NVIDIA NeMo Guardrails Explained: Colang & Policy Enforcement', 'https://www.youtube.com/watch?v=n790dUYRAmY', 'Walkthrough of NeMo Guardrails blocking prompt injections, jailbreaks & off-topic turns ahead of inference GPUs.']
  ],
  'openlit-deepflow-evals': [
    ['Network-Centric Distributed Tracing with DeepFlow eBPF (SIGCOMM)', 'https://www.youtube.com/watch?v=Bz_HTqFYUYA', 'How DeepFlow uses kernel eBPF DaemonSets to trace unmodified Kubernetes Pods, DNS & SSE streams with zero SDK code.'],
    ['Observing AI Applications with OpenLIT & OpenTelemetry (NDC)', 'https://www.youtube.com/watch?v=PKZXaQ6TD6k', 'Carly Richmond demonstrates OpenLIT emitting standardized gen_ai.* telemetry & costs into Grafana & Prometheus.'],
    ['OpenLLMetry Is All You Need + DeepEval Unit Testing (AI Engineer)', 'https://www.youtube.com/watch?v=KVgbERRPU4M', 'Combining OpenLLMetry OTel instrumentation with CI quality gates to catch hallucinations before deployment.']
  ]
};

const MODULE_YT_DEFAULTS = {
  m1: LESSON_YT_OVERRIDES['aiops-signal-pipeline'],
  m2: LESSON_YT_OVERRIDES['mcp-k8s-tools'],
  m3: LESSON_YT_OVERRIDES['k8s-rca-agent'],
  m4: LESSON_YT_OVERRIDES['llm-serving-vllm'],
  m5: LESSON_YT_OVERRIDES['runbook-rag-memory'],
  m6: LESSON_YT_OVERRIDES['agent-rbac-blast-radius'],
  m7: LESSON_YT_OVERRIDES['kueue-volcano-gang-scheduling'],
  m8: LESSON_YT_OVERRIDES['kserve-kaito-aibrix'],
  m9: LESSON_YT_OVERRIDES['langgraph-temporal-memory']
};

/* Plain-English Intuition & Study Notes for all 56 steps (14 lessons x 4 steps) */
const STEP_DEEP_NOTES = {
  'aiops-signal-pipeline:0': 'Think of an OTel Collector like an emergency dispatcher putting vitals, lab scans, and patient history into one labeled folder so the on-call doctor never has to guess from a single symptom.',
  'aiops-signal-pipeline:1': 'Instead of waking 84 detectives for 84 smoke alarms in the same office building, deterministic grouping spots that all smoke comes from one kitchen oven and creates 1 incident.',
  'aiops-signal-pipeline:2': 'A topology graph works like a power-grid map: when neighborhood lights flicker, tracing upstream immediately separates the broken substation (`pay-db-0` PVC) from flickering houses (`checkout`).',
  'aiops-signal-pipeline:3': 'LLMs reason sharpest on clean, dense facts. Compacting 12,000 raw log lines into 14 clustered lines + Git diff + redacted secrets cuts cost and eliminates context-window distraction.',

  'anomaly-predictive-ops:0': 'Static CPU thresholds are like an alarm that rings every rush hour at 9 AM even when traffic is healthy—seasonal ML learns your normal Monday rush vs a real 2 PM outage.',
  'anomaly-predictive-ops:1': '`predict_linear()` acts like checking your car fuel gauge’s burn rate: instead of waiting to stall on the highway at 3 AM, you get a daytime warning 4 hours before running dry.',
  'anomaly-predictive-ops:2': 'Reactive scaling fixes congestion after users already feel it; predictive scaling opens extra lanes 10 minutes before the morning tour buses arrive so GPU weights are already warm.',
  'anomaly-predictive-ops:3': 'When Kubernetes restarts a crashed Pod, valuable logs can vanish. Automated snapshotting grabs `--previous` logs and heap dumps immediately so the AIOps agent never investigates blind.',

  'agent-reconcile-loop:0': 'Just like a Kubernetes Controller only wakes when a Watch event arrives, an event-driven agent costs $0 while idle and caps every run at 8 steps and $0.25.',
  'agent-reconcile-loop:1': 'Rather than dumping the entire cluster into a prompt, the agent forms a hypothesis ("503 means check EndpointSlices first") and calls narrow JSON-schema tools one step at a time.',
  'agent-reconcile-loop:2': 'Every root-cause claim must point to an exact tool receipt (an Event, EndpointSlice count, or Git SHA)—turning guesswork into verifiable evidence in ~11 seconds.',
  'agent-reconcile-loop:3': 'Engineers verify a clean 2-line Pull Request 10x faster than hunting through 12 dashboards. HITL gives you nearly all the MTTR speedup with zero autonomous-outage risk.',

  'mcp-k8s-tools:0': 'MCP is the USB-C standard for AI tools: build one hardened Kubernetes MCP Server and any compatible agent or IDE client can plug into it cleanly.',
  'mcp-k8s-tools:1': 'Give the AI inspector a flashlight and clipboard (`get/list`), never the vault keys (`Secrets`) or sledgehammers (`delete`/`exec`)—and clamp log lines so one noisy app cannot overflow context.',
  'mcp-k8s-tools:2': 'Running dynamic dry-runs or Kustomize diffs inside a networkless gVisor sandbox ensures that even malformed tool inputs cannot reach cloud metadata or credentials.',
  'mcp-k8s-tools:3': 'Asking one model to pick from 60 tools invites wrong tool calls. Splitting into a Supervisor plus 3 focused specialists (4–5 tools each) boosts accuracy dramatically.',

  'agent-k8s-controllers:0': 'Modeling Agents as Kubernetes CRDs (`Agent`, `MCPToolServer`) means prompt changes, model upgrades, and tool permissions live in Git alongside your application manifests.',
  'agent-k8s-controllers:1': 'Using the alert fingerprint as the `IncidentInvestigation` CR name lets the controller WorkQueue deduplicate bursts automatically so 1 outage never triggers 10 parallel LLM bills.',
  'agent-k8s-controllers:2': 'Agentgateway acts like an Envoy/Ingress built specifically for AI agents—verifying SPIFFE/mTLS identity, enforcing per-tool ACLs, and emitting OTel audit spans centrally.',
  'agent-k8s-controllers:3': 'Two active/standby replicas sharing a Kubernetes `Lease` behave like two captains sharing one relay baton: if Captain A crashes, Captain B waits for the TTL and takes over without split-brain PRs.',

  'k8s-rca-agent:0': 'Why pay an LLM to inspect 400 healthy Pods? Fast deterministic Go rules scan the cluster in ~80ms for $0 and hand only broken resources to the LLM.',
  'k8s-rca-agent:1': 'Most outages start right after a deploy. Cross-checking crash timestamps against ArgoCD syncs and Git diffs immediately pins down PR #412’s cache-size bump.',
  'k8s-rca-agent:2': 'Listing "Ruled-Out Hypotheses" (like "Node RAM healthy at 42%") is as valuable as the root cause itself—it stops on-call SREs from wasting 15 minutes re-checking healthy systems.',
  'k8s-rca-agent:3': 'When the paged engineer opens Slack 45 seconds after an alert, a complete cited briefing and ready-to-review PR are already waiting—cutting diagnostic toil by ~70%.',

  'gitops-self-healing:0': 'Running imperative `kubectl patch` in an ArgoCD cluster is like painting over a store sign without updating HQ blueprints—ArgoCD immediately repaints it back, causing an endless tug-of-war.',
  'gitops-self-healing:1': 'Treat AI agents like disciplined junior engineers: they open a minimal Git branch PR with full RCA citations attached, never SSH-ing or patching live prod.',
  'gitops-self-healing:2': 'Never ask an LLM to grade its own YAML safety. Deterministic `kubeconform` + Kyverno rules hard-block oversized memory limits or root containers before merge.',
  'gitops-self-healing:3': 'True self-healing never stops at `git merge`: the agent watches Prometheus SLIs for 5 minutes post-sync and auto-reverts if errors don’t drop to zero.',

  'gpu-scheduling-dra:0': 'The GPU Operator automates fragile CUDA driver installs across nodes and deploys DCGM Exporter so Prometheus sees live GPU VRAM and compute utilization.',
  'gpu-scheduling-dra:1': 'Time-slicing is sharing one desk with roommates (one OOM crashes everyone); hardware MIG builds solid soundproof cubicles inside an H100 so 4–7 models run safely on one GPU.',
  'gpu-scheduling-dra:2': 'Old Device Plugins only count whole GPUs (`gpu: 2`), blind to NVLink or VRAM size. DRA lets Pods write CEL queries like `memory >= 80` for exact hardware topology placement.',
  'gpu-scheduling-dra:3': 'Tainting GPU NodePools keeps normal web apps off expensive GPUs, while streaming model weights from regional NVMe/S3 caches avoids slow 30GB container image pulls.',

  'llm-serving-vllm:0': 'PagedAttention manages GPU KV-Cache like virtual OS memory pages—eliminating fragmentation so one GPU serves up to 8x more concurrent token streams.',
  'llm-serving-vllm:1': 'Instead of making a 6-turn ReAct agent re-read its 12K system prompt on a random Pod each turn, `InferencePool` routes it back to the Pod whose KV-Cache already holds those tokens.',
  'llm-serving-vllm:2': 'An overloaded vLLM Pod often shows only 15% host CPU while its GPU KV-Cache is 95% full. Scaling via KEDA on `vllm:gpu_cache_usage_perc` scales before users time out.',
  'llm-serving-vllm:3': 'Instead of paying for 10 dedicated GPUs for 10 fine-tuned tasks, Multi-LoRA keeps 1 base model in VRAM and swaps tiny 50MB adapters per request.',

  'disaggregated-kv-cache:0': 'A 2-node 16-GPU model cannot restart half-broken. `LeaderWorkerSet` manages Leader + Worker Pods as one atomic unit with shared headless DNS.',
  'disaggregated-kv-cache:1': 'Splitting Prefill (reading huge 64K prompts) onto one GPU pool and Decode (streaming chat tokens) onto another ensures giant log dumps never freeze live user chats.',
  'disaggregated-kv-cache:2': 'When GPU HBM fills up, LMCache spills cold prefix KV blocks into fast host CPU DRAM/NVMe instead of throwing them away—reloading them 5x faster than recomputing.',
  'disaggregated-kv-cache:3': 'Tagging live Sev-1 triage as `Critical` and overnight batch summarization as `Sheddable` guarantees urgent SRE queries never wait behind background jobs.',

  'runbook-rag-memory:0': 'Generic LLMs don’t know your company’s Kafka topics or rollback flags. A Git-triggered indexing job keeps Qdrant/pgvector synced with your latest team runbooks.',
  'runbook-rag-memory:1': 'Dense vectors understand concepts ("disk full"), while BM25 matches exact license plates (`ERR_NETPOL_DROP_443`); fusing both with RRF finds the exact runbook every time.',
  'runbook-rag-memory:2': 'GraphRAG connects text runbooks to live microservice dependencies so a downstream checkout alert automatically surfaces the upstream Redis failover runbook.',
  'runbook-rag-memory:3': 'Senior SREs trust tools that know what they don’t know: if retrieval confidence is `< 0.65`, the agent abstains and escalates rather than inventing `kubectl` flags.',

  'agent-evals-observability:0': 'OpenTelemetry GenAI spans turn opaque agent runs into crisp waterfalls showing exact latency, token burn, and output for every LLM and MCP step.',
  'agent-evals-observability:1': 'Watching `steps_per_incident` and `tool_error_rate` in Grafana catches broken MCP schemas or looping agents in minutes rather than at the end-of-month cloud bill.',
  'agent-evals-observability:2': 'Treat prompts like production code: replay 50 historical Kubernetes incidents in CI on every PR to guarantee zero accuracy drops or unsafe command regressions.',
  'agent-evals-observability:3': 'Shadow Mode puts a cheaper/newer model in the passenger seat on live alerts—logging its RCAs silently so you prove equal accuracy at 1/8th cost before switching prod.',

  'agent-rbac-blast-radius:0': 'Treat every Pod log and HTTP header like untrusted public mail: wrap it in `<untrusted_log>` data tags AND remove `delete` permissions from the MCP ServiceAccount.',
  'agent-rbac-blast-radius:1': 'Earn autonomy progressively: start with L1 Read-Only RCA, standardize on L2 GitOps PR + Human Approval for prod, and reserve L3 auto-actions for narrow low-risk staging tasks.',
  'agent-rbac-blast-radius:2': 'Never rely on an LLM to count its own retries. Hard middleware circuit breakers (max 8 hops, $0.25 cap, kill-switch ConfigMap) pull the plug deterministically.',
  'agent-rbac-blast-radius:3': 'Auditing `kubectl auth can-i --list` in CI guarantees your agent ServiceAccount never drifts into holding cluster-wide Secrets or `pods/exec` permissions.',

  'ai-gateway-finops:0': 'Don’t pay flagship reasoning rates to classify routine Warning logs—route 80% of simple tasks to fast 8B/Flash models and reserve frontier LLMs for complex multi-service RCAs.',
  'ai-gateway-finops:1': 'Semantic Caching spots repeat alert questions via cosine similarity (`>0.96`) and returns cached verified answers in 15ms for $0—scoped strictly by namespace + short TTL.',
  'ai-gateway-finops:2': 'When an external cloud LLM hits `429 Too Many Requests` during a major outage, an internal AI Gateway fails over seamlessly to your in-cluster vLLM pool.',
  'ai-gateway-finops:3': 'Combining OpenCost + DCGM chargeback with KEDA HTTP scale-to-zero overnight cuts idle dev/eval GPU cloud bills by 55–65% automatically.',

  'kueue-volcano-gang-scheduling:0': 'Default `kube-scheduler` treats 4 distributed PyTorch workers like unrelated roommates—handing 3 rooms to Team A and 3 to Team B so neither team can move in, deadlocking GPUs.',
  'kueue-volcano-gang-scheduling:1': 'Kueue acts like a restaurant waitlist manager: jobs wait cleanly off-floor until a full 8-seat table (quota + borrowed capacity) opens, then everyone is seated simultaneously.',
  'kueue-volcano-gang-scheduling:2': 'Volcano builds on gang admission with InfiniBand/NVLink topology rules—making sure all 8 teammates sit in the same soundproof booth rather than across different buildings.',
  'kueue-volcano-gang-scheduling:3': 'HAMi works like virtual memory partitioning inside an A100: your 8B model gets a firm 12GB VRAM fence (`nvidia.com/gpumem`) so an embedding spike can never crash neighbors.',

  'fluid-model-caching-karmada:0': 'Scaling 10 inference replicas while each Pod downloads 140GB over public WAN turns fast autoscaling into a 14-minute traffic jam of empty GPUs.',
  'fluid-model-caching-karmada:1': 'CNCF Fluid pulls weights once into node NVMe cache and hands every new Pod a standard PVC—cutting 70B cold starts from 14 minutes down to 28 seconds.',
  'fluid-model-caching-karmada:2': 'Separating tiny Python app containers from immutable OCI ModelPack weight artifacts keeps CI fast while CubeFS/JuiceFS safely persist petabyte training checkpoints.',
  'fluid-model-caching-karmada:3': 'Karmada acts as a global GPU traffic director: fill your cheap on-prem DGX rack to 100% first (`Aggregated`), then overflow surge replicas cleanly into cloud Spot clusters.',

  'kserve-kaito-aibrix:0': 'KServe packages Transformers, vLLM Predictors, canary traffic splits, and Knative scale-to-zero behind one declarative `InferenceService` CRD—perfect for large enterprise model fleets.',
  'kserve-kaito-aibrix:1': 'KAITO removes hundreds of lines of GPU node & vLLM tuning YAML: specify `workspace-qwen-14b` and an A100 SKU, and KAITO provisions the VM and tuned runtime automatically.',
  'kserve-kaito-aibrix:2': 'AIBrix lets 200 fine-tuned customer LoRAs hitchhike on one shared 70B base model, using Envoy ExtProc so requests always land on a Pod whose adapter + KV prefix are already hot.',
  'kserve-kaito-aibrix:3': 'Standardizing behind Gateway API `InferencePool` lets SGLang handle complex JSON/agent loops while TensorRT-LLM maximizes raw H100 batch TPS and `llama.cpp` serves cheap CPU triage.',

  'kubeflow-training-posttraining:0': 'When a Spot GPU node drops with CUDA Xid 79 at hour 6 of training, Kubeflow Training Operator automatically relaunches that rank and resumes from the last CubeFS checkpoint.',
  'kubeflow-training-posttraining:1': 'KubeRay lets post-training frameworks like `verl` pair fast vLLM rollout GPUs right next to FSDP gradient-update GPUs inside a single elastic `RayJob` scheduled by Kueue.',
  'kubeflow-training-posttraining:2': 'Feast eliminates training/serving skew by writing Spark/Kafka incident features into both offline Iceberg Parquet (for post-training) and <4ms Valkey caches (for live agents).',
  'kubeflow-training-posttraining:3': 'Kubeflow Model Registry pins every promoted weight to an immutable `@sha256` digest and DeepEval score, triggering declarative Argo CD + KServe canary rollouts.',

  'langgraph-temporal-memory:0': 'Kagent runs SRE agents natively as K8s CRDs while LangGraph, CrewAI, and AutoGen microservices collaborate across namespaces using MCP tool servers and A2A agent cards.',
  'langgraph-temporal-memory:1': 'Wrapping LangGraph tool calls inside Temporal Activities means a Pod eviction at step 14 replays steps 1–14 from cache and resumes seamlessly at step 15—even after 48-hour HITL pauses.',
  'langgraph-temporal-memory:2': 'Teams deploy Dify or n8n Helm charts for rapid visual workflow authoring, while routing every model call through internal Envoy AI Gateway so credentials stay centralized.',
  'langgraph-temporal-memory:3': 'Combining Mem0/Letta with Qdrant vectors AND Neo4j/FalkorDB graphs lets agents remember past outages AND trace multi-hop `Service -> Redis -> Node` dependencies accurately.',

  'nemo-guardrails-sandboxes:0': 'NVIDIA NeMo Guardrails & LLM Guard act as a 35ms security checkpoint between Gateway and GPU—stopping Colang policy violations and PII leaks before wasting a single 70B token.',
  'nemo-guardrails-sandboxes:1': 'Never let `exec()` run LLM-authored scripts on a shared host kernel: swap `runtimeClassName` to `kata` or `gvisor` (or E2B Firecracker) with `automountServiceAccountToken: false`.',
  'nemo-guardrails-sandboxes:2': 'Keycloak binds every MCP call to short-lived On-Behalf-Of user permissions, while Kyverno hard-blocks any unsafe Pod/image manifest before Kubernetes etcd ever sees it.',
  'nemo-guardrails-sandboxes:3': 'Envoy AI Gateway, kgateway, and Higress unify OpenAI and MCP endpoints while capping tokens-per-minute and failing over automatically from external 429s to in-cluster vLLM.',

  'openlit-deepflow-evals:0': 'DeepFlow uses kernel eBPF DaemonSets to trace unmodified vLLM, Qdrant, DNS, and Dify pods at L7—finding hidden 1.8s conntrack or DNS stalls without editing application code.',
  'openlit-deepflow-evals:1': 'OpenLIT and OpenLLMetry emit standardized `gen_ai.*` OpenTelemetry spans through one OTel Collector—correlating token dollar cost in Grafana directly with DCGM GPU load and Phoenix traces.',
  'openlit-deepflow-evals:2': 'Running DeepEval, Ragas, and Promptfoo in Kubernetes CI jobs blocks prompt or chunking regressions automatically whenever Faithfulness or Context Recall drops below threshold.',
  'openlit-deepflow-evals:3': 'Closing the AI flywheel exports redacted OpenLIT production failures into weekly golden Ragas benchmarks and Axolotl/verl alignment runs so outages never repeat twice.'
};

/* Helper resolving step-level reference texts & direct YouTube video walkthroughs */
function getStepResources(lesson, stepIndex) {
  const allRefs = LESSON_REFS[lesson.id] || [];
  const allVids = LESSON_YT_OVERRIDES[lesson.id] || MODULE_YT_DEFAULTS[lesson.moduleId] || [];

  const pickPair = (arr, idx) => arr.length ? [arr[idx % arr.length], arr[(idx + 1) % arr.length]].filter((v, i, a) => a.indexOf(v) === i) : [];
  const refs = pickPair(allRefs, stepIndex);
  const vids = pickPair(allVids, stepIndex);

  return { refs, vids };
}

const CURATED_CHANNELS = [
  {
    id: 'cncf',
    name: 'CNCF [Cloud Native Computing Foundation]',
    handle: '@cncf',
    url: 'https://www.youtube.com/@cncf',
    tracks: ['AIOPS', 'AGENTIC', 'GENAI', 'MCP'],
    specialty: 'KubeCon AI + Kueue + LWS + DRA + Kata Talks',
    summary: 'Official KubeCon + CloudNativeCon sessions covering Kubernetes Dynamic Resource Allocation (DRA), LeaderWorkerSet, Kueue, Volcano, HAMi, Fluid, Karmada, and Envoy AI Gateway.',
    featured: [
      ['KubeCon: Kubernetes DRA Driver for NVIDIA GPUs', 'https://www.youtube.com/watch?v=vYDpOV7IvEc'],
      ['KubeCon: LeaderWorkerSet Multi-Node LLM Serving', 'https://www.youtube.com/watch?v=Al51wafTrRE']
    ],
    relatedLessons: ['llm-serving-vllm', 'gpu-scheduling-dra', 'disaggregated-kv-cache', 'agent-k8s-controllers', 'kueue-volcano-gang-scheduling', 'fluid-model-caching-karmada', 'kserve-kaito-aibrix']
  },
  {
    id: 'kubesimplify',
    name: 'Is it Observable & Kubesimplify',
    handle: '@IsitObservable',
    url: 'https://www.youtube.com/@IsitObservable',
    tracks: ['AIOPS', 'MCP', 'GENAI', 'GUARDRAIL'],
    specialty: 'Kagent, K8sGPT, Cilium Hubble eBPF & Observability',
    summary: 'Deep technical demos exploring CNCF Kagent agent orchestration, Cilium + Hubble eBPF tracing with Thomas Graf, K8sGPT diagnostics, and OTel observability.',
    featured: [
      ['kagent Explained: AI Agent Crews in Kubernetes', 'https://www.youtube.com/watch?v=9e2VAKmHft8'],
      ['What Are Cilium & Hubble? (With Thomas Graf)', 'https://www.youtube.com/watch?v=H5RqSAX-eo4']
    ],
    relatedLessons: ['k8s-rca-agent', 'gitops-self-healing', 'aiops-signal-pipeline', 'agent-k8s-controllers']
  },
  {
    id: 'devopstoolkit',
    name: 'DevOps Toolkit',
    handle: '@DevOpsToolkit',
    url: 'https://www.youtube.com/@DevOpsToolkit',
    tracks: ['AGENTIC', 'MCP', 'AIOPS'],
    specialty: 'Agentic SRE, MCP Tools on K8s & GitOps Workflows',
    summary: 'Viktor Farcic’s practical engineering demos on running MCP tool servers on Kubernetes vs Docker, AI infrastructure automation, and cloud-native SRE workflows.',
    featured: [
      ['How to Run MCP Servers: Docker vs Kubernetes', 'https://www.youtube.com/watch?v=MHf-M8qOogY'],
      ['Argo CD Auto Sync, Self-Healing & Kyverno GitOps', 'https://www.youtube.com/watch?v=umb18amHFvo']
    ],
    relatedLessons: ['mcp-k8s-tools', 'agent-k8s-controllers', 'gitops-self-healing']
  },
  {
    id: 'nvidia',
    name: 'NVIDIA & GPU Infrastructure Talks',
    handle: '@NVIDIADeveloper',
    url: 'https://www.youtube.com/@NVIDIADeveloper',
    tracks: ['GENAI'],
    specialty: 'GPU Operator, MIG Slicing, DRA & Disaggregated KV',
    summary: 'Deep engineering walkthroughs on Kubernetes GPU Operator, DCGM telemetry, Multi-Instance GPU (MIG) slicing, DRA drivers, and disaggregated Prefill/Decode inference.',
    featured: [
      ['Mastering GPU Management with NVIDIA GPU Operator', 'https://www.youtube.com/watch?v=jbpIFCkEEng'],
      ['Squeeze 5x GPU Efficiency with LMCache & KV Routing', 'https://www.youtube.com/watch?v=2YCDvZokqnk']
    ],
    relatedLessons: ['gpu-scheduling-dra', 'disaggregated-kv-cache', 'llm-serving-vllm']
  },
  {
    id: 'opentelemetry',
    name: 'OpenTelemetry & Arize AI',
    handle: '@otel_official',
    url: 'https://www.youtube.com/@otel_official',
    tracks: ['AIOPS', 'RAG'],
    specialty: 'OTel Collectors, GenAI Semantic Conventions & eBPF',
    summary: 'Sessions on OTel Collectors, instrumenting LLM/agent tool spans, OpenLIT/OpenLLMetry GenAI observability, and eBPF network-centric tracing with DeepFlow.',
    featured: [
      ['Ultimate OpenTelemetry Guide for Tracing AI Apps', 'https://www.youtube.com/watch?v=fHGSxOhWO-g'],
      ['Observing AI Apps with OpenLIT & OpenTelemetry', 'https://www.youtube.com/watch?v=PKZXaQ6TD6k']
    ],
    relatedLessons: ['aiops-signal-pipeline', 'agent-evals-observability', 'openlit-deepflow-evals']
  },
  {
    id: 'bytebytego',
    name: 'Hybrid RAG & AI Gateway Engineering',
    handle: '@daveebbelaar',
    url: 'https://www.youtube.com/@daveebbelaar',
    tracks: ['RAG', 'AGENTIC', 'GENAI'],
    specialty: 'Hybrid RAG (BM25 + Qdrant), Semantic Cache & Envoy AI GW',
    summary: 'Engineering guides covering Hybrid Dense + BM25 search with Qdrant & RRF, semantic caching with Redis/Valkey, and Envoy AI Gateway multi-provider routing.',
    featured: [
      ['Complete Guide to Hybrid Search in RAG (BM25 + RRF)', 'https://www.youtube.com/watch?v=XvKiTfd6Xvo&vl=en'],
      ['Taming AI Sprawl: Envoy AI Gateway Overview', 'https://www.youtube.com/watch?v=T9RX7cgeYKA']
    ],
    relatedLessons: ['runbook-rag-memory', 'ai-gateway-finops', 'llm-serving-vllm']
  },
  {
    id: 'kubeflow',
    name: 'Kubeflow, KServe & Ray Ecosystem',
    handle: '@KubeflowProject',
    url: 'https://www.youtube.com/@KubeflowProject',
    tracks: ['GENAI', 'AIOPS'],
    specialty: 'TrainJob, KubeRay, KServe, AIBrix, Kueue & Feast',
    summary: 'Community deep dives on elastic training with Kubeflow Training Operator, KServe + vLLM inference, AIBrix multi-LoRA, Feast feature stores, and Kueue quotas.',
    featured: [
      ['KServe + vLLM: Fast Inference & Furious Scaling', 'https://www.youtube.com/watch?v=Q4OkkBiO95c'],
      ['Introducing AIBrix: K8s Control Plane for vLLM', 'https://www.youtube.com/watch?v=QAhx8kdzvEI']
    ],
    relatedLessons: ['kubeflow-training-posttraining', 'kserve-kaito-aibrix', 'kueue-volcano-gang-scheduling']
  },
  {
    id: 'temporal_langchain',
    name: 'Temporal & Agent Security Talks',
    handle: '@Temporalio',
    url: 'https://www.youtube.com/@Temporalio',
    tracks: ['AGENTIC', 'GUARDRAIL', 'RAG'],
    specialty: 'Durable AI Agents, LangGraph, Mem0 & Kata Sandboxes',
    summary: 'Architectural talks on crash-proof agent workflows with Temporal + LangGraph, Mem0/Letta agent memory, and hardware microVM sandboxes with Kata Containers.',
    featured: [
      ['Building Distributed Agents with LangGraph + Temporal', 'https://www.youtube.com/watch?v=jCHWup7-m8o'],
      ['Kata Containers: Reinventing Sandboxes for AI Agents', 'https://www.youtube.com/watch?v=mmDKe9nOBnU']
    ],
    relatedLessons: ['langgraph-temporal-memory', 'nemo-guardrails-sandboxes', 'openlit-deepflow-evals']
  }
];

/* Concrete tools & CNCF technologies surfaced inside each Learn flow */
const LESSON_TOOLS = {
  'aiops-signal-pipeline': ['OpenTelemetry Collector', 'Prometheus', 'Alertmanager', 'Cilium Hubble', 'Loki / Drain'],
  'anomaly-predictive-ops': ['Prometheus', 'PromQL predict_linear', 'KEDA', 'Karpenter', 'pprof'],
  'agent-reconcile-loop': ['CNCF Kagent', 'ReAct Loop', 'EndpointSlices', 'MCP Tools', 'Slack HITL'],
  'mcp-k8s-tools': ['Model Context Protocol (MCP)', 'Kubernetes RBAC', 'gVisor', 'NetworkPolicy', 'Supervisor Agent'],
  'agent-k8s-controllers': ['Kagent CRDs', 'controller-runtime', 'SharedInformer', 'WorkQueue', 'Agentgateway', 'K8s Lease'],
  'k8s-rca-agent': ['K8sGPT', 'HolmesGPT', 'Argo CD', 'Prometheus', 'Slack / PagerDuty'],
  'gitops-self-healing': ['Argo CD', 'Kyverno', 'kubeconform', 'GitOps PRs', 'Prometheus SLIs'],
  'gpu-scheduling-dra': ['NVIDIA GPU Operator', 'DCGM Exporter', 'NVIDIA MIG', 'Kubernetes DRA', 'Karpenter', 'NVLink'],
  'llm-serving-vllm': ['vLLM', 'PagedAttention', 'InferencePool (EPP)', 'KEDA', 'Multi-LoRA'],
  'disaggregated-kv-cache': ['LeaderWorkerSet (LWS)', 'vLLM Disagg P/D', 'NIXL / RDMA', 'LMCache', 'InferenceModel'],
  'runbook-rag-memory': ['Qdrant', 'pgvector', 'BM25 + RRF', 'BGE Embeddings', 'GraphRAG', 'Reranker'],
  'agent-evals-observability': ['OpenTelemetry GenAI', 'Arize Phoenix', 'Grafana', 'Golden Replay CI', 'Shadow Mode'],
  'agent-rbac-blast-radius': ['OWASP LLM Defense', 'Kubernetes RBAC', 'Pod Security Restricted', 'Circuit Breakers', 'kubectl auth can-i'],
  'ai-gateway-finops': ['Envoy AI Gateway', 'LiteLLM', 'Redis Semantic Cache', 'OpenCost', 'DCGM', 'KEDA HTTP'],
  'kueue-volcano-gang-scheduling': ['Kueue', 'Volcano (PodGroup)', 'HAMi (vGPU)', 'Koordinator', 'Topograph', 'PyTorchJob'],
  'fluid-model-caching-karmada': ['CNCF Fluid', 'Alluxio', 'JuiceFS', 'ModelPack OCI', 'CubeFS CSI', 'Ceph CSI', 'Karmada'],
  'kserve-kaito-aibrix': ['KServe', 'Knative', 'KAITO', 'AIBrix', 'vLLM', 'SGLang', 'TensorRT-LLM', 'llama.cpp'],
  'kubeflow-training-posttraining': ['Kubeflow Training Operator', 'KubeRay', 'verl (RLHF)', 'Axolotl', 'LLaMA-Factory', 'DeepSpeed', 'Feast', 'Valkey', 'Model Registry'],
  'langgraph-temporal-memory': ['LangGraph', 'CrewAI', 'AutoGen', 'kagent', 'Google A2A', 'Temporal', 'Dify', 'n8n', 'Mem0', 'Letta', 'Qdrant / Milvus', 'Neo4j / FalkorDB'],
  'nemo-guardrails-sandboxes': ['NeMo Guardrails', 'LLM Guard', 'Kata Containers', 'E2B / Firecracker', 'gVisor', 'Keycloak OIDC', 'Kyverno', 'Envoy AI Gateway', 'kgateway', 'Higress'],
  'openlit-deepflow-evals': ['DeepFlow (eBPF)', 'OpenLIT', 'OpenLLMetry', 'OTel Collector', 'Arize Phoenix', 'Prometheus + Grafana', 'DeepEval', 'Ragas', 'TruLens', 'Promptfoo']
};
