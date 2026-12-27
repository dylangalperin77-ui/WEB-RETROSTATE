/* ════════════════════════════════════════════════════════════
   RETRO STATE — Interactividad
   Sprites 8-bit · Splash · Tilt · Magnetic · GSAP · Konami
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
  const MARIO = (legs) => ([
    '...RRRRRR...',
    '..RRRRRRRRR.',
    '.RRRRRRRRRRR',
    '..SSSSSSSS..',
    '..SBSSSSBS..',
    '..SSSSSSSS..',
    '...BBBBBB...',
    '..RRUUUUURR.',
    '.RRRUUUUURRR',
    '.WWUUUUUUUWW',
    '..UUUUUUUU..',
    legs[0],
    legs[1]
  ]);
  const MARIO_PAL = { R: '#E52521', S: '#FFC99B', B: '#6B3410', U: '#2B5CFF', W: '#FFFFFF' };

  const MEGAMAN = [
    '...CCCCCC...',
    '..CCCCCCCC..',
    '.CCCCCCCCCC.',
    '.CCSSSSSSCC.',
    '..SBBSSBBS..',
    '...SSSSSS...',
    '..CCCCCCCC..',
    '.DDCCCCCCDD.',
    '.DDDCCCCDDD.',
    '..DDCCCCDD..',
    '...CC..CC...',
    '..CCC..CCC..',
    '..BBB..BBB..'
  ];
  const MEGAMAN_PAL = { C: '#00A3FF', S: '#FFC99B', B: '#101038', D: '#123BFF' };

  const SONIC = (run) => ([
    '.....BBBBB....',
    '...BBBBBBBBB..',
    '.BBBBBBBBBBB..',
    'BBBBBBBBBBBB..',
    '..BBBSSSSSS...',
    '...BSSSSSSSS..',
    '....SSBBSSS...',
    '.....SSSS.....',
    '....BBBBBB....',
    run[0],
    run[1]
  ]);
  const SONIC_PAL = { B: '#245BFF', S: '#F5C78A' };

  const INVADER_A = [
    '..X.....X..',
    '...X...X...',
    '..XXXXXXX..',
    '.XX.XXX.XX.',
    'XXXXXXXXXXX',
    'X.XXXXXXX.X',
    'X.X.....X.X',
    '...XX.XX...'
  ];
  const INVADER_B = INVADER_A.slice();
  INVADER_B[6] = '..X.....X..';
  INVADER_B[7] = '.XX...XX...';

  const COIN = [
    '...XXXX...',
    '..XXXXXX..',
    '.XXWXXXXX.',
    '.XXXXXXXX.',
    '.XXXXXXXX.',
    '.XXXXXXXX.',
    '.XXXXXXXX.',
    '..XXXXXX..',
    '...XXXX...'
  ];
  const HEART = [
    '.XXX...XXX.',
    'XXXXXXXXXXX',
    'XXXXXXXXXXX',
    '.XXXXXXXXX.',
    '..XXXXXXX..',
    '...XXXXX...',
    '....XXX....',
    '.....X.....'
  ];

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

    if (def.trail) {
      const trail = document.createElement('span');
      trail.className = 'trail';
      trail.innerHTML = '<i></i><i></i><i></i>';
      spr.appendChild(trail);
    }
    slot.appendChild(spr);
    if (def.dotsAfter) {
      const dots = document.createElement('span');
      dots.className = 'pac-dots';
      slot.appendChild(dots);
      slot.style.flexDirection = 'row';
      slot.style.alignItems = 'center';
    }
    if (def.label) {
      const lab = document.createElement('span');
      lab.className = 'sprite-label';
      lab.textContent = def.label;
      slot.appendChild(lab);
    }
    return slot;
  }

  const YELLOW_PAL = { X: '#FFD21A', o: '#050510' };
  const SEQUENCE = [
    { frames: [{ rows: PAC_OPEN, pal: YELLOW_PAL }, { rows: PAC_CLOSED, pal: YELLOW_PAL }], px: 3, cls: 'pac', trail: true, dotsAfter: true },
    { frames: ghostFrames('#FF4FD8'), px: 3 },
    { frames: [{ rows: COIN, pal: { X: '#FFB800', W: '#FFE9A8' } }], px: 2, cls: 'coin-spin' },
    { frames: [{ rows: MARIO(['..UUU..UUU..', '.BBB....BBB.']), pal: MARIO_PAL }, { rows: MARIO(['....UUUU....', '...BBB.BBB..']), pal: MARIO_PAL }], px: 3 },
    { frames: ghostFrames('#00E5FF'), px: 2 },
    { frames: [{ rows: HEART, pal: { X: '#FF2B4A' } }], px: 2 },
    { frames: [{ rows: INVADER_A, pal: { X: '#4ADE3A' } }, { rows: INVADER_B, pal: { X: '#4ADE3A' } }], px: 3, cls: 'jump' },
    { frames: [{ rows: PAC_OPEN, pal: YELLOW_PAL }, { rows: PAC_CLOSED, pal: YELLOW_PAL }], px: 2, cls: 'pac', dotsAfter: true },
    { frames: [{ rows: SONIC(['...BB..BB...', '..RRR..RRR..']), pal: SONIC_PAL }, { rows: SONIC(['....BBBB....', '...RRR.RRR..']), pal: SONIC_PAL }], px: 3, cls: 'jump' },
    { frames: ghostFrames('#FF3B30'), px: 3 },
    { frames: [{ rows: MEGAMAN, pal: MEGAMAN_PAL }], px: 3, cls: 'jump' },
    { frames: [{ rows: COIN, pal: { X: '#FFB800', W: '#FFE9A8' } }], px: 3, cls: 'coin-spin' },
    { frames: ghostFrames('#FF9500'), px: 2 },
    { frames: [{ rows: HEART, pal: { X: '#FF00E5' } }], px: 3 },
    { frames: [{ rows: INVADER_A, pal: { X: '#00E5FF' } }, { rows: INVADER_B, pal: { X: '#00E5FF' } }], px: 2 }
  ];

  const track = document.getElementById('spriteTrack');
  if (track) {
    track.innerHTML = '';
    for (let g = 0; g < 2; g++) {
      const group = document.createElement('div');
      group.className = 'marquee-group';
      if (g === 1) group.setAttribute('aria-hidden', 'true');
      SEQUENCE.forEach((def, i) => {
        const slot = buildSprite(def);
        slot.style.animationDelay = (-i * 0.07) + 's';
        group.appendChild(slot);
      });
      track.appendChild(group);
    }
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

  /* ───────────────── SPLASH INSERT COIN ───────────────── */
  const splash = document.getElementById('splash');
  let splashDone = false;
  function dismissSplash() {
    if (splashDone) return;
    splashDone = true;
    document.body.style.overflow = '';
    if (splash) {
      splash.classList.add('is-hidden');
      setTimeout(() => { splash.style.display = 'none'; }, 650);
    }
    playIntro();
    const target = document.querySelector('.menu-card');
    if (target) target.focus({ preventScroll: true });
  }
  if (splash) {
    document.body.style.overflow = 'hidden';
    splash.addEventListener('click', dismissSplash);
    document.getElementById('splash-btn')?.addEventListener('click', (e) => { e.stopPropagation(); dismissSplash(); });
    document.addEventListener('keydown', function esc(e) {
      if (!splashDone && (e.key === 'Escape' || e.key === 'Enter')) { dismissSplash(); }
    });
    /* Red de seguridad: auto-cierre a los 18 s */
    setTimeout(dismissSplash, 18000);
  } else {
    playIntro();
  }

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
    if (document.querySelector('.hero-menu-label'))
      gsap.from('.hero-menu-label, .hero-menu-foot', { opacity: 0, duration: .6, delay: .3, clearProps: 'opacity' });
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
      if (document.body.style.overflow === 'hidden') return; // splash abierto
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
