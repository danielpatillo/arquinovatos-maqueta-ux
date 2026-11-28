/* Las tres secuencias se dibujan sobre un lienzo transparente. */
window.PluginShowcase = (() => {
  const plugins = [
    { name: 'FloorCraft', version: '0.9.2', duration: 6.7, still: 4.7, description: 'Elige una cara y prueba distintas maneras de colocar el piso.', illustration: 'Una cara irregular se rellena con piezas de piso adaptadas al borde.' },
    { name: 'Maestro Carpintero', version: '0.11.2', duration: 10.4, still: 8, description: 'Configura un mueble y cuantifica sus piezas, materiales y herrajes.', illustration: 'El mueble se arma a partir de su despiece y aparece un presupuesto.' },
    { name: 'Cleaner', version: '0.1.6', duration: 7.2, still: 5.5, description: 'Limpia la geometría sobrante y mide la reducción de caras y polígonos.', illustration: 'Un barrido limpia el modelo y los conteos de geometría bajan.' }
  ];
  const sand = '#efd9af';
  const chalk = '#fff7e7';
  const accent = '#ecf28c';
  let selection = 0;
  let pausePreference = null;
  let cleanup = () => {};

  function render() {
    const plugin = plugins[selection];
    return `<section class="p-plugin p-stack-panel" data-plugins-showcase aria-labelledby="plugin-name">
      <div class="p-plugin-content">
        <div class="p-plugin-copy">
          <p class="p-plugin-label">Plugins para SketchUp</p>
          <h2 id="plugin-name" data-plugin-name>${plugin.name}</h2>
          <p data-plugin-description>${plugin.description}</p>
          <div class="actions">
            <a class="p-accent" href="#/producto/plugins-sketchup">Ver paquete de plugins →</a>
            <a class="p-outline" href="#/campus/biblioteca/sketchup">Explorar en el campus</a>
          </div>
        </div>
        <div class="p-plugin-stage">
          <canvas class="p-plugin-motion" data-plugin-canvas role="img" aria-label="${plugin.illustration}"></canvas>
          <p class="p-plugin-pattern" data-plugin-pattern hidden></p>
          <div class="p-plugin-budget" data-plugin-budget hidden>
            <small>Presupuesto de ejemplo</small>
            <strong>Mueble bajo</strong>
            <span class="p-budget-cuts">10 piezas de corte</span>
            <table aria-label="Cuantificación y costos de ejemplo"><thead><tr><th scope="col">Concepto</th><th scope="col">Cant.</th><th scope="col">MXN</th></tr></thead><tbody>
              <tr><td>Melamina 18 mm</td><td>1.8 m²</td><td>$1,170</td></tr>
              <tr><td>Canto</td><td>8.4 m</td><td>$252</td></tr>
              <tr><td>Correderas</td><td>2 pares</td><td>$560</td></tr>
            </tbody></table>
            <div class="p-budget-total"><span>Total</span><b>$1,982 MXN</b></div>
          </div>
          <dl class="p-plugin-metrics" data-plugin-metrics hidden>
            <div><dt>Caras</dt><dd data-clean-faces>1,248</dd></div>
            <div><dt>Polígonos</dt><dd data-clean-polygons>2,496</dd></div>
          </dl>
        </div>
      </div>
      <div class="p-plugin-choices" role="group" aria-label="Elige un plugin">
        ${plugins.map(({ name, version }, index) => `<button type="button" data-plugin-choice="${index}" aria-pressed="${index === selection}"><strong>${name}</strong><small>v${version}</small></button>`).join('')}
        <button type="button" data-plugin-pause class="p-plugin-pause" aria-label="Pausar secuencia de plugins" aria-pressed="false">Ⅱ</button>
      </div>
    </section>`;
  }

  const smooth = value => {
    const t = Math.min(1, Math.max(0, value));
    return t * t * (3 - 2 * t);
  };
  const phase = (time, start, end) => smooth((time - start) / (end - start));
  const project = ([x, y, z = 0]) => [330 + (x - y) * .82, 232 + (x + y) * .36 - z];
  const floorPatterns = ['Tablón escalonado', 'Loseta a matajunta', 'Damero', 'Parquet tejido'];
  const floorPalettes = [
    ['#644733', '#9a704d', '#bb926c', '#d0aa7e', '#e1c8a9'],
    ['#272f36', '#414a52', '#65737e', '#86959a', '#b4b9b6'],
    ['#6f3b2f', '#a96245', '#c57c5b', '#d6a074', '#efc1a2'],
    ['#655b54', '#938272', '#ad9b88', '#cbbb9f', '#e8dac0']
  ];
  const random = (min, max) => min + (max - min) * Math.random();

  function path(context, points, close) {
    context.beginPath();
    points.forEach((point, index) => {
      const [x, y] = project(point);
      if (index === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    });
    if (close) context.closePath();
  }

  function segment(context, start, end, color, alpha = 1) {
    context.globalAlpha = alpha;
    path(context, [start, end], false);
    context.strokeStyle = color;
    context.stroke();
    context.globalAlpha = 1;
  }

  function floorLayout(previous) {
    const options = floorPatterns.map((_, index) => index).filter(index => index !== previous);
    const pattern = options[Math.floor(random(0, options.length))];
    const palette = floorPalettes[Math.floor(random(0, floorPalettes.length))];
    const tiles = [];
    const tile = (x, y, width, height, tone, rotate = false) => tiles.push({
      points: [[x, y], [x + width, y], [x + width, y + height], [x, y + height]].map(([a, b]) => rotate ? [b, a] : [a, b]),
      fill: palette[tone],
      reveal: .55 + Math.max(0, (x + y + 335) / 360) * 1.05 + random(0, .22)
    });
    if (pattern < 2) {
      const wide = pattern === 0 ? 17 : 30;
      for (let y = -199; y < 199; y += wide) {
        for (let x = -260 + random(0, 45); x < 200;) {
          const length = pattern === 0 ? random(62, 116) : 52;
          tile(x, y, length - 1.8, wide - 1.6, Math.floor(random(0, palette.length)), pattern === 1);
          x += length;
        }
      }
    } else {
      const module = pattern === 2 ? 29 : 36;
      for (let row = 0, y = -139; y < 139; y += module, row++) {
        for (let col = 0, x = -189; x < 189; x += module, col++) {
          const even = (row + col) % 2 === 0;
          if (pattern === 2) {
            tile(x, y, module - 1.6, module - 1.6, even ? Math.floor(random(0, 2)) : Math.floor(random(2, 5)));
          } else {
            const strip = module / 3;
            for (let i = 0; i < 3; i++) {
              tile(x + (even ? 0 : i * strip), y + (even ? i * strip : 0),
                (even ? module : strip) - 1.5, (even ? strip : module) - 1.5,
                Math.floor(random(0, palette.length)));
            }
          }
        }
      }
    }
    return { pattern, tiles };
  }

  function floor(context, time, layout) {
    const face = [[-176, -116], [174, -116], [174, 24], [87, 24], [87, 117], [-176, 117]];
    context.lineWidth = 1.6;
    path(context, face, true);
    context.fillStyle = '#151f1bc7';
    context.fill();
    context.save();
    context.clip();
    for (const tile of layout.tiles) {
      const reveal = phase(time, tile.reveal, tile.reveal + .42);
      if (!reveal) continue;
      path(context, tile.points, true);
      context.globalAlpha = reveal * .9;
      context.fillStyle = tile.fill;
      context.fill();
      context.strokeStyle = '#e7cfaa60';
      context.stroke();
    }
    context.restore();
    const outline = phase(time, 0, .85);
    context.globalAlpha = outline;
    context.lineWidth = 2.2;
    context.strokeStyle = accent;
    path(context, face, true);
    context.stroke();
    for (const vertex of face) {
      const [x, y] = project(vertex);
      context.fillStyle = chalk;
      context.fillRect(x - 2.5, y - 2.5, 5, 5);
    }
    context.globalAlpha = 1;
  }

  function panelBox(context, x, y, z, w, d, h, tone = '#b98b5d') {
    const lower = [[x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z]];
    const upper = lower.map(([a, b, c]) => [a, b, c + h]);
    const faces = [
      [[lower[1], lower[2], upper[2], upper[1]], '#635343'],
      [[lower[2], lower[3], upper[3], upper[2]], tone],
      [upper, '#e2c49d']
    ];
    context.lineWidth = 1.05;
    context.strokeStyle = chalk;
    for (const [vertices, fill] of faces) {
      path(context, vertices, true);
      context.fillStyle = fill;
      context.fill();
      context.stroke();
    }
  }

  function cabinet(context, time) {
    const spread = phase(time, .18, 1.75) * (1 - phase(time, 2.35, 4.2));
    const revealSheet = phase(time, 4.1, 5.25);
    context.save();
    context.translate(330 - 120 * revealSheet, 218 + 15 * revealSheet);
    context.scale(1 - .15 * revealSheet, 1 - .15 * revealSheet);
    context.translate(-330, -218);
    const pieces = [
      [-102, -54 - 23 * spread, 17, 204, 6, 142, '#9c7854'],
      [-107 - 55 * spread, -50, 12, 9, 108, 153],
      [-99, -48, 13 - 13 * spread, 197, 103, 9],
      [-99, -47, 95 + 17 * spread, 197, 101, 7],
      [-8, -47, 21, 7, 101, 74],
      [-99, 11 + 44 * spread, 25, 87, 40, 24],
      [-99, 18 + 64 * spread, 56, 87, 34, 24],
      [1, 49 + 35 * spread, 23, 90, 7, 61, '#c2a17e'],
      [98 + 55 * spread, -50, 12, 9, 108, 153],
      [-107, -52, 159 + 46 * spread, 214, 111, 9, sand]
    ];
    context.setLineDash([5, 6]);
    segment(context, [-162, -43, 96], [170, -43, 96], accent, spread * .75);
    segment(context, [-97, 2, 13], [-97, 2, 220], chalk, spread * .65);
    context.setLineDash([]);
    for (const piece of pieces) panelBox(context, ...piece);
    const handleDepth = 56 + 35 * spread;
    segment(context, [49, handleDepth, 61], [69, handleDepth, 61], '#33281d');
    context.restore();
  }

  const cleanProgress = time => phase(time, 1.05, 4.15);

  function cleaner(context, time) {
    const front = [[-143, 91, 0], [132, 91, 0], [132, 91, 119], [-143, 91, 119]];
    const back = front.map(([x, , z]) => [x, -91, z]);
    const progress = cleanProgress(time);
    context.lineWidth = 1.8;
    path(context, [back[0], back[1], front[1], front[0]], true);
    context.fillStyle = '#182320b9';
    context.fill();
    for (let i = 0; i < 4; i++) segment(context, front[i], back[i], sand, .85);
    for (const points of [front, back]) {
      path(context, points, true);
      context.strokeStyle = chalk;
      context.stroke();
    }
    for (let i = 1; i < 7; i++) {
      const x = -145 + i * 39;
      segment(context, [x, -90, 0], [x, 90, 0], sand, .7);
      const alpha = 1 - phase(progress, i / 8 - .1, i / 8 + .1);
      context.lineWidth = 1.2;
      segment(context, [x - 16, 93, 11], [x + 22, 93, 70 + (i % 3) * 22], '#dc986f', alpha);
      segment(context, [x - 14, 93, 13], [x + 25, 93, 71 + (i % 3) * 22], chalk, alpha * .45);
      segment(context, [x - 13, -79, 0], [x + 14, 76, 0], '#ebba94', alpha * .7);
    }
    const scan = -145 + progress * 276;
    const scanOpacity = phase(time, 1, 1.3) * (1 - phase(time, 3.9, 4.4));
    if (scanOpacity > 0) {
      context.globalAlpha = scanOpacity * .16;
      path(context, [[scan, -91, 0], [scan, 91, 0], [scan, 91, 123], [scan, -91, 123]], true);
      context.fillStyle = accent;
      context.fill();
      context.lineWidth = 2;
      segment(context, [scan, 91, 0], [scan, 91, 123], accent, scanOpacity);
    }
  }

  function mount(root) {
    if (!root) return;
    const canvas = root.querySelector('[data-plugin-canvas]');
    const context = canvas.getContext('2d');
    const name = root.querySelector('[data-plugin-name]');
    const description = root.querySelector('[data-plugin-description]');
    const choices = [...root.querySelectorAll('[data-plugin-choice]')];
    const pauseButton = root.querySelector('[data-plugin-pause]');
    const patternLabel = root.querySelector('[data-plugin-pattern]');
    const budget = root.querySelector('[data-plugin-budget]');
    const metrics = root.querySelector('[data-plugin-metrics]');
    const faces = root.querySelector('[data-clean-faces]');
    const polygons = root.querySelector('[data-clean-polygons]');
    const integer = new Intl.NumberFormat('es-MX');
    const animations = [floor, cabinet, cleaner];
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const controller = new AbortController();
    const signal = controller.signal;
    let frame = 0;
    let elapsed = 0;
    let previous = 0;
    let visible = false;
    let layout;
    let lastFaces = 0;
    const paused = () => pausePreference ?? motion.matches;

    function showPlugin(index) {
      selection = index;
      const plugin = plugins[index];
      elapsed = paused() ? plugin.still : 0;
      previous = 0;
      name.textContent = plugin.name;
      description.textContent = plugin.description;
      canvas.setAttribute('aria-label', plugin.illustration);
      for (const button of choices) {
        button.setAttribute('aria-pressed', String(Number(button.dataset.pluginChoice) === index));
      }
      patternLabel.hidden = index !== 0;
      budget.hidden = index !== 1;
      metrics.hidden = index !== 2;
      if (index === 0) {
        layout = floorLayout(layout?.pattern);
        patternLabel.textContent = floorPatterns[layout.pattern];
      }
    }

    function syncPauseButton() {
      const active = paused();
      pauseButton.textContent = active ? '▶' : 'Ⅱ';
      pauseButton.setAttribute('aria-label', active ? 'Reanudar secuencia de plugins' : 'Pausar secuencia de plugins');
      pauseButton.setAttribute('aria-pressed', String(active));
    }

    function paint(time) {
      const plugin = plugins[selection];
      const fade = 1 - phase(time, plugin.duration - .48, plugin.duration);
      if (selection === 1) budget.style.setProperty('--plugin-reveal', (phase(time, 4.1, 5.25) * fade).toFixed(3));
      if (selection === 2) {
        const nextFaces = Math.round(1248 - 1056 * cleanProgress(time));
        if (nextFaces !== lastFaces) {
          faces.textContent = integer.format(nextFaces);
          polygons.textContent = integer.format(nextFaces * 2);
          lastFaces = nextFaces;
        }
      }
      const activeChoice = choices[selection];
      activeChoice.style.setProperty('--plugin-progress', (time / plugin.duration * 100).toFixed(2) + '%');
      canvas.style.opacity = fade.toFixed(3);
      if (!context) return;
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      const width = Math.round(rect.width * ratio);
      const height = Math.round(rect.height * ratio);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.clearRect(0, 0, width, height);
      const fit = Math.min(width / 645, height / 348);
      context.setTransform(fit, 0, 0, fit, (width - 660 * fit) / 2, (height - 395 * fit) / 2);
      context.lineJoin = 'round';
      context.lineCap = 'round';
      animations[selection](context, time, layout);
    }

    function tick(now) {
      frame = 0;
      if (!visible || document.hidden) return;
      if (!paused() && previous) elapsed += Math.min(now - previous, 100) / 1000;
      previous = now;
      if (elapsed >= plugins[selection].duration) showPlugin((selection + 1) % plugins.length);
      paint(elapsed);
      if (!paused()) schedule();
    }

    function schedule() {
      if (!frame && visible && !document.hidden) frame = requestAnimationFrame(tick);
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      previous = 0;
      schedule();
    }, { threshold: .12 });
    observer.observe(canvas);
    const resize = new ResizeObserver(schedule);
    resize.observe(canvas);
    document.addEventListener('visibilitychange', () => { previous = 0; schedule(); }, { signal });
    motion.addEventListener('change', () => {
      if (paused()) elapsed = plugins[selection].still;
      previous = 0;
      syncPauseButton();
      schedule();
    }, { signal });
    root.addEventListener('click', event => {
      const button = event.target.closest('[data-plugin-choice]');
      if (button) showPlugin(Number(button.dataset.pluginChoice));
      else if (event.target.closest('[data-plugin-pause]')) {
        pausePreference = !paused();
        previous = 0;
        syncPauseButton();
      } else return;
      schedule();
    }, { signal });
    showPlugin(selection);
    syncPauseButton();
    cleanup = () => {
      controller.abort();
      observer.disconnect();
      resize.disconnect();
      cancelAnimationFrame(frame);
    };
  }

  return { render, mount, unmount() { cleanup(); cleanup = () => {}; } };
})();
