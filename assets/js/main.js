/* ════════════════════════════════════════════════════════════
   RETRO STATE — Interactividad
   Sprites 8-bit · Escena Pac-Man · Tilt · Magnetic · GSAP · Konami
   ════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;

  /* ───────────────── SPRITES PIXEL-ART (CSS box-shadow) ───────────────── */
  // Personajes recreados en píxeles genéricos (sin assets oficiales).
  const PAC_OPEN = [
    '....XXXX....',
    '..XXXXXXXX..',
    '.XXXXXXoXXX.',
    'XXXXXXXXX...',
    'XXXXXX......',
    'XXXXXX......',
    'XXXXXXX.....',
    'XXXXXXXXX...',
    '.XXXXXXXXXX.',
    '..XXXXXXXX..',
    '....XXXX....'
  ];
  const PAC_CLOSED = [
    '....XXXX....',
    '..XXXXXXXX..',
    '.XXXXXXoXXX.',
    'XXXXXXXXXXXX',
    'XXXXXXXXXXXX',
    'XXXXXXXXXXXX',
    'XXXXXXXXXXXX',
    'XXXXXXXXXXXX',
    '.XXXXXXXXXX.',
    '..XXXXXXXX..',
    '....XXXX....'
  ];
  function ghostFrames(body, pupil) {
    pupil = pupil || 'P';
    const f1 = [
      '...XXXXXX...',
      '..XXXXXXXX..',
      '.XXXXXXXXXX.',
      'XXWWXXXXWWXX',
      'XXW' + pupil + 'XXXXW' + pupil + 'XX',
      'XXXXXXXXXXXX',
      'XXXXXXXXXXXX',
      'XXXXXXXXXXXX',
      'XXXXXXXXXXXX',
      'XXXXXXXXXXXX',
      'XXX.XX.XX.XX',
      'XXX.XX.XX.XX'
    ];
    const f2 = f1.slice();
    f2[4] = 'XX' + pupil + 'WXXXX' + pupil + 'WXX';
    f2[10] = '.XX.XX.XX.XX';
    f2[11] = '.XX.XX.XX.XX';
    return [f1, f2].map(rows => ({ rows, pal: { X: body, W: '#FFFFFF', P: pupil === 'P' ? '#1B2CC1' : pupil } }));
  }
  function buildSprite(def) {
    const slot = document.createElement('span');
    slot.className = 'sprite-slot';
    slot.setAttribute('aria-hidden', 'true');

    const spr = document.createElement('span');
    spr.className = 'sprite' + (def.cls ? ' ' + def.cls : '');
    const px = def.px || 3;
    const frames = def.frames;
    const cols = Math.max(...frames.flatMap(f => f.rows.map(r => r.length)));
    const rows = frames[0].rows.length;
    spr.style.width = (cols * px) + 'px';
    spr.style.height = (rows * px) + 'px';
    spr.style.flex = 'none';

    frames.forEach((frame, idx) => {
      const el = document.createElement('span');
      el.className = 'px-frame' + (idx === 1 ? ' f2' : '');
      el.style.width = px + 'px';
      el.style.height = px + 'px';
      const shadows = [];
      frame.rows.forEach((row, y) => {
        row.split('').forEach((ch, x) => {
          if (ch === '.' || !frame.pal[ch]) return;
          shadows.push((x * px) + 'px ' + (y * px) + 'px 0 ' + frame.pal[ch]);
        });
      });
      el.style.boxShadow = shadows.join(',');
      spr.appendChild(el);
    });

    slot.appendChild(spr);
    return slot;
  }

  /* Fantasma asustado (azul, cara palida) para la huida */
  function frightenedFrames() {
    const f1 = [
      '...XXXXXX...',
      '..XXXXXXXX..',
      '.XXXXXXXXXX.',
      'XXWWXXXXWWXX',
      'XXWWXXXXWWXX',
      'XXXXXXXXXXXX',
      'XXXXXXXXXXXX',
      'XXWXXWWXXWXX',
      'XXXWXXXXWXXX',
      'XXXXXXXXXXXX',
      'XXX.XX.XX.XX',
      'XXX.XX.XX.XX'
    ];
    const f2 = f1.slice();
    f2[10] = '.XX.XX.XX.XX';
    f2[11] = '.XX.XX.XX.XX';
    const pal = { X: '#2B34FF', W: '#FFC9B8' };
    return [f1, f2].map(rows => ({ rows, pal }));
  }

  /* Escena superior: los fantasmas persiguen a Pac-Man, come la bola de poder,
     se transforma y los corre. Los sprites van en los actores del HTML. */
  const pacFrames = [
    { rows: PAC_OPEN, pal: { X: '#FFD21A', o: '#050510' } },
    { rows: PAC_CLOSED, pal: { X: '#FFD21A', o: '#050510' } }
  ];
  document.querySelectorAll('[data-sprite]').forEach(el => {
    const kind = el.dataset.sprite;
    let def = null;
    if (kind === 'pac') def = { frames: pacFrames, px: 3, cls: 'pac' };
    else if (kind === 'ghost') def = { frames: ghostFrames(el.dataset.color), px: 3 };
    else if (kind === 'scared') def = { frames: frightenedFrames(), px: 3 };
    if (def) el.appendChild(buildSprite(def));
  });
  const sceneFallback = document.querySelector('.scene-fallback');
  if (sceneFallback) sceneFallback.remove();

  /* Coreografia de la escena con Web Animations: no la frena ni el hover
     ni el "movimiento reducido" del sistema -> se mueve siempre (loop 11s) */
  if (document.querySelector('.scene-actor') && Element.prototype.animate) {
    const OPTS = { duration: 11000, iterations: Infinity, easing: 'linear' };
    const play = (el, frames) => { if (el) el.animate(frames, OPTS); };
    const offOf = el => { const v = parseFloat(getComputedStyle(el).getPropertyValue('--off')); return isNaN(v) ? 0 : v; };
    const chaseFrames = off => ([
      { offset: 0, transform: `translateX(${-80 - off}px)` },
      { offset: .36, transform: `translateX(calc(58vw - ${30 + off}px))` },
      { offset: .43, transform: `translateX(calc(58vw - ${30 + off}px))` }
    ]);
    /* Pac-Man: avanza entre los dos grupos, come la bola y caza a la derecha */
    play(document.querySelector('.actor-pac'), [
      { offset: 0, transform: 'translateX(-80px)', opacity: 1 },
      { offset: .36, transform: 'translateX(calc(58vw - 30px))', opacity: 1 },
      { offset: .43, transform: 'translateX(calc(58vw - 30px))', opacity: 1 },
      { offset: .46, transform: 'translateX(calc(58vw - 30px))', opacity: 1 },
      { offset: .68, transform: 'translateX(calc(84vw - 47px))', opacity: 1 },
      { offset: .80, transform: 'translateX(97vw)', opacity: 1 },
      { offset: .86, transform: 'translateX(calc(100vw + 80px))', opacity: 1 },
      { offset: .88, transform: 'translateX(calc(100vw + 80px))', opacity: 0 },
      { offset: .96, transform: 'translateX(calc(100vw + 80px))', opacity: 0 },
      { offset: .97, transform: 'translateX(-80px)', opacity: 0 },
      { offset: 1, transform: 'translateX(-80px)', opacity: 1 }
    ]);
    play(document.querySelector('.pac-boost'), [
      { offset: 0, transform: 'scale(1)', filter: 'drop-shadow(0 0 0 rgba(255,210,26,0))' },
      { offset: .36, transform: 'scale(1)', filter: 'drop-shadow(0 0 0 rgba(255,210,26,0))' },
      { offset: .40, transform: 'scale(1.45)', filter: 'drop-shadow(0 0 14px rgba(255,210,26,.95)) drop-shadow(0 0 5px rgba(255,255,255,.9))' },
      { offset: .46, transform: 'scale(1.3)', filter: 'drop-shadow(0 0 12px rgba(255,210,26,.9)) drop-shadow(0 0 4px rgba(255,255,255,.7))' },
      { offset: .86, transform: 'scale(1.3)', filter: 'drop-shadow(0 0 12px rgba(255,210,26,.9)) drop-shadow(0 0 4px rgba(255,255,255,.7))' },
      { offset: .92, transform: 'scale(1)', filter: 'drop-shadow(0 0 0 rgba(255,210,26,0))' },
      { offset: 1, transform: 'scale(1)', filter: 'drop-shadow(0 0 0 rgba(255,210,26,0))' }
    ]);
    /* Giro de 360 grados al transformarse */
    play(document.querySelector('.pac-flip'), [
      { offset: 0, transform: 'rotate(0deg)' },
      { offset: .37, transform: 'rotate(0deg)' },
      { offset: .43, transform: 'rotate(360deg)' },
      { offset: 1, transform: 'rotate(360deg)' }
    ]);
    /* Grupo izquierdo (rojo y rosa): persiguen de atras y huyen hacia la izquierda */
    [['.actor-g-red', .70], ['.actor-g-pink', .64]].forEach(pair => {
      const el = document.querySelector(pair[0]);
      if (!el) return;
      const off = offOf(el);
      play(el, [
        ...chaseFrames(off),
        { offset: pair[1], transform: 'translateX(-90px)' },
        { offset: 1, transform: `translateX(${-80 - off}px)` }
      ]);
    });
    /* Grupo derecho: celeste (cerca, cazado) y naranja (lejos, escapa por la derecha) */
    const cyan = document.querySelector('.actor-g-cyan');
    if (cyan) {
      play(cyan, [
        { offset: 0, transform: 'translateX(calc(100vw + 40px))', opacity: 1 },
        { offset: .36, transform: 'translateX(calc(58vw + 56px))', opacity: 1 },
        { offset: .43, transform: 'translateX(calc(58vw + 56px))', opacity: 1 },
        { offset: .68, transform: 'translateX(84vw)', opacity: 1 },
        { offset: .71, transform: 'translateX(85vw)', opacity: 0 },
        { offset: 1, transform: 'translateX(calc(100vw + 40px))', opacity: 0 }
      ]);
      play(cyan.querySelector('.ghost-caught'), [
        { offset: 0, transform: 'scale(1)' },
        { offset: .67, transform: 'scale(1)' },
        { offset: .685, transform: 'scale(1.55)' },
        { offset: .70, transform: 'scale(.3)' },
        { offset: 1, transform: 'scale(.3)' }
      ]);
    }
    play(document.querySelector('.actor-g-orange'), [
      { offset: 0, transform: 'translateX(calc(100vw + 170px))' },
      { offset: .36, transform: 'translateX(calc(58vw + 124px))' },
      { offset: .43, transform: 'translateX(calc(58vw + 124px))' },
      { offset: .68, transform: 'translateX(calc(84vw + 70px))' },
      { offset: .80, transform: 'translateX(calc(100vw + 60px))' },
      { offset: 1, transform: 'translateX(calc(100vw + 170px))' }
    ]);
    /* Cara normal <-> asustada + parpadeo de aviso antes de recuperarse */
    document.querySelectorAll('.g-normal').forEach(el => play(el, [
      { offset: 0, opacity: 1 }, { offset: .42, opacity: 1 },
      { offset: .46, opacity: 0 }, { offset: .88, opacity: 0 },
      { offset: .93, opacity: 1 }, { offset: 1, opacity: 1 }
    ]));
    document.querySelectorAll('.g-scared').forEach(el => play(el, [
      { offset: 0, opacity: 0 }, { offset: .42, opacity: 0 },
      { offset: .46, opacity: 1 }, { offset: .88, opacity: 1 },
      { offset: .93, opacity: 0 }, { offset: 1, opacity: 0 }
    ]));
    document.querySelectorAll('.g-flash').forEach(el => play(el, [
      { offset: 0, filter: 'brightness(1)' },
      { offset: .70, filter: 'brightness(1)' },
      { offset: .74, filter: 'brightness(2.1) saturate(.35)' },
      { offset: .78, filter: 'brightness(1)' },
      { offset: .82, filter: 'brightness(2.1) saturate(.35)' },
      { offset: .86, filter: 'brightness(1)' },
      { offset: 1, filter: 'brightness(1)' }
    ]));
    /* Bola de poder, anillo de expansion y destello de transformacion */
    play(document.querySelector('.power-pellet'), [
      { offset: 0, transform: 'scale(1)', opacity: 1 },
      { offset: .09, transform: 'scale(1.18)', opacity: 1 },
      { offset: .18, transform: 'scale(1)', opacity: 1 },
      { offset: .27, transform: 'scale(1.18)', opacity: 1 },
      { offset: .36, transform: 'scale(1.15)', opacity: 1 },
      { offset: .39, transform: 'scale(1.7)', opacity: 1 },
      { offset: .42, transform: 'scale(0)', opacity: 0 },
      { offset: .88, transform: 'scale(0)', opacity: 0 },
      { offset: .93, transform: 'scale(1.3)', opacity: 1 },
      { offset: .97, transform: 'scale(1)', opacity: 1 },
      { offset: 1, transform: 'scale(1)', opacity: 1 }
    ]);
    play(document.querySelector('.pellet-ring'), [
      { offset: 0, transform: 'scale(.4)', opacity: 0 },
      { offset: .37, transform: 'scale(.4)', opacity: 0 },
      { offset: .40, transform: 'scale(.75)', opacity: .9 },
      { offset: .49, transform: 'scale(2.2)', opacity: 0 },
      { offset: 1, transform: 'scale(.4)', opacity: 0 }
    ]);
    play(document.querySelector('.transform-flash'), [
      { offset: 0, opacity: 0 },
      { offset: .37, opacity: 0 },
      { offset: .40, opacity: .85 },
      { offset: .48, opacity: 0 },
      { offset: 1, opacity: 0 }
    ]);
    /* Vida interna: Pac-Man mastica (abre/cierra la boca) y los fantasmas
       zapatean, miran y se hamacan, cada uno con su ritmo */
    document.querySelectorAll('.scene-actor .sprite').forEach((spr, i) => {
      const isPac = spr.classList.contains('pac');
      const bob = spr.animate([
        { transform: isPac ? 'translateY(0)' : 'translateY(0) rotate(-2deg)' },
        { transform: isPac ? 'translateY(-3px)' : 'translateY(-5px) rotate(2deg)' }
      ], { duration: isPac ? 320 : 480, iterations: Infinity, easing: 'ease-in-out', direction: 'alternate' });
      if (!isPac) bob.currentTime = (i * 130) % 480;
      const f2 = spr.querySelector('.px-frame.f2');
      if (f2) {
        const swap = f2.animate([
          { opacity: 0, offset: 0 }, { opacity: 0, offset: .49 },
          { opacity: 1, offset: .5 }, { opacity: 1, offset: 1 }
        ], { duration: isPac ? 360 : 440, iterations: Infinity, easing: 'linear' });
        if (!isPac) swap.currentTime = (i * 110) % 440;
      }
    });
  }

  /* Marquesina de consolas: duplicar para loop perfecto */
  const consoleTrack = document.getElementById('consoleTrack');
  if (consoleTrack && !consoleTrack.dataset.dup) {
    consoleTrack.innerHTML += consoleTrack.innerHTML;
    consoleTrack.dataset.dup = '1';
    const setHalf = () => consoleTrack.style.setProperty('--console-half', (consoleTrack.scrollWidth / 2) + 'px');
    setHalf();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(setHalf);
    window.addEventListener('resize', setHalf);
  }

  /* Sin pantalla inicial: la intro corre al cargar */
  playIntro();

  /* ───────────────── NAVBAR ───────────────── */
  const navbar = document.getElementById('navbar');
  const onScroll = () => navbar && navbar.classList.toggle('is-scrolled', window.scrollY > 12);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const navToggle = document.getElementById('navToggle');
  const navMenu = document.getElementById('navMenu');
  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      const open = navMenu.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(open));
      navToggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    });
    navMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      navMenu.classList.remove('is-open');
      navToggle.setAttribute('aria-expanded', 'false');
    }));
  }
  const yearEl = document.getElementById('year'); if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ───────────────── TILT 3D DEL LOGO ───────────────── */
  const stage = document.getElementById('logoStage');
  const tiltEl = document.getElementById('logoTilt');
  if (stage && tiltEl && finePointer && !reducedMotion) {
    stage.addEventListener('mousemove', (e) => {
      const r = stage.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      tiltEl.style.transform = 'perspective(900px) rotateY(' + (x * 16) + 'deg) rotateX(' + (-y * 13) + 'deg)';
    });
    stage.addEventListener('mouseleave', () => { tiltEl.style.transform = ''; });
  }

  /* ───────────────── MAGNETIC HOVER ───────────────── */
  if (finePointer && !reducedMotion) {
    document.querySelectorAll('.magnetic').forEach(el => {
      el.addEventListener('mousemove', (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = 'translate(' + (x * 10) + 'px,' + (y * 8) + 'px)';
      });
      el.addEventListener('mouseleave', () => { el.style.transform = ''; });
    });
  }

  /* ───────────────── CURSOR MINIMALISTA ───────────────── */
  const cursor = document.getElementById('cursor');
  if (cursor && finePointer) {
    document.body.classList.add('has-cursor');
    let mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my;
    window.addEventListener('mousemove', (e) => { mx = e.clientX; my = e.clientY; }, { passive: true });
    (function loopCursor() {
      cx += (mx - cx) * 0.22; cy += (my - cy) * 0.22;      // lerp suave
      cursor.style.transform = 'translate(' + (cx - cursor.offsetWidth / 2) + 'px,' + (cy - cursor.offsetHeight / 2) + 'px)';
      requestAnimationFrame(loopCursor);
    })();
    document.addEventListener('mouseover', (e) => {
      cursor.classList.toggle('is-hover', !!e.target.closest('a,button,.menu-card,.service-card'));
    });
  }

  /* ───────────────── PARTÍCULAS DEL HERO ───────────────── */
  const canvas = document.getElementById('particles');
  if (canvas && !reducedMotion) {
    const ctx = canvas.getContext('2d');
    const COLORS = ['#00E5FF', '#7B00FF', '#FF00E5', '#0066FF', '#FFB800'];
    let W, H, parts = [];
    function resize() {
      W = canvas.width = canvas.offsetWidth;
      H = canvas.height = canvas.offsetHeight;
      const n = Math.min(85, Math.floor(W / 16));
      parts = Array.from({ length: n }, () => ({
        x: Math.random() * W, y: Math.random() * H,
        s: Math.random() * 2.6 + 0.7, v: Math.random() * 0.55 + 0.15,
        drift: (Math.random() - 0.5) * 0.35, c: COLORS[(Math.random() * COLORS.length) | 0],
        tw: Math.random() * Math.PI * 2
      }));
    }
    resize();
    window.addEventListener('resize', resize);
    (function draw() {
      ctx.clearRect(0, 0, W, H);
      const t = Date.now() * 0.001;
      for (const p of parts) {
        p.y -= p.v; p.x += p.drift;
        if (p.y < -6) { p.y = H + 6; p.x = Math.random() * W; }
        if (p.x < -6) p.x = W + 6; if (p.x > W + 6) p.x = -6;
        const a = 0.35 + 0.55 * Math.abs(Math.sin(t * 1.6 + p.tw));
        ctx.globalAlpha = a;
        ctx.fillStyle = p.c;
        ctx.shadowColor = p.c; ctx.shadowBlur = 8;
        ctx.fillRect(p.x, p.y, p.s, p.s); // píxeles cuadrados
      }
      ctx.globalAlpha = 1; ctx.shadowBlur = 0;
      requestAnimationFrame(draw);
    })();
  }

  /* ───────────────── GLITCH PERIÓDICO ───────────────── */
  if (!reducedMotion) {
    const glitches = document.querySelectorAll('.glitch');
    setInterval(() => {
      if (!glitches.length || document.hidden) return;
      const el = glitches[(Math.random() * glitches.length) | 0];
      el.classList.add('is-glitching');
      setTimeout(() => el.classList.remove('is-glitching'), 320);
    }, 4200);
  }

  /* ───────────────── GSAP / SCROLLTRIGGER ───────────────── */
  function playIntro() {
    if (!window.gsap || reducedMotion) return;
    if (document.querySelector('.hero-left'))
      gsap.from('.hero-left', { y: 34, opacity: 0, scale: .96, duration: .8, ease: 'power3.out', clearProps: 'all' });
    if (document.querySelector('.menu-card'))
      gsap.from('.menu-card', { x: 70, opacity: 0, duration: .7, stagger: .13, delay: .15, ease: 'power3.out', clearProps: 'transform,opacity' });
  }
  if (window.gsap && window.ScrollTrigger && !reducedMotion) {
    gsap.registerPlugin(ScrollTrigger);
    gsap.utils.toArray('[data-reveal]').forEach(el => {
      gsap.from(el, {
        y: 42, opacity: 0, duration: .85, ease: 'power3.out', clearProps: 'transform,opacity',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true }
      });
    });
  }

  /* ───────────────── MENÚ TIPO JUEGO (flechas + Enter) ───────────────── */
  const menuCards = Array.from(document.querySelectorAll('.menu-card'));
  if (menuCards.length) {
    const setActive = (i) => menuCards.forEach((c, j) => c.classList.toggle('is-active', i === j));
    menuCards.forEach((card, i) => {
      card.addEventListener('mouseenter', () => setActive(i));
      card.addEventListener('focus', () => setActive(i));
    });
    setActive(0);
    const activeIdx = () => {
      const a = menuCards.findIndex(c => c.classList.contains('is-active'));
      return a < 0 ? 0 : a;
    };
    const focusIdx = (i) => {
      const t2 = ((i % menuCards.length) + menuCards.length) % menuCards.length;
      setActive(t2);
      menuCards[t2].focus({ preventScroll: true });
    };
    document.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); focusIdx(activeIdx() + 1); }
      else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); focusIdx(activeIdx() - 1); }
      else if (e.key >= '1' && e.key <= '3') { focusIdx(Number(e.key) - 1); }
    });
  }

  /* ───────────────── EASTER EGG: CÓDIGO KONAMI ───────────────── */
  const toast = document.getElementById('toast');
  let toastTimer;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 4200);
  }
  function pixelConfetti() {
    if (reducedMotion) return;
    const colors = ['#00E5FF', '#7B00FF', '#FF00E5', '#FFB800', '#0066FF', '#4ADE3A'];
    for (let i = 0; i < 70; i++) {
      const bit = document.createElement('span');
      bit.className = 'confetti-bit';
      const s = 6 + Math.random() * 9;
      bit.style.width = s + 'px'; bit.style.height = s + 'px';
      bit.style.left = (Math.random() * 100) + 'vw';
      bit.style.background = colors[i % colors.length];
      bit.style.animationDuration = (2 + Math.random() * 2.2) + 's';
      bit.style.animationDelay = (Math.random() * 0.7) + 's';
      document.body.appendChild(bit);
      setTimeout(() => bit.remove(), 5200);
    }
  }
  const KONAMI = ['arrowup', 'arrowup', 'arrowdown', 'arrowdown', 'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a'];
  let konamiIdx = 0;
  document.addEventListener('keydown', (e) => {
    const key = e.key.toLowerCase();
    konamiIdx = (key === KONAMI[konamiIdx]) ? konamiIdx + 1 : (key === KONAMI[0] ? 1 : 0);
    if (konamiIdx === KONAMI.length) {
      konamiIdx = 0;
      const on = document.body.classList.toggle('rainbow');
      if (on) { pixelConfetti(); showToast('★ MODO ARCOÍRIS ACTIVADO ★  ¡30 VIDAS EXTRA!'); }
      else showToast('MODO ARCOÍRIS DESACTIVADO');
    }
  });
})();
