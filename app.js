(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // the plane stays parked when motion is reduced
  if (reduce) {
    document.getElementById('fly')?.remove();
    document.getElementById('plane')?.setAttribute('transform', 'translate(1180 150) rotate(-20)');
  }

  // flight status in the nav: Mon to Sat, 10:30 AM to 10 PM
  const now = new Date();
  const d = now.getDay();
  const h = now.getHours() + now.getMinutes() / 60;
  const status = document.querySelector('#status span');
  if (d === 0) status.textContent = 'Closed Sundays, boarding Monday 10:30 AM';
  else if (h >= 10.5 && h < 22) status.textContent = 'Now boarding, till 10 PM';
  else status.textContent = h < 10.5 ? 'Boarding at 10:30 AM' : 'Landed for the night';
  document.querySelectorAll('#hours > div').forEach((r) => { if (r.dataset.d.split(',').includes(String(d))) r.style.background = 'var(--color-paper-2)'; });

  // split-flap title
  const flaps = document.getElementById('flaps');
  const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let timers = [];
  const flapTo = (text) => {
    timers.forEach(clearTimeout); timers = [];
    flaps.textContent = '';
    [...text].forEach((ch, i) => {
      const s = document.createElement('span');
      if (ch === ' ') { s.className = 'gap'; flaps.append(s); return; }
      flaps.append(s);
      if (reduce) { s.textContent = ch; return; }
      const steps = 4 + (i % 5);
      for (let k = 0; k <= steps; k++) {
        timers.push(setTimeout(() => {
          s.textContent = k === steps ? ch : ABC[(Math.random() * ABC.length) | 0];
          s.classList.remove('flip'); void s.offsetWidth; s.classList.add('flip');
        }, 30 * i + 60 * k));
      }
    });
  };

  // gates (tabs)
  const gates = [...document.querySelectorAll('.gate')];
  let filter = '';
  const applyFilter = () => {
    document.querySelectorAll('.flight').forEach((p) => {
      let n = 0;
      p.querySelectorAll('.items li').forEach((li) => { const ok = !filter || li.dataset.diet === filter; li.hidden = !ok; n += ok; });
      p.querySelector('.none').hidden = n > 0;
    });
  };
  const open = (g) => {
    gates.forEach((x) => {
      const on = x === g;
      x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1;
      document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
    });
    flapTo('Now boarding ' + g.dataset.name.replace(/,/g, ''));
  };
  gates.forEach((g, i) => {
    g.addEventListener('click', () => open(g));
    g.addEventListener('keydown', (e) => {
      const k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!k) return;
      const n = gates[(i + k + gates.length) % gates.length]; open(n); n.focus(); e.preventDefault();
    });
  });
  document.querySelectorAll('.chip').forEach((c) => c.addEventListener('click', () => {
    document.querySelectorAll('.chip').forEach((x) => x.setAttribute('aria-pressed', String(x === c)));
    filter = c.dataset.f; applyFilter();
  }));
  flapTo('Now boarding ' + gates[0].dataset.name);

  // mobile menu sheet: close on link click and Escape
  const mnav = document.getElementById('mnav');
  if (mnav) {
    mnav.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => mnav.removeAttribute('open')));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && mnav.open) { mnav.removeAttribute('open'); mnav.querySelector('summary').focus(); } });
  }
})();
