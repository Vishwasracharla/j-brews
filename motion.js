/* J Brews motion: Lenis smooth scroll + GSAP ScrollTrigger. The page is fully visible without this file. */
(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !window.gsap || !window.ScrollTrigger) return;
  root.classList.add('js-motion');
  gsap.registerPlugin(ScrollTrigger);

  // smooth scroll
  let lenis = null;
  if (window.Lenis) {
    lenis = new Lenis({ lerp: 0.085, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      const el = id === '#top' ? 0 : document.querySelector(id);
      if (el === null) return;
      e.preventDefault();
      if (menu && menu.open) menu.open = false;
      lenis.start();
      lenis.scrollTo(el, { offset: -76, duration: 1.4, force: true });
    }));
    const menu = document.getElementById('mnav');
    if (menu) menu.addEventListener('toggle', () => (menu.open ? lenis.stop() : lenis.start()));
  }

  const split = (el) => {
    el.innerHTML = el.textContent.trim().split(/\s+/).map((w) => `<span class="w"><span>${w}</span></span>`).join(' ');
    return el.querySelectorAll('.w > span');
  };
  const out = 'power4.out';

  // hero: headline rises word by word, the window drifts up, the rest follows
  gsap.timeline({ defaults: { ease: out } })
    .to(split(document.querySelector('.hero h1')), { y: 0, yPercent: 0, duration: 1.2, stagger: 0.08 })
    .to('.window', { y: 0, opacity: 1, duration: 1.4 }, 0.2)
    .to(['.hero__sub', '.hero .actions'], { y: 0, opacity: 1, duration: 1, stagger: 0.12 }, 0.5);
  const heroScrub = { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true };
  gsap.to('.hero .container > div:first-child', { yPercent: -8, ease: 'none', scrollTrigger: heroScrub });
  gsap.to('.route', { yPercent: 14, ease: 'none', scrollTrigger: heroScrub });

  // the 4.9 counts up (a real number on the page)
  const score = document.querySelector('.rated b');
  if (score) {
    const final = score.textContent.trim(), n = parseFloat(final), o = { v: 0 };
    ScrollTrigger.create({
      trigger: '.rated', start: 'top 90%', once: true,
      onEnter: () => gsap.to(o, { v: n, duration: 1.6, ease: 'power2.out', onUpdate: () => { score.textContent = o.v.toFixed(1); }, onComplete: () => { score.textContent = final; } }),
    });
    gsap.from('.rated li', { y: 20, opacity: 0, stagger: 0.1, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: '.rated', start: 'top 90%' } });
  }

  // section headlines: line rise, word by word
  document.querySelectorAll('.departures h2, .plan h2, .visit h2').forEach((h) => {
    gsap.to(split(h), { yPercent: 0, y: 0, duration: 1.1, stagger: 0.07, ease: out, scrollTrigger: { trigger: h, start: 'top 88%' } });
  });
  gsap.utils.toArray('.dep__head p, .plan__lead').forEach((p) => p.classList.add('rv'));

  // departures board rises and opens like a shutter; rows are never touched
  gsap.to('.board', { clipPath: 'inset(0% 0% 0% 0% round 28px)', opacity: 1, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: '.board', start: 'top 88%' } });

  const mm = gsap.matchMedia();

  // signature: postcards from the menu, each curtain-wiped in turn while the section is pinned
  const stamps = gsap.utils.toArray('.stamp');
  const unveil = (tl, s, at) => {
    tl.to(s.querySelector('.frame'), { clipPath: 'inset(-24px -24px -24px -24px)', duration: 1, ease: 'power3.inOut' }, at)
      .to(s.querySelector('img'), { scale: 1, duration: 1.4, ease: 'power2.out' }, at)
      .to(s.querySelector('figcaption'), { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out' }, at + 0.6);
  };
  mm.add('(min-width: 60.01rem) and (min-height: 720px)', () => {
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: '.favs', start: 'top 72px', end: '+=170%', pin: true, scrub: 0.8, anticipatePin: 1, onToggle: (s) => document.querySelector('.favs').classList.toggle('is-warm', s.isActive) },
    });
    stamps.forEach((s, i) => unveil(tl, s, i * 1.1));
    tl.to({}, { duration: 0.4 });
  });
  mm.add('(max-width: 60rem), (max-height: 719px)', () => {
    stamps.forEach((s) => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: s, start: 'top 85%' } });
      unveil(tl, s, 0);
    });
    ScrollTrigger.create({ trigger: '.favs', start: 'top 60%', end: 'bottom 40%', onToggle: (s) => document.querySelector('.favs').classList.toggle('is-warm', s.isActive) });
  });

  // flight plan: the dashed route draws down, pins pop, legs rise
  const legs = document.querySelector('.legs');
  gsap.to(legs, { '--draw': 1, ease: 'none', scrollTrigger: { trigger: legs, start: 'top 75%', end: 'bottom 70%', scrub: true } });
  gsap.utils.toArray('.leg').forEach((l) => {
    const st = { trigger: l, start: 'top 82%' };
    gsap.to(l.querySelector('.leg__pin'), { scale: 1, duration: 0.7, ease: 'back.out(2)', scrollTrigger: st });
    gsap.from(l.querySelectorAll('h3, p'), { y: 30, opacity: 0, stagger: 0.08, duration: 0.9, ease: 'power3.out', scrollTrigger: st });
  });

  // visit: card rises, map unrolls
  gsap.from('.visit__card > *', { y: 40, opacity: 0, stagger: 0.1, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.visit__card', start: 'top 80%' } });
  gsap.to('.map', { clipPath: 'inset(0% 0% 0% 0% round 28px)', duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.map', start: 'top 85%' } });
  gsap.from('.footer__mark', { yPercent: 40, opacity: 0, duration: 1.2, ease: out, scrollTrigger: { trigger: '.footer', start: 'top 85%' } });

  // generic reveals
  gsap.utils.toArray('.rv').forEach((el) => gsap.to(el, { y: 0, opacity: 1, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%' } }));

  const refresh = () => ScrollTrigger.refresh();
  addEventListener('load', refresh);
  document.querySelectorAll('img').forEach((i) => { if (!i.complete) i.addEventListener('load', refresh, { once: true }); });
})();
