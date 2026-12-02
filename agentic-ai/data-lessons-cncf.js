/* =========================================================================
   AGENTIC AI & AIOPS ON K8S — CNCF AI-NATIVE LANDSCAPE (MODULES 07–09)
   Real-world K8s integrations across Kueue, Volcano, HAMi, Fluid, Karmada,
   KServe, KAITO, AIBrix, Kubeflow Training, KubeRay, Temporal, LangGraph,
   CrewAI, Mem0, Letta, NeMo Guardrails, Kata/Firecracker, OpenLIT & DeepFlow.
   ========================================================================= */

Object.assign(LESSONS, {
  /* ---------------------- 07. BATCH AI, QUEUING & MULTI-CLUSTER GPUS ---------------------- */
  'kueue-volcano-gang-scheduling': {
    id: 'kueue-volcano-gang-scheduling', moduleId: 'm7', tracks: ['GENAI', 'AIOPS'],
    title: 'Kueue, Volcano & HAMi: Gang Scheduling & Fractional GPUs',
    subtitle: 'Prevent multi-node GPU deadlocks and idle VRAM waste using CNCF Kueue quotas, Volcano gang coscheduling, and HAMi fractional vGPU multiplexing on Kubernetes.',
    topicDesc: 'Running 8-node PyTorch training alongside 2B–14B inference pods on default kube-scheduler causes fatal distributed deadlocks and stranded GPUs. Master how Kueue admits workloads by hierarchical quota, how Volcano enforces all-or-nothing gang scheduling with NVLink topology, and how HAMi carves physical GPUs into isolated fractional vGPUs.',
    duration: '13 min', difficulty: 'Advanced',
    checklist: [
      'Solve multi-tenant GPU deadlocks with Kueue ClusterQueue & LocalQueue',
      'Enforce all-or-nothing coscheduling for PyTorchJob using Volcano PodGroups',
      'Share 1x H100 across multiple small models with HAMi vGPU isolation',
      'Pack GPU nodes cleanly with Koordinator / Topograph topology awareness'
    ],
    steps: [
      {
        short: 'Default Deadlock', cat: 'GENAI K8S',
        title: 'Real-World Scenario: Why Default kube-scheduler Deadlocks AI Clusters',
        body: ['In production ML platforms, two teams simultaneously submit 4-GPU <code>PyTorchJob</code> workloads onto a 6-GPU cluster. Default <code>kube-scheduler</code> schedules pods one-by-one: Team A gets 3 GPUs, Team B gets 3 GPUs—and <strong>both jobs wait forever on NCCL rendezvous while burning $30/hr idle!</strong>', 'Worse, standard Kubernetes cannot borrow unused quota from another org or hold jobs cleanly in an off-cluster queue before creating Pods.'],
        tip: 'Never schedule multi-worker distributed training pods one-by-one; partial placement guarantees NCCL timeout deadlocks and stranded expensive GPUs.',
        metrics: [['DEADLOCK RISK', 'High (Partial)', 'red'], ['IDLE GPU COST', '$30/hr Wasted', 'red'], ['QUEUE FAIRNESS', 'None (FIFO)'], ['NCCL STATUS', 'Timed Out ✗', 'red']],
        trace: { title: 'UNMANAGED SCHEDULER DEADLOCK', rows: [['PyTorchJob A (needs 4)', 'gets 3x H100 -> hangs'], ['PyTorchJob B (needs 4)', 'gets 3x H100 -> hangs'], ['6x H100 VRAM', '0% compute, 100% bill']], banner: ['PARTIAL PLACEMENT DEADLOCK ✗', 'red'] },
        zones: [Z(280, 36, 485, 278, '6-GPU CLUSTER · PARTIAL PLACEMENT DEADLOCK', '#C53030')],
        nodes: [
          N('ja', 140, 115, 'hex', 'coral', 'Job A (4 GPUs)', 'Wait 4th GPU', ['hung', 'red'], 'Holds 3 GPUs waiting on NCCL world_size=4.'),
          N('jb', 140, 240, 'hex', 'amber', 'Job B (4 GPUs)', 'Wait 4th GPU', ['hung', 'amber'], 'Holds 3 GPUs blocking Job A.'),
          N('n1', 475, 115, 'gpu', 'coral', 'GPU Node 1', '3/3 Alloc (Idle)', ['stalled', 'red'], 'Job A ranks 0-2 spin on TCPStore barrier.'),
          N('n2', 475, 240, 'gpu', 'amber', 'GPU Node 2', '3/3 Alloc (Idle)', ['stalled', 'amber'], 'Job B ranks 0-2 spin waiting for rank 3.')
        ],
        edges: [E('ja', 'n1', 'err'), E('jb', 'n2', 'err')]
      },
      {
        short: 'Kueue Queuing', cat: 'GENAI K8S',
        title: 'Kueue Integration: Hierarchical Quotas, Borrowing & Fair Sharing',
        body: ['<strong>How it integrates with K8s:</strong> <strong>Kueue</strong> installs as a native Kubernetes controller watching Jobs, <code>PyTorchJob</code>, <code>RayJob</code>, and <code>LWS</code> via <code>workload</code> webhooks—<em>suspending</em> Pods before scheduling until quota is admitted!', '<strong>Real-world scenario:</strong> A fintech AI platform shares 64 H100s between Nightly Risk Training and Daytime RAG Inference using one <code>Cohort</code>: Daytime Inference borrows Training’s idle GPUs, then Kueue gracefully preempts borrowed batch jobs within 60s when training quota activates.'],
        code: { title: 'YAML — Kueue ClusterQueue & Cohort Borrowing', lang: 'yaml', body: `apiVersion: kueue.x-k8s.io/v1beta1\nkind: ClusterQueue\nmetadata: { name: team-a-cq }\nspec:\n  cohort: "shared-h100-pool"\n  preemption: { withinClusterQueue: LowerPriority, reclaimWithinCohort: Any }\n  resourceGroups:\n  - coveredResources: ["nvidia.com/gpu", "cpu"]\n    flavors: [{ name: h100-spot, resources: [{ name: "nvidia.com/gpu", nominalQuota: 16, borrowingLimit: 32 }] }]` },
        tip: 'Pair Kueue `LocalQueue` per namespace with `AdmissionChecks` (like ProvisioningRequest) so Cluster Autoscaler provisions nodes *before* Pods un-suspend.',
        metrics: [['ADMISSION', 'Webhook Gate', 'green'], ['BORROWING', 'Cohort Pool ✓', 'green'], ['PREEMPTION', 'Graceful 60s', 'green'], ['POD CHURN', 'Zero Pending ✓', 'green']],
        trace: { title: 'KUEUE QUOTA ADMISSION', rows: [['RayJob submitted', 'suspended by webhook'], ['Cohort check', 'borrows 16 idle GPUs'], ['Admission grant', 'PodSet unsuspended ✓']], banner: ['FAIR MULTI-TENANT ADMISSION ✓', 'green'] },
        zones: [Z(285, 36, 480, 278, 'KUEUE CONTROL PLANE · COHORT ADMISSION', '#1E6091')],
        nodes: [
          N('lq', 145, 175, 'stack', 'sky', 'LocalQueue', 'Namespace Req', ['queued', 'blue'], 'Researcher submits PyTorchJob with kueue.x-k8s.io/queue-name.'),
          N('kq', 375, 118, 'shield', 'lavender', 'Kueue Ctrl', 'Cohort Check', ['admitted', 'purple'], 'Checks nominalQuota + borrowingLimit across Cohort.'),
          N('cq', 495, 240, 'cyl', 'amber', 'ClusterQueue', '64x H100 Pool', ['borrowing', 'amber'], 'Allocates idle inference GPUs to batch training.'),
          N('wj', 675, 175, 'cube', 'sage', 'Admitted Job', 'Runs Now ✓', ['active', 'green'], 'Worker Pods created only after capacity is reserved.')
        ],
        edges: [E('lq', 'kq', 'tool'), E('kq', 'cq', 'tel'), E('kq', 'wj', 'ok')]
      },
      {
        short: 'Volcano Gang', cat: 'GENAI K8S',
        title: 'Volcano Integration: PodGroup Gang Coscheduling & NVLink Topology',
        body: ['<strong>How it integrates with K8s:</strong> <strong>Volcano</strong> (CNCF Incubating) runs a drop-in <code>vc-scheduler</code> alongside/over default scheduling via <code>schedulerName: volcano</code> and manages a <code>PodGroup</code> CRD (<code>minMember: 8</code>).', '<strong>Real-world scenario:</strong> An autonomous-driving perception team runs 64-GPU Distributed Data Parallel training. Volcano enforces <em>all-or-nothing gang scheduling</em> (zero half-started jobs) plus <strong>network topology-aware binpacking</strong> (via Topograph/NVLink labels) so all 8 workers land inside the same InfiniBand spine!'],
        code: { title: 'YAML — Volcano PodGroup + TaskTopology', lang: 'yaml', body: `apiVersion: batch.volcano.sh/v1alpha1\nkind: Job\nmetadata: { name: ddp-perception-train }\nspec:\n  minAvailable: 8\n  schedulerName: volcano\n  policies: [{ event: PodEvicted, action: RestartJob }]\n  plugins: { pytorch: ["--master=worker-0"], svc: [] }` },
        tip: 'Combine Kueue (cluster-level quota & borrowing) + Volcano (node-level gang scheduling & DRF/topology plugins) using MultiKueue or Kueue TAS.',
        metrics: [['COSCHEDULING', 'All-or-Nothing ✓', 'green'], ['TOPOLOGY', 'NVLink / IB ✓', 'green'], ['DEADLOCKS', '0% Eliminated', 'green'], ['STEP TIME', '-24% Faster', 'green']],
        trace: { title: 'VOLCANO GANG SCHEDULING', rows: [['PodGroup minMember=8', 'reserves 8 GPU slots'], ['Topology plugin', 'picks single IB leaf'], ['All 8 workers', 'start simultaneously ✓']], banner: ['ALL-OR-NOTHING GANG BOUND ✓', 'green'] },
        zones: [Z(285, 36, 480, 278, 'VOLCANO VC-SCHEDULER · IB LEAF FABRIC', '#2E7D32')],
        nodes: [
          N('pg', 145, 175, 'hex', 'amber', 'PodGroup CRD', 'minMember: 8', ['all-or-none', 'amber'], 'Holds group until all 8 GPU slots fit atomically.'),
          N('vs', 425, 175, 'cube', 'sky', 'vc-scheduler', 'Gang + Topo', ['matched', 'blue'], 'Evaluates NVLink / InfiniBand switch locality.'),
          N('g1', 665, 115, 'gpu', 'sage', 'Rack A (0-3)', 'NVLink Leaf 1', ['bound', 'green'], 'Ranks 0-3 co-located on high-speed switch.'),
          N('g2', 665, 240, 'gpu', 'sage', 'Rack A (4-7)', 'NVLink Leaf 1', ['bound', 'green'], 'Ranks 4-7 co-located on same switch.')
        ],
        edges: [E('pg', 'vs', 'tool'), E('vs', 'g1', 'ok'), E('vs', 'g2', 'ok')]
      },
      {
        short: 'HAMi vGPU', cat: 'GENAI K8S',
        title: 'HAMi Integration: Hard-Isolated Fractional vGPUs Across AI Pods',
        body: ['<strong>How it integrates with K8s:</strong> <strong>HAMi</strong> (CNCF Incubating) injects a scheduler extender + MutatingWebhook + device plugin that replaces coarse <code>nvidia.com/gpu: 1</code> with fine resources: <code>nvidia.com/gpumem</code> (MB) and <code>nvidia.com/gpucores</code> (%).', '<strong>Real-world scenario:</strong> A DevOps platform runs 6 internal agentic microservices (BGE-M3 embedder, reranker, Llama-3-8B triage, Guardrail classifier) on 80GB A100 nodes without MIG reboot hassles. HAMi enforces <strong>strict CUDA memory & SM core caps</strong> in user-space hooks so an embedding burst cannot OOM adjacent LLM pods!'],
        code: { title: 'YAML — HAMi Fractional vGPU Request', lang: 'yaml', body: `resources:\n  limits:\n    nvidia.com/gpu: 1            # 1 virtual GPU handle\n    nvidia.com/gpumem: 12000     # Hard 12GB VRAM cap\n    nvidia.com/gpucores: 30      # 30% SM core share` },
        tip: 'Unlike plain Time-Slicing (which has zero memory isolation), HAMi intercepts CUDA `cuMemAlloc` so tenants never OOM each other.',
        metrics: [['VRAM CAP', 'Hard Isolated ✓', 'green'], ['SM QUOTA', 'gpucores: 30%', 'green'], ['DENSITY', '4-6 Pods / GPU', 'green'], ['REBOOT NEEDED', 'Zero ✓', 'green']],
        trace: { title: 'HAMI FRACTIONAL GPU ALLOCATION', rows: [['Scheduler extender', 'selects GPU#0 (80GB free)'], ['Container A (BGE)', 'capped 8GB / 20% cores'], ['Container B (Llama-8B)', 'capped 24GB / 50% cores']], banner: ['MULTI-TENANT FRACTIONAL vGPU ✓', 'green'] },
        zones: [Z(285, 36, 480, 278, 'SINGLE A100 80GB · HAMI DEVICE PLUGIN', '#0F766E')],
        nodes: [
          N('hx', 145, 175, 'shield', 'teal', 'HAMi Scheduler', 'Binpack / Spread', ['extended', 'green'], 'Tracks per-GPU free MB & core percentages.'),
          N('v1', 450, 108, 'stack', 'sage', 'Pod: Llama-8B', '24GB · 50% SM', ['isolated', 'green'], 'Hard VRAM ceiling enforced by libvgpu.so.'),
          N('v2', 450, 245, 'stack', 'lavender', 'Pod: Reranker', '8GB · 20% SM', ['isolated', 'purple'], 'Co-located safely without noisy-neighbor OOM.'),
          N('hw', 670, 175, 'gpu', 'amber', 'Physical A100', '32/80GB Used', ['shared', 'amber'], '48GB remains available for burst workers.')
        ],
        edges: [E('hx', 'v1', 'ok'), E('hx', 'v2', 'ok'), E('v1', 'hw', 'tool'), E('v2', 'hw', 'tool')]
      }
    ]
  },

  'fluid-model-caching-karmada': {
    id: 'fluid-model-caching-karmada', moduleId: 'm7', tracks: ['GENAI', 'AIOPS'],
    title: 'Fluid Dataset Caching & Karmada Multi-Cluster AI',
    subtitle: 'Eliminate 15-minute S3 model weight downloads with CNCF Fluid + ModelPack OCI artifacts, and orchestrate cross-region GPU spillover with CNCF Karmada.',
    topicDesc: 'Pulling 140GB FP16 weights from S3 or HuggingFace every time Karpenter scales up an inference replica wrecks autoscaling SLAs. Learn how CNCF Fluid mounts distributed NVMe/Alluxio caches as K8s PVCs, how ModelPack packages weights cleanly, and how Karmada federates AI workloads across clusters.',
    duration: '12 min', difficulty: 'Advanced',
    checklist: [
      'Accelerate 70B+ model startup with Fluid Dataset & Alluxio/JuiceFS Runtime',
      'Cache datasets across NVMe/RAM tiers with POSIX PVC semantics',
      'Standardize weight distribution with OCI ModelPack artifacts & CSI',
      'Burst inference & training across regions using Karmada PropagationPolicy'
    ],
    steps: [
      {
        short: 'Cold Weight Bottleneck', cat: 'GENAI K8S',
        title: 'Real-World Scenario: 14-Minute Cold Starts During Traffic Spikes',
        body: ['During a Monday traffic surge, HPA scales a <code>Llama-3.3-70B</code> deployment from 2 to 10 replicas. Every new Pod stalls in <code>Init:Downloading</code> pulling <strong>140GB</strong> over throttled NAT gateways from S3/HF Hub—taking <strong>14 minutes</strong> before health checks pass while p99 latency spikes 12x!', 'Meanwhile, identical training & evaluation pods re-download the same Parquet shards repeatedly into ephemeral disk.'],
        tip: 'Container image layering isn’t built for 140GB weights—use distributed cluster caching (Fluid) or host-shared OCI ModelPacks instead.',
        metrics: [['COLD START', '14m 20s ✗', 'red'], ['NAT EGRESS', '1.12 TB Redownloaded', 'red'], ['GPU IDLE TIME', '$18 Wasted/Boot', 'red'], ['AUTOSCALE SLA', 'Breached ✗', 'red']],
        trace: { title: 'UN-CACHED REPLICA SCALE-OUT', rows: [['HPA scale 2 -> 10', '8 GPUs boot immediately'], ['InitContainer pull', '140GB over WAN -> 14m'], ['User requests', '504 Gateway Timeout ✗']], banner: ['WEIGHT PULL STALLS AUTOSCALER ✗', 'red'] },
        zones: [Z(285, 36, 480, 278, 'WITHOUT CACHING · WAN EGRESS BOTTLENECK', '#C53030')],
        nodes: [
          N('s3', 145, 175, 'cloud', 'coral', 'Remote S3 / HF', '140GB Weights', ['throttled', 'red'], 'WAN rate limits bottleneck 8 concurrent pulls.'),
          N('p1', 455, 110, 'gpu', 'amber', 'Replica Pod #3', 'Init:Pull 14m', ['stalled', 'amber'], 'H100 sits 0% utilized waiting for safetensors.'),
          N('p2', 455, 245, 'gpu', 'coral', 'Replica Pod #4', 'Init:Pull 14m', ['stalled', 'red'], 'Duplicates exact same 140GB transfer.'),
          N('eg', 670, 175, 'shield', 'coral', 'NAT Gateway', '1.1TB Egress $$', ['saturated', 'red'], 'Massive cross-AZ / internet egress charges.')
        ],
        edges: [E('s3', 'p1', 'err'), E('s3', 'p2', 'err'), E('p1', 'eg', 'err'), E('p2', 'eg', 'err')]
      },
      {
        short: 'Fluid Dataset', cat: 'GENAI K8S',
        title: 'Fluid + Alluxio/JuiceFS Integration: Elastic NVMe Caching as PVCs',
        body: ['<strong>How it integrates with K8s:</strong> <strong>Fluid</strong> (CNCF Incubating) abstracts remote storage (S3, CubeFS, Ceph, OSS) as a <code>Dataset</code> CRD and launches a distributed cache engine (<code>AlluxioRuntime</code> or <code>JuiceFSRuntime</code>) exposed as a standard <code>PersistentVolumeClaim</code>!', '<strong>Real-world scenario:</strong> An e-commerce GenAI team pins hot 70B safetensors into node NVMe/RAM via Fluid <code>DataLoad</code> warmup. When vLLM scales out, Pods read weights over 25Gbps local RDMA/NVMe in <strong>28 seconds</strong> (30x faster) using unchanged <code>volumeMounts</code>!'],
        code: { title: 'YAML — Fluid Dataset + AlluxioRuntime', lang: 'yaml', body: `apiVersion: data.fluid.io/v1alpha1\nkind: Dataset\nmetadata: { name: llama3-70b-weights }\nspec:\n  mounts: [{ mountPoint: "s3://ai-models/llama3-70b", name: weights }]\n---\napiVersion: data.fluid.io/v1alpha1\nkind: AlluxioRuntime\nmetadata: { name: llama3-70b-weights }\nspec:\n  replicas: 4\n  tieredstore:\n    levels: [{ mediumtype: NVME, path: /mnt/nvme-cache, quota: 300Gi }]` },
        tip: 'Schedule compute Pods with `fluid.io/dataset-affinity` so kube-scheduler prefers nodes already holding warm NVMe weight blocks!',
        metrics: [['STARTUP TIME', '14m -> 28s ✓', 'green'], ['READ SPEED', '12 GB/s NVMe', 'green'], ['K8S INTERFACE', 'Standard PVC ✓', 'green'], ['WAN PULLS', '1x Fetch Only', 'green']],
        trace: { title: 'FLUID CLUSTER CACHE HIT', rows: [['DataLoad job', 'prefetches 70B -> NVMe'], ['New vLLM Pod', 'mounts PVC llama3-70b'], ['Zero-copy / NVMe', 'weights loaded in 28s ✓']], banner: ['30X FASTER COLD START VIA FLUID ✓', 'green'] },
        zones: [Z(285, 36, 480, 278, 'FLUID DATA LAYER · ALLUXIO / JUICEFS NVME POOL', '#0F766E')],
        nodes: [
          N('ds', 145, 175, 'cloud', 'sky', 'S3 + Dataset', '1x Seed Fetch', ['synced', 'blue'], 'Fetched once into cluster cache tier.'),
          N('rt', 375, 118, 'cyl', 'teal', 'Fluid Cache', '4x NVMe Workers', ['warm 100%', 'green'], 'Serves cached 64MB blocks over cluster LAN.'),
          N('pv', 495, 240, 'stack', 'amber', 'Fluid CSI PVC', 'POSIX Mount', ['ready', 'amber'], 'Standard ReadOnlyMany PVC bound to Pods.'),
          N('vl', 675, 175, 'gpu', 'sage', 'vLLM Pods x10', '28s Boot ✓', ['serving', 'green'], 'Affinity-scheduled next to cached shards.')
        ],
        edges: [E('ds', 'rt', 'tel'), E('rt', 'pv', 'ok'), E('pv', 'vl', 'ok')]
      },
      {
        short: 'ModelPack & CSI', cat: 'GENAI K8S',
        title: 'ModelPack, CubeFS & CSI: Versioned OCI Model Artifacts',
        body: ['<strong>How it integrates with K8s:</strong> <strong>ModelPack</strong> (CNCF AI-Native Model Asset spec) packages model weights, tokenizer config, and quantized variants as signed <strong>OCI artifacts</strong> inside Harbor/ACR, mounted lazily by Kubernetes <code>CSI</code> / <code>imageVolume</code> without rebuilding giant app containers!', '<strong>Real-world scenario:</strong> Separating the 120MB Python vLLM server image from 40GB OCI ModelPack layers lets CI/CD roll out prompt-engine code changes in 4 seconds while <strong>CubeFS / Ceph CSI</strong> stores PB-scale training checkpoints across bare-metal nodes.'],
        code: { title: 'YAML — Kubernetes 1.33+ OCI imageVolume Model Mount', lang: 'yaml', body: `volumes:\n- name: model-weights\n  image:\n    reference: ghcr.io/org/models/qwen2.5-32b-awq:v1.4\n    pullPolicy: IfNotPresent` },
        tip: 'Always split runtime code images from ModelPack/PVC weights—mixing 50GB safetensors into Dockerfile `COPY` breaks CI registries and GitOps rollbacks.',
        metrics: [['APP IMAGE', '120 MB Fast CI', 'green'], ['OCI WEIGHTS', 'Signed ModelPack', 'green'], ['CHECKPOINTS', 'CubeFS / Ceph', 'green'], ['ROLLOUT SPEED', '-90% Push Time', 'green']],
        trace: { title: 'OCI MODELPACK + CSI MOUNT', rows: [['vLLM image', 'v2.4 (120MB) pulled'], ['ModelPack layer', 'cached on node NVMe'], ['Checkpoint write', 'streamed -> CubeFS CSI']], banner: ['DECOUPLED CODE & WEIGHT LIFECYCLE ✓', 'green'] },
        zones: [Z(285, 36, 480, 278, 'DECOUPLED MODEL ASSETS · OCI + STORAGE CSI', '#5B21B6')],
        nodes: [
          N('oc', 145, 175, 'hex', 'lavender', 'ModelPack OCI', 'Signed Weights', ['verified', 'purple'], 'Immutable sha256 weights in container registry.'),
          N('im', 435, 110, 'cube', 'sky', 'App Runtime', '120MB Python', ['fast CI', 'blue'], 'Deploy code fixes in seconds without re-pushing GBs.'),
          N('cb', 435, 245, 'cyl', 'teal', 'CubeFS / CSI', 'Checkpoints', ['persistent', 'green'], 'POSIX/S3 dual-protocol distributed filesystem.'),
          N('pd', 665, 175, 'gpu', 'sage', 'AI Worker Pod', '/models + /ckpt', ['running', 'green'], 'Reads weights via imageVolume, saves ckpts to CSI.')
        ],
        edges: [E('oc', 'pd', 'ok'), E('im', 'pd', 'tool'), E('cb', 'pd', 'tel')]
      },
      {
        short: 'Karmada Burst', cat: 'GENAI K8S',
        title: 'Karmada Integration: Multi-Cluster GPU Spillover Across Clouds',
        body: ['<strong>How it integrates with K8s:</strong> <strong>Karmada</strong> (CNCF Graduated) exposes a standard Kubernetes control plane over multiple member clusters, using <code>PropagationPolicy</code> and <code>OverridePolicy</code> to schedule Deployment/Ray/KServe CRDs across AWS, GCP, and on-prem DGX racks!', '<strong>Real-world scenario:</strong> A global SaaS hits H100 capacity limits in <code>us-east-1</code> during peak hours. Karmada’s weighted dynamic scheduler automatically spills excess inference replicas to idle L40S/H100 clusters in <code>eu-central</code> & bare-metal, routing traffic via <code>MultiClusterService</code>.'],
        code: { title: 'YAML — Karmada GPU Spillover PropagationPolicy', lang: 'yaml', body: `apiVersion: policy.karmada.io/v1alpha1\nkind: PropagationPolicy\nmetadata: { name: llm-inference-spillover }\nspec:\n  resourceSelectors: [{ apiVersion: serving.kserve.io/v1beta1, kind: InferenceService }]\n  placement:\n    clusterAffinity: { clusterNames: ["onprem-dgx", "eks-us-east", "gke-eu-west"] }\n    replicaScheduling:\n      replicaSchedulingType: Divided\n      replicaDivisionPreference: Aggregated   # Spill only when primary GPUs full` },
        tip: 'Use `replicaDivisionPreference: Aggregated` so Karmada packs your cheap on-prem DGX cluster 100% full before bursting overflow pods to public cloud GPUs!',
        metrics: [['ON-PREM FIRST', 'Aggregated Pack', 'green'], ['CLOUD BURST', 'Zero Stockout ✓', 'green'], ['FAILOVER', '<30s Region Shift', 'green'], ['API COMPAT', 'Native K8s CRDs', 'green']],
        trace: { title: 'KARMADA CROSS-CLUSTER SPILLOVER', rows: [['onprem-dgx GPUs', '100% allocated (8/8 replicas)'], ['Traffic burst +4', 'Aggregated spillover -> EKS'], ['MultiClusterSvc', 'balances healthy endpoints ✓']], banner: ['FEDERATED GPU CAPACITY ACTIVE ✓', 'green'] },
        zones: [Z(285, 36, 480, 278, 'KARMADA FEDERATION · MULTI-CLUSTER AI SCHEDULER', '#1E6091')],
        nodes: [
          N('km', 145, 175, 'brain', 'sky', 'Karmada Ctrl', 'Propagation CR', ['federated', 'blue'], 'Aggregated capacity scheduling across 3 clusters.'),
          N('dg', 445, 108, 'gpu', 'sage', 'On-Prem DGX', '8/8 Replicas Full', ['priority 1', 'green'], 'Filled first for lowest cost per token.'),
          N('ek', 445, 245, 'cloud', 'amber', 'EKS Spot Pool', '4x Burst Replicas', ['spillover', 'amber'], 'Absorbs peak overflow without stockouts.'),
          N('ms', 670, 175, 'shield', 'lavender', 'MultiCluster', 'Global Endpoint', ['routed', 'purple'], 'Routes inference traffic to live clusters.')
        ],
        edges: [E('km', 'dg', 'ok'), E('km', 'ek', 'tool'), E('dg', 'ms', 'tel'), E('ek', 'ms', 'tel')]
      }
    ]
  },

  /* ---------------------- 08. KSERVE, KAITO & AIBRIX INFERENCE PLATFORMS ---------------------- */
  'kserve-kaito-aibrix': {
    id: 'kserve-kaito-aibrix', moduleId: 'm8', tracks: ['GENAI', 'AGENTIC', 'AIOPS'],
    title: 'KServe, KAITO & AIBrix: Production Inference Control Planes',
    subtitle: 'Compare and integrate the CNCF AI inference ecosystem: KServe CRDs & Knative scale-to-zero, KAITO zero-ops GPU provisioning, and AIBrix multi-LoRA control plane.',
    topicDesc: 'Deploying raw vLLM Deployments by hand breaks down once you need scale-to-zero, canary rollouts, multi-LoRA adapter routing, or automatic GPU node right-sizing. Master how KServe, KAITO, and AIBrix integrate with Kubernetes APIs and when real platform teams choose each.',
    duration: '14 min', difficulty: 'Intermediate',
    checklist: [
      'Serve standardized ML & LLM pipelines via KServe InferenceService CRDs',
      'Auto-provision GPU nodes and tuned vLLM engines with KAITO Workspaces',
      'Route prefix-cache & dynamic LoRA traffic via AIBrix Control Plane',
      'Mix SGLang, llama.cpp & TensorRT-LLM runtimes behind Envoy Gateway API'
    ],
    steps: [
      {
        short: 'KServe Architecture', cat: 'GENAI K8S',
        title: 'KServe (CNCF Incubating): Predictor, Transformer & Knative Scale-to-Zero',
        body: ['<strong>How it integrates with K8s:</strong> <strong>KServe</strong> turns an <code>InferenceService</code> CRD into an enterprise serving pipeline: an optional <strong>Transformer</strong> (tokenization/guardrail/feature lookup), a <strong>Predictor</strong> (vLLM, Triton, HuggingFace, or custom), and an <strong>Explainer</strong>, integrated with <strong>Knative</strong> + Istio/Gateway API.', '<strong>Real-world scenario:</strong> A healthcare AI team deploys 40 specialized diagnostic models on 12 GPUs. Using KServe + Knative <code>minReplicas: 0</code> (with <strong>KEDA</strong>/queue-proxy buffering), unused overnight models scale to 0 GPUs, waking on-demand for morning clinical rounds!'],
        code: { title: 'YAML — KServe InferenceService (LLM + Scale-to-Zero)', lang: 'yaml', body: `apiVersion: serving.kserve.io/v1beta1\nkind: InferenceService\nmetadata: { name: clinical-triage-llm }\nspec:\n  predictor:\n    minReplicas: 0\n    maxReplicas: 6\n    model:\n      modelFormat: { name: huggingface }\n      args: ["--model_name=triage-8b", "--enable-prefix-caching"]\n      resources: { limits: { nvidia.com/gpu: "1" } }` },
        tip: 'For steady ultra-low-latency LLMs, set `serving.kserve.io/deploymentMode: RawDeployment` (skips Knative cold-start hops while keeping KServe CRDs & canary traffic splitting).',
        metrics: [['CNCF STATUS', 'Incubating ✓', 'green'], ['SCALE TO ZERO', 'Knative / KEDA', 'green'], ['CANARY SPLIT', 'traffic: 90/10', 'green'], ['STANDARD API', 'Open Inference v2']],
        trace: { title: 'KSERVE INFERENCESERVICE FLOW', rows: [['Gateway API', 'routes /v1/models/triage'], ['Transformer Pod', 'enriches patient context'], ['vLLM Predictor', 'streams OpenAI tokens ✓']], banner: ['KSERVE PIPELINE SERVING ✓', 'green'] },
        zones: [Z(285, 36, 480, 278, 'KSERVE INFERENCESERVICE · RAW OR KNATIVE MODE', '#1E6091')],
        nodes: [
          N('gw', 145, 175, 'shield', 'sky', 'KServe Ingress', 'Canary 90/10', ['routed', 'blue'], 'Splits traffic across revisions via Gateway API.'),
          N('tr', 375, 118, 'cube', 'lavender', 'Transformer', 'Pre/Post Proc', ['enriches', 'purple'], 'Runs Feast lookup or PII scrubbing pre-inference.'),
          N('pr', 495, 240, 'gpu', 'sage', 'vLLM Predictor', 'minReplicas: 0', ['serving', 'green'], 'Backed by Triton / HuggingFace / vLLM runtime.'),
          N('kn', 675, 175, 'hex', 'amber', 'Knative / KEDA', 'Autoscaler', ['0->N Burst', 'amber'], 'Wakes idle replicas on request queue arrival.')
        ],
        edges: [E('gw', 'tr', 'tool'), E('tr', 'pr', 'ok'), E('kn', 'pr', 'tel')]
      },
      {
        short: 'KAITO Operator', cat: 'GENAI K8S',
        title: 'KAITO Integration: Zero-Ops GPU Node + Model Deployment via Workspace CRD',
        body: ['<strong>How it integrates with K8s:</strong> <strong>KAITO</strong> (Kubernetes AI Toolchain Operator, CNCF Sandbox) bridges cluster infra and model serving in a single <code>Workspace</code> CRD—it computes required VRAM, creates cloud GPU nodes automatically, and deploys pre-tuned vLLM/Qwen/Llama inference or LoRA fine-tuning pods!', '<strong>Real-world scenario:</strong> Small platform teams on AKS/EKS want OSS LLMs without authoring 600 lines of Karpenter NodePool + DCGM + vLLM flags. One 15-line KAITO <code>Workspace</code> provisions an A100/H100 node with preset tensor-parallel settings and exposes a ClusterIP OpenAI endpoint in 3 minutes.'],
        code: { title: 'YAML — KAITO Workspace Auto-Provisioning', lang: 'yaml', body: `apiVersion: kaito.sh/v1beta1\nkind: Workspace\nmetadata: { name: workspace-qwen-14b }\nresource:\n  instanceType: "Standard_NC24ads_A100_v4"\n  labelSelector: { matchLabels: { apps: qwen-14b } }\ninference:\n  preset: { name: "qwen2.5-coder-14b-instruct" }` },
        tip: 'KAITO preset containers embed tested vLLM tensor-parallel configs per SKU (`NC24ads_A100`, `g5.12xlarge`), eliminating trial-and-error OOM restarts.',
        metrics: [['OPS OVERHEAD', '1 Workspace CRD', 'green'], ['GPU MATCHING', 'Auto Node Claim ✓', 'green'], ['RUNTIMES', 'vLLM + LoRA Tune', 'green'], ['CLOUD AGNOSTIC', 'AKS / EKS / BYO']],
        trace: { title: 'KAITO WORKSPACE RECONCILE', rows: [['Workspace CRD', 'selects qwen2.5-14b preset'], ['GPU Provisioner', 'spins 1x A100-80GB node'], ['Tuned vLLM Pod', 'Healthy & OpenAI Ready ✓']], banner: ['KAITO TURNKEY LLM READY ✓', 'green'] },
        zones: [Z(285, 36, 480, 278, 'KAITO OPERATOR · ZERO-OPS GPU + MODEL', '#B45309')],
        nodes: [
          N('ws', 145, 175, 'hex', 'amber', 'Workspace CRD', 'Preset Qwen-14B', ['reconciling', 'amber'], 'Single YAML declares model + instanceType.'),
          N('np', 375, 118, 'cloud', 'sky', 'GPU Provision', 'Claims A100', ['node up', 'blue'], 'Integrates with Karpenter / Cluster API / Azure.'),
          N('vl', 495, 240, 'gpu', 'sage', 'Preset Runtime', 'Tuned vLLM', ['no OOMs', 'green'], 'Verified batch sizes & dtype injected automatically.'),
          N('sv', 675, 175, 'cube', 'teal', 'OpenAI Service', ':80 /v1/chat', ['ready ✓', 'green'], 'Immediate internal endpoint for K8s agents.')
        ],
        edges: [E('ws', 'np', 'tool'), E('ws', 'vl', 'ok'), E('np', 'vl', 'tel'), E('vl', 'sv', 'ok')]
      },
      {
        short: 'AIBrix LoRA Mesh', cat: 'GENAI K8S',
        title: 'AIBrix (vLLM): Dynamic Multi-LoRA Routing & GPU-Aware Autoscaling',
        body: ['<strong>How it integrates with K8s:</strong> <strong>AIBrix</strong> (by the vLLM ecosystem) adds a full Kubernetes control plane atop Gateway API (<code>Envoy Gateway + ExtProc</code>), a <code>ModelAdapter</code> CRD, a distributed KV cache, and pod metrics autoscaling tuned for <strong>queue depth & KV pressure</strong>.', '<strong>Real-world scenario:</strong> A multi-tenant SaaS serves <strong>250 fine-tuned customer LoRA adapters</strong> over one shared Llama-3-70B base model! AIBrix dynamically hot-loads requested LoRAs into vLLM replicas and routes Tenant #42’s requests strictly to replicas where Adapter #42 + prefix KV are already hot in VRAM.'],
        code: { title: 'YAML — AIBrix ModelAdapter Dynamic LoRA CRD', lang: 'yaml', body: `apiVersion: model.aibrix.ai/v1alpha1\nkind: ModelAdapter\nmetadata: { name: tenant-42-sql-lora }\nspec:\n  baseModel: meta-llama-3-70b\n  artifactURL: s3://loras/tenant-42/sql-v3\n  podSelector: { matchLabels: { model.aibrix.ai/name: llama-3-70b } }` },
        tip: 'Stop spinning dedicated GPU pods per customer fine-tune—packing 200+ LoRAs onto shared base GPUs with AIBrix `ModelAdapter` cuts GPU bills by 85%.',
        metrics: [['MULTI-LORA', '200+ / Cluster', 'green'], ['HOT LOAD', '<120ms Swap', 'green'], ['KV ROUTING', 'Envoy ExtProc ✓', 'green'], ['GPU SAVINGS', '-85% vs Siloed', 'green']],
        trace: { title: 'AIBRIX LORA-AWARE ROUTING', rows: [['Req: model=tenant-42', 'Envoy ExtProc inspects header'], ['AIBrix Router', 'picks Pod#2 (LoRA hot)'], ['Cache & LoRA hit', 'TTFT 88ms (No cold swap) ✓']], banner: ['DYNAMIC MULTI-LORA SERVED ✓', 'green'] },
        zones: [Z(285, 36, 480, 278, 'AIBRIX CONTROL PLANE · ENVOY EXTPROC ROUTER', '#5B21B6')],
        nodes: [
          N('ex', 145, 175, 'shield', 'lavender', 'Envoy ExtProc', 'Model + Prefix', ['routing', 'purple'], 'Reads model ID & prompt prefix hash per request.'),
          N('ma', 375, 118, 'hex', 'amber', 'ModelAdapter', 'LoRA Controller', ['synced', 'amber'], 'Loads/unloads S3 adapters across vLLM GPU workers.'),
          N('v1', 495, 240, 'gpu', 'sage', 'vLLM Pod #2', 'Base70B + LoRA42', ['hot hit', 'green'], 'Serves dozens of customer adapters concurrently.'),
          N('kv', 675, 175, 'cyl', 'teal', 'Shared KV Pool', 'Cross-Pod Cache', ['reused', 'green'], 'Offloads cold system prompts to RAM/RDMA tier.')
        ],
        edges: [E('ex', 'v1', 'ok'), E('ma', 'v1', 'tool'), E('v1', 'kv', 'tel')]
      },
      {
        short: 'Runtime Diversity', cat: 'GENAI K8S',
        title: 'SGLang, llama.cpp & TensorRT-LLM Behind Kubernetes Gateway API',
        body: ['Different K8s workloads demand different runtimes behind one unified OpenAI API: <strong>SGLang</strong> for complex multi-turn agents & structured JSON constrained decoding (<code>RadixAttention</code>), <strong>TensorRT-LLM</strong> for max H100 FP8 throughput, and <strong>llama.cpp / OpenVINO</strong> for cheap CPU/edge AIOps log summarization!', 'Unified under <strong>Kubernetes Gateway API Inference Extension</strong> (<code>InferencePool</code> + <code>InferenceModel</code>), platform teams swap runtimes transparently without breaking downstream agent code.'],
        tip: 'Use SGLang RadixAttention whenever agents do heavy multi-turn tool calls or JSON schemas; use llama.cpp GGUF on spot CPUs for low-cost background triage.',
        metrics: [['SGLANG JSON', '3x Faster FSM', 'green'], ['TRT-LLM FP8', 'Max H100 TPS', 'green'], ['CPU EDGE', 'llama.cpp / OVX', 'green'], ['GATEWAY EXT', 'InferencePool ✓', 'green']],
        trace: { title: 'UNIFIED INFERENCEPOOL ROUTING', rows: [['Agent Pod', 'calls /v1/chat (json)'], ['InferencePool EPP', 'picks SGLang Radix Pod'], ['Log batch worker', 'routed -> llama.cpp CPU']], banner: ['RIGHT RUNTIME PER WORKLOAD ✓', 'green'] },
        zones: [Z(285, 36, 480, 278, 'K8S GATEWAY API INFERENCE EXTENSION (EPP)', '#2E7D32')],
        nodes: [
          N('ep', 145, 175, 'shield', 'sky', 'InferencePool', 'Gateway EPP', ['smart LB', 'blue'], 'Endpoint Picker selects least-loaded KV-warm Pod.'),
          N('sg', 445, 100, 'gpu', 'sage', 'SGLang Runtime', 'Radix + JSON', ['agentic', 'green'], 'Reuses multi-turn tree KV cache across agent steps.'),
          N('tr', 445, 175, 'gpu', 'amber', 'TensorRT-LLM', 'FP8 Engine', ['max TPS', 'amber'], 'Compiled TensorRT engines for high-volume batch.'),
          N('lc', 445, 250, 'cube', 'teal', 'llama.cpp CPU', 'Quant CPU Pool', ['low cost', 'green'], 'Zero-GPU inference for edge & cheap classifiers.')
        ],
        edges: [E('ep', 'sg', 'ok'), E('ep', 'tr', 'tool'), E('ep', 'lc', 'tel')]
      }
    ]
  },

  'kubeflow-training-posttraining': {
    id: 'kubeflow-training-posttraining', moduleId: 'm8', tracks: ['GENAI', 'AIOPS'],
    title: 'Kubeflow Training, Ray & Post-Training Pipelines on K8s',
    subtitle: 'Orchestrate distributed pre-training, Axolotl/LLaMA-Factory LoRA fine-tuning, and verl RLHF on Kubernetes, then promote artifacts cleanly via Model Registry.',
    topicDesc: 'Building enterprise models requires gluing distributed compute (`PyTorchJob`, `KubeRay`) to post-training frameworks (`Axolotl`, `verl`, `DeepSpeed`) and lineage tracking. See how Kubeflow Training Operator, KubeRay, and Kubeflow Model Registry turn Kubernetes into an end-to-end training & promotion factory.',
    duration: '12 min', difficulty: 'Advanced',
    checklist: [
      'Launch elastic DDP/FSDP jobs via Kubeflow Training Operator (PyTorchJob/TrainJob)',
      'Run Actor-Critic RLHF & GRPO workloads with KubeRay + verl',
      'Fine-tune OSS models deterministically using Axolotl & LLaMA-Factory Pods',
      'Automate lineage -> approval -> KServe canary via Kubeflow Model Registry'
    ],
    steps: [
      {
        short: 'Kubeflow Training', cat: 'GENAI K8S',
        title: 'Kubeflow Training Operator: PyTorchJob & Elastic FSDP Fault Tolerance',
        body: ['<strong>How it integrates with K8s:</strong> <strong>Kubeflow Training Operator</strong> reconciles <code>PyTorchJob</code> (and next-gen <code>TrainJob</code>) CRDs into Master + Worker Pods with auto-injected <code>MASTER_ADDR</code>, <code>WORLD_SIZE</code>, <code>RANK</code>, headless Service DNS, and elastic restart policies.', '<strong>Real-world scenario:</strong> During a 16-node FSDP fine-tune over weekend spot GPUs, Node #11 suffers a CUDA Xid 79 hardware fault. The Training Operator detects Pod failure, triggers <strong>checkpoint resume from CubeFS/S3</strong> on a replacement node, and continues at Epoch 3 step 4,200 automatically!'],
        code: { title: 'YAML — Kubeflow PyTorchJob with DeepSpeed/FSDP', lang: 'yaml', body: `apiVersion: kubeflow.org/v1\nkind: PyTorchJob\nmetadata: { name: aiops-qwen-fsdp }\nspec:\n  runPolicy: { cleanPodPolicy: Running }\n  pytorchReplicaSpecs:\n    Master: { replicas: 1, restartPolicy: OnFailure, template: ... }\n    Worker: { replicas: 7, restartPolicy: OnFailure, template: ... }` },
        tip: 'Always attach `Kubeflow ElasticPolicy` (`rdzvBackend: c10d`) + fast JuiceFS/CubeFS checkpoints every 15 minutes when training on preemptible Spot GPUs.',
        metrics: [['DISTRIBUTED', 'c10d Auto-Env', 'green'], ['XID RECOVERY', 'Auto Checkpoint ✓', 'green'], ['FRAMEWORKS', 'PyTorch / DeepSpeed', 'green'], ['KUEUE COMPAT', 'Native Suspend ✓', 'green']],
        trace: { title: 'ELASTIC PYTORCHJOB RECOVERY', rows: [['Worker #5 Xid 79', 'Evicted by Node Problem Det.'], ['Training Operator', 're-launches Worker #5'], ['torchrun c10d', 'reloads ckpt-4200 & resumes ✓']], banner: ['SELF-HEALING DISTRIBUTED TRAIN ✓', 'green'] },
        zones: [Z(285, 36, 480, 278, 'KUBEFLOW TRAINING OPERATOR · ELASTIC FSDP', '#1E6091')],
        nodes: [
          N('op', 145, 175, 'brain', 'sky', 'Train Operator', 'PyTorchJob v1', ['watching', 'blue'], 'Injects MASTER_ADDR, RANK & monitors worker health.'),
          N('ms', 375, 118, 'gpu', 'sage', 'Master Rank 0', 'c10d Rendezvous', ['healthy', 'green'], 'Coordinates distributed gradient all-reduce.'),
          N('wk', 495, 240, 'gpu', 'amber', 'Workers 1..7', 'FSDP Shards', ['recovered', 'amber'], 'Failed rank auto-restarted and synced from ckpt.'),
          N('ck', 675, 175, 'cyl', 'teal', 'Checkpoint PVC', 'CubeFS / S3', ['saved', 'green'], 'Periodic weights & optimizer state snapshots.')
        ],
        edges: [E('op', 'ms', 'tool'), E('op', 'wk', 'tool'), E('ms', 'wk', 'ok'), E('ms', 'ck', 'tel')]
      },
      {
        short: 'KubeRay + verl', cat: 'GENAI K8S',
        title: 'KubeRay & Post-Training (verl / Axolotl / LLaMA-Factory) on K8s',
        body: ['<strong>How it integrates with K8s:</strong> <strong>KubeRay</strong> manages <code>RayCluster</code> and <code>RayJob</code> CRDs on Kubernetes, giving post-training frameworks like <strong>verl</strong> (RLHF/GRPO) and <strong>OpenRLHF</strong> heterogeneous Actor/Rollout/Reward GPU pools inside one cluster.', '<strong>Real-world scenario:</strong> A coding-assistant team trains a reasoning model with <strong>verl + vLLM</strong>: Ray places 8 GPUs for high-throughput rollout generation alongside 8 GPUs running FSDP policy updates, while standalone <strong>Axolotl / LLaMA-Factory</strong> Kubernetes Jobs run nightly DPO/LoRA alignment on customer feedback!'],
        code: { title: 'YAML — KubeRay RayJob for Post-Training RLHF', lang: 'yaml', body: `apiVersion: ray.io/v1\nkind: RayJob\nmetadata: { name: verl-grpo-coding }\nspec:\n  shutdownAfterJobFinishes: true\n  entrypoint: "python3 -m verl.trainer.main_ppo algorithm.adv_estimator=grpo"\n  rayClusterSpec:\n    workerGroupSpecs:\n    - groupName: gpu-rollout-train\n      replicas: 4\n      template: { spec: { containers: [{ name: ray-worker, resources: { limits: { nvidia.com/gpu: 4 } } }] } }` },
        tip: 'Set `shutdownAfterJobFinishes: true` on ephemeral `RayJob` specs and route through Kueue so finished RLHF clusters immediately release expensive GPUs.',
        metrics: [['RLHF ENGINE', 'verl + vLLM Rollout', 'green'], ['HETEROGENEOUS', 'CPU + GPU Pools ✓', 'green'], ['FINETUNE TOOLS', 'Axolotl / LLaMA-Fact'], ['TEARDOWN', 'Auto Shutdown ✓', 'green']],
        trace: { title: 'KUBERAY VERL RLHF STEP', rows: [['RayJob Up', '16 GPUs across 4 workers'], ['Rollout Stage', 'vLLM samples 4k completions'], ['GRPO Update', 'FSDP policy gradient step ✓']], banner: ['DISTRIBUTED RLHF ON K8S ✓', 'green'] },
        zones: [Z(285, 36, 480, 278, 'KUBERAY RAYJOB · HETEROGENEOUS RLHF POOL', '#5B21B6')],
        nodes: [
          N('rh', 145, 175, 'brain', 'lavender', 'RayHead Pod', 'Scheduler + GCS', ['orchestrating', 'purple'], 'Coordinates Actor, Critic, Reward & vLLM rollout actors.'),
          N('ro', 375, 118, 'gpu', 'teal', 'vLLM Rollout', 'Fast Sampling', ['generating', 'green'], 'Generates trajectories for code/math verification.'),
          N('tr', 495, 240, 'gpu', 'amber', 'FSDP Policy', 'GRPO / PPO', ['updating', 'amber'], 'Computes KL penalty & gradient updates.'),
          N('ax', 675, 175, 'stack', 'sky', 'Axolotl / SFT', 'LoRA Jobs', ['aligned', 'blue'], 'Reproducible YAML fine-tune containers before RL.')
        ],
        edges: [E('rh', 'ro', 'tool'), E('rh', 'tr', 'tool'), E('ro', 'tr', 'ok'), E('ax', 'tr', 'tel')]
      },
      {
        short: 'Feast + Ray Data', cat: 'GENAI K8S',
        title: 'Data Pipelines on K8s: Spark, Kafka, Ray Data & Feast Feature Store',
        body: ['<strong>How it integrates with K8s:</strong> Kubernetes runs streaming ingestion (<strong>Kafka / Flink</strong>), batch ETL (<strong>Spark Operator / Ray Data</strong>), and <strong>Feast</strong> (<code>FeatureStore</code> online in <strong>Valkey/Redis</strong> + offline in Iceberg/Parquet).', '<strong>Real-world scenario:</strong> An AIOps incident platform streams Prometheus anomalies through Kafka -> Spark-on-K8s to generate synthetic root-cause pairs for post-training, while Feast serves real-time deploy metadata (<4ms from Valkey) to both KServe Transformers and live RAG agents!'],
        tip: 'Keep online features in Valkey/Redis HA StatefulSets and offline training sets in Iceberg/S3 via Feast so training and live inference never suffer feature skew.',
        metrics: [['FEATURE SKEW', 'Zero (Feast Parity)', 'green'], ['ONLINE STORE', 'Valkey <4ms', 'green'], ['ETL ENGINE', 'Spark / Ray Data', 'green'], ['STREAMING', 'Kafka -> Flink ✓', 'green']],
        trace: { title: 'FEAST ZERO-SKEW DATA FLOW', rows: [['Kafka + Spark', 'extracts incident features'], ['Feast Apply', 'writes S3 offline + Valkey'], ['Train & Serve', 'read identical feature spec ✓']], banner: ['TRAINING-SERVING FEATURE PARITY ✓', 'green'] },
        zones: [Z(285, 36, 480, 278, 'K8S DATA ARCHITECTURE · FEAST & RAY DATA', '#0F766E')],
        nodes: [
          N('kf', 145, 175, 'cloud', 'sky', 'Kafka + Spark', 'Stream / ETL', ['ingesting', 'blue'], 'Curates telemetry & feedback into clean Parquet.'),
          N('fs', 425, 120, 'cyl', 'teal', 'Feast Offline', 'Parquet / Iceberg', ['training', 'green'], 'Point-in-time joins for ML & post-training.'),
          N('vk', 425, 245, 'cyl', 'amber', 'Valkey Online', '<4ms Features', ['serving', 'amber'], 'Ultra-fast key-value lookups for live agents.'),
          N('ml', 665, 175, 'cube', 'sage', 'Train & Serve', 'Shared Schema', ['parity ✓', 'green'], 'Eliminates offline/online feature drift.')
        ],
        edges: [E('kf', 'fs', 'tool'), E('kf', 'vk', 'tel'), E('fs', 'ml', 'ok'), E('vk', 'ml', 'ok')]
      },
      {
        short: 'Model Registry', cat: 'GENAI K8S',
        title: 'Kubeflow Model Registry & Argo CD: Automated GitOps Promotion',
        body: ['<strong>How it integrates with K8s:</strong> <strong>Kubeflow Model Registry</strong> runs as a metadata service + MySQL/Postgres store on K8s tracking every trained ModelVersion, OCI ModelPack URI, DeepEval score, and MLflow run.', '<strong>Real-world scenario:</strong> Once a weekly Axolotl/verl run passes eval gates, CI marks ModelVersion <code>v2.4-prod-ready</code> in Model Registry; an Argo CD / webhook updates the GitOps repo’s <code>InferenceService</code> SHA256 digest and KServe rolls out a 10% -> 100% canary!'],
        code: { title: 'Python — Register & Promote Verified Model', lang: 'python', body: `from model_registry import ModelRegistry\nreg = ModelRegistry("http://model-registry.kubeflow.svc:8080", author="ci-bot")\nreg.register_model("aiops-rca-8b", uri="oci://ghcr.io/org/rca-8b@sha256:9f2a...",\n                   version="2.4.0", model_format_name="vllm", metadata={"eval_f1": 0.94})` },
        tip: 'Store immutable `@sha256:...` digests in Model Registry rather than `:latest` tags so Argo CD rollbacks restore bit-identical weights.',
        metrics: [['LINEAGE', 'Dataset -> Weights', 'green'], ['DIGEST PIN', 'Immutable sha256', 'green'], ['CANARY ROLLOUT', 'Argo + KServe ✓', 'green'], ['AUDIT LOG', 'Full Governance']],
        trace: { title: 'MODEL REGISTRY GITOPS FLOW', rows: [['Axolotl / verl', 'pushes ModelPack sha256'], ['Model Registry', 'eval_f1=0.94 -> Approved'], ['Argo CD Sync', 'KServe rolls 10% canary ✓']], banner: ['AUDITABLE MODEL PROMOTION ✓', 'green'] },
        zones: [Z(285, 36, 480, 278, 'KUBEFLOW MODEL REGISTRY -> GITOPS PROMOTE', '#2E7D32')],
        nodes: [
          N('tr', 145, 175, 'gpu', 'amber', 'Training Job', 'Logs MLflow/Otel', ['finished', 'amber'], 'Outputs weights + evaluation scorecards.'),
          N('mr', 375, 118, 'cyl', 'lavender', 'Model Registry', 'Version + Lineage', ['approved', 'purple'], 'Links training data, evals, and OCI digest.'),
          N('ag', 495, 240, 'hex', 'sky', 'Argo CD Sync', 'Git PR Merged', ['synced', 'blue'], 'Updates InferenceService declaratively in Git.'),
          N('ks', 675, 175, 'shield', 'sage', 'KServe Prod', '10%->100% Canary', ['promoted ✓', 'green'], 'Zero-downtime weight promotion.')
        ],
        edges: [E('tr', 'mr', 'tool'), E('mr', 'ag', 'tel'), E('ag', 'ks', 'ok')]
      }
    ]
  },

  /* ---------------------- 09. AI-NATIVE AGENTS, WORKFLOWS & OBSERVABILITY STACK ---------------------- */
  'langgraph-temporal-memory': {
    id: 'langgraph-temporal-memory', moduleId: 'm9', tracks: ['AGENTIC', 'RAG'],
    title: 'LangGraph, CrewAI, Temporal & Mem0/Letta on Kubernetes',
    subtitle: 'Run Python agent frameworks reliably on K8s: backup long-running LangGraph/CrewAI agents with Temporal durable execution and Mem0/Letta persistent memory.',
    topicDesc: 'Running stateful multi-agent loops inside plain Kubernetes Deployments fails the moment a spot pod is evicted mid-workflow or loses conversation memory. Learn how teams combine LangGraph/CrewAI/Google ADK Pods with Temporal durable workflows, A2A protocol, and Mem0/Letta backed by pgvector & Neo4j.',
    duration: '13 min', difficulty: 'Intermediate',
    checklist: [
      'Containerize LangGraph, CrewAI & AutoGen/ADK workers cleanly on K8s',
      'Survive pod evictions & API rate-limits with Temporal Durable Execution',
      'Persist episodic & semantic memory via Mem0 and Letta StatefulSets',
      'Connect cross-framework agents with A2A protocol & Knowledge Graphs'
    ],
    steps: [
      {
        short: 'Agent Pods + A2A', cat: 'AGENTIC',
        title: 'Containerizing LangGraph, CrewAI & Kagent with MCP + A2A Protocols',
        body: ['<strong>How it integrates with K8s:</strong> Frameworks like <strong>LangGraph</strong>, <strong>CrewAI</strong>, <strong>AutoGen</strong>, and <strong>PydanticAI</strong> run on Kubernetes as stateless FastAPI/worker Pods, while <strong>kagent</strong> brings Kubernetes-native <code>Agent</code> CRDs. Agents reach cluster tools via <strong>MCP</strong> and discover sibling specialist agents via Google’s <strong>A2A (Agent2Agent)</strong> <code>/.well-known/agent.json</code> cards over ClusterIP DNS!', '<strong>Real-world scenario:</strong> A platform engineering org runs a CrewAI/LangGraph Security Agent in Namespace A and a Kagent SRE Agent in Namespace B. During an outage, the SRE Agent calls the Security Agent over A2A + mTLS to verify CVE impact before authorizing a rollout.'],
        code: { title: 'YAML — K8s Agent Microservice + A2A Card Discovery', lang: 'yaml', body: `apiVersion: apps/v1\nkind: Deployment\nmetadata: { name: sec-triage-agent }\nspec:\n  template:\n    spec:\n      serviceAccountName: sec-agent-sa\n      containers:\n      - name: langgraph-worker\n        image: ghcr.io/org/sec-agent:v1.8\n        env: [{ name: A2A_CARD_URL, value: "http://sre-agent.aiops.svc/.well-known/agent.json" }]` },
        tip: 'Give every agent framework Pod its own scoped `ServiceAccount` + `NetworkPolicy` and standardize external discovery via A2A agent cards + MCP.',
        metrics: [['FRAMEWORKS', 'LangGraph / CrewAI', 'green'], ['INTER-AGENT', 'A2A Protocol ✓', 'green'], ['TOOLS', 'MCP Streamable HTTP', 'green'], ['MESH AUTH', 'Cilium / mTLS ✓', 'green']],
        trace: { title: 'MULTI-FRAMEWORK A2A COLLABORATION', rows: [['kagent SRE Pod', 'fetches A2A agent.json'], ['LangGraph Sec Pod', 'verifies CVE via MCP'], ['A2A Artifact', 'signed clearance returned ✓']], banner: ['CROSS-AGENT A2A WORKFLOW COMPLETE ✓', 'green'] },
        zones: [Z(285, 36, 480, 278, 'K8S MULTI-AGENT MESH · CILIUM MTLS + A2A', '#5B21B6')],
        nodes: [
          N('ka', 145, 175, 'brain', 'lavender', 'kagent SRE Pod', 'Agent CRD', ['coordinator', 'purple'], 'Triage agent running natively as a K8s CRD.'),
          N('a2', 375, 118, 'shield', 'sky', 'A2A AgentCard', 'agent.json Card', ['verified', 'blue'], 'Negotiates capabilities & streaming task state.'),
          N('lg', 495, 240, 'cube', 'amber', 'LangGraph Pod', 'CrewAI / AutoGen', ['executing', 'amber'], 'Specialized security / FinOps agent team.'),
          N('mc', 675, 175, 'hex', 'teal', 'MCP Tool Srv', 'K8s / Jira / Trivy', ['audited ✓', 'green'], 'Structured tool boundary with RBAC checks.')
        ],
        edges: [E('ka', 'a2', 'tel'), E('a2', 'lg', 'ok'), E('lg', 'mc', 'tool')]
      },
      {
        short: 'Temporal Durable', cat: 'AGENTIC',
        title: 'Real-World Scenario: Surviving Spot Evictions with Temporal + LangGraph',
        body: ['<strong>The Problem:</strong> A complex FinOps or Migration Agent takes 22 minutes across 18 LLM calls + Terraform runs. If Kubernetes evicts the Pod at step 14 (OOM, deploy, or spot reclaim), the entire graph crashes and repeats costly LLM tool calls!', '<strong>How Temporal integrates with K8s:</strong> Deploy the <strong>Temporal Server</strong> + Postgres/Cassandra StatefulSet on K8s. Wrap each LLM call and MCP tool step inside a <strong>Temporal Activity</strong>. If a LangGraph worker dies, Kubernetes schedules a new Pod that replays Temporal’s event history deterministically right from step 15!'],
        code: { title: 'Python — Temporal Durable Activity Wrapping LangGraph Step', lang: 'python', body: `@activity.defn\nasync def run_mcp_remediation(plan: dict) -> dict:\n    return await mcp_client.call_tool("kubectl_rollout_restart", plan)\n\n@workflow.defn\nclass IncidentWorkflow:\n    @workflow.run\n    async def run(self, alert_id: str):\n        rca = await workflow.execute_activity(analyze_incident, alert_id, start_to_close_timeout=timedelta(minutes=3))\n        await workflow.wait_condition(lambda: self.human_approved)  # Zero Pod CPU while waiting hours!` },
        tip: 'Using `workflow.wait_condition()` for Human-in-the-Loop approval consumes zero GPU/CPU pods while paused—even across 48-hour weekend approvals!',
        metrics: [['CRASH RECOVERY', 'Exact Step 15 ✓', 'green'], ['HITL IDLE COST', '0m CPU Burned', 'green'], ['API RETRIES', 'Backoff Built-In', 'green'], ['K8S RESILIENCE', 'Spot-Safe ✓', 'green']],
        trace: { title: 'TEMPORAL CRASH-SAFE REPLAY', rows: [['Pod evicted @ Step 14', 'Spot termination notice'], ['K8s spawns Worker #2', 'pulls Temporal history'], ['Skips cached 1..14', 'resumes @ Step 15 ✓']], banner: ['ZERO LOST WORK ON POD EVICTION ✓', 'green'] },
        zones: [Z(285, 36, 480, 278, 'TEMPORAL DURABLE EXECUTION ON KUBERNETES', '#1E6091')],
        nodes: [
          N('tp', 145, 175, 'cyl', 'sky', 'Temporal Srv', 'Event History DB', ['durable', 'blue'], 'Persists completed LLM & MCP activity outputs.'),
          N('w1', 425, 110, 'cube', 'coral', 'Worker Pod #1', 'Evicted Step 14', ['evicted ✗', 'red'], 'Killed by K8s node preemption mid-workflow.'),
          N('w2', 425, 245, 'cube', 'sage', 'Worker Pod #2', 'Replays -> Step 15', ['resumed ✓', 'green'], 'Deterministic replay skips already-paid LLM steps.'),
          N('hu', 665, 175, 'shield', 'amber', 'Human Signal', 'Slack / Jira Hook', ['0-CPU wait', 'amber'], 'Signals suspended workflow without tying up RAM.')
        ],
        edges: [E('tp', 'w1', 'err'), E('tp', 'w2', 'ok'), E('hu', 'tp', 'tel')]
      },
      {
        short: 'Dify & n8n Stacks', cat: 'AGENTIC',
        title: 'Visual Agent Platforms on K8s: Dify, n8n & LangFlow Helm Charts',
        body: ['<strong>How they integrate with K8s:</strong> Low-code AI orchestrators like <strong>Dify</strong>, <strong>n8n</strong>, and <strong>LangFlow</strong> deploy onto Kubernetes via official Helm charts combining API Pods, Celery/Redis queue workers, PostgreSQL, and <code>Weaviate/Qdrant</code> StatefulSets behind an Ingress.', '<strong>Real-world scenario:</strong> Internal IT & SecOps teams build ChatOps workflows in Dify/n8n visually, while Platform Engineering isolates Dify’s sandbox code-execution plugin into a dedicated Pod Security restricted namespace and points Dify’s model provider at the internal Envoy AI Gateway!'],
        tip: 'Always route Dify/n8n/LangFlow model calls through your cluster Envoy AI Gateway (`http://ai-gateway.svc`) instead of letting UI builders store raw OpenAI keys.',
        metrics: [['DEPLOYMENT', 'Official Helm Chart', 'green'], ['WORKERS', 'KEDA Scaled', 'green'], ['MODEL GATEWAY', 'Internal Envoy ✓', 'green'], ['DEV VELOCITY', '10x Ops Self-Serve', 'green']],
        trace: { title: 'DIFY / N8N ENTERPRISE K8S STACK', rows: [['Slack trigger', 'hits n8n / Dify Webhook'], ['Celery Worker Pod', 'queries Qdrant RAG'], ['Model call', 'governed by AI Gateway ✓']], banner: ['LOW-CODE + ENTERPRISE GOVERNANCE ✓', 'green'] },
        zones: [Z(285, 36, 480, 278, 'DIFY / N8N KUBERNETES DEPLOYMENT ARCHITECTURE', '#0F766E')],
        nodes: [
          N('ui', 145, 175, 'cube', 'sky', 'Dify / n8n API', 'Web + Webhook', ['active', 'blue'], 'Serves visual workflow builder & ChatOps triggers.'),
          N('cw', 375, 118, 'stack', 'teal', 'Queue Workers', 'KEDA Autoscale', ['processing', 'green'], 'Scales horizontally on Redis queue backlog.'),
          N('sb', 495, 240, 'shield', 'amber', 'Sandbox Plugin', 'Isolated NetPol', ['locked', 'amber'], 'Executes user Python nodes safely without host net.'),
          N('gw', 675, 175, 'hex', 'lavender', 'AI Gateway', 'Central Keys', ['governed ✓', 'purple'], 'Enforces token budgets & DLP before LLM calls.')
        ],
        edges: [E('ui', 'cw', 'ok'), E('cw', 'sb', 'tool'), E('cw', 'gw', 'tel')]
      },
      {
        short: 'Mem0, Letta & KG', cat: 'RAG/OPS',
        title: 'Mem0, Letta & Knowledge Graphs (Neo4j / FalkorDB + pgvector/Qdrant)',
        body: ['<strong>How they integrate with K8s:</strong> <strong>Mem0</strong> and <strong>Letta (MemGPT)</strong> run as stateful memory microservices connected to Kubernetes StatefulSets for <strong>Qdrant / Milvus / pgvector</strong> (vector recall) and <strong>Neo4j / FalkorDB</strong> (multi-hop entity Knowledge Graphs)!', '<strong>Real-world scenario:</strong> When an SRE queries <em>"Why did payment-api latency spike after last deploy?"</em>, pure vector RAG misses dependency hops. <strong>GraphRAG (Neo4j + Qdrant)</strong> traverses <code>payment-api -> calls -> redis-shard-2 -> node-9</code> while <strong>Mem0</strong> recalls that team’s past mitigation preferences across months!'],
        code: { title: 'Python — Mem0 + Qdrant In-Cluster K8s Service', lang: 'python', body: `from mem0 import Memory\nconfig = {\n  "vector_store": {"provider": "qdrant", "config": {"host": "qdrant.rag.svc.cluster.local", "port": 6333}},\n  "graph_store": {"provider": "neo4j", "config": {"url": "bolt://neo4j.rag.svc:7687"}}\n}\nmemory = Memory.from_config(config)` },
        tip: 'Pair dense vector search (Qdrant/Milvus/pgvector) with a Knowledge Graph (Neo4j/FalkorDB) so AIOps agents traverse Kubernetes dependency edges accurately.',
        metrics: [['VECTOR STORES', 'Qdrant / Milvus / PG', 'green'], ['GRAPH STORE', 'Neo4j / FalkorDB', 'green'], ['MEMORY LAYER', 'Mem0 / Letta ✓', 'green'], ['RCA ACCURACY', '+31% Multi-Hop', 'green']],
        trace: { title: 'MEM0 HYBRID VECTOR + GRAPH RECALL', rows: [['Mem0 extract', 'reads user + incident facts'], ['Qdrant .svc:6333', 'retrieves top-5 similar PMs'], ['Neo4j .svc:7687', 'walks service->node edges ✓']], banner: ['PERSISTENT HYBRID AGENT MEMORY ✓', 'green'] },
        zones: [Z(285, 36, 480, 278, 'PERSISTENT MEMORY & KNOWLEDGE GRAPH LAYER', '#0F766E')],
        nodes: [
          N('mm', 145, 175, 'brain', 'teal', 'Mem0 / Letta', 'Memory Service', ['reconciling', 'green'], 'Manages core archival, episodic & user facts.'),
          N('qd', 435, 110, 'cyl', 'sky', 'Qdrant / Milvus', 'Semantic Vectors', ['indexed', 'blue'], 'Fast HNSW retrieval backed by NVMe PVC.'),
          N('nj', 435, 245, 'hex', 'amber', 'Neo4j / Falkor', 'K8s Topo Graph', ['connected', 'amber'], 'Stores Pod->Service->Node->Owner causality.'),
          N('ag', 665, 175, 'cube', 'lavender', 'Agent Brain', 'Zero Amnesia ✓', ['context ready', 'purple'], 'Receives fused vector + graph + user memory.')
        ],
        edges: [E('mm', 'qd', 'tool'), E('mm', 'nj', 'tool'), E('qd', 'ag', 'ok'), E('nj', 'ag', 'ok')]
      }
    ]
  },

  'nemo-guardrails-sandboxes': {
    id: 'nemo-guardrails-sandboxes', moduleId: 'm9', tracks: ['GUARDRAIL', 'AGENTIC', 'MCP'],
    title: 'NeMo Guardrails, E2B/Kata Sandboxes & Governance on K8s',
    subtitle: 'Defend production agents in depth: programmable NeMo Guardrails, Keycloak OIDC/MCP auth, Kyverno policy gates, and Firecracker/Kata microVM code sandboxes.',
    topicDesc: 'Connecting LLM agents to live code execution and Kubernetes APIs opens massive prompt-injection and container-escape risks. Learn how teams layer NeMo Guardrails + LLM Guard, Keycloak identity federation, Kyverno cluster policies, and E2B / Kata Containers / gVisor microVMs on Kubernetes.',
    duration: '13 min', difficulty: 'Advanced',
    checklist: [
      'Enforce topical & jailbreak policies via NVIDIA NeMo Guardrails on K8s',
      'Isolate LLM-generated Python/shell code inside Kata, Firecracker & gVisor',
      'Federate agent & MCP authentication using Keycloak + OIDC tokens',
      'Validate agent-submitted manifests & tool outputs with Kyverno policies'
    ],
    steps: [
      {
        short: 'NeMo Guardrails', cat: 'GUARDRAIL',
        title: 'NVIDIA NeMo Guardrails & LLM Guard as a Kubernetes Microservice',
        body: ['<strong>How it integrates with K8s:</strong> Deploy <strong>NeMo Guardrails</strong> (or Guardrails AI / LLM Guard) as a stateless FastAPI Deployment (or sidecar proxy) between Envoy AI Gateway and vLLM, enforcing deterministic <strong>Colang</strong> dialog rails, PII redaction, and jailbreak classifiers.', '<strong>Real-world scenario:</strong> A customer support copilot built on KServe had users trying indirect prompt injections inside support tickets to dump internal DB schemas. Routing prompts through NeMo Guardrails + Colang rails blocks off-topic/injection turns in <strong>35ms</strong> before hitting the 70B LLM!'],
        code: { title: 'YAML — NeMo Guardrails Service + Colang Policy', lang: 'yaml', body: `apiVersion: apps/v1\nkind: Deployment\nmetadata: { name: nemo-guardrails, namespace: ai-gateway }\nspec:\n  replicas: 3\n  template:\n    spec:\n      containers:\n      - name: guardrails\n        image: nvcr.io/nvidia/nemo-guardrails:0.11\n        volumeMounts: [{ name: colang-rails, mountPath: /config/rails }]` },
        tip: 'Run lightweight DeBERTa/Presidio injection & PII classifiers inside LLM Guard / NeMo Guardrails before calling expensive 70B models—blocking attacks saves GPU tokens too!',
        metrics: [['LATENCY OVERHEAD', '~35ms Parallel', 'green'], ['PII REDACTION', 'SSN / Keys Blocked', 'green'], ['INJECTION BLOCK', '99.2% Pre-LLM ✓', 'green'], ['RAIL CONFIG', 'GitOps ConfigMap', 'green']],
        trace: { title: 'NEMO GUARDRAILS CHECK FLOW', rows: [['User prompt arrives', 'Envoy calls NeMo Guardrails'], ['Input Rail (Colang)', 'Detects jailbreak / SQL dump'], ['LLM call skipped', 'Safe canned refusal returned ✓']], banner: ['PROMPT INJECTION BLOCKED IN 35MS ✓', 'green'] },
        zones: [Z(285, 36, 480, 278, 'GUARDRAIL LAYER · ENVOY + NEMO GUARDRAILS', '#C53030')],
        nodes: [
          N('gw', 145, 175, 'shield', 'sky', 'Envoy AI GW', 'ExtAuth / Callout', ['intercepts', 'blue'], 'Forwards prompts & streamed tokens for checking.'),
          N('nm', 375, 118, 'shield', 'amber', 'NeMo Guard', 'Colang + NIM', ['evaluating', 'amber'], 'Applies input, dialog, retrieval & output rails.'),
          N('lg', 495, 240, 'hex', 'coral', 'LLM Guard', 'PII + Toxicity', ['scanning', 'red'], 'Masks secrets, API keys & prompt leaks.'),
          N('vl', 675, 175, 'gpu', 'sage', 'Safe vLLM Pool', 'Clean Only', ['protected ✓', 'green'], 'Only policy-compliant prompts consume GPU.')
        ],
        edges: [E('gw', 'nm', 'tool'), E('nm', 'lg', 'tel'), E('nm', 'vl', 'ok')]
      },
      {
        short: 'Kata & E2B Sandbox', cat: 'GUARDRAIL',
        title: 'Real-World Scenario: Untrusted Agent Code Inside Kata, Firecracker & gVisor',
        body: ['<strong>The Problem:</strong> Data-analyst and SRE agents generate Python/bash scripts dynamically on user data. Running <code>exec()</code> inside a normal Docker/containerd container risks Linux kernel syscalls escaping onto the GPU worker node!', '<strong>How it integrates with K8s:</strong> Kubernetes <code>RuntimeClass</code> transparently swaps runc for <strong>gVisor (<code>runsc</code>)</strong>, <strong>Kata Containers</strong> (hardware VM per Pod), or <strong>E2B / Firecracker</strong> microVMs (~125ms boot) via containerd—giving every agent code-interpreter its own isolated kernel!'],
        code: { title: 'YAML — Isolated Agent Code Sandbox via RuntimeClass', lang: 'yaml', body: `apiVersion: v1\nkind: Pod\nmetadata: { name: agent-python-sandbox }\nspec:\n  runtimeClassName: kata-fc        # Firecracker / Kata microVM kernel!\n  automountServiceAccountToken: false\n  containers:\n  - name: interpreter\n    image: ghcr.io/org/py-sandbox:slim\n    securityContext: { runAsNonRoot: true, readOnlyRootFilesystem: true }` },
        tip: 'Always combine `runtimeClassName: kata` or `gvisor` with `automountServiceAccountToken: false` and egress-deny `NetworkPolicy` for any LLM code-execution Pod.',
        metrics: [['KERNEL ISOLATION', 'MicroVM / UserKrn', 'green'], ['BOOT LATENCY', '~125ms (E2B/FC)', 'green'], ['SA TOKEN', 'Unmounted ✓', 'green'], ['CONTAINER ESCAPE', 'Blocked at VMM ✓', 'green']],
        trace: { title: 'UNTRUSTED AGENT CODE ISOLATION', rows: [['Agent generates Py', 'requests Sandbox Pod'], ['containerd-shim-kata', 'boots isolated Firecracker VM'], ['Malicious syscall', 'trapped in guest kernel ✓']], banner: ['HOST KERNEL FULLY ISOLATED ✓', 'green'] },
        zones: [Z(285, 36, 480, 278, 'MICROVM CODE SANDBOX · KATA / GVISOR / E2B', '#B45309')],
        nodes: [
          N('ag', 145, 175, 'brain', 'lavender', 'Coding Agent', 'Python / Bash Gen', ['requests', 'purple'], 'Sends untrusted LLM-written script via MCP.'),
          N('rc', 375, 118, 'hex', 'amber', 'RuntimeClass', 'kata / gvisor', ['virtualized', 'amber'], 'containerd launches lightweight guest VM/sandbox.'),
          N('vm', 495, 240, 'shield', 'sage', 'E2B / Kata VM', 'Dedicated Kernel', ['trapped ✓', 'green'], 'Zero host mounts, zero SA token, read-only root.'),
          N('np', 675, 175, 'cube', 'coral', 'Cilium NetPol', 'Drop 169.254.*', ['locked', 'red'], 'Blocks IMDS metadata server & lateral LAN scans.')
        ],
        edges: [E('ag', 'rc', 'tool'), E('rc', 'vm', 'ok'), E('vm', 'np', 'err')]
      },
      {
        short: 'Keycloak + Kyverno', cat: 'GUARDRAIL',
        title: 'Keycloak OIDC Identity & Kyverno Governance for Agent Actions',
        body: ['<strong>How they integrate with K8s:</strong> <strong>Keycloak</strong> (CNCF Incubating) issues short-lived scoped OAuth2/OIDC JWTs with user-delegated claims (<code>On-Behalf-Of</code>) for agents calling MCP servers, while <strong>Kyverno</strong> (CNCF Graduated) inspects any Kubernetes manifest an autonomous GitOps/Remediation agent attempts to apply!', '<strong>Real-world scenario:</strong> An intern asks an internal Kagent bot to scale up a deployment with <code>privileged: true</code> and an unverified DockerHub image. Keycloak scopes the intern’s RBAC down, and Kyverno immediately rejects the unsafe manifest at admission before etcd persists it!'],
        code: { title: 'YAML — Kyverno Policy Blocking Agent Unsafe Manifests', lang: 'yaml', body: `apiVersion: kyverno.io/v1\nkind: ClusterPolicy\nmetadata: { name: require-signed-agent-images }\nspec:\n  validationFailureAction: Enforce\n  rules:\n  - name: check-allowed-registries\n    match: { any: [{ resources: { kinds: ["Pod", "Deployment"] } }] }\n    validate:\n      message: "Agents may only deploy images from internal ghcr.io/org/*"\n      pattern: { spec: { containers: [{ image: "ghcr.io/org/*" }] } }` },
        tip: 'Never give an AI agent cluster-admin—pair Keycloak User-Delegated OIDC tokens with Kyverno `ClusterPolicy` admission hard-stops.',
        metrics: [['AGENT IDENTITY', 'Keycloak OIDC ✓', 'green'], ['TOKEN TTL', '5m Short-Lived', 'green'], ['POLICY GATE', 'Kyverno Enforce', 'green'], ['UNTRUSTED YAML', 'Admission Blocked', 'green']],
        trace: { title: 'KEYCLOAK + KYVERNO ADMISSION GUARD', rows: [['Agent calls MCP', 'presents Keycloak OBO JWT'], ['Agent proposes YAML', 'Pod from docker.io/evil'], ['Kyverno Webhook', '403 Denied (Registry Policy) ✓']], banner: ['LEAST-PRIVILEGE & ADMISSION ENFORCED ✓', 'green'] },
        zones: [Z(285, 36, 480, 278, 'ZERO-TRUST AGENT GOVERNANCE · KEYCLOAK + KYVERNO', '#5B21B6')],
        nodes: [
          N('kc', 145, 175, 'shield', 'sky', 'Keycloak OIDC', 'OBO Scoped JWT', ['5m TTL', 'blue'], 'Binds agent permissions to human caller identity.'),
          N('mc', 375, 118, 'hex', 'teal', 'MCP Server', 'Verifies JWT', ['scoped', 'green'], 'Rejects actions exceeding user Keycloak claims.'),
          N('ky', 495, 240, 'shield', 'coral', 'Kyverno Gate', 'Validate + Mutate', ['enforced', 'red'], 'Blocks hostPath, privileged & unsigned images.'),
          N('ap', 675, 175, 'cube', 'sage', 'K8s API / etcd', 'Policy Compliant', ['safe ✓', 'green'], 'Only compliant changes ever reach cluster state.')
        ],
        edges: [E('kc', 'mc', 'ok'), E('mc', 'ky', 'tool'), E('ky', 'ap', 'tel')]
      },
      {
        short: 'Higress & kgateway', cat: 'GENAI K8S',
        title: 'AI Gateways on K8s: Envoy AI Gateway, kgateway & Higress',
        body: ['<strong>How they integrate with K8s:</strong> Built natively on Envoy & Kubernetes Gateway API, <strong>Envoy AI Gateway</strong>, <strong>kgateway</strong> (with Agentgateway), and <strong>Higress</strong> terminate client OpenAI/Anthropic/MCP protocols via CRDs (<code>AIServiceBackend</code> / <code>TrafficPolicy</code>), adding token-per-minute rate limiting, API-key rotation, and automatic multi-provider failover!', '<strong>Real-world scenario:</strong> When an external Bedrock/Vertex endpoint throws HTTP 429 during peak batch runs, Envoy AI Gateway transparently fails over remaining agent traffic to the internal KServe vLLM cluster with zero code changes inside LangGraph pods!'],
        tip: 'Always rate-limit by *actual prompt+completion tokens* (`x-ratelimit-tokens`) at the AI Gateway rather than plain HTTP RPS—one 100k-token RAG call equals 500 short queries.',
        metrics: [['TOKEN QUOTA', 'TPM / Cost Caps ✓', 'green'], ['FAILOVER', '429 -> Local vLLM', 'green'], ['MCP GATEWAY', 'Agentgateway ✓', 'green'], ['PROTOCOL', 'Unified /v1/chat', 'green']],
        trace: { title: 'AI GATEWAY FAILOVER & TOKEN CAP', rows: [['External LLM API', 'returns 429 Rate Limit'], ['Envoy AI Gateway', 'trips circuit -> KServe vLLM'], ['Token meter', 'logs 1,420 tokens -> Prom ✓']], banner: ['ZERO-DOWNTIME MODEL FAILOVER ✓', 'green'] },
        zones: [Z(285, 36, 480, 278, 'K8S AI GATEWAY · ENVOY AI / KGATEWAY / HIGRESS', '#1E6091')],
        nodes: [
          N('ag', 145, 175, 'cube', 'lavender', 'Agent Services', '1 Unified URL', ['calling', 'purple'], 'All pods call internal OpenAI-compatible gateway.'),
          N('gw', 425, 175, 'shield', 'sky', 'Envoy AI / kgw', 'Token Limit + LB', ['failover', 'blue'], 'Tracks token usage & executes fallback routes.'),
          N('ex', 665, 108, 'cloud', 'coral', 'Cloud LLM API', '429 Throttled', ['degraded', 'amber'], 'Primary external model temporarily exhausted.'),
          N('lc', 665, 245, 'gpu', 'sage', 'Local vLLM', 'Takes Overflow', ['serving ✓', 'green'], 'Seamlessly serves fallback completions.')
        ],
        edges: [E('ag', 'gw', 'tool'), E('gw', 'ex', 'err'), E('gw', 'lc', 'ok')]
      }
    ]
  },

  'openlit-deepflow-evals': {
    id: 'openlit-deepflow-evals', moduleId: 'm9', tracks: ['AIOPS', 'AGENTIC', 'RAG'],
    title: 'OpenLIT, DeepFlow eBPF & Continuous Agent Evals on K8s',
    subtitle: 'Achieve full-stack visibility without blind spots: zero-code DeepFlow eBPF tracing, OpenLIT/OpenLLMetry OTel instrumentation, and DeepEval/Ragas/TruLens CI gates.',
    topicDesc: 'Debugging multi-agent stalls across Envoy AI Gateway, Qdrant, MCP tools, and vLLM requires kernel-level AND semantic observability. Discover how DeepFlow eBPF, OpenLIT/OpenLLMetry, Prometheus/Grafana, and DeepEval/Ragas/Promptfoo integrate natively with Kubernetes.',
    duration: '12 min', difficulty: 'Intermediate',
    checklist: [
      'Capture zero-code HTTP2/gRPC/LLM traces using DeepFlow eBPF DaemonSets',
      'Correlate GPU metrics, tokens & Qdrant latency via OpenLIT / OpenLLMetry',
      'Catch RAG hallucinations & prompt regressions using DeepEval, Ragas & Promptfoo',
      'Close the loop from production Phoenix/TruLens traces to regression datasets'
    ],
    steps: [
      {
        short: 'DeepFlow eBPF', cat: 'AIOPS',
        title: 'Real-World Scenario: Zero-Code Kernel Tracing via DeepFlow eBPF on K8s',
        body: ['<strong>The Problem:</strong> Your cluster runs third-party closed containers (Dify plugins, vLLM, Triton, Qdrant, C/Rust sidecars) with inconsistent or missing OTel SDKs. When agent TTFT spikes from 200ms to 4.5s, manual traces stop right at the Envoy boundary!', '<strong>How DeepFlow integrates with K8s:</strong> <strong>DeepFlow</strong> runs as a privileged <strong>eBPF DaemonSet</strong> on every worker node, passively capturing L4/L7 syscalls (HTTP, SSE token streams, gRPC, DNS, Redis, Postgres) and stitching Pod -> Cilium veth -> Node latency <strong>with zero SDK edits!</strong>'],
        code: { title: 'Bash — Inspect eBPF Auto-Captured LLM Span Latency', lang: 'bash', body: `helm install deepflow deepflow/deepflow -n deepflow --create-namespace\n# Zero app restarts! DeepFlow eBPF stitches:\n# Pod(langgraph) -> DNS -> Envoy-AI-GW -> Cilium-eBPF -> Pod(vllm):8000` },
        tip: 'Use eBPF observability (DeepFlow / Cilium Hubble) alongside OpenTelemetry so third-party inference engines, DNS glitches, and kernel TCP retransmits never go dark.',
        metrics: [['APP CODE EDITS', '0 Lines (eBPF) ✓', 'green'], ['SPAN COVERAGE', '100% Syscall L7', 'green'], ['CPU OVERHEAD', '<1% Kernel Hook', 'green'], ['BOTTLENECK ID', 'DNS / NIC / App', 'green']],
        trace: { title: 'DEEPFLOW EBPF KERNEL TRACE', rows: [['langgraph -> coredns', '1.8s DNS conntrack stall!'], ['Envoy -> vLLM veth', '12ms network hop'], ['vLLM SSE first byte', '180ms compute ✓']], banner: ['ROOT CAUSE FOUND WITH ZERO SDK EDITS ✓', 'green'] },
        zones: [Z(285, 36, 480, 278, 'DEEPFLOW EBPF DAEMONSET · ZERO-CODE KERNEL HOOKS', '#1E6091')],
        nodes: [
          N('df', 145, 175, 'shield', 'sky', 'DeepFlow eBPF', 'eBPF DaemonSet', ['tapping', 'blue'], 'Reads Linux socket & uprobe events directly.'),
          N('pd', 425, 110, 'cube', 'lavender', '3rd-Party Pods', 'vLLM / Dify / C++', ['unmodified', 'purple'], 'No OTel SDK needed; captures SSE/gRPC frames.'),
          N('cn', 425, 245, 'hex', 'amber', 'Cilium / DNS', 'DNS + TCP Queue', ['1.8s DNS!', 'amber'], 'Pinpoints hidden conntrack/DNS/retransmit delays.'),
          N('gf', 665, 175, 'cyl', 'sage', 'Grafana / ClickH', 'Full Flamegraph', ['unified ✓', 'green'], 'Combines eBPF network spans with app traces.')
        ],
        edges: [E('df', 'pd', 'tel'), E('df', 'cn', 'err'), E('pd', 'gf', 'ok'), E('cn', 'gf', 'ok')]
      },
      {
        short: 'OpenLIT & OTel', cat: 'AIOPS',
        title: 'OpenLIT & OpenLLMetry: Semantic LLM + Vector + GPU Telemetry',
        body: ['<strong>How they integrate with K8s:</strong> While eBPF sees network bytes, <strong>OpenLIT</strong> and <strong>OpenLLMetry (Traceloop)</strong> hook OpenAI, LangGraph, CrewAI, Qdrant, and MCP calls using official <strong>OpenTelemetry Semantic Conventions for GenAI</strong> (`gen_ai.usage.input_tokens`, prompts, tool args), shipping via the <strong>OTel Collector</strong> to Grafana, Prometheus, and Arize Phoenix!', '<strong>Real-world scenario:</strong> An AI FinOps dashboard built on OpenLIT + Prometheus reveals that one CrewAI loop silently re-sends a 32k-token PDF system prompt on every iteration—costing \$1,900/day until prompt caching is enabled!'],
        code: { title: 'Python — One-Line OpenLIT OTel Init in K8s Pod', lang: 'python', body: `import openlit\nopenlit.init(\n    otlp_endpoint="http://otel-collector.observability.svc:4318",\n    application_name="k8s-sre-agent",\n    environment="prod-us-east"\n)  # Auto-instruments OpenAI, LangGraph, Qdrant, Milvus & Anthropic!` },
        tip: 'Standardize all AI telemetry on OTel Collector (`otlp:4318`) with `gen_ai.*` attributes so you can swap Grafana, Phoenix, or Datadog without touching agent code.',
        metrics: [['OTEL STANDARD', 'gen_ai.* SemConv', 'green'], ['TOKEN COST VIS', 'Per-Agent / Team', 'green'], ['VECTOR SPANS', 'Qdrant / Chroma', 'green'], ['EXPORT TARGETS', 'Prom + Phoenix ✓', 'green']],
        trace: { title: 'OPENLIT + OTEL COLLECTOR PIPELINE', rows: [['LangGraph Pod', 'emits gen_ai + vector spans'], ['OTel Collector', 'scrubs PII & batches'], ['Prom + Phoenix', 'charts $$/token & latency ✓']], banner: ['SEMANTIC + INFRA TELEMETRY CORRELATED ✓', 'green'] },
        zones: [Z(285, 36, 480, 278, 'OPENLLMETRY / OPENLIT -> OTEL COLLECTOR PIPELINE', '#0F766E')],
        nodes: [
          N('ol', 145, 175, 'brain', 'teal', 'OpenLIT SDK', 'OTel GenAI SDK', ['instrumented', 'green'], 'Auto-captures token counts, models & MCP args.'),
          N('oc', 425, 175, 'cube', 'sky', 'OTel Collector', 'K8s Gateway', ['redacting', 'blue'], 'Strips PII secrets & fans out metrics/traces.'),
          N('pr', 665, 108, 'cyl', 'amber', 'Prometheus', 'Cost + GPU Metrics', ['graphed', 'amber'], 'Links tokens/sec directly to GPU SM utilization.'),
          N('px', 665, 245, 'hex', 'lavender', 'Arize Phoenix', 'Trace Waterfall', ['evaluated ✓', 'purple'], 'Inspects multi-turn prompts & RAG chunks.')
        ],
        edges: [E('ol', 'oc', 'tool'), E('oc', 'pr', 'tel'), E('oc', 'px', 'ok')]
      },
      {
        short: 'DeepEval & Ragas', cat: 'RAG/OPS',
        title: 'DeepEval, Ragas, TruLens & Promptfoo as Kubernetes CI/CD Quality Gates',
        body: ['<strong>How they integrate with K8s:</strong> Evaluation frameworks like <strong>DeepEval</strong>, <strong>Ragas</strong>, <strong>TruLens</strong>, and <strong>Promptfoo</strong> execute as ephemeral Kubernetes Jobs (via Argo Workflows or GitHub Actions Runners) against a staging <code>InferenceService</code> before production promotion.', '<strong>Real-world scenario:</strong> A RAG prompt refactor boosts conciseness, but CI runs <strong>Ragas + DeepEval</strong> over 200 golden Kubernetes troubleshooting queries and catches a <strong>-18% drop in Context Recall</strong> caused by a chunk-overlap typo—failing the PR before users ever see hallucinated commands!'],
        code: { title: 'Python — DeepEval CI Assertion Job on K8s', lang: 'python', body: `from deepeval import assert_test\nfrom deepeval.metrics import FaithfulnessMetric, AnswerRelevancyMetric\nfrom deepeval.test_case import LLMTestCase\n\nassert_test(\n  LLMTestCase(input=q, actual_output=ans, retrieval_context=qdrant_chunks),\n  [FaithfulnessMetric(threshold=0.85), AnswerRelevancyMetric(threshold=0.80)]\n)` },
        tip: 'Gate every prompt template, chunking parameter, and LoRA weight change in CI with `Faithfulness >= 0.85` plus adversarial `Promptfoo` red-team checks.',
        metrics: [['HALLUCINATION', 'Faithfulness >=0.85', 'green'], ['RAG HEALTH', 'Ragas Context Recall', 'green'], ['RED TEAM CI', 'Promptfoo Attacks', 'green'], ['PR GATE', 'Auto Block Bad PR', 'green']],
        trace: { title: 'CI/CD AGENT EVALUATION GATE', rows: [['PR updates RAG prompt', 'Argo spawns DeepEval Job'], ['200 golden queries', 'Faithfulness drops 0.91 -> 0.72'], ['CI Quality Gate', 'FAIL PR before prod rollout ✓']], banner: ['REGRESSION CAUGHT IN STAGING CI ✓', 'green'] },
        zones: [Z(285, 36, 480, 278, 'CONTINUOUS AI EVALS · DEEPEVAL / RAGAS / PROMPTFOO', '#2E7D32')],
        nodes: [
          N('pr', 145, 175, 'hex', 'amber', 'PR / LoRA Push', 'Prompt / LoRA v2', ['staged', 'amber'], 'Deployed to ephemeral staging InferenceService.'),
          N('ev', 425, 115, 'shield', 'coral', 'DeepEval Job', '200 Golden Tasks', ['failed 0.72', 'red'], 'Checks Faithfulness, Recall & Tool Accuracy.'),
          N('pf', 425, 245, 'shield', 'lavender', 'Promptfoo CI', 'Red Team Suite', ['tested', 'purple'], 'Probes prompt injection & PII leaks automatically.'),
          N('gt', 665, 175, 'cube', 'sage', 'Promotion Gate', 'Blocks Bad PR', ['protected ✓', 'green'], 'Only passing builds advance to Argo CD canary.')
        ],
        edges: [E('pr', 'ev', 'err'), E('pr', 'pf', 'tool'), E('ev', 'gt', 'err'), E('pf', 'gt', 'ok')]
      },
      {
        short: 'Production Flywheel', cat: 'AIOPS',
        title: 'Closing the Loop: Production OTel Failures -> Golden Eval Dataset -> Finetune',
        body: ['<strong>How the whole CNCF AI-Native stack connects:</strong> Production traces from <strong>OpenLIT / DeepFlow</strong> flag negative signals (human thumbs-down in Dify/Slack, NeMo Guardrail block, or high TruLens hallucination score).', '<strong>Real-world scenario:</strong> A nightly Kubeflow/Argo pipeline exports those redacted failure traces into a golden <strong>DeepEval / Ragas</strong> test dataset AND a DPO preference pair set for <strong>Axolotl / verl</strong>—turning every production incident into permanent regression protection and better fine-tuned weights!'],
        tip: 'Your production failure traces are your highest-value moat: scrub PII at the OTel Collector, curate failures weekly into golden CI evals, and close the improvement flywheel.',
        metrics: [['CLOSED LOOP', 'Trace -> Eval -> Tune', 'green'], ['REGRESSION', 'Zero Repeat Bugs', 'green'], ['DATA CURATION', 'Auto PII Redacted', 'green'], ['MODEL DRIFT', 'Continuously Healed', 'green']],
        trace: { title: 'END-TO-END AI-NATIVE FLYWHEEL', rows: [['Prod Trace Flagged', 'Human correction + OTel ID'], ['Dataset Export', 'Added to Ragas + Axolotl SFT'], ['Next Release', 'Passes eval -> KServe Canary ✓']], banner: ['SELF-IMPROVING K8S AI PLATFORM ✓', 'green'] },
        zones: [Z(285, 36, 480, 278, 'PRODUCTION-TO-FINETUNE AI FLYWHEEL ON K8S', '#5B21B6')],
        nodes: [
          N('ob', 145, 175, 'cyl', 'sky', 'OpenLIT + Phx', 'Flags Bad Turns', ['captured', 'blue'], 'Identifies low groundedness or user overrides.'),
          N('ds', 375, 118, 'stack', 'teal', 'Golden Dataset', 'S3 / CubeFS', ['curated', 'green'], 'PII-scrubbed prompts saved for CI & alignment.'),
          N('ft', 495, 240, 'gpu', 'amber', 'Axolotl + verl', 'Kueue Nightly Job', ['aligned', 'amber'], 'Fine-tunes LoRA adapter on corrected behaviors.'),
          N('pd', 675, 175, 'shield', 'sage', 'AIBrix+KServe', 'Verified Canary', ['upgraded ✓', 'green'], 'Promoted only after DeepEval passes 100%.')
        ],
        edges: [E('ob', 'ds', 'tool'), E('ds', 'ft', 'ok'), E('ft', 'pd', 'ok'), E('pd', 'ob', 'tel')]
      }
    ]
  }
});
