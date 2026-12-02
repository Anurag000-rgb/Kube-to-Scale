# Agentic AI & AIOps on K8s

**Interactive AIOps, Agentic Systems, MCP, and GenAI on Kubernetes visual learning platform.**

Inspired by **Kube to Scale**, this project teaches production AIOps pipelines, Agentic ReAct control loops, Model Context Protocol (MCP) tooling, GitOps-safe remediation, GPU scheduling (MIG/DRA/Karpenter), vLLM & Gateway API Inference Extension, Runbook RAG, LLMOps observability, and AI Guardrails/FinOps through animated 2.5D isometric diagrams, hands-on drills, an interactive AIOps Architecture Lab, and copy-ready manifests.

It runs entirely in the browser with **zero build step** — plain HTML, CSS, and modular vanilla JavaScript.

## Curriculum Tracks

Filterable across every view (`ALL`, `AIOPS`, `AGENTIC`, `MCP`, `GENAI`, `RAG`, `SAFETY`):

- **01. AIOps Foundations & Signals** — Unified OTel + K8s Event correlation, Alertmanager deduplication, topology graphs, seasonal ML baselines, `predict_linear()`, and predictive GPU scaling.
- **02. Agentic AI & MCP on K8s** — Event-driven ReAct loops, HITL approval, Model Context Protocol (MCP) servers, gVisor sandboxes, Supervisor/Specialist routing, K8s-native Agent CRDs (`Kagent`), `Agentgateway`, and Lease HA.
- **03. Autonomous Remediation** — K8sGPT deterministic pre-scans, HolmesGPT Git/ArgoCD change correlation, evidence citations, avoiding imperative `kubectl` drift wars, Kyverno/CI gates, and closed-loop SLI verification.
- **04. GenAI Inference & GPU Infra** — NVIDIA GPU Operator, MIG vs Time-Slicing, Kubernetes DRA (`ResourceClaim`), Karpenter Spot GPU NodePools, vLLM PagedAttention, Gateway API `InferencePool` prefix routing, KEDA KV-Cache scaling, Multi-LoRA, `LeaderWorkerSet` (LWS), Disaggregated Prefill/Decode, and LMCache KV offloading.
- **05. RAG, Memory & LLMOps** — Git-synced Runbook RAG (Qdrant/pgvector), Hybrid Dense + BM25 search, GraphRAG, citation confidence gates, OTel GenAI spans, Golden Incident Replay CI evals, and Shadow Mode rollouts.
- **06. Guardrails & FinOps Safety** — Indirect Prompt Injection defense, Progressive Autonomy Tiers (L1–L3), Agent Circuit Breakers, Read-Only non-Secret RBAC, Envoy AI Gateway model tiering, Semantic Caching, TPM rate limits with local vLLM 429 failover, and Scale-to-Zero GPU FinOps.
- **07. Batch AI, Queuing & Multi-Cluster GPUs** — Kueue `ClusterQueue`/`Cohort` quota borrowing, Volcano `PodGroup` gang scheduling + NVLink/IB topology, HAMi hard-isolated fractional vGPUs, Fluid + Alluxio/JuiceFS NVMe dataset caching, ModelPack OCI weights, CubeFS CSI, and Karmada multi-cluster GPU spillover.
- **08. KServe, KAITO & AIBrix Inference Platforms** — KServe `InferenceService` (Predictor/Transformer/Knative), KAITO `Workspace` zero-ops GPU + tuned vLLM provisioning, AIBrix multi-LoRA `ModelAdapter` + Envoy ExtProc, SGLang/TensorRT-LLM/`llama.cpp`, Kubeflow `PyTorchJob`, KubeRay + `verl`/`Axolotl`, Feast + Valkey, and Kubeflow Model Registry GitOps promotion.
- **09. AI-Native Agents, Workflows & Observability Stack** — LangGraph, CrewAI, AutoGen, `kagent` + A2A agent cards, Temporal durable execution workflows, Dify/n8n Helm stacks, Mem0/Letta + Qdrant/Neo4j Knowledge Graphs, NVIDIA NeMo Guardrails + LLM Guard, Kata/Firecracker/E2B/gVisor `RuntimeClass` sandboxes, Keycloak + Kyverno, Envoy AI Gateway / `kgateway` / Higress, DeepFlow eBPF zero-code tracing, OpenLIT/OpenLLMetry OTel spans, and DeepEval/Ragas/Promptfoo CI gates.

