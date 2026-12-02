/* =========================================================================
   CNCF PLATFORM & CERTS TO SCALE — VERIFIED VIDEO WALKTHROUGHS & DOC REFS
   Every video URL is a verified youtube.com/watch?v=... link.
   ========================================================================= */

const LESSON_VIDEOS = {
  'cnpe-idp-architecture': [
    {
      title: 'Building an Internal Developer Platform with Backstage, Crossplane, ArgoCD & vCluster',
      channel: 'Platform Engineering',
      url: 'https://www.youtube.com/watch?v=20ZYhXpwJtY',
      summary: 'End-to-end architecture showing how Backstage portals, Crossplane Platform APIs, and Argo CD GitOps unify into a self-service Golden Path.'
    },
    {
      title: 'Crossing Planes: Backstage + Crossplane for the Ultimate Platform Magic',
      channel: 'Platform Engineering / CNCF',
      url: 'https://www.youtube.com/watch?v=WcOTPvAeZZg',
      summary: 'Demonstrates exposing Crossplane XRDs & Claims cleanly through Backstage templates with Kyverno guardrails and Day-2 feedback.'
    },
    {
      title: 'Backstage: From Spreadsheet to Standard | A CNCF Documentary',
      channel: 'CNCF',
      url: 'https://www.youtube.com/watch?v=gJHYTlO0VwA',
      summary: 'Explains why cognitive load drives Internal Developer Platform adoption and how Spotify’s IDP model became a CNCF standard.'
    }
  ],
  'cnpe-tools-ecosystem': [
    {
      title: 'External Secrets Operator Tutorial for Kubernetes Secret Management',
      channel: 'CookNCode',
      url: 'https://www.youtube.com/watch?v=1mjgLcQgSCo',
      summary: 'Walks through syncing external secrets via ClusterSecretStore and ExternalSecret CRDs without committing plaintext secrets to Git.'
    },
    {
      title: 'Secure Kubernetes Secrets with External Secrets Operator + AWS Secrets Manager',
      channel: 'Akshay G Bhadange',
      url: 'https://www.youtube.com/watch?v=TekmsWplvRU',
      summary: 'Hands-on demo wiring Workload Identity / IRSA with ESO to automatically rotate production Kubernetes Secrets.'
    },
    {
      title: 'GitOps Manifests — Helm, Kustomize & Beyond',
      channel: 'CNCF',
      url: 'https://www.youtube.com/watch?v=Tmiyf78sC24',
      summary: 'Compares Helm parameterized packaging vs Kustomize overlays and declarative controller composition for multi-env platforms.'
    }
  ],
  'crossplane-deep-dive': [
    {
      title: 'Crossplane Crash Course: IaC Without Drift',
      channel: 'TeKanAid',
      url: 'https://www.youtube.com/watch?v=KYOX0e53kt4',
      summary: 'Comprehensive hands-on walkthrough of Crossplane Providers, Managed Resources, XRDs, Compositions, Claims, and continuous drift healing.'
    },
    {
      title: 'Crossing Planes: Backstage + Crossplane for the Ultimate Platform Magic',
      channel: 'Platform Engineering / CNCF',
      url: 'https://www.youtube.com/watch?v=WcOTPvAeZZg',
      summary: 'Shows how Platform APIs (XRDs) abstract multi-resource cloud stacks into simple developer-facing self-service portals.'
    },
    {
      title: 'Building an IDP with Backstage, Crossplane, ArgoCD & vCluster',
      channel: 'Platform Engineering',
      url: 'https://www.youtube.com/watch?v=20ZYhXpwJtY',
      summary: 'Covers combining Crossplane infrastructure reconciliation with Argo CD GitOps workflows in multi-tenant Kubernetes.'
    }
  ],
  'backstage-idp-portal': [
    {
      title: 'Backstage Crash Course for Platform Teams (Full Course & Tutorial)',
      channel: 'TeKanAid',
      url: 'https://www.youtube.com/watch?v=JbX6V9fz5QA',
      summary: 'Complete tutorial covering Software Catalog entities, Software Templates (Golden Paths), SSO, and Argo CD GitOps integrations.'
    },
    {
      title: 'The Ultimate Backstage Guide: Catalog, TechDocs & Templates',
      channel: 'OrkoHunter',
      url: 'https://www.youtube.com/watch?v=r46uFbu9wOs',
      summary: 'Practical guide to running Backstage locally, registering catalog-info.yaml entities, publishing TechDocs, and scaffolding apps.'
    },
    {
      title: 'Backstage: From Spreadsheet to Standard | A CNCF Documentary',
      channel: 'CNCF',
      url: 'https://www.youtube.com/watch?v=gJHYTlO0VwA',
      summary: 'Story and architectural evolution of Backstage as the CNCF Developer Control Plane for cloud-native engineering orgs.'
    }
  ],
  'kyverno-policy-engine': [
    {
      title: 'Supply Chain Security with Sigstore & Kyverno',
      channel: 'CNCF',
      url: 'https://www.youtube.com/watch?v=gBJ169_il6k',
      summary: 'Implements keyless OCI image signing with Cosign, Rekor transparency logs, and Kyverno verifyImages admission checks.'
    },
    {
      title: 'How to Secure GitOps with Argo CD & Kyverno',
      channel: 'Akuity',
      url: 'https://www.youtube.com/watch?v=umb18amHFvo',
      summary: 'Demonstrates shift-left kyverno CLI policy checks in CI paired with cluster admission enforcement before Argo CD syncs.'
    },
    {
      title: 'Integrating Envoy AI Gateway & Kyverno Authorization',
      channel: 'CNCF / KubeCon',
      url: 'https://www.youtube.com/watch?v=RdiFmPCYOg4',
      summary: 'Shows declarative Kyverno ClusterPolicy validation, mutation, and fine-grained authorization guardrails in production.'
    }
  ],
  'istio-ica-mastery': [
    {
      title: 'Istio & Service Mesh Explained (Sidecars, mTLS & Traffic Routing)',
      channel: 'TechWorld with Nana',
      url: 'https://www.youtube.com/watch?v=16fgzklcF7Y',
      summary: 'Clear visual breakdown of Istiod control plane, Envoy proxies, VirtualService/DestinationRule routing, and zero-trust mTLS.'
    },
    {
      title: 'Life of a Request in Istio Ambient Mesh',
      channel: 'CNCF',
      url: 'https://www.youtube.com/watch?v=IVADUaLqJbE',
      summary: 'Traces packets through sidecar-free node ztunnel L4 mTLS tunnels and shared L7 Waypoint proxies for ICA exam readiness.'
    },
    {
      title: 'Sidecar-Less Service Mesh — Cilium vs Istio',
      channel: 'CNCF',
      url: 'https://www.youtube.com/watch?v=91oylZSoYzM',
      summary: 'Evaluates Envoy sidecar resource overhead against Istio Ambient Mode and eBPF-based service mesh architectures.'
    }
  ],
  'cilium-cca-mastery': [
    {
      title: 'Cilium Explained: eBPF-Powered Kubernetes Networking',
      channel: 'Whitney Lee',
      url: 'https://www.youtube.com/watch?v=slJP_CS5XcE',
      summary: 'Visual walkthrough of Cilium Agent, eBPF maps, identity-based security, and how Cilium replaces legacy kube-proxy iptables.'
    },
    {
      title: 'What Are Cilium & Hubble? (eBPF Service Map)',
      channel: 'Thomas Graf / Isovalent',
      url: 'https://www.youtube.com/watch?v=H5RqSAX-eo4',
      summary: 'Explains Hubble flow visibility, L3/L4/L7 & DNS FQDN network policies, and zero-overhead kernel observability.'
    },
    {
      title: 'Replacing kube-proxy & iptables with eBPF in Cilium',
      channel: 'CNCF / Cilium',
      url: 'https://www.youtube.com/watch?v=bIRwSIwNHC0',
      summary: 'Deep dive into O(1) eBPF socket load balancing, Cluster Mesh, and Cilium datapath performance at scale.'
    }
  ],
  'argo-capa-cd-rollouts': [
    {
      title: 'Argo CD Production GitOps (Sync, Self-Heal & Rollbacks)',
      channel: 'DevOps Toolkit',
      url: 'https://www.youtube.com/watch?v=vpWQeoaiRM4',
      summary: 'Covers Argo CD Repo Server & Application Controller internals, automated prune/selfHeal, and Git-backed rollbacks.'
    },
    {
      title: 'Tutorial: Progressive Delivery with Argo Rollouts',
      channel: 'CNCF / KubeCon',
      url: 'https://www.youtube.com/watch?v=tnB0TwEqNFA',
      summary: 'Official KubeCon tutorial covering Blue-Green, weighted Canary steps, AnalysisTemplates, and automated rollback gates.'
    },
    {
      title: 'Argo Rollouts — Canary Deployments Made Easy In Kubernetes',
      channel: 'DevOps & AI Toolkit',
      url: 'https://www.youtube.com/watch?v=84Ky0aPbHvY',
      summary: 'Hands-on walkthrough wiring Rollout CRDs with metric-backed Canary promotion and instant abort behavior.'
    }
  ],
  'argo-capa-workflows-events': [
    {
      title: 'Learn Argo Workflows in 6 Minutes (Steps, DAGs & Pods)',
      channel: 'LimeGuru',
      url: 'https://www.youtube.com/watch?v=TY1W8Ct1OUc',
      summary: 'Fast hands-on intro to container-native Argo Workflows, step templates, DAG dependencies, and Kubernetes pod execution.'
    },
    {
      title: 'Argo Events — Event-Based Dependency Manager for Kubernetes',
      channel: 'DevOps & AI Toolkit',
      url: 'https://www.youtube.com/watch?v=sUPkGChvD54',
      summary: 'Practical guide setting up EventSource, NATS EventBus, and Sensors to trigger Argo Workflows automatically.'
    },
    {
      title: 'Demystifying Argo Events: An Architectural Deep Dive',
      channel: 'CNCF',
      url: 'https://www.youtube.com/watch?v=kS7qCz9j8fk',
      summary: 'CNCF architectural breakdown of EventSources, JetStream EventBus reliability, Sensor dependency filters, and triggers.'
    }
  ],
  'otel-otca-mastery': [
    {
      title: 'OpenTelemetry Collector: Metrics, Traces & Logs Pipeline Setup',
      channel: 'OpenTelemetry / Community',
      url: 'https://www.youtube.com/watch?v=NqxZ-HtWT98',
      summary: 'Step-by-step OTel Collector walkthrough covering receivers, memory_limiter/batch processors, exporters, and K8s enrichment.'
    },
    {
      title: 'Configuring OpenTelemetry Collector with Prometheus & Jaeger',
      channel: 'Uplatz',
      url: 'https://www.youtube.com/watch?v=W84p496UZpI',
      summary: 'Hands-on pipeline tutorial connecting OTLP apps through the Collector to Prometheus metrics and distributed trace backends.'
    },
    {
      title: 'Automatic Logs, Traces & Metrics in K8s with OpenTelemetry',
      channel: 'KCD Bengaluru / CNCF',
      url: 'https://www.youtube.com/watch?v=L4i3iFtHbhQ',
      summary: 'Demonstrates OpenTelemetry Operator zero-code auto-instrumentation and W3C traceparent context propagation on Kubernetes.'
    }
  ],
  'prometheus-pca-mastery': [
    {
      title: 'Prometheus FULL Course: Docker/K8s, PromQL, Grafana & Alerting',
      channel: 'Rayan Slim',
      url: 'https://www.youtube.com/watch?v=zZcxdWJ_tRc',
      summary: 'Comprehensive PCA-aligned walkthrough covering pull scraping, TSDB, exporters, PromQL, Grafana, and Alertmanager rules.'
    },
    {
      title: 'PromQL Tutorial: A COMPLETE Guide to Prometheus Queries',
      channel: 'Rayan Slim',
      url: 'https://www.youtube.com/watch?v=RC1ivt-ZN_U',
      summary: 'Deep dive into Instant vs Range vectors, rate()/irate(), sum by (le) histograms, and vector matching for the 28% PCA domain.'
    },
    {
      title: 'KEDA Autoscaling with Prometheus Scaler Tutorial',
      channel: 'CNCF / Community',
      url: 'https://www.youtube.com/watch?v=ehWdqDOBKCM',
      summary: 'Shows real-world PromQL expressions driving Kubernetes workload autoscaling and production SLO observability.'
    }
  ]
};

