/* Desplazamiento continuo con una copia visual de cada tira para cerrar el bucle. */
window.HomeMotion = (() => {
  const pausePreference = new Map();
  let cleanup = () => {};
  const modulo = (value, period) => ((value % period) + period) % period;

  function mount(root) {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const entries = [...root.querySelectorAll('[data-autoscroll]')].map(node => ({
      node,
      cards: [...node.querySelectorAll('[data-float]')],
      speed: node.id === 'quotes-track' ? -30 : 42,
      velocity: 0,
      offset: node.scrollLeft,
      applied: node.scrollLeft,
      holdUntil: 0,
      visible: false,
      pointer: null
    }));
    const productZones = [...root.querySelectorAll('.product-grid')].map(node => ({
      node, cards: [...node.querySelectorAll('[data-store-card]')], pointer: null
    })).filter(zone => zone.cards.length > 0);
    if (!entries.length && !productZones.length) return;
    const controller = new AbortController();
    const signal = controller.signal;
    let frame = 0;
    let previousTime = 0;
    let parallaxFrame = 0;

    function paused(entry) {
      return pausePreference.get(entry.node.id) ?? reduced.matches;
    }

    function syncPauseButton(entry) {
      const button = root.querySelector(`[data-track="${entry.node.id}"][data-pause]`);
      const isPaused = paused(entry);
      button.textContent = isPaused ? '▶' : 'Ⅱ';
      button.setAttribute('aria-label', isPaused ? 'Reanudar movimiento' : 'Pausar movimiento');
      button.setAttribute('aria-pressed', String(isPaused));
    }

    function cycleWidth(node) {
      return node.lastElementChild.offsetLeft - node.firstElementChild.offsetLeft;
    }

    function clearHighlight(entry) {
      for (const card of entry.cards) {
        card.style.removeProperty('--float-scale');
        card.style.removeProperty('--float-lift');
        card.style.removeProperty('--float-shadow');
      }
    }

    function highlight(entry) {
      const { x, y } = entry.pointer;
      const rect = entry.node.getBoundingClientRect();
      const visible = entry.cards.map(card => ({ card, box: card.getBoundingClientRect() }))
        .filter(({ box }) => box.right > rect.left - 70 && box.left < rect.right + 70);
      for (const { card, box } of visible) {
        const dx = (x - (box.left + box.width / 2)) / Math.max(box.width, 1);
        const dy = (y - (box.top + box.height / 2)) / Math.max(box.height, 1);
        const distance = Math.hypot(dx, dy);
        const influence = Math.max(0, 1 - distance * .87);
        card.style.setProperty('--float-scale', (.973 + influence * .105).toFixed(3));
        card.style.setProperty('--float-lift', (-influence * 6).toFixed(2) + 'px');
        card.style.setProperty('--float-shadow', (.10 + influence * .13).toFixed(3));
      }
    }

    function schedule() {
      const isMoving = entries.some(entry => entry.visible && (!paused(entry) || entry.pointer));
      if (!frame && !document.hidden && (isMoving || productZones.some(zone => zone.pointer))) {
        frame = requestAnimationFrame(tick);
      }
    }

    function tick(now) {
      frame = 0;
      const delta = previousTime ? Math.min(50, now - previousTime) : 16;
      previousTime = now;
      for (const entry of entries) {
        if (!entry.visible) continue;
        const node = entry.node;
        const rect = entry.pointer ? node.getBoundingClientRect() : null;
        const bias = rect ? 2 * (entry.pointer.x - rect.left) / rect.width - 1 : 0;
        const manuallyMoving = entry.holdUntil > now;
        const target = paused(entry) || manuallyMoving ? 0 : entry.speed + bias * 45;
        entry.velocity += (target - entry.velocity) * (1 - Math.exp(-delta / 460));
        if (manuallyMoving || paused(entry)) {
          entry.offset = entry.applied = node.scrollLeft;
        } else if (Math.abs(entry.velocity) > .02) {
          if (Math.abs(node.scrollLeft - entry.applied) > 2) entry.offset = node.scrollLeft;
          const period = cycleWidth(node);
          if (period > 0) {
            entry.offset = modulo(entry.offset + entry.velocity * delta / 1000, period);
            node.scrollLeft = entry.offset;
            entry.applied = node.scrollLeft;
          }
        }
        if (entry.pointer) highlight(entry);
      }
      for (const zone of productZones) {
        if (zone.pointer) highlight(zone);
        zone.pointer = null;
      }
      schedule();
    }

    function step(entry, direction) {
      const node = entry.node;
      const period = cycleWidth(node);
      const distance = Math.min(node.clientWidth * .72, 385);
      entry.holdUntil = performance.now() + 2300;
      if (direction < 0 && node.scrollLeft < distance && period > 0) node.scrollLeft += period;
      if (direction > 0 && node.scrollLeft > period) node.scrollLeft -= period;
      node.scrollBy({ left: direction * distance, behavior: reduced.matches ? 'instant' : 'smooth' });
    }

    const observer = new IntersectionObserver(changes => {
      for (const change of changes) {
        const entry = entries.find(item => item.node === change.target);
        entry.visible = change.isIntersecting;
      }
      schedule();
    }, { threshold: .02 });

    for (const entry of entries) {
      const node = entry.node;
      observer.observe(node);
      syncPauseButton(entry);
      node.addEventListener('pointermove', event => {
        if (event.pointerType !== 'mouse' || reduced.matches) return;
        entry.pointer = { x: event.clientX, y: event.clientY };
        schedule();
      }, { signal });
      node.addEventListener('pointerleave', () => {
        entry.pointer = null;
        clearHighlight(entry);
      }, { signal });
      const suspend = () => { entry.holdUntil = performance.now() + 2500; };
      node.addEventListener('pointerdown', suspend, { signal });
      node.addEventListener('wheel', suspend, { signal, passive: true });
      node.addEventListener('keydown', event => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        step(entry, event.key === 'ArrowRight' ? 1 : -1);
      }, { signal });
    }
    for (const zone of productZones) {
      zone.node.addEventListener('pointermove', event => {
        if (event.pointerType !== 'mouse' || reduced.matches) return;
        zone.pointer = { x: event.clientX, y: event.clientY };
        schedule();
      }, { signal });
      zone.node.addEventListener('pointerleave', () => {
        zone.pointer = null;
        clearHighlight(zone);
      }, { signal });
    }
    root.addEventListener('click', event => {
      const button = event.target.closest('[data-track]');
      const entry = entries.find(item => item.node.id === button?.dataset.track);
      if (!entry) return;
      if (button.hasAttribute('data-pause')) {
        pausePreference.set(entry.node.id, !paused(entry));
        syncPauseButton(entry);
        schedule();
      } else step(entry, Number(button.dataset.step));
    }, { signal });
    reduced.addEventListener('change', () => {
      for (const entry of entries) {
        entry.pointer = null;
        clearHighlight(entry);
        syncPauseButton(entry);
      }
      for (const zone of productZones) {
        zone.pointer = null;
        clearHighlight(zone);
      }
      schedule();
    }, { signal });
    document.addEventListener('visibilitychange', () => {
      previousTime = 0;
      if (!document.hidden) schedule();
    }, { signal });

    const stack = root.querySelector('.p-home-stack');
    const sofa = root.querySelector('[data-furniture-hero]');
    if (stack && sofa) window.addEventListener('scroll', () => {
      if (reduced.matches || parallaxFrame) return;
      parallaxFrame = requestAnimationFrame(() => {
        parallaxFrame = 0;
        const offset = Math.min(44, Math.max(0, -stack.getBoundingClientRect().top) * .045);
        sofa.style.setProperty('--p-parallax', offset + 'px');
      });
    }, { signal, passive: true });

    cleanup = () => {
      controller.abort();
      observer.disconnect();
      cancelAnimationFrame(frame);
      cancelAnimationFrame(parallaxFrame);
    };
  }

  return { mount, unmount() { cleanup(); cleanup = () => {}; } };
})();
