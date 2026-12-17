{
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = matchMedia('(hover: hover) and (pointer: fine)');
  const interactive = 'a[href], button:not(:disabled), summary, .chip:not(:has(input:disabled)), .input, .date';
  const glow = document.createElement('span');
  glow.className = 'pointer-glow';
  glow.setAttribute('aria-hidden', 'true');
  document.body.append(glow);

  for (const pill of document.querySelectorAll('.pill')) {
    let bounds;
    pill.addEventListener('pointerenter', () => { bounds = pill.getBoundingClientRect(); });
    pill.addEventListener('pointermove', event => {
      if (motion.matches || !pointer.matches || event.pointerType !== 'mouse' || !bounds) return;
      const x = event.clientX - bounds.left - bounds.width / 2;
      const y = event.clientY - bounds.top - bounds.height / 2;
      const distance = Math.hypot(x, y);
      const factor = Math.min(.12, 6 / (distance || 1));
      pill.style.setProperty('--magnet-x', x * factor + 'px');
      pill.style.setProperty('--magnet-y', y * factor + 'px');
    });
    pill.addEventListener('pointerleave', () => {
      bounds = undefined;
      pill.style.removeProperty('--magnet-x');
      pill.style.removeProperty('--magnet-y');
    });
  }

  document.addEventListener('pointerdown', event => {
    const chip = event.target.closest('.chip');
    if (!chip) return;
    const bounds = chip.getBoundingClientRect();
    chip.style.setProperty('--hit-x', event.clientX - bounds.left + 'px');
    chip.style.setProperty('--hit-y', event.clientY - bounds.top + 'px');
  });
  document.addEventListener('pointermove', event => {
    const target = event.target.closest(interactive);
    const active = !motion.matches && pointer.matches && event.pointerType === 'mouse'
      && !!target?.closest('.hero,.gal');
    glow.classList.toggle('is-active', active);
    if (active) glow.style.transform = 'translate3d(' + (event.clientX - 8) + 'px,' + (event.clientY - 8) + 'px,0)';
  }, {passive:true});
  document.addEventListener('pointerleave', () => glow.classList.remove('is-active'));

  if (!motion.matches && 'IntersectionObserver' in window) {
    const reveals = [...document.querySelectorAll('.gal-h,.mosaic .g,.menu-h,.cat,.info-name,.info-p,.info-pills,.foot h2,.foot-cta')]
      .filter(element => element.getBoundingClientRect().top >= innerHeight);
    const observer = new IntersectionObserver(entries => {
      entries.forEach(({target,isIntersecting}) => {
        if (!isIntersecting) return;
        target.classList.remove('reveal-pending');
        observer.unobserve(target);
      });
    }, {threshold:.08});
    document.querySelectorAll('.mosaic .g,.cat').forEach((element,index) => {
      element.style.setProperty('--reveal-delay', 'calc(var(--stagger) * ' + (index % 4) + ')');
    });
    reveals.forEach(element => {
      element.classList.add('reveal-pending','reveal-ready');
      observer.observe(element);
    });
    document.addEventListener('focusin', event => event.target.closest('.reveal-pending')?.classList.remove('reveal-pending'));
    motion.addEventListener('change', () => {
      if (motion.matches) {
        reveals.forEach(element => element.classList.remove('reveal-pending'));
        observer.disconnect();
      }
    });
  }
}
