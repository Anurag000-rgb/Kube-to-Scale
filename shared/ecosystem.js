/* =========================================================================
   LEARN TO SCALE — UNIFIED ECOSYSTEM SWITCHER & MICROSERVICES TOPOLOGY
   Shared across: Kube to Scale (/), Agentic AI (/agentic-ai/),
                  eBPF (/ebpf/), CNCF Platform & Certs (/cncf-certs/)
   ========================================================================= */
(function () {
  var scriptEl = document.currentScript;
  var activeSvc = (scriptEl && scriptEl.getAttribute('data-service')) || 'kube';

  var ROUTES = {
    kube: {
      kube: './index.html',
      agentic: './agentic-ai/index.html',
      ebpf: './ebpf/index.html',
      cncf: './cncf-certs/index.html',
      health: {
        kube: './healthz',
        agentic: './agentic-ai/healthz',
        ebpf: './ebpf/healthz',
        cncf: './cncf-certs/healthz'
      }
    },
    agentic: {
      kube: '../index.html',
      agentic: './index.html',
      ebpf: '../ebpf/index.html',
      cncf: '../cncf-certs/index.html',
      health: {
        kube: '../healthz',
        agentic: './healthz',
        ebpf: '../ebpf/healthz',
        cncf: '../cncf-certs/healthz'
      }
    },
    ebpf: {
      kube: '../index.html',
      agentic: '../agentic-ai/index.html',
      ebpf: './index.html',
      cncf: '../cncf-certs/index.html',
      health: {
        kube: '../healthz',
        agentic: '../agentic-ai/healthz',
        ebpf: './healthz',
        cncf: '../cncf-certs/healthz'
      }
    },
    cncf: {
      kube: '../index.html',
      agentic: '../agentic-ai/index.html',
      ebpf: '../ebpf/index.html',
      cncf: './index.html',
      health: {
        kube: '../healthz',
        agentic: '../agentic-ai/healthz',
        ebpf: '../ebpf/healthz',
        cncf: './healthz'
      }
    }
  };

  var routeMap = ROUTES[activeSvc] || ROUTES.kube;

  var SERVICES = [
    {
      id: 'kube',
      icon: '☸',
      label: 'Kube to Scale',
      sub: 'K8s & CNCF',
      serviceName: 'kube-to-scale-web',
      route: '/',
      port: '8081 → :80',
      badgeColor: '#D9F2C9',
      desc: 'Main Kubernetes & CNCF visual platform: 74 lessons, 53 drills, Design Lab, Cheatsheets & Refs.'
    },
    {
      id: 'agentic',
      icon: '🤖',
      label: 'Agentic AI on K8s',
      sub: 'AIOps · MCP · GenAI',
      serviceName: 'agentic-ai-web',
      route: '/agentic-ai/',
      port: '8082 → :80',
      badgeColor: '#E5DCFB',
      desc: '21 lessons on AIOps, MCP, vLLM, DRA, RAG & CNCF AI-Native stack + AIOps Lab & 10 Capstone Projects.'
    },
    {
      id: 'ebpf',
      icon: '🐝',
      label: 'eBPF on Scale',
      sub: 'Kernel · XDP · Cilium',
      serviceName: 'ebpf-web',
      route: '/ebpf/',
      port: '8083 → :80',
      badgeColor: '#FDECC8',
      desc: 'Interactive kernel & eBPF learning: animated pipelines, 4 interactive Labs, 2.5D solved problems & workshops.'
    },
    {
      id: 'cncf',
      icon: '🎓',
      label: 'CNCF Platform',
      sub: 'CNPE · ICA · CCA · PCA',
      serviceName: 'cncf-certs-web',
      route: '/cncf-certs/',
      port: '8084 → :80',
      badgeColor: '#D8ECFF',
      desc: 'CNCF Certs & IDP Mastery (CNPE, ICA, CCA, CAPA, OTCA, PCA): 11 lessons, IDP Lab, 18 mock drills & blueprints.'
    }
  ];

  function buildBarHtml() {
    var activeMeta = SERVICES.find(function (s) { return s.id === activeSvc; }) || SERVICES[0];
    var pillsHtml = SERVICES.map(function (svc) {
      var isActive = svc.id === activeSvc;
      return (
        '<a class="eco-pill' + (isActive ? ' active' : '') + '" ' +
        'data-svc="' + svc.id + '" ' +
        'href="' + routeMap[svc.id] + '" ' +
        (isActive ? 'aria-current="page" ' : '') +
        'title="' + svc.label + ' (' + svc.route + ')">' +
          '<span aria-hidden="true">' + svc.icon + '</span>' +
          '<span>' + svc.label + '</span>' +
          '<span class="eco-sub">' + svc.sub + '</span>' +
        '</a>'
      );
    }).join('');

    return (
      '<nav class="ecosystem-bar" id="ecosystemBar" aria-label="Learn to Scale Microservices">' +
        '<div class="eco-left">' +
          '<span class="eco-brand-tag"><span class="eco-dot"></span>LEARN TO SCALE</span>' +
          '<div class="eco-services">' + pillsHtml + '</div>' +
        '</div>' +
        '<div class="eco-right">' +
          '<button type="button" class="eco-mesh-btn" id="ecoMeshBtn" title="Inspect microservices architecture & live health">' +
            '<span class="eco-route-tag">' + activeMeta.route + '</span>' +
            '<span class="eco-mesh-label">· ' + SERVICES.length + ' Microservices</span>' +
          '</button>' +
        '</div>' +
      '</nav>'
    );
  }

  function buildModalHtml() {
    var cardsHtml = SERVICES.map(function (svc) {
      var isCurrent = svc.id === activeSvc;
      return (
        '<div class="eco-svc-card' + (isCurrent ? ' is-current' : '') + '" style="' + (isCurrent ? 'background:' + svc.badgeColor + '22;' : '') + '">' +
          '<div class="eco-svc-top">' +
            '<span class="eco-svc-name">' + svc.icon + ' ' + svc.label + '</span>' +
            '<span class="eco-health-pill" id="eco-health-' + svc.id + '">PROBING...</span>' +
          '</div>' +
          '<div class="eco-svc-meta">' +
            '<div>service: <strong>' + svc.serviceName + '</strong></div>' +
            '<div>gateway: <strong>' + svc.route + '</strong> · ' + svc.port + '</div>' +
          '</div>' +
          '<p class="eco-svc-desc">' + svc.desc + '</p>' +
          '<div class="eco-svc-actions">' +
            '<span style="font-family:JetBrains Mono,monospace;font-size:10px;color:#5C574E;">' + (isCurrent ? '● ACTIVE SERVICE' : 'INDEPENDENT SVC') + '</span>' +
            '<a class="eco-open-link" href="' + routeMap[svc.id] + '">' + (isCurrent ? 'Reload' : 'Open →') + '</a>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    return (
      '<div class="eco-modal-backdrop" id="ecoMeshModal" role="dialog" aria-modal="true" aria-labelledby="ecoModalTitle">' +
        '<div class="eco-modal">' +
          '<div class="eco-modal-head">' +
            '<div>' +
              '<div class="eco-modal-eyebrow">Micro-Frontend &amp; Reverse Proxy Architecture</div>' +
              '<h2 class="eco-modal-title" id="ecoModalTitle">Learn to Scale — ' + SERVICES.length + ' Decoupled Web Microservices</h2>' +
            '</div>' +
            '<button type="button" class="eco-close-btn" id="ecoMeshCloseBtn">ESC ✕</button>' +
          '</div>' +
          '<div class="eco-gateway-banner">' +
            '<span><strong>API Gateway:</strong> <code>nginx-gateway :8080</code> → <code>/</code>, <code>/agentic-ai/</code>, <code>/ebpf/</code>, <code>/cncf-certs/</code></span>' +
            '<button type="button" class="eco-close-btn" id="ecoReprobeBtn">↻ Re-probe Health</button>' +
          '</div>' +
          '<div class="eco-svc-grid">' + cardsHtml + '</div>' +
          '<div class="eco-cmd-box">' +
            '<div><span class="eco-cmd-muted"># Option 1 — Run full microservices stack via Docker Compose + Nginx Gateway</span></div>' +
            '<div>docker compose up --build   <span class="eco-cmd-muted"># Gateway at http://localhost:8080</span></div>' +
            '<div style="margin-top:6px;"><span class="eco-cmd-muted"># Option 2 — Zero-build static HTTP mode (works offline / GitHub Pages)</span></div>' +
            '<div>python3 -m http.server 8000 <span class="eco-cmd-muted"># http://localhost:8000</span></div>' +
            '<div style="margin-top:6px;"><span class="eco-cmd-muted"># Option 3 — Deploy independent Deployments + Services + Ingress to Kubernetes</span></div>' +
            '<div>kubectl apply -k k8s/</div>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function probeHealth() {
    SERVICES.forEach(function (svc) {
      var badge = document.getElementById('eco-health-' + svc.id);
      if (!badge) return;
      badge.className = 'eco-health-pill';
      badge.textContent = 'PROBING...';
      var url = routeMap.health[svc.id];
      var started = performance.now();
      fetch(url, { cache: 'no-store' })
        .then(function (res) {
          var ms = Math.max(1, Math.round(performance.now() - started));
          if (res.ok) {
            badge.className = 'eco-health-pill ok';
            badge.textContent = '200 OK · ' + ms + 'ms';
          } else {
            badge.className = 'eco-health-pill warn';
            badge.textContent = 'HTTP ' + res.status;
          }
        })
        .catch(function () {
          badge.className = 'eco-health-pill warn';
          badge.textContent = window.location.protocol === 'file:' ? 'LOCAL FILE' : 'STANDALONE';
        });
    });
  }

  function mount() {
    if (!document.body || document.getElementById('ecosystemBar')) return;
    document.body.setAttribute('data-eco-service', activeSvc);
    document.body.insertAdjacentHTML('afterbegin', buildBarHtml());
    document.body.insertAdjacentHTML('beforeend', buildModalHtml());

    var modal = document.getElementById('ecoMeshModal');
    var openBtn = document.getElementById('ecoMeshBtn');
    var closeBtn = document.getElementById('ecoMeshCloseBtn');
    var reprobeBtn = document.getElementById('ecoReprobeBtn');

    function openModal() {
      modal.classList.add('open');
      probeHealth();
    }
    function closeModal() {
      modal.classList.remove('open');
    }

    if (openBtn) openBtn.addEventListener('click', openModal);
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (reprobeBtn) reprobeBtn.addEventListener('click', probeHealth);
    if (modal) {
      modal.addEventListener('click', function (e) {
        if (e.target === modal) closeModal();
      });
    }
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && modal && modal.classList.contains('open')) {
        closeModal();
      }
      if (e.key === 'Escape') {
        var vpModal = document.getElementById('ecoVideoModal');
        if (vpModal && vpModal.classList.contains('open')) {
          closeVideoPlayer();
        }
      }
    });

    mountVideoPlayer();
  }

  /* =======================================================================
     SHARED VIDEO PLAYER & CARD RENDERER ACROSS ALL 4 MICROSERVICES
     ======================================================================= */
  function escHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getYoutubeId(url) {
    var str = String(url || '');
    var m = str.match(/[?&]v=([^&#]+)/) || str.match(/youtu\.be\/([^?&#]+)/);
    return m ? m[1] : '';
  }

  function getYoutubeThumb(url) {
    var id = getYoutubeId(url);
    return id ? 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg' : '';
  }

  function mountVideoPlayer() {
    if (document.getElementById('ecoVideoModal')) return;
    document.body.insertAdjacentHTML(
      'beforeend',
      '<div class="eco-vp-backdrop" id="ecoVideoModal" role="dialog" aria-modal="true" aria-labelledby="ecoVpTitle">' +
        '<div class="eco-vp-modal">' +
          '<div class="eco-vp-head">' +
            '<div style="min-width:0;">' +
              '<div class="eco-vp-ch" id="ecoVpChannel"></div>' +
              '<div class="eco-vp-title" id="ecoVpTitle"></div>' +
            '</div>' +
            '<div style="display:flex;align-items:center;gap:7px;flex-shrink:0;">' +
              '<a id="ecoVpExternal" href="#" target="_blank" rel="noopener noreferrer" class="eco-vbtn">YouTube ↗</a>' +
              '<button type="button" class="eco-close-btn" id="ecoVpCloseBtn">ESC ✕</button>' +
            '</div>' +
          '</div>' +
          '<div class="eco-vp-iframe-wrap">' +
            '<iframe id="ecoVpIframe" src="" title="YouTube video player" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>' +
          '</div>' +
        '</div>' +
      '</div>'
    );

    var vpModal = document.getElementById('ecoVideoModal');
    var vpClose = document.getElementById('ecoVpCloseBtn');
    if (vpClose) vpClose.addEventListener('click', closeVideoPlayer);
    if (vpModal) {
      vpModal.addEventListener('click', function (e) {
        if (e.target === vpModal) closeVideoPlayer();
      });
    }

    document.addEventListener('click', function (e) {
      var trigger = e.target.closest('[data-eco-watch]');
      if (!trigger) return;
      e.preventDefault();
      openVideoPlayer({
        url: trigger.getAttribute('data-eco-url') || '',
        title: trigger.getAttribute('data-eco-title') || 'Video Walkthrough',
        channel: trigger.getAttribute('data-eco-channel') || 'YouTube'
      });
    });
  }

  function openVideoPlayer(opts) {
    mountVideoPlayer();
    var url = (opts && opts.url) || '';
    var title = (opts && opts.title) || 'Video Walkthrough';
    var channel = (opts && opts.channel) || 'YouTube';
    var ytId = getYoutubeId(url);
    if (!ytId) {
      if (url) window.open(url, '_blank', 'noopener,noreferrer');
      return;
    }
    var chEl = document.getElementById('ecoVpChannel');
    var tiEl = document.getElementById('ecoVpTitle');
    var exEl = document.getElementById('ecoVpExternal');
    var ifEl = document.getElementById('ecoVpIframe');
    var modalEl = document.getElementById('ecoVideoModal');
    if (chEl) chEl.textContent = channel;
    if (tiEl) tiEl.textContent = title;
    if (exEl) exEl.href = url;
    if (ifEl) ifEl.src = 'https://www.youtube-nocookie.com/embed/' + ytId + '?autoplay=1&rel=0';
    if (modalEl) modalEl.classList.add('open');
  }

  function closeVideoPlayer() {
    var modalEl = document.getElementById('ecoVideoModal');
    var ifEl = document.getElementById('ecoVpIframe');
    if (ifEl) ifEl.src = '';
    if (modalEl) modalEl.classList.remove('open');
  }

  function renderVideoCard(opts) {
    var url = (opts && opts.url) || '';
    var title = (opts && opts.title) || '';
    var channel = (opts && opts.channel) || '';
    var summary = (opts && opts.summary) || '';
    var badgesHtml = (opts && opts.badgesHtml) || '';
    var extraBtnHtml = (opts && opts.extraBtnHtml) || '';

    var displayTitle = title;
    var displayChannel = channel;
    if (!displayChannel && displayTitle.indexOf(':') > 0 && displayTitle.indexOf(':') < 28) {
      displayChannel = displayTitle.split(':')[0].trim();
    }
    if (!displayChannel) {
      displayChannel = getYoutubeId(url) ? 'YouTube Talk' : 'YouTube Search';
    }

    var thumb = getYoutubeThumb(url);
    var isDirect = !!thumb;
    var thumbHtml = isDirect
      ? '<div class="eco-video-thumb" data-eco-watch="1" data-eco-url="' + escHtml(url) + '" data-eco-title="' + escHtml(displayTitle) + '" data-eco-channel="' + escHtml(displayChannel) + '" role="button" tabindex="0" aria-label="Watch ' + escHtml(displayTitle) + '">' +
          '<img src="' + escHtml(thumb) + '" alt="' + escHtml(displayTitle) + '" loading="lazy" />' +
          '<div class="eco-video-play-pill"><span class="eco-video-play-circle">▶</span></div>' +
        '</div>'
      : '';

    var watchBtnHtml = isDirect
      ? '<button type="button" class="eco-vbtn eco-vbtn-watch" data-eco-watch="1" data-eco-url="' + escHtml(url) + '" data-eco-title="' + escHtml(displayTitle) + '" data-eco-channel="' + escHtml(displayChannel) + '">▶ Watch</button>'
      : '';

    return (
      '<article class="eco-video-card">' +
        thumbHtml +
        '<div class="eco-video-body">' +
          '<div class="eco-video-meta">' +
            '<span class="eco-video-ch' + (isDirect ? '' : ' search') + '">' + escHtml(displayChannel) + '</span>' +
            (badgesHtml ? '<span>' + badgesHtml + '</span>' : '') +
          '</div>' +
          '<div class="eco-video-title">' + escHtml(displayTitle) + '</div>' +
          (summary ? '<p class="eco-video-desc">' + escHtml(summary) + '</p>' : '') +
          '<div class="eco-video-actions">' +
            watchBtnHtml +
            '<a class="eco-vbtn" href="' + escHtml(url) + '" target="_blank" rel="noopener noreferrer">' + (isDirect ? 'YouTube ↗' : 'Search YouTube ↗') + '</a>' +
            extraBtnHtml +
          '</div>' +
        '</div>' +
      '</article>'
    );
  }

  window.EcoVideoPlayer = {
    getYoutubeId: getYoutubeId,
    getThumb: getYoutubeThumb,
    open: openVideoPlayer,
    close: closeVideoPlayer,
    renderCard: renderVideoCard
  };

  if (document.body) {
    mount();
  } else {
    document.addEventListener('DOMContentLoaded', mount);
  }
})();
