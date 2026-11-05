(function () {
  'use strict';

  /* ---------- Configuração da aba Contato ---------- */
  var SITE_CONFIG = {
    // Troque para true quando tiver o credenciamento de assessor para exibir a aba "Contato".
    contatoAtivo: true,
    // Seu WhatsApp com código do país e DDD, somente dígitos (55 + DDD + número, sem espaços).
    whatsappNumero: '5511955951814'
  };

  var TABS = ['inicio', 'bio', 'trajetoria', 'eventos', 'portfolio', 'artigos'];
  if (SITE_CONFIG.contatoAtivo) {
    TABS.push('contato');
  } else {
    var contatoNav = document.querySelector('[data-tab-link="contato"]');
    if (contatoNav) contatoNav.remove();
  }

  var root = document.documentElement;
  var isTouch = 'ontouchstart' in window;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Theme ---------- */
  var themeToggle = document.getElementById('theme-toggle');
  var themeGlyph = document.getElementById('theme-glyph');

  function applyTheme(dark) {
    root.setAttribute('data-theme', dark ? 'dark' : 'light');
    themeGlyph.textContent = dark ? '☾' : '☀';
  }

  function initTheme() {
    var saved = localStorage.getItem('theme');
    var dark = saved ? saved === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
    applyTheme(dark);
  }

  themeToggle.addEventListener('click', function () {
    var dark = root.getAttribute('data-theme') !== 'dark';
    applyTheme(dark);
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  });

  initTheme();

  /* ---------- Scroll reveal ---------- */
  var io = null;
  function getObserver() {
    if (io) return io;
    io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    return io;
  }

  function observeReveals(scope) {
    var observer = getObserver();
    requestAnimationFrame(function () {
      (scope || document).querySelectorAll('[data-reveal]:not(.revealed)').forEach(function (el) {
        observer.observe(el);
      });
    });
  }

  /* ---------- Tabs ---------- */
  var panels = {};
  TABS.forEach(function (id) { panels[id] = document.getElementById(id); });
  var navLinks = document.querySelectorAll('[data-tab-link]');

  function setTab(id, opts) {
    if (!panels[id]) id = 'inicio';
    opts = opts || {};

    TABS.forEach(function (t) {
      panels[t].hidden = t !== id;
    });
    navLinks.forEach(function (btn) {
      var isNav = btn.classList.contains('nav-item');
      if (!isNav) return;
      btn.classList.toggle('active', btn.getAttribute('data-tab-link') === id);
    });

    if (history.replaceState) history.replaceState(null, '', '#' + id);

    if (!opts.silent) {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    }
    observeReveals(panels[id]);
  }

  navLinks.forEach(function (btn) {
    btn.addEventListener('click', function () {
      setTab(btn.getAttribute('data-tab-link'));
      closeMobileNav();
    });
  });

  /* ---------- Mobile nav toggle ---------- */
  var navToggle = document.getElementById('nav-toggle');
  var mainNavEl = document.getElementById('main-nav');

  function closeMobileNav() {
    mainNavEl.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
  }

  navToggle.addEventListener('click', function () {
    var isOpen = mainNavEl.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  });

  window.addEventListener('popstate', function () {
    var id = location.hash.replace('#', '');
    setTab(TABS.indexOf(id) !== -1 ? id : 'inicio', { silent: true });
  });

  var initialTab = TABS.indexOf(location.hash.replace('#', '')) !== -1 ? location.hash.replace('#', '') : 'inicio';
  setTab(initialTab, { silent: true });

  /* ---------- Custom cursor + parallax blobs ---------- */
  if (!isTouch && !reduceMotion) {
    var cursor = document.getElementById('cursor');
    var blobs = Array.prototype.slice.call(document.querySelectorAll('.blob'));
    var factors = [0.035, -0.05, 0.02];

    var mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    var cpos = { x: mouse.x, y: mouse.y };
    var bpos = blobs.map(function () { return { x: 0, y: 0 }; });
    var hovering = false;

    window.addEventListener('mousemove', function (e) {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    });
    document.addEventListener('mouseover', function (e) {
      if (e.target.closest && e.target.closest('a,button,[data-hoverable]')) hovering = true;
    });
    document.addEventListener('mouseout', function (e) {
      if (e.target.closest && e.target.closest('a,button,[data-hoverable]')) hovering = false;
    });

    function lerp(a, b, t) { return a + (b - a) * t; }

    function tick() {
      cpos.x = lerp(cpos.x, mouse.x, 0.2);
      cpos.y = lerp(cpos.y, mouse.y, 0.2);
      var scale = hovering ? 2.3 : 1;
      cursor.style.transform = 'translate(' + cpos.x + 'px,' + cpos.y + 'px) translate(-50%,-50%) scale(' + scale + ')';
      cursor.style.opacity = '1';

      var dx = mouse.x - window.innerWidth / 2;
      var dy = mouse.y - window.innerHeight / 2;
      blobs.forEach(function (el, i) {
        bpos[i].x = lerp(bpos[i].x, dx * factors[i], 0.06);
        bpos[i].y = lerp(bpos[i].y, dy * factors[i], 0.06);
        el.style.transform = 'translate(' + bpos[i].x + 'px,' + bpos[i].y + 'px)';
      });

      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  } else {
    document.getElementById('cursor').remove();
  }

  /* ---------- Legal modal ---------- */
  var legalOverlay = document.getElementById('legal-overlay');
  var legalPanel = document.getElementById('legal-panel');
  var legalTitle = document.getElementById('legal-title');
  var legalBody = document.getElementById('legal-body');
  var legalClose = document.getElementById('legal-close');

  var LEGAL = {
    termos: {
      title: 'Termos de Uso',
      body: 'Bem-vindo(a). Ao acessar e usar este site, você concorda com os termos abaixo.\n\n' +
        '1. Conteúdo próprio — Todos os textos, artigos, materiais e criações publicados aqui são de autoria própria e protegidos por direitos autorais. É proibida a reprodução total ou parcial sem autorização.\n\n' +
        '2. Uso das informações — O conteúdo tem caráter informativo e educativo e não constitui recomendação individual de investimento. Decisões financeiras são de responsabilidade do leitor.\n\n' +
        '3. Links e terceiros — Este site pode conter links externos; não nos responsabilizamos pelo conteúdo de páginas de terceiros.\n\n' +
        '4. Alterações — Estes termos podem ser atualizados a qualquer momento, com efeito a partir da publicação.'
    },
    privacidade: {
      title: 'Política de Privacidade',
      body: 'Sua privacidade é importante. Esta política resume como as informações são tratadas neste site.\n\n' +
        '1. Dados coletados — Podem ser coletados apenas os dados que você fornecer voluntariamente (por exemplo, ao entrar em contato).\n\n' +
        '2. Uso dos dados — As informações são usadas exclusivamente para responder e manter contato, nunca vendidas a terceiros.\n\n' +
        '3. Cookies — Podem ser usados cookies para melhorar a navegação; você pode desativá-los no seu navegador.\n\n' +
        '4. Seus direitos — Você pode solicitar acesso, correção ou exclusão dos seus dados a qualquer momento.\n\n' +
        '5. Contato — Em caso de dúvidas sobre esta política, entre em contato pelos canais informados no site.'
    }
  };

  var lastFocused = null;

  function openLegal(kind) {
    var entry = LEGAL[kind] || LEGAL.termos;
    legalTitle.textContent = entry.title;
    legalBody.textContent = entry.body;
    legalOverlay.hidden = false;
    lastFocused = document.activeElement;
    legalClose.focus();
    document.body.style.overflow = 'hidden';
  }

  function closeLegal() {
    legalOverlay.hidden = true;
    document.body.style.overflow = '';
    if (lastFocused && lastFocused.focus) lastFocused.focus();
  }

  document.querySelectorAll('[data-legal]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      openLegal(btn.getAttribute('data-legal'));
    });
  });
  legalOverlay.addEventListener('click', closeLegal);
  legalPanel.addEventListener('click', function (e) { e.stopPropagation(); });
  legalClose.addEventListener('click', closeLegal);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !legalOverlay.hidden) closeLegal();
  });

  /* ---------- Modal de fotos de evento ---------- */
  var eventOverlay = document.getElementById('event-overlay');
  var eventPanel = document.getElementById('event-panel');
  var eventClose = document.getElementById('event-close');
  var eventOpenExpert = document.getElementById('event-open-expert');
  var lastFocusedEvent = null;

  function openEvent() {
    eventOverlay.hidden = false;
    lastFocusedEvent = document.activeElement;
    eventClose.focus();
    document.body.style.overflow = 'hidden';
  }

  function closeEvent() {
    eventOverlay.hidden = true;
    document.body.style.overflow = '';
    if (lastFocusedEvent && lastFocusedEvent.focus) lastFocusedEvent.focus();
  }

  if (eventOpenExpert) eventOpenExpert.addEventListener('click', openEvent);
  eventOverlay.addEventListener('click', closeEvent);
  eventPanel.addEventListener('click', function (e) { e.stopPropagation(); });
  eventClose.addEventListener('click', closeEvent);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !eventOverlay.hidden) closeEvent();
  });

  /* ---------- Modal de fotos da Feira do Empreendedor ---------- */
  var fe26Overlay = document.getElementById('fe26-overlay');
  var fe26Panel = document.getElementById('fe26-panel');
  var fe26Close = document.getElementById('fe26-close');
  var fe26Open = document.getElementById('event-open-fe26');
  var lastFocusedFe26 = null;

  function openFe26() {
    fe26Overlay.hidden = false;
    lastFocusedFe26 = document.activeElement;
    fe26Panel.scrollTop = 0;
    fe26Close.focus();
    document.body.style.overflow = 'hidden';
  }

  function closeFe26() {
    fe26Overlay.hidden = true;
    document.body.style.overflow = '';
    if (lastFocusedFe26 && lastFocusedFe26.focus) lastFocusedFe26.focus();
  }

  if (fe26Open) fe26Open.addEventListener('click', openFe26);
  fe26Overlay.addEventListener('click', closeFe26);
  fe26Panel.addEventListener('click', function (e) { e.stopPropagation(); });
  fe26Close.addEventListener('click', closeFe26);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !fe26Overlay.hidden) closeFe26();
  });

  /* ---------- Modal do portfólio ---------- */
  var PORTFOLIO = {
    'custo-oportunidade': {
      title: 'Custo de oportunidade: a conta que ninguém faz',
      meta: 'Carrossel · 8 slides · Publicado em agosto de 2026',
      desc: 'Todo dinheiro parado tem um preço, mas ele não aparece em nenhuma fatura. Este material explica o conceito de custo de oportunidade em linguagem simples e mostra como estimar, na prática, quanto se deixa de ganhar deixando dinheiro parado na conta corrente.',
      slides: 8,
      prefix: 'custo-oportunidade',
      alt: 'do carrossel sobre custo de oportunidade',
      note: 'Conteúdo educativo publicado em agosto de 2026. Os valores e percentuais citados são ilustrativos, referem-se ao período de publicação e não constituem análise vigente nem recomendação de investimento.'
    },
    'aposta-futuro': {
      title: 'Você apostaria tudo em si mesmo?',
      meta: 'Carrossel · 8 slides · Publicado em agosto de 2026',
      desc: 'Um material sobre constância e aporte: por que o hábito de investir todo mês pesa mais no resultado final do que a busca pela escolha perfeita, e como o tempo faz o trabalho que a sorte não faz.',
      slides: 8,
      prefix: 'aposta-futuro',
      alt: 'do carrossel sobre apostar em si mesmo',
      note: 'Conteúdo educativo publicado em agosto de 2026. As projeções citadas são ilustrativas, não representam promessa de rentabilidade e não constituem recomendação de investimento.'
    },
    'selic': {
      title: 'Se a Selic mudar 1 ponto, 3 coisas mudam no seu dinheiro',
      meta: 'Carrossel · 7 slides · Publicado em julho de 2026',
      desc: 'Material educativo sobre o efeito prático de uma mudança na taxa Selic: o que acontece com o que você recebe na renda fixa, com o custo das suas dívidas e com o preço das coisas. Produzido para explicar, em linguagem simples, uma decisão que costuma parecer distante do dia a dia.',
      slides: 7,
      prefix: 'selic',
      alt: 'do carrossel sobre a Selic',
      note: 'Conteúdo educativo publicado em julho de 2026. Os dados de mercado citados referem-se àquele período e não constituem análise vigente nem recomendação de investimento.'
    }
  };

  var pfOverlay = document.getElementById('portfolio-overlay');
  var pfPanel = document.getElementById('portfolio-panel');
  var pfClose = document.getElementById('portfolio-close');
  var pfTitle = document.getElementById('portfolio-title');
  var pfMeta = document.getElementById('portfolio-meta');
  var pfDesc = document.getElementById('portfolio-desc');
  var pfSlides = document.getElementById('portfolio-slides');
  var pfNote = document.getElementById('portfolio-note');
  var lastFocusedPf = null;

  function openPortfolio(key) {
    var item = PORTFOLIO[key];
    if (!item) return;

    pfTitle.textContent = item.title;
    pfMeta.textContent = item.meta;
    pfDesc.textContent = item.desc;
    pfNote.textContent = item.note;

    pfSlides.innerHTML = '';
    for (var i = 1; i <= item.slides; i++) {
      var n = (i < 10 ? '0' : '') + i;
      var img = document.createElement('img');
      img.src = 'img/portfolio/' + item.prefix + '-' + n + '.png';
      img.alt = 'Slide ' + i + ' ' + item.alt;
      img.loading = 'lazy';
      pfSlides.appendChild(img);
    }

    pfOverlay.hidden = false;
    lastFocusedPf = document.activeElement;
    pfPanel.scrollTop = 0;
    pfClose.focus();
    document.body.style.overflow = 'hidden';
  }

  function closePortfolio() {
    pfOverlay.hidden = true;
    document.body.style.overflow = '';
    if (lastFocusedPf && lastFocusedPf.focus) lastFocusedPf.focus();
  }

  document.querySelectorAll('[data-portfolio]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      openPortfolio(btn.getAttribute('data-portfolio'));
    });
  });
  pfOverlay.addEventListener('click', closePortfolio);
  pfPanel.addEventListener('click', function (e) { e.stopPropagation(); });
  pfClose.addEventListener('click', closePortfolio);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !pfOverlay.hidden) closePortfolio();
  });

  // o botão de contato dentro do modal também precisa fechá-lo
  var pfCta = pfPanel.querySelector('[data-tab-link]');
  if (pfCta) pfCta.addEventListener('click', closePortfolio);

  /* ---------- Cards da página inicial que abrem as fotos dos eventos ---------- */
  document.querySelectorAll('[data-open]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var alvo = document.getElementById(btn.getAttribute('data-open'));
      if (alvo) alvo.click();
    });
  });

  /* ---------- Quiz de qualificação (Contato) ---------- */
  if (SITE_CONFIG.contatoAtivo) {
    initQuiz();
    initQuickMap();
  } else {
    var quickBloco = document.getElementById('mapa-rapido-bloco');
    if (quickBloco) quickBloco.remove();
  }

  /* Mapeamento rápido do fim da página inicial: duas perguntas + contato */
  function initQuickMap() {
    var bloco = document.getElementById('mapa-rapido-bloco');
    if (!bloco) return;
    var respostas = {};
    var erro = bloco.querySelector('#qq-error');

    bloco.querySelectorAll('[data-quick-group]').forEach(function (group) {
      var key = group.getAttribute('data-quick-group');
      group.querySelectorAll('.quiz-option').forEach(function (btn) {
        btn.addEventListener('click', function () {
          group.querySelectorAll('.quiz-option').forEach(function (b) { b.classList.remove('selected'); });
          btn.classList.add('selected');
          respostas[key] = btn.getAttribute('data-value');
        });
      });
    });

    function mostrarErro(msg) {
      erro.textContent = msg;
      erro.hidden = false;
    }

    bloco.querySelector('#qq-send').addEventListener('click', function () {
      var nome = bloco.querySelector('#qq-nome').value.trim();
      var wpp = bloco.querySelector('#qq-whatsapp').value.trim();
      if (!nome || !wpp) return mostrarErro('Preencha nome e WhatsApp para enviar.');
      if (!bloco.querySelector('#qq-consent').checked) return mostrarErro('Confirme que concorda em ser contatado para enviar.');
      erro.hidden = true;

      var linhas = ['Olá, Victor! Fiz o mapeamento rápido no seu site.', '', 'Nome: ' + nome, 'WhatsApp: ' + wpp];
      if (respostas.objetivo) linhas.push('Quero: ' + respostas.objetivo);
      if (respostas.urgencia) linhas.push('Quando: ' + respostas.urgencia);

      var numero = SITE_CONFIG.whatsappNumero.replace(/\D/g, '');
      window.open('https://wa.me/' + numero + '?text=' + encodeURIComponent(linhas.join('\n')), '_blank', 'noopener');
    });
  }

  function initQuiz() {
    var section = document.getElementById('contato');
    if (!section) return;

    var steps = section.querySelectorAll('[data-quiz-step]');
    var dots = section.querySelectorAll('[data-step-dot]');
    var answers = {};

    var FIELD_LABELS = {
      disponivel: 'Disponível para investir',
      jaInveste: 'Já investe atualmente',
      objetivo: 'Principal objetivo',
      urgencia: 'Quando pretende começar',
      horizonte: 'Horizonte de tempo',
      reacao: 'Reação a queda de 20%',
      experiencia: 'Experiência com investimentos',
      prioridade: 'Prioridade'
    };

    function showStep(id) {
      steps.forEach(function (s) {
        s.hidden = s.getAttribute('data-quiz-step') !== String(id);
      });
      dots.forEach(function (d) {
        d.classList.toggle('active', Number(d.getAttribute('data-step-dot')) <= Number(id));
      });
    }

    section.querySelectorAll('[data-quiz-group]').forEach(function (group) {
      var key = group.getAttribute('data-quiz-group');
      group.querySelectorAll('.quiz-option').forEach(function (btn) {
        btn.addEventListener('click', function () {
          group.querySelectorAll('.quiz-option').forEach(function (b) { b.classList.remove('selected'); });
          btn.classList.add('selected');
          answers[key] = { value: btn.getAttribute('data-value'), score: Number(btn.getAttribute('data-score') || 0) };
        });
      });
    });

    function requireContactFields() {
      var nome = section.querySelector('#q-nome').value.trim();
      var wpp = section.querySelector('#q-whatsapp').value.trim();
      var consent = section.querySelector('#q-consent').checked;
      if (!nome || !wpp) {
        alert('Preencha nome e WhatsApp para continuar.');
        return false;
      }
      if (!consent) {
        alert('Confirme que concorda em ser contatado para continuar.');
        return false;
      }
      return true;
    }

    section.querySelectorAll('[data-quiz-next]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (btn.closest('[data-quiz-step="1"]') && !requireContactFields()) return;
        showStep(btn.getAttribute('data-quiz-next'));
      });
    });

    section.querySelectorAll('[data-quiz-back]').forEach(function (btn) {
      btn.addEventListener('click', function () { showStep(btn.getAttribute('data-quiz-back')); });
    });

    var skipBtn = section.querySelector('[data-quiz-skip]');
    if (skipBtn) skipBtn.addEventListener('click', function () { finish(false); });

    var finishBtn = section.querySelector('[data-quiz-finish]');
    if (finishBtn) finishBtn.addEventListener('click', function () { finish(true); });

    function computeProfile() {
      var keys = ['horizonte', 'reacao', 'experiencia', 'prioridade'];
      var total = 0, count = 0;
      keys.forEach(function (k) { if (answers[k]) { total += answers[k].score; count++; } });
      if (count < keys.length) return null;
      if (total <= 6) return { label: 'Conservador', desc: 'Você prioriza segurança e prefere preservar o capital, mesmo com retornos mais modestos.' };
      if (total <= 10) return { label: 'Moderado', desc: 'Você busca equilíbrio entre segurança e rentabilidade, aceitando algum risco em troca de retornos melhores.' };
      return { label: 'Arrojado', desc: 'Você tolera mais oscilação em troca de potencial de retorno maior no longo prazo.' };
    }

    function buildMessage(profile) {
      var nome = section.querySelector('#q-nome').value.trim();
      var wpp = section.querySelector('#q-whatsapp').value.trim();
      var email = section.querySelector('#q-email').value.trim();
      var lines = ['Olá, Victor! Fiz a avaliação no seu site e gostaria de conversar.', ''];
      lines.push('Nome: ' + nome);
      lines.push('WhatsApp: ' + wpp);
      if (email) lines.push('E-mail: ' + email);

      var qualKeys = ['disponivel', 'jaInveste', 'objetivo', 'urgencia'];
      if (qualKeys.some(function (k) { return answers[k]; })) {
        lines.push('', '— Qualificação —');
        qualKeys.forEach(function (k) {
          if (answers[k]) lines.push(FIELD_LABELS[k] + ': ' + answers[k].value);
        });
      }

      if (profile) {
        lines.push('', '— Perfil de investidor —', 'Perfil indicativo: ' + profile.label);
        ['horizonte', 'reacao', 'experiencia', 'prioridade'].forEach(function (k) {
          if (answers[k]) lines.push(FIELD_LABELS[k] + ': ' + answers[k].value);
        });
      }

      return lines.join('\n');
    }

    function finish(tryProfile) {
      if (!requireContactFields()) {
        showStep('1');
        return;
      }

      var profile = tryProfile ? computeProfile() : null;
      var profileBox = section.querySelector('#quiz-result-profile');
      if (profile) {
        profileBox.hidden = false;
        section.querySelector('#quiz-result-value').textContent = profile.label;
        section.querySelector('#quiz-result-desc').textContent = profile.desc;
      } else {
        profileBox.hidden = true;
      }

      var message = buildMessage(profile);
      var link = section.querySelector('#quiz-whatsapp-btn');
      var number = SITE_CONFIG.whatsappNumero.replace(/\D/g, '');
      if (number) {
        link.href = 'https://wa.me/' + number + '?text=' + encodeURIComponent(message);
        link.classList.remove('disabled');
        link.removeAttribute('title');
      } else {
        link.href = '#';
        link.classList.add('disabled');
        link.setAttribute('title', 'Configure SITE_CONFIG.whatsappNumero em main.js');
      }

      showStep('result');
    }

    showStep('1');
  }

})();