Totals at runtime: **21 interactive lessons across 9 modules (84 animated steps)**, **20 scenario drills**, a **16-item architecture Q&A bank**, **10 hands-on capstone projects (40 milestones)**, **10 copy-ready cheatsheets**, an **AIOps Architecture Lab** with **12 guardrails**, **6 guided missions**, and **6 live fault/attack simulations**, plus **8 curated learning channels**, **63 targeted video walkthroughs**, & **69 official documentation links**.

## Views

- **Learn** — Course-tree sidebar with progress tracking (`localStorage`), animated 2.5D SVG diagrams (including AI brain & GPU chip primitives), docked non-overlapping telemetry strip, Auto-play, speed control (`0.5x`–`2x`), step timeline, code snippets, intuition notes, and expandable Docs & Talks drawers.
- **Practice** — Two modes: **Scenario Drills (20)** with instant root-cause explanations and copyable fixes, plus an **Architecture Q&A Bank (16)** featuring technical answers, layman analogies, and production YAML.
- **AIOps Lab** — Interactive architecture simulator. Adjust Incident & Token Load (`1x–10x`), toggle 12 guardrails with inline YAML peek drawers, complete 6 Guided Missions, inject live faults (OOM storm, Prompt Injection in Pod logs, Infinite Tool Loop, 10x KV-Cache Surge, Hallucinated `kubectl delete`, Cloud LLM 429 Outage), run an Auto-Stress Audit, and export your Architecture Blueprint.
- **Projects** — 10 end-to-end Kubernetes + Agentic AI / AIOps job-portfolio capstone builds (Read-Only MCP Server, OTel + HolmesGPT RCA, GitOps Self-Healing with ArgoCD + Kyverno, vLLM + InferencePool + KEDA, Hybrid Runbook RAG + CI Evals, Envoy AI Gateway + Local vLLM Failover, Go Kubebuilder AI Agent Operator, Multi-Node DRA + LeaderWorkerSet + Disaggregated P/D, Zero-Trust gVisor + Cilium Red-Team Sandbox, and Predictive AIOps + OpenCost GPU FinOps) with full project descriptions, resume impact talking points, animated 2.5D blueprints, checkable milestones, starter code tabs, and production acceptance checks.
- **Cheatsheets** — Copy-ready MCP RBAC ClusterRoles, `InferencePool` & `ScaledObject` manifests, DRA/LWS templates, Kagent CRDs, Autonomy Tiers matrix, and OTel GenAI PromQL alerts.
- **Refs & Talks** — Curated YouTube channels and official documentation links mapped directly to every lesson.

## Keyboard Shortcuts (Learn View)

| Key | Action |
|-----|--------|
| `←` / `→` | Previous / next step |
| `R` | Replay the current step animation |
| `Space` | Pause / resume animations |
| `⌘K` / `Ctrl+K` | Open the quick-jump search modal |

## Project Structure

```
AgenticAI-on-k8s/
├── index.html              # Single-page shell, navigation, 6 views & search modal
├── styles.css              # Warm Technical Notebook design tokens & responsive layout
├── app.js                  # State, localStorage, 2.5D SVG renderer, packet loop & Lab engine
├── data-lessons.js         # Modules 01–03 + Z/N/E builders + category/track metadata
├── data-lessons-genai.js   # Modules 04–06 (GenAI GPUs, vLLM, RAG, LLMOps, Guardrails, FinOps)
├── data-lessons-cncf.js    # Modules 07–09 (CNCF AI-Native Landscape: Kueue, Volcano, HAMi, Fluid, Karmada, KServe, KAITO, AIBrix, Temporal, Mem0, NeMo Guardrails, Kata, OpenLIT, DeepFlow)
├── data-extra.js           # Practice Drills (20), Cheatsheets (10), AIOps Lab (12 guardrails, 6 missions)
├── data-scenarios.js       # Architecture & Interview Q&A Bank (16 deep Q&As + layman analogies)
├── data-references.js      # Per-lesson official docs, YouTube walkthroughs, step intuition notes & curated channels
├── data-projects.js        # 10 hands-on capstone builds, milestones, starter files & checks
└── README.md               # Project documentation
```

## Running Locally

No dependencies and no build step required. Either:

- Open `index.html` directly in any modern browser, or
- Serve over HTTP:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```
