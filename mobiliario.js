window.FurnitureShowcase = (() => {
  const items = window.FurnitureSamples;
  const angles = [
    ['color-iso', 'Isométrica'], ['color-front', 'Frontal'], ['color-side', 'Lateral'], ['wire-iso', 'Malla']
  ];
  const delay = 4500;
  const escapeHtml = text => text.replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);
  let cleanUp = () => {};
  let pausePreference = null;

  function render() {
    const first = items[0];
    return `<section class="p-sofa p-stack-panel" data-furniture aria-labelledby="furniture-title">
      <div class="p-sofa-heading"><strong>TODO EN UN SOLO LUGAR</strong><h2 id="furniture-title"><span>Bibliotecas de</span><b>Mobiliario</b></h2></div>
      <div class="p-furniture-stage">
        <figure class="p-furniture-hero" data-furniture-hero>
          <img data-furniture-image class="is-current" src="${first.views['color-iso']}" alt="${escapeHtml(first.name)}" loading="lazy" decoding="async">
          <img data-furniture-image alt="" aria-hidden="true" decoding="async">
        </figure>
        <div class="p-furniture-angles" role="group" aria-label="Vistas del modelo">${angles.map(([view, label], index) =>
          `<button type="button" data-furniture-view="${view}" aria-pressed="${index === 0}"><img src="${first.views[view]}" alt="" loading="lazy"><span>${label}</span></button>`
        ).join('')}</div>
      </div>
      <div class="p-furniture-meta">
        <div class="p-furniture-label"><strong data-furniture-name>${escapeHtml(first.name)}</strong><small data-furniture-count>1 de ${items.length}</small></div>
        <div class="p-furniture-controls" role="group" aria-label="Recorrer mobiliario">
          <button type="button" data-furniture-step="-1" aria-label="Modelo anterior">←</button>
          <button type="button" data-furniture-pause aria-label="Pausar mobiliario" aria-pressed="false">Ⅱ</button>
          <button type="button" data-furniture-step="1" aria-label="Siguiente modelo">→</button>
        </div>
        <div class="p-furniture-links"><a href="#/producto/biblioteca-d5">Biblioteca D5 Render ↗</a><a href="#/producto/biblioteca-twinmotion">Biblioteca Twinmotion ↗</a></div>
      </div>
    </section>`;
  }

  function mount(root) {
    if (!root) return;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const controller = new AbortController();
    const signal = controller.signal;
    const images = [...root.querySelectorAll('[data-furniture-image]')];
    const buttons = [...root.querySelectorAll('[data-furniture-view]')];
    const pause = root.querySelector('[data-furniture-pause]');
    const title = root.querySelector('[data-furniture-name]');
    const count = root.querySelector('[data-furniture-count]');
    let index = 0;
    let view = angles[0][0];
    let activeImage = 0;
    let request = 0;
    let timer = 0;
    let visible = false;

    const paused = () => pausePreference ?? motion.matches;
    function syncPause() {
      pause.textContent = paused() ? '▶' : 'Ⅱ';
      pause.setAttribute('aria-pressed', String(paused()));
      pause.setAttribute('aria-label', paused() ? 'Reanudar mobiliario' : 'Pausar mobiliario');
    }

    function queue() {
      clearTimeout(timer);
      if (visible && !paused() && !document.hidden) timer = setTimeout(() => choose(index + 1, view), delay);
    }

    async function choose(next, nextView) {
      index = (items.length + next) % items.length;
      view = nextView;
      const token = ++request;
      const item = items[index];
      const image = images[1 - activeImage];
      image.src = item.views[view];
      queue();
      try { await image.decode(); }
      catch { return; }
      if (signal.aborted || request !== token) return;
      images[activeImage].classList.remove('is-current');
      images[activeImage].setAttribute('aria-hidden', 'true');
      activeImage = 1 - activeImage;
      image.alt = item.name + ' · ' + angles.find(([key]) => key === view)[1];
      image.removeAttribute('aria-hidden');
      image.classList.add('is-current');
      title.textContent = item.name;
      count.textContent = (index + 1) + ' de ' + items.length;
      for (const button of buttons) {
        const angle = button.dataset.furnitureView;
        button.setAttribute('aria-pressed', String(angle === view));
        button.querySelector('img').src = item.views[angle];
      }
    }

    root.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button) return;
      if (button === pause) {
        pausePreference = !paused();
        syncPause();
        queue();
      } else if ('furnitureStep' in button.dataset) choose(index + Number(button.dataset.furnitureStep), view);
      else if (button.dataset.furnitureView) choose(index, button.dataset.furnitureView);
    }, { signal });
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      queue();
    }, { threshold: .25 });
    observer.observe(root);
    syncPause();
    motion.addEventListener('change', () => { syncPause(); queue(); }, { signal });
    document.addEventListener('visibilitychange', queue, { signal });
    cleanUp = () => {
      clearTimeout(timer);
      controller.abort();
      observer.disconnect();
    };
  }

  return { render, mount, unmount() { cleanUp(); cleanUp = () => {}; } };
})();
