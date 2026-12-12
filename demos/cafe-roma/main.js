/* =========================================================
   CAFÉ ROMA — interacciones y transiciones
   GSAP + ScrollTrigger + Lenis
   ========================================================= */

/* ---- Datos editables del negocio ---- */
const CONFIG = {
  // Reemplaza por el enlace real de Google Maps del local (Compartir → Copiar enlace)
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Caf%C3%A9+Roma',
  instagramUrl: 'https://www.instagram.com/',
  menuUrl: '#menu',
};

(() => {
  const doc = document.documentElement;
  doc.classList.add('js');

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isDesktop = () => window.matchMedia('(min-width: 810px)').matches;
  const hasHover = window.matchMedia('(hover: hover)').matches;

  /* ---- Enlaces ---- */
  document.querySelectorAll('.js-maps').forEach((a) => (a.href = CONFIG.mapsUrl));
  document.querySelectorAll('.js-ig').forEach((a) => (a.href = CONFIG.instagramUrl));
  document.querySelectorAll('.js-menu').forEach((a) => (a.href = CONFIG.menuUrl));
  document.querySelectorAll('.js-year').forEach((el) => (el.textContent = new Date().getFullYear()));

  /* ---- Texto que rueda en botones / nav ---- */
  document.querySelectorAll('.btn__label, .nav__link span').forEach((el) => {
    const t = el.textContent.trim();
    el.innerHTML = `<span class="roll" data-text="${t}">${t}</span>`;
  });

  /* ---- Divide el título del hero en letras ---- */
  document.querySelectorAll('.split').forEach((el) => {
    el.innerHTML = [...el.textContent].map((c) => `<span class="char">${c === ' ' ? '&nbsp;' : c}</span>`).join('');
  });

  if (!window.gsap) {
    document.body.classList.remove('is-loading');
    document.querySelector('.preloader')?.remove();
    doc.classList.remove('js');
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  /* ---- Scroll suave ---- */
  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    lenis.stop();
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  // Anclas internas con Lenis
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(target, { offset: 0, duration: 1.6 });
      else target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    });
  });

  const EASE = 'expo.out';

  /* =========================================================
     PRELOADER → HERO
     ========================================================= */
  const pre = document.querySelector('.preloader');
  const count = document.querySelector('.js-count');

  const heroIntro = () => {
    const tl = gsap.timeline({ defaults: { ease: EASE } });
    tl.to('.hero__img', { scale: 1, duration: 2.4, ease: 'expo.out' }, 0)
      .from('.nav .logo, .nav__pill, .nav__cta', { y: -40, opacity: 0, duration: 1.2, stagger: 0.08 }, 0.25)
      .from('.hero__hello .line > span', { yPercent: 110, duration: 1.2 }, 0.35)
      .from('.hero__title .char', { yPercent: 105, duration: 1.4, stagger: 0.045 }, 0.42)
      .to('.reveal-hero', { opacity: 1, y: 0, duration: 1.2, stagger: 0.12 }, 0.8)
      .from('.hero__scroll', { opacity: 0, duration: 1 }, 1.2);
    return tl;
  };

  const finishLoading = () => {
    document.body.classList.remove('is-loading');
    lenis?.start();
    ScrollTrigger.refresh();
  };

  if (reduce || !pre) {
    pre?.remove();
    gsap.set('.hero__img', { scale: 1 });
    gsap.set('.reveal-hero', { opacity: 1, y: 0 });
    finishLoading();
  } else {
    const counter = { v: 0 };
    const imgReady = new Promise((res) => {
      const img = document.querySelector('.hero__img');
      if (img.complete) return res();
      img.addEventListener('load', res, { once: true });
      img.addEventListener('error', res, { once: true });
      setTimeout(res, 4000);
    });
    const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();

    const intro = gsap.timeline();
    intro
      .from('.preloader__o', { scale: 0.4, rotate: -90, opacity: 0, duration: 1.1, ease: 'back.out(1.7)' })
      .from('.preloader__word span', { yPercent: 110, duration: 1, ease: EASE }, 0.2)
      .from('.preloader__foot, .preloader__count', { opacity: 0, duration: 0.8 }, 0.3)
      .to(counter, {
        v: 100,
        duration: 1.6,
        ease: 'power2.inOut',
        onUpdate: () => (count.textContent = String(Math.round(counter.v)).padStart(2, '0')),
      }, 0.2);

    Promise.all([imgReady, fontsReady, new Promise((r) => intro.eventCallback('onComplete', r))]).then(() => {
      const out = gsap.timeline({ onComplete: () => pre.remove() });
      out
        .to('.preloader__word span', { yPercent: -110, duration: 0.7, ease: 'power3.in' })
        .to('.preloader__o', { scale: 0, rotate: 90, duration: 0.6, ease: 'power3.in' }, 0)
        .to('.preloader__foot, .preloader__count', { opacity: 0, duration: 0.4 }, 0)
        .to(pre, { clipPath: 'inset(0 0 100% 0)', duration: 1.1, ease: 'expo.inOut' }, 0.45)
        .add(() => { finishLoading(); heroIntro(); }, 0.75);
    });
  }

  if (reduce) return;

  /* =========================================================
     SCROLL REVEALS
     ========================================================= */

  // Titulares: cada línea sube desde su máscara
  gsap.utils.toArray('.section .display, .day .display').forEach((h) => {
    gsap.from(h.querySelectorAll('.line > span'), {
      yPercent: 110,
      duration: 1.3,
      ease: EASE,
      stagger: 0.09,
      scrollTrigger: { trigger: h, start: 'top 85%' },
    });
  });

  // Bloques de texto (equivalente al "appear" de Framer: y 18px + fade)
  ScrollTrigger.batch('.reveal', {
    start: 'top 90%',
    onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 1.1, ease: EASE, stagger: 0.08, overwrite: true }),
  });

  // Imágenes: cortina + zoom out
  gsap.utils.toArray('.media-reveal').forEach((fig) => {
    const img = fig.querySelector('img');
    const tl = gsap.timeline({ scrollTrigger: { trigger: fig, start: 'top 88%' } });
    tl.to(fig, { clipPath: 'inset(0% 0 0 0)', duration: 1.4, ease: 'expo.inOut' })
      .to(img, { scale: 1, duration: 1.8, ease: EASE }, 0.1);
  });

  // Parallax suave dentro de las imágenes (después del reveal)
  gsap.utils.toArray('.about__fig, .coffee__media, .visit__media').forEach((fig, i) => {
    gsap.fromTo(fig, { y: 40 + (i % 3) * 20 }, {
      y: -(40 + (i % 3) * 20),
      ease: 'none',
      scrollTrigger: { trigger: fig, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });

  // Hero: parallax y oscurecido al salir
  gsap.to('.hero__media', {
    yPercent: 18,
    ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
  });
  gsap.to('.hero__content, .hero__dish', {
    y: -90,
    ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
  });

  // Sticker moka: aparece con spring (scale .9 / rotate 5 → reposo)
  gsap.from('.sticker--moka', {
    scale: 0.4,
    rotate: 25,
    opacity: 0,
    duration: 1.4,
    ease: 'elastic.out(1, 0.55)',
    scrollTrigger: { trigger: '.about__gallery', start: 'top 80%' },
  });
  gsap.to('.sticker--moka', {
    y: -40,
    rotate: 4,
    ease: 'none',
    scrollTrigger: { trigger: '.about__gallery', start: 'top bottom', end: 'bottom top', scrub: true },
  });

  // Menú: las líneas se dibujan + filas aparecen
  gsap.utils.toArray('.dish').forEach((d, i) => {
    gsap.timeline({ scrollTrigger: { trigger: d, start: 'top 92%' } })
      .to(d, { '--line': 1, duration: 1.2, ease: 'expo.inOut', delay: (i % 2) * 0.12 })
      .from(d.children, { y: 24, opacity: 0, duration: 1, ease: EASE, stagger: 0.07 }, 0.25);
  });

  // Café: tarjeta entra desde la derecha, sello aparece
  gsap.from('.coffee__card', {
    x: 80,
    opacity: 0,
    duration: 1.4,
    ease: EASE,
    scrollTrigger: { trigger: '.coffee', start: 'top 70%' },
  });
  gsap.from('.stamp', {
    scale: 0,
    rotate: -120,
    duration: 1.4,
    ease: 'back.out(1.6)',
    scrollTrigger: { trigger: '.coffee__stats', start: 'top 90%' },
  });

  // Contadores
  gsap.utils.toArray('.js-countup').forEach((el) => {
    const o = { v: 0 };
    gsap.to(o, {
      v: +el.dataset.to,
      duration: 2,
      ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 92%' },
      onUpdate: () => (el.textContent = Math.round(o.v)),
    });
  });

  // Visita: línea y pincelada pistacho
  gsap.from('.rule', { scaleX: 0, duration: 1.4, ease: 'expo.inOut', scrollTrigger: { trigger: '.rule', start: 'top 90%' } });
  gsap.to('.brush path', { strokeDashoffset: 0, duration: 1.8, ease: 'power2.inOut', scrollTrigger: { trigger: '.visit__media-wrap', start: 'top 70%' } });

  // Footer: el wordmark gigante sube letra a letra
  gsap.from('.footer__letter', {
    yPercent: 100,
    opacity: 0,
    duration: 1.4,
    ease: EASE,
    stagger: 0.08,
    scrollTrigger: { trigger: '.footer__mark', start: 'top 95%' },
  });
  gsap.from('.footer__letter--o svg', {
    rotate: -180,
    duration: 1.8,
    ease: EASE,
    scrollTrigger: { trigger: '.footer__mark', start: 'top 95%' },
  });

  /* =========================================================
     UN DÍA — scroll horizontal fijado (desktop)
     ========================================================= */
  const mm = gsap.matchMedia();
  mm.add('(min-width: 810px)', () => {
    const track = document.querySelector('.day__track');
    const pin = document.querySelector('.day__pin');
    const dist = () => track.scrollWidth - window.innerWidth;

    const tween = gsap.to(track, {
      x: () => -dist(),
      ease: 'none',
      scrollTrigger: {
        trigger: pin,
        start: 'top top',
        end: () => '+=' + dist(),
        pin: true,
        scrub: 0.6,
        invalidateOnRefresh: true,
        anticipatePin: 1,
      },
    });
    gsap.to('.day__progress span', {
      scaleX: 1,
      ease: 'none',
      scrollTrigger: { trigger: pin, start: 'top top', end: () => '+=' + dist(), scrub: true },
    });

    // Cada foto se des-zoomea al cruzar la pantalla
    gsap.utils.toArray('.moment').forEach((m) => {
      const img = m.querySelector('img');
      gsap.fromTo(img, { scale: 1.3, xPercent: 6 }, {
        scale: 1.15,
        xPercent: -6,
        ease: 'none',
        scrollTrigger: {
          trigger: m,
          containerAnimation: tween,
          start: 'left right',
          end: 'right left',
          scrub: true,
        },
      });
      gsap.from(m.querySelector('figcaption'), {
        y: 18,
        opacity: 0,
        duration: 0.9,
        ease: EASE,
        scrollTrigger: { trigger: m, containerAnimation: tween, start: 'left 85%' },
      });
    });
  });

  /* =========================================================
     NAV: color según la sección y ocultar al bajar
     ========================================================= */
  const nav = document.querySelector('.nav');
  const sections = [
    ['.hero', false],
    ['.about', true],
    ['.menu', true],
    ['.coffee', false],
    ['.day', true],
    ['.visit', true],
    ['.footer', false],
  ];
  sections.forEach(([sel, light]) => {
    ScrollTrigger.create({
      trigger: sel,
      start: 'top 50px',
      end: 'bottom 50px',
      onToggle: (self) => self.isActive && nav.classList.toggle('on-light', light),
    });
  });

  ScrollTrigger.create({
    start: 'top top',
    end: 'max',
    onUpdate: (self) => {
      const y = self.scroll();
      nav.classList.toggle('is-hidden', self.direction === 1 && y > window.innerHeight * 0.8);
    },
  });

  // Link activo
  [['#menu', '.menu'], ['#nosotros', '.about'], ['#visita', '.visit']].forEach(([href, sel]) => {
    const link = document.querySelector(`.nav__link[href="${href}"]`);
    ScrollTrigger.create({
      trigger: sel,
      start: 'top center',
      end: 'bottom center',
      onToggle: (self) => link.classList.toggle('is-active', self.isActive),
    });
  });

  /* =========================================================
     MENÚ: vista previa flotante del plato (desktop con mouse)
     ========================================================= */
  if (hasHover) {
    const prev = document.querySelector('.dish-preview');
    const prevImg = prev.querySelector('img');
    const xTo = gsap.quickTo(prev, 'x', { duration: 0.6, ease: 'power3' });
    const yTo = gsap.quickTo(prev, 'y', { duration: 0.6, ease: 'power3' });
    let shown = false;

    window.addEventListener('mousemove', (e) => {
      xTo(e.clientX + 40);
      yTo(e.clientY - 40);
    });

    document.querySelectorAll('.dish').forEach((d) => {
      d.addEventListener('mouseenter', () => {
        if (!isDesktop()) return;
        prevImg.src = d.dataset.img;
        gsap.to(prev, { opacity: 1, scale: 1, rotate: gsap.utils.random(-6, 6), duration: 0.6, ease: 'expo.out', overwrite: 'auto' });
        shown = true;
      });
      d.addEventListener('mouseleave', () => {
        gsap.to(prev, { opacity: 0, scale: 0.6, duration: 0.4, ease: 'power3.out', overwrite: 'auto' });
        shown = false;
      });
    });
    // precarga
    document.querySelectorAll('.dish').forEach((d) => { const i = new Image(); i.src = d.dataset.img; });

    /* Botones magnéticos */
    document.querySelectorAll('.btn').forEach((b) => {
      const bx = gsap.quickTo(b, 'x', { duration: 0.5, ease: 'power3' });
      const by = gsap.quickTo(b, 'y', { duration: 0.5, ease: 'power3' });
      b.addEventListener('mousemove', (e) => {
        const r = b.getBoundingClientRect();
        bx((e.clientX - r.left - r.width / 2) * 0.25);
        by((e.clientY - r.top - r.height / 2) * 0.35);
      });
      b.addEventListener('mouseleave', () => { bx(0); by(0); });
    });
  }

  window.addEventListener('load', () => ScrollTrigger.refresh());
})();