const LESSON_DOCS = {
  'cnpe-idp-architecture': [
    ['CNCF Platforms Whitepaper', 'https://tag-app-delivery.cncf.io/whitepapers/platforms/', 'Foundational 4-plane IDP architecture, Golden Paths, and Thinnest Viable Platform guidance.'],
    ['CNPE Official Exam Curriculum', 'https://training.linuxfoundation.org/certification/certified-cloud-native-platform-engineer-cnpe/', 'Official Linux Foundation CNPE syllabus, domains, and hands-on exam overview.']
  ],
  'cnpe-tools-ecosystem': [
    ['External Secrets Operator Docs', 'https://external-secrets.io/latest/', 'ClusterSecretStore, ExternalSecret, and Vault/AWS Secrets Manager synchronization.'],
    ['Kubernetes Gateway API', 'https://gateway-api.sigs.k8s.io/', 'GatewayClass, Gateway, HTTPRoute, and cross-namespace ReferenceGrant specs.']
  ],
  'crossplane-deep-dive': [
    ['Crossplane Official Documentation', 'https://docs.crossplane.io/latest/', 'Providers, Managed Resources, XRDs, Claims, and Pipeline Composition Functions.'],
    ['Crossplane CLI Trace Guide', 'https://docs.crossplane.io/latest/cli/command-reference/', 'Debugging Claim -> XR -> Managed Resource readiness with crossplane beta trace.']
  ],
  'backstage-idp-portal': [
    ['Backstage Official Docs', 'https://backstage.io/docs/overview/what-is-backstage', 'Software Catalog model, Software Templates Scaffolder, TechDocs, and Plugins.']
  ],
  'kyverno-policy-engine': [
    ['Kyverno Documentation', 'https://kyverno.io/docs/', 'Validate, Mutate, Generate (synchronize), verifyImages (Cosign), and kyverno CLI testing.']
  ],
  'istio-ica-mastery': [
    ['Istio Traffic & Security Docs', 'https://istio.io/latest/docs/concepts/', 'VirtualService, DestinationRule, PeerAuthentication, RequestAuthentication & AuthorizationPolicy.'],
    ['Istio Ambient Mode Guide', 'https://istio.io/latest/docs/ambient/', 'Sidecar-free ztunnel L4 mTLS and shared Waypoint L7 proxy architecture.']
  ],
  'cilium-cca-mastery': [
    ['Cilium & Hubble Official Docs', 'https://docs.cilium.io/en/stable/', 'eBPF datapath, Security Identities, CiliumNetworkPolicy FQDN rules, Hubble & Cluster Mesh.']
  ],
  'argo-capa-cd-rollouts': [
    ['Argo CD Documentation', 'https://argo-cd.readthedocs.io/en/stable/', 'Application sync policies, Sync Waves/Hooks, and ApplicationSet generators.'],
    ['Argo Rollouts Documentation', 'https://argoproj.github.io/argo-rollouts/', 'Canary, Blue-Green, AnalysisTemplate, and progressive delivery controllers.']
  ],
  'argo-capa-workflows-events': [
    ['Argo Workflows Documentation', 'https://argoproj.github.io/argo-workflows/', 'Steps, DAGs, Parameters, S3 Artifacts, WorkflowTemplates, and CronWorkflows.'],
    ['Argo Events Documentation', 'https://argoproj.github.io/argo-events/', 'EventSource, NATS JetStream EventBus, Sensor filters, and Triggers.']
  ],
  'otel-otca-mastery': [
    ['OpenTelemetry Documentation', 'https://opentelemetry.io/docs/', 'Traces, Metrics, Logs, Baggage, W3C TraceContext, Semantic Conventions & OTel Collector.']
  ],
  'prometheus-pca-mastery': [
    ['Prometheus & PromQL Docs', 'https://prometheus.io/docs/prometheus/latest/querying/basics/', 'Pull scraping, TSDB, PromQL vectors/histograms, Recording rules & Alertmanager.']
  ]
};

function getYoutubeId(url) {
  const m = String(url || '').match(/[?&]v=([^&]+)/);
  return m ? m[1] : '';
}

function getYoutubeThumb(url) {
  const id = getYoutubeId(url);
  return id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : '';
}
