/* ==========================================================
   L'atelier du Plaisir — animations (GSAP + ScrollTrigger + Lenis)
   Un seul fichier pour toutes les pages : chaque bloc vérifie
   que sa section existe avant de s'animer.
   ========================================================== */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const SVGNS = 'http://www.w3.org/2000/svg';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  const page = document.body.dataset.page || 'home';
  const polar = (r, a) => [+(r * Math.cos(a)).toFixed(2), +(r * Math.sin(a)).toFixed(2)];
  const pt = (r, a) => polar(r, a).join(' ');

  /* ---------- 1. Illustrations générées ---------- */
  // Tranche d'agrume : 10 quartiers
  const segs = $('.citrus-segs');
  if (segs) {
    const n = 10, d = (Math.PI / n) * 0.78;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const s = (r, k) => polar(r, a + k).map(v => v + 100).join(' ');
      const p = document.createElementNS(SVGNS, 'path');
      p.setAttribute('pathLength', '1');
      p.setAttribute('d', `M${s(16, 0)} Q${s(58, -d * 1.25)} ${s(72, -d * 0.6)} Q${s(76, 0)} ${s(72, d * 0.6)} Q${s(58, d * 1.25)} ${s(16, 0)} Z`);
      segs.appendChild(p);
    }
  }

  // Rose de pastèque (accueil), tracée dans l'ordre de la taille
  const carveG = $('.carve__lines');
  const carvePaths = [];
  if (carveG) {
    const add = (d, cls = '') => {
      const p = document.createElementNS(SVGNS, 'path');
      p.setAttribute('d', d);
      if (cls) p.setAttribute('class', cls);
      carveG.appendChild(p);
      carvePaths.push(p);
    };
    const circle = r => `M${r} 0 A${r} ${r} 0 1 1 ${-r} 0 A${r} ${r} 0 1 1 ${r} 0`;
    add(circle(228), 'rind');
    add(circle(214), 'rind');
    let hatch = '';
    for (let i = 0; i < 90; i++) { const a = (i / 90) * Math.PI * 2; hatch += `M${pt(216, a)} L${pt(226, a + 0.02)} `; }
    add(hatch, 'hatch');
    let sc = '';
    const N = 36;
    for (let i = 0; i <= N; i++) {
      const a = (i / N) * Math.PI * 2;
      sc += i === 0 ? `M${pt(200, a)} ` : `Q${pt(209, a - Math.PI / N)} ${pt(200, a)} `;
    }
    add(sc);
    let sp = '';
    for (let t = 0; t <= 1.0001; t += 0.02) sp += `${t === 0 ? 'M' : 'L'}${pt(3 + t * 15, t * Math.PI * 4.2)} `;
    add(sp);
    const rings = [[10, 44, 5, 0], [30, 80, 7, 0.35], [62, 118, 9, 0.1], [100, 156, 11, 0.42], [140, 194, 13, 0.18]];
    rings.forEach(([rIn, rOut, n, off], ri) => {
      const d = (Math.PI / n) * 0.96;
      for (let i = 0; i < n; i++) {
        const a = off + (i / n) * Math.PI * 2;
        add(`M${pt(rIn, a - d)} C${pt(rOut * 0.96, a - d * 1.15)} ${pt(rOut * 1.03, a - d * 0.35)} ${pt(rOut, a)} C${pt(rOut * 1.03, a + d * 0.35)} ${pt(rOut * 0.96, a + d * 1.15)} ${pt(rIn, a + d)}`);
        if (ri >= 2) add(`M${pt(rIn + (rOut - rIn) * 0.35, a)} Q${pt((rIn + rOut) / 2 + 6, a + d * 0.12)} ${pt(rOut - 10, a)}`, 'leaf');
      }
    });
  }

  /* ---------- 2. Découpage lettres / mots ---------- */
  function splitChars(el) {
    const walk = node => {
      [...node.childNodes].forEach(child => {
        if (child.nodeType === 3) {
          // Les lettres d'un même mot sont regroupées dans un bloc insécable :
          // le navigateur ne peut couper qu'entre deux mots, jamais au milieu (ex. « SCULPTE / R »).
          const frag = document.createDocumentFragment();
          child.textContent.split(/( +)/).forEach(part => {
            if (!part) return;
            if (/^ +$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            const w = document.createElement('span');
            w.className = 'char-word';
            [...part].forEach(ch => {
              const s = document.createElement('span');
              s.className = 'char'; s.textContent = ch;
              w.appendChild(s);
            });
            frag.appendChild(w);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === 1) walk(child);
      });
    };
    el.setAttribute('aria-label', el.textContent.trim());
    walk(el);
    $$('.char', el).forEach(c => c.setAttribute('aria-hidden', 'true'));
  }
  function splitWords(el) {
    const words = el.textContent.trim().split(/\s+/);
    el.innerHTML = words.map(w => `<span class="word">${w}</span>`).join(' ');
  }

  /* ---------- 3. Menu mobile ---------- */
  const burger = $('.nav__burger'), menu = $('#mobile-menu');
  const menuOpen = () => burger && burger.getAttribute('aria-expanded') === 'true';
  burger?.addEventListener('click', () => {
    const open = menuOpen();
    burger.setAttribute('aria-expanded', String(!open));
    burger.setAttribute('aria-label', open ? 'Ouvrir le menu' : 'Fermer le menu');
    menu.hidden = open;
    document.documentElement.style.overflow = open ? '' : 'hidden';
    if (!open && window.gsap && !reduced) {
      gsap.from($$('nav a, .mobile-menu__script, .btn', menu), { yPercent: 60, opacity: 0, stagger: 0.06, duration: 0.7, ease: 'power3.out' });
    }
  });
  if (menu) $$('a', menu).forEach(a => a.addEventListener('click', () => { if (menuOpen()) burger.click(); }));

  /* ---------- 4. FAQ en accordéon (marche aussi sans GSAP) ---------- */
  $$('.faq__q').forEach(btn => {
    const panel = document.getElementById(btn.getAttribute('aria-controls'));
    if (!panel) return;
    if (btn.getAttribute('aria-expanded') !== 'true') panel.style.height = '0px';
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      if (window.gsap && !reduced) {
        gsap.to(panel, { height: open ? 0 : 'auto', duration: 0.6, ease: 'power3.inOut', onComplete: () => window.ScrollTrigger && ScrollTrigger.refresh() });
      } else {
        panel.style.height = open ? '0px' : 'auto';
      }
    });
  });

  /* ---------- 5. Formulaire de devis → e-mail pré-rempli ---------- */
  const form = $('#devis-form');
  form?.addEventListener('submit', e => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const g = k => (data.get(k) || '').toString().trim();
    const date = g('date')
      ? new Date(g('date') + 'T12:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
      : 'à définir';
    const subject = `Demande de devis : ${g('type') || 'événement'} (${date})`;
    const body = [
      'Bonjour,', '',
      'Je souhaiterais un devis pour une sculpture sur fruits et légumes.', '',
      `Nom : ${g('nom')}`,
      `Téléphone : ${g('tel') || 'non précisé'}`,
      `E-mail : ${g('email')}`,
      `Type d'événement : ${g('type')}`,
      `Date : ${date}`,
      `Lieu : ${g('lieu') || 'non précisé'}`,
      `Nombre d'invités : ${g('invites') || 'non précisé'}`, '',
      g('message'), '',
      'Merci et à bientôt.'
    ].join('\n');
    window.location.href = `mailto:${form.dataset.to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    const ok = $('.form__success', form);
    if (ok) {
      ok.hidden = false;
      if (window.gsap && !reduced) gsap.from(ok, { y: 12, opacity: 0, duration: 0.6, ease: 'power3.out' });
    }
  });

  /* ---------- 5b. Galerie : tri par catégorie ---------- */
  const filters = $$('.works .filter');
  const workItems = $$('.works__item');
  const status = $('.works__status');
  const applyFilter = (key, label) => {
    workItems.forEach(it => { it.hidden = key !== 'all' && it.dataset.cat !== key; });
    const n = workItems.filter(it => !it.hidden).length;
    if (status) status.textContent = key === 'all' ? `${n} photos` : `${n} photo${n > 1 ? 's' : ''} · ${label}`;
    window.ScrollTrigger?.refresh();
  };
  filters.forEach(btn => btn.addEventListener('click', () => {
    if (btn.classList.contains('is-active')) return;
    filters.forEach(b => { const on = b === btn; b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', String(on)); });
    const label = btn.firstChild.textContent.trim();
    const grid = $('.works__grid');
    if (window.gsap && !reduced && grid) {
      gsap.to(grid, { opacity: 0, y: 16, duration: 0.25, ease: 'power2.in', onComplete: () => {
        applyFilter(btn.dataset.filter, label);
        gsap.set(workItems, { clearProps: 'opacity,transform' });
        gsap.to(grid, { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' });
        gsap.from(workItems.filter(it => !it.hidden), { y: 40, opacity: 0, duration: 0.7, stagger: 0.04, ease: 'power3.out' });
      } });
    } else applyFilter(btn.dataset.filter, label);
  }));
  if (filters.length) applyFilter('all');

  /* ---------- 5c. Visionneuse : toute photo du contenu s'agrandit au clic ---------- */
  const zoomables = $$('main img');
  if (zoomables.length) {
    const ICON = {
      close: '<path d="M6 6l12 12M18 6L6 18"/>',
      prev: '<path d="M15 5l-7 7 7 7"/>',
      next: '<path d="M9 5l7 7-7 7"/>'
    };
    const box = document.createElement('div');
    box.className = 'lightbox';
    box.hidden = true;
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', 'Photo agrandie');
    box.innerHTML = `
      <button class="lightbox__btn lightbox__close" type="button" aria-label="Fermer"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON.close}</svg></button>
      <button class="lightbox__btn lightbox__prev" type="button" aria-label="Photo précédente"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON.prev}</svg></button>
      <figure class="lightbox__figure"><img class="lightbox__img" alt=""></figure>
      <button class="lightbox__btn lightbox__next" type="button" aria-label="Photo suivante"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON.next}</svg></button>
      <p class="lightbox__caption"><span class="lightbox__count"></span><span class="lightbox__text"></span></p>`;
    document.body.appendChild(box);
    const big = $('.lightbox__img', box), count = $('.lightbox__count', box), text = $('.lightbox__text', box);
    let list = [], index = 0, opener = null;
    const animate = window.gsap && !reduced;

    const show = (i, dir = 0) => {
      index = (i + list.length) % list.length;
      const img = list[index];
      const swap = () => {
        big.src = img.currentSrc || img.src;
        big.alt = img.alt;
        text.textContent = img.alt;
        count.textContent = list.length > 1 ? `${index + 1} / ${list.length}` : '';
      };
      if (animate && dir) {
        gsap.to(big, { x: -40 * dir, opacity: 0, duration: 0.18, ease: 'power2.in', onComplete: () => {
          swap();
          gsap.fromTo(big, { x: 40 * dir, opacity: 0 }, { x: 0, opacity: 1, duration: 0.35, ease: 'power3.out' });
        } });
      } else swap();
    };

    const open = img => {
      // On ne parcourt que les photos visibles (galerie filtrée, carte affichée…)
      list = zoomables.filter(z => !z.closest('[hidden]'));
      opener = img;
      box.classList.toggle('is-single', list.length < 2);
      show(Math.max(0, list.indexOf(img)));
      box.hidden = false;
      document.documentElement.style.overflow = 'hidden';
      window.lenis?.stop();
      if (animate) {
        gsap.fromTo(box, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: 'power2.out' });
        gsap.fromTo(big, { scale: 0.92, opacity: 0, x: 0 }, { scale: 1, opacity: 1, duration: 0.5, ease: 'power3.out' });
      }
      $('.lightbox__close', box).focus();
    };

    const close = () => {
      const done = () => {
        box.hidden = true;
        document.documentElement.style.overflow = '';
        window.lenis?.start();
        opener?.focus({ preventScroll: true });
      };
      animate ? gsap.to(box, { opacity: 0, duration: 0.25, ease: 'power2.in', onComplete: done }) : done();
    };

    zoomables.forEach(img => {
      img.classList.add('zoomable');
      img.tabIndex = 0;
      img.setAttribute('role', 'button');
      img.setAttribute('aria-label', `Agrandir la photo : ${img.alt}`);
      img.addEventListener('click', () => open(img));
      img.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(img); } });
    });

    $('.lightbox__close', box).addEventListener('click', close);
    $('.lightbox__prev', box).addEventListener('click', () => show(index - 1, -1));
    $('.lightbox__next', box).addEventListener('click', () => show(index + 1, 1));
    box.addEventListener('click', e => { if (e.target === box || e.target.classList.contains('lightbox__figure')) close(); });

    document.addEventListener('keydown', e => {
      if (box.hidden) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight' && list.length > 1) show(index + 1, 1);
      else if (e.key === 'ArrowLeft' && list.length > 1) show(index - 1, -1);
      else if (e.key === 'Tab') {
        // Le focus reste dans la visionneuse
        const btns = $$('.lightbox__btn', box).filter(b => getComputedStyle(b).visibility !== 'hidden');
        const first = btns[0], last = btns[btns.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });

    // Glisser du doigt pour changer de photo
    let startX = null, swiped = false;
    box.addEventListener('pointerdown', e => { startX = e.clientX; swiped = false; });
    box.addEventListener('pointerup', e => {
      if (startX === null || list.length < 2) return;
      const dx = e.clientX - startX;
      startX = null;
      if (Math.abs(dx) > 50) { swiped = true; dx < 0 ? show(index + 1, 1) : show(index - 1, -1); }
    });
    // Un glissement ne doit pas être pris pour un clic « fermer » sur le fond
    box.addEventListener('click', e => { if (swiped) { e.stopImmediatePropagation(); swiped = false; } }, true);
  }

  /* ---------- Sans GSAP : on affiche tout ---------- */
  if (!window.gsap || !window.ScrollTrigger) {
    document.body.classList.remove('is-loading');
    $('.loader')?.remove();
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  gsap.config({ nullTargetWarn: false });
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  if (!location.hash) window.scrollTo(0, 0);

  /* ---------- 6. Défilement doux ---------- */
  let lenis = null;
  if (!reduced && window.Lenis) {
    lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
    window.lenis = lenis;
  }
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const target = $(a.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    lenis ? lenis.scrollTo(target, { offset: -40, duration: 1.6 }) : target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  }));

  /* ---------- 7. Transition entre les pages : rideau indigo ---------- */
  const curtain = $('.curtain');
  const WAVE_UP = 'M0,200 L0,120 C360,0 1080,0 1440,120 L1440,200 Z';
  const WAVE_FLAT = 'M0,200 L0,200 C360,200 1080,200 1440,200 L1440,200 Z';
  const isInternalPage = a => {
    if (a.target === '_blank' || a.hasAttribute('download')) return false;
    const href = a.getAttribute('href') || '';
    if (/^(mailto:|tel:|#)/.test(href)) return false;
    const url = new URL(a.href, location.href);
    return url.origin === location.origin && url.pathname !== location.pathname && /(\.html?|\/)$/.test(url.pathname);
  };
  if (curtain && !reduced) {
    $$('a[href]').forEach(a => a.addEventListener('click', e => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      if (!isInternalPage(a)) return;
      e.preventDefault();
      lenis?.stop();
      gsap.timeline({ onComplete: () => { window.location.href = a.href; } })
        .fromTo(curtain, { yPercent: 130 }, { yPercent: 0, duration: 0.8, ease: 'power3.inOut' })
        .fromTo('.curtain__wave path', { attr: { d: WAVE_UP } }, { attr: { d: WAVE_FLAT }, duration: 0.8, ease: 'power3.inOut' }, 0);
    }));
    window.addEventListener('pageshow', e => {
      if (e.persisted) { gsap.set(curtain, { yPercent: 130 }); lenis?.start(); }
    });
  }

  /* ---------- 8. Rendu de la sculpture (signature accueil) ---------- */
  const knife = $('.carve__knife');
  const lens = carvePaths.map(p => p.getTotalLength());
  const total = lens.reduce((a, b) => a + b, 0);
  carvePaths.forEach((p, i) => { p.style.strokeDasharray = lens[i]; p.style.strokeDashoffset = lens[i]; });
  const steps = $$('.carve__step');
  const bar = $('.carve__progress span');
  const doneTxt = $('.carve__done');
  const carveBlobs = $$('.carve__blob');
  let lastStep = -1;

  function renderCarve(p) {
    if (!carvePaths.length) return;
    const drawP = Math.min(p / 0.88, 1);
    const target = drawP * total;
    let acc = 0, tip = null;
    for (let i = 0; i < carvePaths.length; i++) {
      const L = lens[i];
      const drawn = Math.max(0, Math.min(L, target - acc));
      carvePaths[i].style.strokeDashoffset = L - drawn;
      if (!tip && drawn < L) tip = { path: carvePaths[i], len: drawn };
      acc += L;
    }
    if (knife && tip && drawP < 1) {
      const q = tip.path.getPointAtLength(tip.len);
      const rot = -32 + Math.sin(target * 0.02) * 6;
      knife.setAttribute('transform', `translate(${q.x.toFixed(1)} ${q.y.toFixed(1)}) rotate(${rot.toFixed(1)})`);
    }
    if (knife) knife.style.opacity = String(1 - gsap.utils.clamp(0, 1, (p - 0.86) / 0.08));
    const bloom = gsap.utils.clamp(0, 1, (p - 0.84) / 0.16);
    if (carveBlobs[0]) gsap.set(carveBlobs[0], { scale: bloom, rotation: -20 + bloom * 20 });
    if (carveBlobs[1]) gsap.set(carveBlobs[1], { scale: bloom, rotation: 30 - bloom * 30 });
    if (doneTxt) gsap.set(doneTxt, { opacity: gsap.utils.clamp(0, 1, (p - 0.92) / 0.08), y: (1 - bloom) * 20 });
    if (bar) bar.style.transform = `scaleX(${p})`;
    const s = p < 0.16 ? 0 : p < 0.86 ? 1 : 2;
    if (s !== lastStep) { steps.forEach((el, i) => el.classList.toggle('is-active', i === s)); lastStep = s; }
  }

  /* ---------- 9. Mouvement réduit : version statique ---------- */
  if (reduced) {
    document.body.classList.remove('is-loading');
    $('.loader')?.remove();
    renderCarve(1);
    return;
  }

  // Scripts arrivés après le filet de sécurité de 2 s : l'intro est déjà partie,
  // on affiche le haut de page tel quel au lieu de le cacher puis le rejouer.
  const late = !$('.loader');

  // Préparation
  $$('.split').forEach(splitChars);
  $$('[data-words]').forEach(splitWords);
  $$('.ill').forEach(el => { if (!(late && el.closest('.hero'))) el.classList.add('draw'); });

  /* ---------- 10. Entrée : rideau + hero ---------- */
  let seen = false;
  try { seen = sessionStorage.getItem('adp-intro') === '1'; sessionStorage.setItem('adp-intro', '1'); } catch (e) { /* stockage indisponible */ }
  const fullIntro = page === 'home' && !seen && !!$('.loader__inner');
  if (!fullIntro) gsap.set('.loader__inner', { autoAlpha: 0 });

  if (late) {
    document.body.classList.remove('is-loading');
    lenis?.start();
  } else {
  const heroChars = $$('.hero__title .char');
  const heroFade = $$('.hero__eyebrow, .hero__lead, .hero__actions > *, .hero__tag, .hero__scroll, [data-hero-fade]');
  gsap.set(heroChars, { yPercent: 115, rotate: 8 });
  gsap.set('.hero__script span', { clipPath: 'inset(0 100% 0 0)' });
  gsap.set(heroFade, { y: 30, opacity: 0 });
  gsap.set('.hero__blob', { scale: 0, rotation: -40, transformOrigin: '50% 50%' });
  gsap.set('.hero__media-reveal', { clipPath: 'circle(0% at 50% 62%)' });
  gsap.set('.hero__img', { scale: 1.35 });
  gsap.set('.nav', { yPercent: -120 });

  // Intro courte : ~1 s au maximum, lancée dès que la page est prête.
  // (Un filet de sécurité dans le HTML et le CSS l'efface au bout de 2 s quoi qu'il arrive.)
  const intro = gsap.timeline({ defaults: { ease: 'power4.out' } });
  if (fullIntro) {
    intro
      .to('.loader__citrus', { strokeDashoffset: 0, duration: 0.45, ease: 'power2.inOut' })
      .from('.loader__word > *', { yPercent: 110, duration: 0.35, stagger: 0.06 }, '-=0.3')
      .to('.loader__inner', { yPercent: -30, opacity: 0, duration: 0.2, ease: 'power2.in' }, 0.5)
      .to('.loader', { yPercent: -120, duration: 0.5, ease: 'power4.inOut' }, 0.55);
  } else {
    intro.to('.loader', { yPercent: -120, duration: 0.55, ease: 'power4.inOut' });
  }
  intro.to('.loader__wave path', { attr: { d: 'M0,0 L1440,0 L1440,0 C1100,60 340,60 0,0 Z' }, duration: 0.5, ease: 'power4.inOut' }, '<');
  const heroAt = intro.recent().startTime() + 0.3; // le hero entre pendant que le rideau monte
  intro.add(() => {
    document.body.classList.remove('is-loading');
    $('.loader')?.remove();
    lenis?.start();
    ScrollTrigger.refresh();
  }, intro.duration());
  intro
    .add('hero', heroAt)
    .to('.hero__blob', { scale: 1, rotation: 0, duration: 1.8, stagger: 0.12, ease: 'elastic.out(1, 0.75)' }, 'hero')
    .to('.hero__media-reveal', { clipPath: 'circle(80% at 50% 62%)', duration: 1.6, ease: 'power3.inOut' }, 'hero+=0.1')
    .to('.hero__img', { scale: 1, duration: 2.2, ease: 'power3.out' }, 'hero+=0.1')
    .to(heroChars, { yPercent: 0, rotate: 0, duration: 1.2, stagger: 0.035 }, 'hero+=0.25')
    .to('.hero__eyebrow', { y: 0, opacity: 1, duration: 0.9 }, 'hero+=0.35')
    .to('.hero__script span', { clipPath: 'inset(0 0% 0 0)', duration: 1.3, ease: 'power2.inOut' }, 'hero+=0.95')
    .to($$('.hero__lead, .hero__actions > *, [data-hero-fade]'), { y: 0, opacity: 1, duration: 1, stagger: 0.1 }, 'hero+=0.9')
    .to('.hero__ill', { strokeDashoffset: 0, duration: 2, stagger: 0.15, ease: 'power2.inOut' }, 'hero+=0.6')
    .to('.hero__tag', { y: 0, opacity: 1, duration: 0.9, ease: 'back.out(2)' }, 'hero+=1.5')
    .to('.nav', { yPercent: 0, duration: 1, ease: 'power3.out' }, 'hero+=1.2')
    .to('.hero__scroll', { y: 0, opacity: 1, duration: 0.8 }, 'hero+=1.8');
  }

  // Les taches respirent en continu
  $$('.morph').forEach((p, i) => {
    gsap.to(p, { attr: { d: p.dataset.alt }, duration: 6 + i * 1.5, ease: 'sine.inOut', repeat: -1, yoyo: true });
  });
  gsap.to('.blob-clip-path', {
    attr: { d: 'M0.88,0.6 C0.84,0.84 0.62,0.96 0.44,0.92 C0.24,0.9 0.08,0.76 0.06,0.56 C0.04,0.36 0.16,0.14 0.36,0.07 C0.56,0.0 0.76,0.1 0.86,0.26 C0.94,0.38 0.92,0.46 0.88,0.6 Z' },
    duration: 7, ease: 'sine.inOut', repeat: -1, yoyo: true
  });

  /* ---------- 11. Hero : profondeur au pointeur + sortie au scroll ---------- */
  const hero = $('.hero');
  if (hero && finePointer) {
    const layers = $$('[data-depth]', hero).map(el => ({
      d: parseFloat(el.dataset.depth),
      x: gsap.quickTo(el, 'x', { duration: 1.2, ease: 'power3.out' }),
      y: gsap.quickTo(el, 'y', { duration: 1.2, ease: 'power3.out' })
    }));
    hero.addEventListener('pointermove', e => {
      const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5;
      layers.forEach(l => { l.x(-nx * 28 * l.d); l.y(-ny * 22 * l.d); });
    });
  }
  if (hero && !hero.classList.contains('hero--contact')) {
    gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } })
      .to('.hero__text', { yPercent: -28, ease: 'none' }, 0)
      .to('.hero__media-reveal', { yPercent: 14, scale: 0.92, ease: 'none' }, 0)
      .to('.hero__blob--gold', { yPercent: 18, rotation: 25, ease: 'none' }, 0)
      .to('.hero__blob--sage', { yPercent: -30, rotation: -30, ease: 'none' }, 0)
      .to('.hero__ill--sprig', { yPercent: -90, rotation: -30, ease: 'none' }, 0)
      .to('.hero__ill--citrus', { yPercent: -60, rotation: 120, ease: 'none' }, 0)
      .to('.hero__ill--cherries', { yPercent: -140, ease: 'none' }, 0)
      .to('.hero__ill--straw', { yPercent: -220, rotation: 25, ease: 'none' }, 0)
      .to('.hero__scroll', { opacity: 0, ease: 'none', duration: 0.15 }, 0);
  }

  /* ---------- 12. Navigation : fond + masquage ---------- */
  const nav = $('.nav');
  if (nav) {
    ScrollTrigger.create({
      start: 'top -40',
      end: 'max',
      onUpdate: self => {
        nav.classList.toggle('is-scrolled', self.scroll() > 40);
        nav.classList.toggle('is-hidden', self.direction === 1 && self.scroll() > innerHeight * 0.9 && !menuOpen());
      },
      onLeaveBack: () => nav.classList.remove('is-scrolled', 'is-hidden')
    });
  }

  /* ---------- 13. Briques réutilisables ---------- */
  // Apparition simple
  $$('[data-reveal]').forEach(el => {
    gsap.from(el, { y: 40, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 86%' } });
  });
  // Apparition en cascade des enfants
  $$('[data-stagger]').forEach(el => {
    gsap.from(el.children, { y: 40, opacity: 0, duration: 1, stagger: 0.1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 80%' } });
  });
  // Image qui se dévoile + parallaxe intérieure
  $$('[data-img-reveal]').forEach(frame => {
    const dir = frame.dataset.imgReveal;
    const from = dir === 'left' ? 'inset(0% 100% 0% 0% round 8px)' : dir === 'right' ? 'inset(0% 0% 0% 100% round 8px)' : 'inset(100% 0% 0% 0% round 8px)';
    gsap.fromTo(frame, { clipPath: from }, {
      clipPath: 'inset(0% 0% 0% 0% round 8px)', duration: 1.6, ease: 'power4.inOut',
      scrollTrigger: { trigger: frame, start: 'top 78%' }
    });
    const img = $('img', frame);
    if (img) gsap.fromTo(img, { yPercent: -14 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  // Taches qui tournent doucement au scroll
  $$('[data-spin]').forEach(el => {
    gsap.fromTo(el, { rotation: -25, scale: 0.7 }, { rotation: 20, scale: 1.05, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  // Dessin des illustrations au trait
  $$('.ill').filter(el => !el.classList.contains('hero__ill')).forEach(el => {
    gsap.to(el, { strokeDashoffset: 0, duration: 2.2, ease: 'power2.inOut', scrollTrigger: { trigger: el, start: 'top 90%' } });
  });

  const mm = gsap.matchMedia();

  /* ============ ACCUEIL ============ */
  if ($('.manifesto')) {
    gsap.to('.manifesto__text .word', {
      opacity: 1, stagger: 0.1, ease: 'none',
      scrollTrigger: { trigger: '.manifesto__text', start: 'top 80%', end: 'bottom 45%', scrub: 0.6 }
    });
    gsap.from('.manifesto__note', { clipPath: 'inset(0 100% 0 0)', duration: 1.4, ease: 'power2.inOut', scrollTrigger: { trigger: '.manifesto__note', start: 'top 85%' } });
    gsap.to('.manifesto__ill', { yPercent: -40, rotation: -6, ease: 'none', scrollTrigger: { trigger: '.manifesto', start: 'top bottom', end: 'bottom top', scrub: true } });
  }

  if ($('.carve')) {
    renderCarve(0);
    const proxy = { p: 0 };
    mm.add({ desk: '(min-width: 961px)', mob: '(max-width: 960px)' }, ctx => {
      gsap.to(proxy, {
        p: 1, ease: 'none',
        onUpdate: () => renderCarve(proxy.p),
        scrollTrigger: { trigger: '.carve', start: 'top top', end: ctx.conditions.desk ? '+=2600' : '+=1800', pin: '.carve__pin', scrub: 0.7, anticipatePin: 1 }
      });
      gsap.from('.carve__text .h2', { yPercent: 30, opacity: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: '.carve', start: 'top 70%' } });
    });
  }

  const track = $('.occasions__track');
  if (track) {
    mm.add('(min-width: 961px)', () => {
      const dist = () => track.scrollWidth - innerWidth;
      const pan = gsap.to(track, {
        x: () => -dist(), ease: 'none',
        scrollTrigger: { trigger: '.occasions__pin', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1 }
      });
      $$('.card', track).forEach((card, i) => {
        gsap.fromTo(card, { rotation: i % 2 ? -7 : 7, yPercent: 12 }, {
          rotation: i % 2 ? 2 : -2, yPercent: 0, ease: 'none',
          scrollTrigger: { trigger: card, containerAnimation: pan, start: 'left right', end: 'center center', scrub: true }
        });
        gsap.fromTo($('img', card), { xPercent: -8 }, {
          xPercent: 8, ease: 'none',
          scrollTrigger: { trigger: card, containerAnimation: pan, start: 'left right', end: 'right left', scrub: true }
        });
      });
      gsap.from('.occasions__intro > *', { y: 50, opacity: 0, stagger: 0.12, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.occasions', start: 'top 65%' } });
    });
    mm.add('(max-width: 960px)', () => {
      // Cartes empilées : chacune apparaît quand elle arrive à l'écran
      $$('.occasions .card').forEach(card => {
        gsap.from(card, { y: 50, opacity: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: card, start: 'top 88%' } });
      });
    });
  }

  if ($('.craft')) {
    gsap.fromTo('.craft__frame', { clipPath: 'inset(100% 0% 0% 0% round 8px)' }, {
      clipPath: 'inset(0% 0% 0% 0% round 8px)', duration: 1.6, ease: 'power4.inOut',
      scrollTrigger: { trigger: '.craft__media', start: 'top 75%' }
    });
    gsap.fromTo('.craft__frame img', { yPercent: -16 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.craft__media', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.fromTo('.craft__blob', { rotation: -30, scale: 0.6 }, { rotation: 20, scale: 1.05, ease: 'none', scrollTrigger: { trigger: '.craft', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.from(['.craft__text .h2', '.craft__text .script', '.craft__list li', '.craft__text .btn'], {
      y: 40, opacity: 0, stagger: 0.1, duration: 1, ease: 'power3.out',
      scrollTrigger: { trigger: '.craft__text', start: 'top 75%' }
    });
  }

  if ($('.gallery')) {
    mm.add('(min-width: 701px)', () => {
      $$('.gallery__col').forEach(col => {
        const sp = parseFloat(col.dataset.speed);
        gsap.fromTo(col, { yPercent: -sp / 2 }, { yPercent: sp / 2, ease: 'none', scrollTrigger: { trigger: '.gallery', start: 'top bottom', end: 'bottom top', scrub: true } });
      });
    });
    $$('.gallery figure').forEach(fig => {
      gsap.fromTo(fig, { clipPath: 'inset(12% 12% 12% 12% round 24px)', opacity: 0.3 }, {
        clipPath: 'inset(0% 0% 0% 0% round 8px)', opacity: 1, duration: 1.3, ease: 'power3.out',
        scrollTrigger: { trigger: fig, start: 'top 92%' }
      });
    });
    gsap.from('.gallery__head .h2', { yPercent: 40, opacity: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: '.gallery', start: 'top 75%' } });
  }

  const rows = $$('.marquee__row');
  if (rows.length === 2) {
    gsap.fromTo(rows[0], { xPercent: 0 }, { xPercent: -50, ease: 'none', scrollTrigger: { trigger: '.marquee', start: 'top bottom', end: 'bottom top', scrub: 0.4 } });
    gsap.fromTo(rows[1], { xPercent: -50 }, { xPercent: 0, ease: 'none', scrollTrigger: { trigger: '.marquee', start: 'top bottom', end: 'bottom top', scrub: 0.4 } });
    const skew = gsap.quickTo(rows, 'skewX', { duration: 0.5, ease: 'power3.out' });
    ScrollTrigger.create({
      trigger: '.marquee', start: 'top bottom', end: 'bottom top',
      onUpdate: self => skew(gsap.utils.clamp(-12, 12, self.getVelocity() / -250)),
      onLeave: () => skew(0), onLeaveBack: () => skew(0)
    });
  }

  /* ============ À PROPOS ============ */
  if ($('.story')) {
    gsap.fromTo('.story__frame img', { scale: 1.25 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.story', start: 'top bottom', end: 'bottom bottom', scrub: true } });
    gsap.from('.story__text > *', { y: 40, opacity: 0, stagger: 0.12, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.story__text', start: 'top 78%' } });
  }

  if ($('.values')) {
    gsap.from('.value', {
      y: 90, rotation: (i) => (i % 2 ? 5 : -5), opacity: 0, duration: 1.2, stagger: 0.12, ease: 'power3.out',
      scrollTrigger: { trigger: '.values__grid', start: 'top 80%' }
    });
  }

  if ($('.day')) {
    gsap.fromTo('.day__progress', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.day__list', start: 'top 60%', end: 'bottom 60%', scrub: 0.5 } });
    $$('.day__item').forEach((item, i) => {
      ScrollTrigger.create({ trigger: item, start: 'top 60%', toggleClass: 'is-on' });
      gsap.from(item.querySelector('.day__card'), {
        x: window.innerWidth > 960 ? (i % 2 ? 60 : -60) : 40, opacity: 0, duration: 1.1, ease: 'power3.out',
        scrollTrigger: { trigger: item, start: 'top 78%' }
      });
    });
  }

  if ($('.quote')) {
    gsap.from('.quote blockquote .word', { yPercent: 60, opacity: 0, duration: 1, stagger: 0.04, ease: 'power3.out', scrollTrigger: { trigger: '.quote blockquote', start: 'top 80%' } });
    gsap.fromTo('.quote__blob', { scale: 0.4, rotation: -40 }, { scale: 1.1, rotation: 15, ease: 'none', scrollTrigger: { trigger: '.quote', start: 'top bottom', end: 'bottom top', scrub: true } });
  }

  /* ============ SERVICES ============ */
  const stackCards = $$('.stack__card');
  if (stackCards.length) {
    stackCards.forEach((card, i) => {
      const next = stackCards[i + 1];
      if (!next) return;
      gsap.to(card, {
        scale: 0.9, rotation: i % 2 ? 1.5 : -1.5, ease: 'none',
        scrollTrigger: { trigger: next, start: 'top bottom', end: 'top 20%', scrub: true }
      });
      gsap.to($('.stack__inner', card), {
        opacity: 0.35, ease: 'none',
        scrollTrigger: { trigger: next, start: 'top 60%', end: 'top 20%', scrub: true }
      });
    });
  }

  const chips = $$('.chip');
  if (chips.length) {
    mm.add('(min-width: 701px)', () => {
      gsap.fromTo(chips, {
        x: () => gsap.utils.random(-260, 260), y: () => gsap.utils.random(-140, 180), rotation: () => gsap.utils.random(-40, 40), opacity: 0
      }, {
        x: 0, y: 0, rotation: (i) => (i % 3 === 0 ? -3 : i % 3 === 1 ? 2 : 0), opacity: 1, ease: 'power2.out', stagger: 0.02,
        scrollTrigger: { trigger: '.pantry__chips', start: 'top 95%', end: 'center 55%', scrub: 0.8 }
      });
    });
    mm.add('(max-width: 700px)', () => {
      gsap.from(chips, { scale: 0.6, opacity: 0, stagger: 0.04, duration: 0.7, ease: 'back.out(2)', scrollTrigger: { trigger: '.pantry__chips', start: 'top 85%' } });
    });
  }

  if ($('.process')) {
    gsap.fromTo('.process__line span', { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.process__grid', start: 'top 75%', end: 'bottom 55%', scrub: 0.6 } });
    gsap.from('.process__step', { y: 60, opacity: 0, stagger: 0.15, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.process__grid', start: 'top 78%' } });
  }

  /* ============ CONTACT ============ */
  // Galerie : les filtres glissent, puis les photos montent une à une au scroll
  if ($('.works')) {
    gsap.from('.works .filter', { y: 24, opacity: 0, stagger: 0.06, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: '.works', start: 'top 85%' } });
    gsap.set('.works__item', { y: 70, opacity: 0, rotation: () => gsap.utils.random(-3, 3) });
    ScrollTrigger.batch('.works__item', {
      start: 'top 92%', once: true,
      onEnter: batch => gsap.to(batch, { y: 0, opacity: 1, rotation: 0, duration: 1, stagger: 0.08, ease: 'power3.out', overwrite: true })
    });
  }

  if ($('.towns')) {
    gsap.from('.towns li', { y: 20, opacity: 0, stagger: 0.05, duration: 0.7, ease: 'power3.out', scrollTrigger: { trigger: '.towns', start: 'top 88%' } });
  }

  /* ============ CLÔTURE (indigo) ============ */
  if ($('.close__title')) {
    gsap.from('.close__title .char', {
      yPercent: 120, rotate: 10, duration: 1.2, stagger: 0.03, ease: 'power4.out',
      scrollTrigger: { trigger: '.close__title', start: 'top 82%' }
    });
    gsap.from(['.close__script', '.close__item', '.close__actions > *'], {
      y: 40, opacity: 0, stagger: 0.08, duration: 1, ease: 'power3.out',
      scrollTrigger: { trigger: '.close', start: 'top 60%' }
    });
  }
  if ($('.close')) {
    gsap.to('.close__ill--citrus', { rotation: 140, ease: 'none', scrollTrigger: { trigger: '.close', start: 'top bottom', end: 'bottom bottom', scrub: true } });
    gsap.to('.close__ill--sprig', { yPercent: 40, rotation: 6, ease: 'none', scrollTrigger: { trigger: '.close', start: 'top bottom', end: 'bottom bottom', scrub: true } });
  }

  /* ---------- 14. Micro-interactions : boutons magnétiques + curseur ---------- */
  if (finePointer) {
    $$('.magnetic').forEach(btn => {
      const xTo = gsap.quickTo(btn, 'x', { duration: 0.6, ease: 'power3.out' });
      const yTo = gsap.quickTo(btn, 'y', { duration: 0.6, ease: 'power3.out' });
      btn.addEventListener('pointermove', e => {
        const r = btn.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * 0.3);
        yTo((e.clientY - r.top - r.height / 2) * 0.4);
      });
      btn.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
    });

  }

  // Recalcul une fois les polices et images chargées
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  window.addEventListener('load', () => ScrollTrigger.refresh());
})();
