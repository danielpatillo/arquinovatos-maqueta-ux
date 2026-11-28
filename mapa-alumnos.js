/* Un mapa compartido por la portada, el campus y el estudio. */
window.StudentAtlas = (() => {
  const width = 720;
  const height = 300;
  const zoomLimit = 24;
  const geometry = window.AtlasGeometry;
  const countryNames = new Map(geometry.map(([code, name]) => [code, name]));
  countryNames.set('OT', 'Otros países');
  const number = new Intl.NumberFormat('es-MX');
  const dateFormat = new Intl.DateTimeFormat('es-MX', { dateStyle: 'long', timeZone: 'UTC' });
  const escapeHtml = value => String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[character]));
  const nameFor = code => countryNames.get(code) || code;
  const mountCleanups = [];
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

  function counts() {
    const snapshot = window.AtlasCounts;
    const countries = Array.isArray(snapshot?.countries) ? snapshot.countries.filter(entry =>
      /^[A-Z]{2}$/.test(entry.country) && Number.isSafeInteger(entry.count) && entry.count > 0
    ) : [];
    const date = new Date(snapshot?.date);
    return { countries, date: Number.isFinite(date.valueOf()) ? dateFormat.format(date) : '', available: !!snapshot };
  }

  function countLabel(count) {
    return number.format(count) + (count === 1 ? ' alumno visible' : ' alumnos visibles');
  }

  function render(mode) {
    const { countries } = counts();
    const byCountry = new Map(countries.map(entry => [entry.country, entry]));
    const maximum = Math.max(1, ...countries.map(entry => entry.count));
    const maximumLog = Math.log1p(maximum);
    const total = countries.reduce((sum, entry) => sum + entry.count, 0);
    const codes = [...countryNames.keys()].filter(code => code !== 'OT' || byCountry.has(code));
    codes.sort((a, b) => Number(byCountry.has(b)) - Number(byCountry.has(a)) || nameFor(a).localeCompare(nameFor(b), 'es'));
    const options = codes.map(code => {
      const entry = byCountry.get(code);
      return `<option value="${code}">${escapeHtml(nameFor(code))}${entry ? ' · ' + number.format(entry.count) : ''}</option>`;
    });
    const paths = geometry.map(([code, name, path]) => {
      const entry = byCountry.get(code);
      const intensity = entry ? (.22 + .68 * Math.log1p(entry.count) / maximumLog).toFixed(2) : '0';
      return `<path d="${path}" data-country="${code}" class="map-country${entry ? ' has-count' : ''}"
        style="--map-intensity:${intensity}"><title>${escapeHtml(name)}</title></path>`;
    }).join('');
    const landing = mode === 'landing';
    const label = landing ? 'Confianza a nivel global' : 'Mapa de alumnos';
    return `<section class="student-atlas atlas--${mode}" data-student-atlas="${mode}" aria-label="${label}">
      <div class="atlas-inner">
        <div class="atlas-heading">
          ${landing ? `<h2>${label}</h2>` : ''}
          <p>Maqueta del mapa · Datos de ejemplo${total ? ` <span aria-hidden="true">·</span> ${number.format(total)} alumnos visibles` : ''}</p>
        </div>
        <div class="atlas-layout">
          <div class="atlas-stage">
            <svg viewBox="0 0 ${width} ${height}" role="group" aria-label="Mapa mundial interactivo" tabindex="0"
              aria-keyshortcuts="+ - ArrowLeft ArrowUp ArrowRight ArrowDown Home" data-map-vector>
              <g data-map-camera>${paths}<g class="atlas-regions" data-map-regions></g></g>
            </svg>
            <div class="atlas-zoom" role="group" aria-label="Zoom del mapa">
              <button type="button" data-map-zoom="in" aria-label="Acercar mapa">+</button>
              <button type="button" data-map-zoom="out" aria-label="Alejar mapa" disabled>−</button>
              <button type="button" data-map-zoom="reset" aria-label="Restablecer mapa" disabled>↺</button>
            </div>
            <div class="atlas-tooltip" data-map-tooltip hidden aria-hidden="true"></div>
          </div>
          <aside class="atlas-country-panel" aria-label="Alumnos por país y región">
            <label for="atlas-select-${mode}">País</label>
            <select id="atlas-select-${mode}" data-map-select>
              <option value="">Selecciona un país</option>${options.join('')}
            </select>
            <div class="atlas-data" data-map-counts aria-live="polite"></div>
          </aside>
        </div>
        <div class="atlas-footer">
          <small>Usa +, − o pellizca para acercar. Arrastra para recorrer el mapa.</small>
          <small>Ubicación aproximada · Totales por país y región</small>
        </div>
      </div>
    </section>`;
  }

  function mount(root) {
    const svg = root.querySelector('[data-map-vector]');
    const layer = root.querySelector('[data-map-camera]');
    const regionLayer = root.querySelector('[data-map-regions]');
    const stage = svg.parentElement;
    const tooltip = root.querySelector('[data-map-tooltip]');
    const select = root.querySelector('[data-map-select]');
    const stats = root.querySelector('[data-map-counts]');
    const { countries, date, available } = counts();
    const byCountry = new Map(countries.map(entry => [entry.country, entry]));
    const zoomIn = root.querySelector('[data-map-zoom="in"]');
    const zoomOut = root.querySelector('[data-map-zoom="out"]');
    const reset = root.querySelector('[data-map-zoom="reset"]');
    const controller = new AbortController();
    const signal = controller.signal;
    const pointers = new Map();
    let view = { scale: 1, x: 0, y: 0 };
    let activeCountry = '';
    let hoverPath = null;
    let pressedShape = null;
    let moved = false;

    function point(event) {
      const rect = svg.getBoundingClientRect();
      const ratio = Math.min(rect.width / width, rect.height / height);
      return {
        x: (event.clientX - rect.left - (rect.width - width * ratio) / 2) / ratio,
        y: (event.clientY - rect.top - (rect.height - height * ratio) / 2) / ratio
      };
    }

    function updateView(scale, x, y) {
      view = { scale, x: clamp(x, -width * (scale - 1), 0), y: clamp(y, -height * (scale - 1), 0) };
      layer.setAttribute('transform', `translate(${view.x} ${view.y}) scale(${scale})`);
      regionLayer.classList.toggle('is-visible', scale >= 2.6);
      zoomIn.disabled = scale >= zoomLimit;
      zoomOut.disabled = reset.disabled = scale <= 1;
      svg.classList.toggle('can-pan', scale > 1);
    }

    function zoom(factor, anchor = { x: width / 2, y: height / 2 }) {
      const scale = clamp(view.scale * factor, 1, zoomLimit);
      const ratio = scale / view.scale;
      updateView(scale, anchor.x - (anchor.x - view.x) * ratio, anchor.y - (anchor.y - view.y) * ratio);
    }

    function pan(x, y) {
      updateView(view.scale, view.x + x, view.y + y);
    }

    function fitPaths(paths, limit = zoomLimit) {
      if (!paths.length) return;
      let left = Infinity, right = -Infinity, top = Infinity, bottom = -Infinity;
      for (const path of paths) {
        const points = path.getAttribute('d').match(/-?\d+(?:\.\d+)?/g).map(Number);
        for (let i = 0; i < points.length; i += 2) {
          left = Math.min(left, points[i]);
          right = Math.max(right, points[i]);
          top = Math.min(top, points[i + 1]);
          bottom = Math.max(bottom, points[i + 1]);
        }
      }
      const scale = clamp(Math.min(575 / (right - left), 225 / (bottom - top)), 1, limit);
      updateView(scale, (width - (left + right) * scale) / 2, (height - (top + bottom) * scale) / 2);
    }

    function selectCountry(code, focusCountry = false) {
      dismissHover();
      if (activeCountry) layer.querySelectorAll(`[data-country="${activeCountry}"]`).forEach(shape => shape.classList.remove('is-selected'));
      activeCountry = /^[A-Z]{2}$/.test(code) ? code : '';
      const entry = byCountry.get(activeCountry);
      const shapes = [...layer.querySelectorAll(`.map-country[data-country="${activeCountry}"]`)];
      shapes.forEach(shape => shape.classList.add('is-selected'));
      const outlines = window.AtlasRegions?.[activeCountry] || [];
      regionLayer.innerHTML = outlines.map(([name, path]) => `<path d="${path}" data-country="${activeCountry}"
        data-region="${escapeHtml(name)}" class="map-region${Object.hasOwn(entry?.regions || {}, name) ? ' has-count' : ''}"></path>`).join('');
      if (focusCountry) fitPaths(outlines.length ? [...regionLayer.children] : shapes, 17);
      select.value = activeCountry;
      if (!entry) {
        const hint = available ? 'Sin alumnos visibles en este corte.' : 'El corte agregado del campus aún no está disponible.';
        stats.innerHTML = `${activeCountry ? `<h3>${escapeHtml(nameFor(activeCountry))}</h3>` : ''}<p>${hint}</p>${date ? `<small>Corte del ${escapeHtml(date)}</small>` : ''}`;
        return;
      }
      const regions = Object.entries(entry.regions || {}).filter(([, count]) => Number.isSafeInteger(count) && count > 0)
        .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'es'));
      stats.innerHTML = `<h3>${escapeHtml(nameFor(activeCountry))}</h3>
        <p class="atlas-total">${countLabel(entry.count)}</p>
        ${regions.length ? `<div class="atlas-region-title">Por región</div><ul aria-label="Conteos por región">${regions.map(([name, count]) =>
          `<li><button type="button" data-region-choice="${escapeHtml(name)}" aria-pressed="false"><span>${escapeHtml(name)}</span><strong>${number.format(count)}</strong></button></li>`).join('')}</ul><p class="atlas-region-detail" data-region-detail hidden></p>` :
          '<p>Sin desglose por región.</p>'}
        ${date ? `<small>Corte del ${escapeHtml(date)}</small>` : ''}`;
    }

    function selectRegion(name, focusRegion = false) {
      dismissHover();
      const selected = [...regionLayer.children].find(shape => shape.dataset.region === name);
      if (!selected) return;
      regionLayer.querySelector('.is-selected')?.classList.remove('is-selected');
      selected.classList.add('is-selected');
      for (const choice of stats.querySelectorAll('[data-region-choice]')) {
        choice.setAttribute('aria-pressed', String(choice.dataset.regionChoice === name));
      }
      const detail = stats.querySelector('[data-region-detail]');
      if (detail) {
        const regions = byCountry.get(activeCountry)?.regions || {};
        const count = Object.hasOwn(regions, name) ? regions[name] : 0;
        detail.textContent = name + ' · ' + (count ? countLabel(count) : 'Sin cifra visible');
        detail.hidden = false;
      }
      if (focusRegion) fitPaths([selected]);
    }

    function dismissHover() {
      hoverPath?.classList.remove('is-hovered');
      hoverPath = null;
      tooltip.hidden = true;
    }

    function hover(event) {
      const shape = event.target.closest('[data-country]');
      if (event.pointerType === 'touch' || !shape) {
        dismissHover();
        return;
      }
      if (shape !== hoverPath) {
        hoverPath?.classList.remove('is-hovered');
        hoverPath = shape;
        shape.classList.add('is-hovered');
        const code = shape.dataset.country;
        const entry = byCountry.get(code);
        const region = shape.dataset.region;
        const regionCounts = entry?.regions || {};
        const count = region ? (Object.hasOwn(regionCounts, region) ? regionCounts[region] : 0) : entry?.count;
        tooltip.innerHTML = `<strong>${escapeHtml(region || nameFor(code))}</strong><span>${count ? countLabel(count) : 'Sin cifra visible'}</span>`;
        tooltip.hidden = false;
      }
      const rect = stage.getBoundingClientRect();
      const x = clamp(event.clientX - rect.left + 12, 6, Math.max(6, rect.width - tooltip.offsetWidth - 6));
      const y = clamp(event.clientY - rect.top - 54, 6, Math.max(6, rect.height - tooltip.offsetHeight - 6));
      tooltip.style.transform = `translate(${x}px, ${y}px)`;
    }

    function release(event, canceled = false) {
      if (!pointers.has(event.pointerId)) return;
      if (!canceled && !moved && pointers.size === 1 && pressedShape) {
        if (pressedShape.dataset.region) selectRegion(pressedShape.dataset.region);
        else selectCountry(pressedShape.dataset.country, true);
      }
      pointers.delete(event.pointerId);
      pressedShape = null;
      if (!pointers.size) svg.classList.remove('is-dragging');
    }

    svg.addEventListener('pointerdown', event => {
      if ((event.pointerType === 'mouse' && event.button !== 0) || pointers.size >= 2) return;
      if (!pointers.size) {
        moved = false;
        pressedShape = event.target.closest('[data-country]');
      } else moved = true;
      const start = point(event);
      pointers.set(event.pointerId, { position: start, start });
      svg.setPointerCapture(event.pointerId);
      dismissHover();
    }, { signal });
    svg.addEventListener('pointermove', event => {
      const pointer = pointers.get(event.pointerId);
      if (!pointer) {
        hover(event);
        return;
      }
      const next = point(event);
      const old = pointer.position;
      if (Math.hypot(next.x - pointer.start.x, next.y - pointer.start.y) > 4) moved = true;
      pointer.position = next;
      if (!moved) return;
      svg.classList.add('is-dragging');
      if (pointers.size === 1) {
        pan(next.x - old.x, next.y - old.y);
        return;
      }
      const other = [...pointers.values()].find(value => value !== pointer).position;
      const distance = Math.hypot(old.x - other.x, old.y - other.y);
      if (distance > 1) zoom(Math.hypot(next.x - other.x, next.y - other.y) / distance,
        { x: (old.x + other.x) / 2, y: (old.y + other.y) / 2 });
      pan((next.x - old.x) / 2, (next.y - old.y) / 2);
    }, { signal });
    svg.addEventListener('pointerup', event => release(event), { signal });
    svg.addEventListener('pointercancel', event => release(event, true), { signal });
    svg.addEventListener('lostpointercapture', event => release(event, true), { signal });
    svg.addEventListener('pointerleave', dismissHover, { signal });
    svg.addEventListener('wheel', event => {
      if (root.dataset.studentAtlas === 'landing' && !event.ctrlKey) return;
      const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 300 : 1);
      if (!delta || !event.ctrlKey && (delta > 0 && view.scale === 1 || delta < 0 && view.scale >= zoomLimit)) return;
      event.preventDefault();
      dismissHover();
      zoom(Math.exp(-clamp(delta, -180, 180) * .003), point(event));
    }, { signal, passive: false });
    svg.addEventListener('keydown', event => {
      const actions = {
        '+': () => zoom(1.4), '=': () => zoom(1.4), '-': () => zoom(1 / 1.4),
        Home: () => updateView(1, 0, 0), '0': () => updateView(1, 0, 0),
        ArrowLeft: () => pan(40, 0), ArrowRight: () => pan(-40, 0),
        ArrowUp: () => pan(0, 40), ArrowDown: () => pan(0, -40)
      };
      if (!actions[event.key]) return;
      event.preventDefault();
      actions[event.key]();
    }, { signal });
    zoomIn.addEventListener('click', () => zoom(1.4), { signal });
    zoomOut.addEventListener('click', () => zoom(1 / 1.4), { signal });
    reset.addEventListener('click', () => updateView(1, 0, 0), { signal });
    select.addEventListener('change', () => selectCountry(select.value, true), { signal });
    stats.addEventListener('click', event => {
      const choice = event.target.closest('[data-region-choice]');
      if (choice) selectRegion(choice.dataset.regionChoice, true);
    }, { signal });
    selectCountry([...countries].sort((a, b) => b.count - a.count)[0]?.country || 'MX');
    mountCleanups.push(() => controller.abort());
  }

  return { render, mount, unmount() { while (mountCleanups.length) mountCleanups.pop()(); } };
})();
