/* Visor WebGL de las muestras de la biblioteca pública de Arquinovatos. */
window.PBRDemo = (() => {
  const materials = window.PBRDemoSamples.materials;
  const categories = [...new Set(materials.map(item => item.category))];
  const initial = materials.find(item => item.name.startsWith('Baroque wood parquet')) || materials[0];
  const views = [];
  const pendingTextures = new Map();
  const variantNames = ['original', 'contraste-1', 'contraste-2', 'contraste-3'];
  const defaultFinish = item => ({ roughVariant: item.defaultRoughness, specVariant: 0, roughness: 50, specular: 100, normal: 65, height: 3, compare: false, split: 50, albedo: false, sphereMotion: true });
  const initialState = () => ({ category: 'Todos', selected: initial.id, favorites: new Set(), selection: new Set(), finish: defaultFinish(initial) });
  const stateByMode = { public: initialState(), campus: initialState() };
  const escapes=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const selected=s=>materials.find(m=>m.id===s.selected)||materials[0];
  const catButton=(name,s,pool)=>`<button type="button" class="pbr2-category ${s.category===name?'is-active':''}" data-pbr-category="${escapes(name)}" aria-pressed="${s.category===name}">${escapes(name)}<span>${name==='Todos'?pool.length:name==='Favoritos'?s.favorites.size:pool.filter(item=>item.category===name).length}</span></button>`;

  function texturesFor(item) {
    const ready = window.PBRDemoTextures[item.id];
    if (ready) return Promise.resolve(ready);
    if (pendingTextures.has(item.id)) return pendingTextures.get(item.id);
    const request = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = item.textures;
      script.onload = () => {
        script.remove();
        const data = window.PBRDemoTextures[item.id];
        if (data) resolve(data);
        else reject(new Error('Paquete de mapas incompleto'));
      };
      script.onerror = () => {
        script.remove();
        reject(new Error('Paquete de mapas inaccesible'));
      };
      document.head.append(script);
    }).finally(() => pendingTextures.delete(item.id));
    pendingTextures.set(item.id, request);
    return request;
  }

  function activeMaps(sample, finish) {
    if (!sample.roughness.length) return sample.maps;
    const { Albedo, Normal, ...otherMaps } = sample.maps;
    return { Albedo, Normal, Roughness: sample.roughness[finish.roughVariant], Specular: sample.specular[finish.specVariant], ...otherMaps };
  }
  function variants(key, label) {
    return `<div role="group" aria-label="Variantes de ${label}" class="pbr2-variants"><span>${label}</span><div>
      ${['Original', 'Contraste 1', 'Contraste 2', 'Contraste 3'].map((name, index) =>
        `<button type="button" data-pbr-variant="${key}" data-index="${index}" aria-label="${label}: ${name}" title="${name}" aria-pressed="false">${index === 0 ? name : index}</button>`).join('')}
    </div></div>`;
  }

  function range(key, label, max) {
    return `<label class="pbr2-range">${label}<output data-pbr-value="${key}"></output>
      <input type="range" min="0" max="${max}" step="1" data-pbr-range="${key}" aria-label="${label}"></label>`;
  }

  function preview(kind, label, description) {
    return `<div class="pbr2-preview pbr2-${kind}"><canvas data-pbr-canvas="${kind}" tabindex="0" aria-label="${description}" aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown"></canvas>
      <span data-pbr-caption="${kind}">${label}</span><div class="pbr2-comparison-marker" aria-hidden="true"><span>Original</span><span>Ajustes</span></div></div>`;
  }

  function render(mode = 'campus') {
    const state = stateByMode[mode];
    const item = selected(state);
    const publicDemo = mode === 'public';
    return `<section class="pbr2 pbr2-${mode}" data-pbr-demo="${mode}" aria-label="Visor de materiales PBR de muestra">
      <div class="pbr2-heading"><div><span>DEMO GRATIS · ${materials.length} MUESTRAS</span><h2>${publicDemo ? 'Explora materiales PBR' : 'Biblioteca de materiales PBR'}</h2></div>
        <div class="pbr2-heading-actions"><button type="button" class="pbr2-inline-button" data-pbr-inspect-view="maps">Mapas 2D</button><button type="button" class="pbr2-adjust" data-pbr-adjust aria-expanded="false">☷ Ajustes</button></div></div>
      <div class="pbr2-workspace">
        <aside class="pbr2-categories" aria-label="Categorías de materiales"><strong>Categorías</strong><div class="pbr2-category-list">${['Todos', 'Favoritos', ...categories].map(name => catButton(name, state, materials)).join('')}</div></aside>
        <div class="pbr2-center">
          <div class="pbr2-visual">
            <div class="pbr2-previews" data-pbr-renders>
              ${preview('black', 'Albedo negro', 'Esfera de diagnóstico. Arrastra o usa las flechas para girar.')}
              ${preview('plane', 'Plano infinito', 'Plano infinito animado. Pasa el cursor o arrastra para cambiar el giro y la inclinación.')}
              ${preview('color', 'Material · arrastra para girar', 'Esfera de material. Arrastra o usa las flechas para girar.')}
            </div>
            <figure class="pbr2-scanned" data-pbr-resource-fallback hidden><img alt=""><figcaption>Vista del recurso</figcaption></figure>
            <span class="pbr2-loading" data-pbr-loading role="status" hidden>Cargando mapas de la muestra…</span>
          </div>
          <div class="pbr2-list-head"><div><strong>Catálogo de muestra</strong><span data-pbr-count aria-live="polite"></span></div><input data-pbr-search type="search" placeholder="Buscar material" aria-label="Buscar material"></div>
          <div class="pbr2-materials" data-pbr-list tabindex="0" aria-label="Catálogo desplazable de esferas"></div>
        </div>
        <aside class="pbr2-settings" aria-label="Controles del material">
          <div class="pbr2-settings-head"><span data-pbr-settings-title>REFLEXIONES</span><button data-pbr-close type="button" aria-label="Cerrar ajustes">×</button></div>
          <div class="pbr2-name-row"><h3 data-pbr-name>${escapes(item.name)}</h3><button type="button" data-pbr-favorite aria-label="Añadir a favoritos" aria-pressed="false">♡</button></div>
          <p data-pbr-family>${escapes(item.category)}</p>
          <div data-pbr-live-controls>
            ${variants('roughVariant', 'Roughness')}${variants('specVariant', 'Specular')}
            <div class="pbr2-settings-caption"><span>Intensidad en la vista</span><button type="button" data-pbr-reset>Restablecer</button></div>
            ${range('roughness', 'Rugosidad', 200)}${range('specular', 'Especular', 300)}
            <button type="button" class="pbr2-inline-button pbr2-compare" data-pbr-compare aria-pressed="false">Comparar con original</button>
            <div data-pbr-split-control hidden>${range('split', 'División de la comparación', 100)}</div>
            <details class="pbr2-extra"><summary>Albedo y giro</summary>
              <div class="pbr2-mini-controls" role="group" aria-label="Albedo de diagnóstico"><button type="button" data-pbr-albedo="black" aria-pressed="true">Negro</button><button type="button" data-pbr-albedo="original" aria-pressed="false">Original</button><button type="button" data-pbr-motion aria-pressed="false">Pausar esferas</button></div>
              ${range('normal', 'Intensidad normal', 150)}${range('height', 'Relieve', 15)}
            </details>
          </div>
          <button class="pbr2-inline-button pbr2-resource-link" type="button" data-pbr-inspect-view="resource">Ver recurso</button>
          ${publicDemo ? '<a class="pbr2-primary" href="#/producto/pbr-studio">Ver PBR Studio →</a><a class="pbr2-secondary" href="#/campus/pbr">Abrir visor en el campus</a>' : '<button type="button" class="pbr2-primary" data-pbr-download>↓ Descargar todos los mapas</button>'}
        </aside>
      </div>
      <div class="pbr2-overlay" data-pbr-dismiss></div>
      <dialog class="pbr2-inspector" data-pbr-inspector aria-labelledby="pbr-inspector-title-${mode}">
        <div class="pbr2-inspector-top"><h3 id="pbr-inspector-title-${mode}" data-pbr-inspector-title></h3><button type="button" data-pbr-inspector-close aria-label="Cerrar vista de mapas">×</button></div>
        <div class="pbr2-inspector-tabs" role="group" aria-label="Vista del material"><button data-pbr-inspect-view="maps" type="button">Mapas 2D</button><button data-pbr-inspect-view="resource" type="button">Recurso</button></div>
        <div class="pbr2-inspector-body" data-pbr-inspector-body></div>
      </dialog>
      <p class="pbr2-error" role="status" hidden></p>
    </section>`;
  }
  const crcTable=Array.from({length:256},(_,n)=>{let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0});
  function crc32(bytes){let c=0xffffffff;for(const b of bytes)c=crcTable[(c^b)&255]^(c>>>8);return (c^0xffffffff)>>>0}
  function archive(files){
    const enc=new TextEncoder(),parts=[],central=[];let offset=0;
    const header=(length,fields)=>{const b=new Uint8Array(length),d=new DataView(b.buffer);for(const [at,val,size] of fields)(size===2?d.setUint16(at,val,true):d.setUint32(at,val,true));return b};
    for(const [name,bytes] of files){const filename=enc.encode(name),crc=crc32(bytes),local=header(30,[[0,0x04034b50,4],[4,20,2],[14,crc,4],[18,bytes.length,4],[22,bytes.length,4],[26,filename.length,2]]);parts.push(local,filename,bytes);const directory=header(46,[[0,0x02014b50,4],[4,20,2],[6,20,2],[16,crc,4],[20,bytes.length,4],[24,bytes.length,4],[28,filename.length,2],[42,offset,4]]);central.push(directory,filename);offset+=local.length+filename.length+bytes.length;}
    const centralSize=central.reduce((sum,x)=>sum+x.length,0),end=header(22,[[0,0x06054b50,4],[8,files.length,2],[10,files.length,2],[12,centralSize,4],[16,offset,4]]);return new Blob([...parts,...central,end],{type:'application/zip'});
  }
  function mount(root) {
    const mode = root.dataset.pbrDemo;
    const state = stateByMode[mode];
    const find = selector => root.querySelector(selector);
    const findAll = selector => root.querySelectorAll(selector);
    const settingsButton = find('[data-pbr-adjust]');
    const inspector = find('[data-pbr-inspector]');
    const list = find('[data-pbr-list]');
    const search = find('[data-pbr-search]');
    const controller = new AbortController();
    const signal = controller.signal;
    const engines = [];
    const loading = find('[data-pbr-loading]');
    const rendered = find('[data-pbr-renders]');
    const resource = find('[data-pbr-resource-fallback]');
    const download = find('[data-pbr-download]');
    let unavailable = false;
    let onScreen = false;
    let renderedId = '';
    let previewRequest = 0;
    let inspectRequest = 0;
    let inspectedMaps = {};
    let inspectedChannel = 'Albedo';

    function showError(message) {
      const status = find('.pbr2-error');
      status.textContent = message;
      status.hidden = false;
    }

    function updateDownloadLabel() {
      if (!download || download.disabled) return;
      download.textContent = state.selection.size ? `↓ Descargar mapas (${state.selection.size})` : '↓ Descargar todos los mapas';
    }

    function updateCards() {
      const query = search.value.trim().toLocaleLowerCase();
      const items = materials.filter(item => {
        const matches = state.category === 'Todos' || item.category === state.category || (state.category === 'Favoritos' && state.favorites.has(item.id));
        return matches && `${item.name} ${item.category}`.toLocaleLowerCase().includes(query);
      });
      find('[data-pbr-count]').textContent = `${items.length} materiales`;
      list.innerHTML = items.length ? items.map(item => {
        const active = item.id === state.selected;
        const thumb = `<img src="${item.thumbnail}" alt="" loading="lazy" decoding="async">`;
        const checkbox = mode === 'campus' ? `<label class="pbr2-pick"><input type="checkbox" data-pbr-select="${item.id}" aria-label="Seleccionar ${escapes(item.name)} para descarga" ${state.selection.has(item.id) ? 'checked' : ''}></label>` : '';
        return `<div class="pbr2-card"><button type="button" class="pbr2-material ${active ? 'is-active' : ''}" data-pbr-material="${item.id}" aria-pressed="${active}">${thumb}<small>${escapes(item.name)}</small></button>${checkbox}</div>`;
      }).join('') : '<p class="pbr2-empty">No hay materiales en esta selección.</p>';
      for (const button of findAll('[data-pbr-category]')) {
        const active = button.dataset.pbrCategory === state.category;
        button.classList.toggle('is-active', active);
        button.setAttribute('aria-pressed', String(active));
        if (button.dataset.pbrCategory === 'Favoritos') button.querySelector('span').textContent = state.favorites.size;
      }
      const favorite = find('[data-pbr-favorite]');
      const marked = state.favorites.has(state.selected);
      favorite.textContent = marked ? '♥' : '♡';
      favorite.setAttribute('aria-pressed', String(marked));
      favorite.setAttribute('aria-label', marked ? 'Quitar de favoritos' : 'Añadir a favoritos');
      updateDownloadLabel();
    }

    function syncControls() {
      const finish = state.finish;
      for (const control of findAll('[data-pbr-range]')) {
        const key = control.dataset.pbrRange;
        control.value = finish[key];
        find(`[data-pbr-value="${key}"]`).textContent = `${finish[key]}%`;
      }
      for (const button of findAll('[data-pbr-variant]')) {
        button.setAttribute('aria-pressed', String(finish[button.dataset.pbrVariant] === Number(button.dataset.index)));
      }
      const compare = find('[data-pbr-compare]');
      compare.disabled = !(finish.roughVariant || finish.specVariant || finish.roughness !== 100 || finish.specular !== 100);
      if (compare.disabled) finish.compare = false;
      compare.setAttribute('aria-pressed', String(finish.compare));
      find('[data-pbr-split-control]').hidden = !finish.compare;
      root.classList.toggle('is-comparing', finish.compare);
      root.style.setProperty('--pbr-split', `${finish.split}%`);
      find('[data-pbr-caption="black"]').textContent = finish.albedo ? 'Albedo original' : 'Albedo negro';
      find('[data-pbr-albedo="original"]').setAttribute('aria-pressed', String(finish.albedo));
      find('[data-pbr-albedo="black"]').setAttribute('aria-pressed', String(!finish.albedo));
      const motion = find('[data-pbr-motion]');
      motion.setAttribute('aria-pressed', String(!finish.sphereMotion));
      motion.textContent = finish.sphereMotion ? 'Pausar esferas' : 'Girar esferas';
      for (const [kind, engine] of engines) engine.update({
        geometry: kind === 'plane' ? 'plane' : 'sphere', albedo: kind === 'color' || finish.albedo,
        motion: kind === 'plane' || finish.sphereMotion, roughness: finish.roughness / 100, specular: finish.specular / 100,
        normal: finish.normal / 100, height: finish.height / 100, compare: finish.compare, split: finish.split / 100
      });
    }

    function setResourceImage(item, show) {
      rendered.hidden = show;
      resource.hidden = !show;
      if (!show) return;
      const image = resource.querySelector('img');
      image.src = item.resource;
      image.alt = 'Recurso de ' + item.name;
    }

    function showMaterial() {
      const item = selected(state);
      find('[data-pbr-name]').textContent = item.name;
      find('[data-pbr-family]').textContent = item.category + (item.live ? '' : ' · Recurso y mapas 2D');
      find('[data-pbr-settings-title]').textContent = item.live ? 'REFLEXIONES' : 'RECURSO';
      find('[data-pbr-live-controls]').hidden = !item.live;
      find('.pbr2-error').hidden = true;
      loading.hidden = true;
      setResourceImage(item, !item.live || unavailable);
      for (const [, engine] of engines) engine.pause();
      previewRequest++;
      syncControls();
      refreshPreview();
    }

    async function refreshPreview() {
      const item = selected(state);
      if (!onScreen || !item.live || unavailable) return;
      const request = ++previewRequest;
      const current = () => !signal.aborted && onScreen && previewRequest === request;
      loading.hidden = renderedId === item.id;
      try {
        if (!engines.length) {
          try {
            for (const canvas of findAll('[data-pbr-canvas]')) {
              const engine = new ReflectionPreview(canvas, () => showError('El visor WebGL se interrumpió. Puedes seguir viendo los mapas.'));
              engines.push([canvas.dataset.pbrCanvas, engine]);
            }
            syncControls();
          } catch {
            unavailable = true;
            throw new Error('WebGL no disponible');
          }
        }
        const sample = await texturesFor(item);
        if (!current()) return;
        const maps = activeMaps(sample, state.finish);
        const config = {
          group: item.id, roughUrl: maps.Roughness, originalRoughUrl: sample.roughness[0],
          specUrl: maps.Specular, originalSpecUrl: sample.specular[0], normalUrl: maps.Normal,
          albedoUrl: maps.Albedo, heightUrl: maps.Relieve, aoUrl: maps['Oclusión ambiental'],
          normalDirectX: item.normalDirectX
        };
        await Promise.all(engines.map(([, engine]) => engine.configure(config)));
        if (!current()) return;
        setResourceImage(item, false);
        find('.pbr2-error').hidden = true;
        renderedId = item.id;
      } catch {
        if (!current()) return;
        setResourceImage(item, true);
        showError('No se pudo actualizar la vista 3D. Puedes abrir Mapas 2D.');
      } finally {
        if (current()) loading.hidden = true;
      }
    }

    function setOpen(open) {
      root.classList.toggle('settings-open', open);
      settingsButton.setAttribute('aria-expanded', String(open));
      (open ? find('[data-pbr-close]') : settingsButton).focus({ preventScroll: true });
    }

    async function showInspection(view) {
      const item = selected(state);
      const request = ++inspectRequest;
      find('[data-pbr-inspector-title]').textContent = item.name;
      const body = find('[data-pbr-inspector-body]');
      for (const button of inspector.querySelectorAll('[data-pbr-inspect-view]')) {
        button.setAttribute('aria-pressed', String(button.dataset.pbrInspectView === view));
      }
      if (view === 'resource') {
        body.innerHTML = `<figure class="pbr2-map-large pbr2-resource"><img src="${item.resource}" alt="Recurso de ${escapes(item.name)}"><figcaption>Vista del recurso</figcaption></figure>`;
      } else body.innerHTML = '<p role="status">Cargando mapas de la muestra…</p>';
      if (!inspector.open) inspector.showModal();
      if (view === 'resource') return;
      try {
        const sample = await texturesFor(item);
        if (signal.aborted || inspectRequest !== request || !inspector.open) return;
        inspectedMaps = activeMaps(sample, state.finish);
        const entries = Object.entries(inspectedMaps);
        if (!inspectedMaps[inspectedChannel]) inspectedChannel = entries[0][0];
        body.innerHTML = `<div class="pbr2-map-tiles">${entries.map(([channel, uri]) =>
          `<button type="button" data-pbr-map-tile="${escapes(channel)}" aria-pressed="${inspectedChannel === channel}"><img src="${uri}" alt="" loading="lazy"><span>${escapes(channel)}</span></button>`).join('')}</div>
          <figure class="pbr2-map-large"><img data-pbr-map-image src="${inspectedMaps[inspectedChannel]}" alt="Mapa ${escapes(inspectedChannel)}"><figcaption data-pbr-map-caption>${escapes(inspectedChannel)}</figcaption></figure>`;
      } catch {
        if (!signal.aborted && inspectRequest === request && inspector.open) body.textContent = 'No se pudieron abrir los mapas de esta muestra.';
      }
    }

    function selectChannel(channel) {
      inspectedChannel = channel;
      for (const button of findAll('[data-pbr-map-tile]')) button.setAttribute('aria-pressed', String(button.dataset.pbrMapTile === channel));
      const image = find('[data-pbr-map-image]');
      image.src = inspectedMaps[channel];
      image.alt = `Mapa ${channel}`;
      find('[data-pbr-map-caption]').textContent = channel;
    }

    async function downloadMaps() {
      if (download.disabled) return;
      download.disabled = true;
      download.textContent = 'Preparando ZIP…';
      const chosen = state.selection.size ? materials.filter(item => state.selection.has(item.id)) : [selected(state)];
      const slug = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9]+/g, '-').toLowerCase();
      try {
        const samples = await Promise.all(chosen.map(texturesFor));
        if (signal.aborted) return;
        const files = samples.flatMap((sample, index) => {
          const folder = slug(chosen[index].name);
          const sources = [...Object.entries(sample.maps),
            ...sample.roughness.map((uri, variant) => ['Roughness ' + variantNames[variant], uri]),
            ...sample.specular.map((uri, variant) => ['Specular ' + variantNames[variant], uri])];
          return sources.map(([name, uri]) => {
            const bytes = Uint8Array.from(atob(uri.split(',')[1]), character => character.charCodeAt(0));
            return [`${folder}/${slug(name)}.webp`, bytes];
          });
        });
        const note = 'Mapas de muestra de la demo gratuita de Arquinovatos, de hasta 512 px. Las intensidades ajustan la iluminación de la vista previa.\n';
        files.push(['LEEME.txt', new TextEncoder().encode(note)]);
        const url = URL.createObjectURL(archive(files));
        const link = document.createElement('a');
        link.href = url;
        link.download = (chosen.length === 1 ? slug(chosen[0].name) : 'materiales') + '-mapas-demo.zip';
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 3000);
      } catch {
        if (!signal.aborted) showError('No se pudieron preparar los mapas. Intenta descargar de nuevo.');
      } finally {
        download.disabled = false;
        updateDownloadLabel();
      }
    }

    root.addEventListener('click', event => {
      if (event.target.matches('[data-pbr-dismiss]')) setOpen(false);
      const button = event.target.closest('button');
      if (!button) return;
      const { pbrCategory, pbrMaterial, pbrVariant, pbrInspectView, pbrMapTile, pbrAlbedo } = button.dataset;
      if (pbrCategory) {
        state.category = pbrCategory;
        search.value = '';
        updateCards();
        list.scrollTop = 0;
      } else if (pbrMaterial) {
        state.selected = pbrMaterial;
        state.finish = defaultFinish(selected(state));
        inspectedChannel = 'Albedo';
        updateCards();
        find(`[data-pbr-material="${state.selected}"]`)?.focus({ preventScroll: true });
        showMaterial();
      } else if (pbrVariant) {
        state.finish[pbrVariant] = Number(button.dataset.index);
        syncControls();
        refreshPreview();
      } else if (pbrInspectView) showInspection(pbrInspectView);
      else if (pbrMapTile) selectChannel(pbrMapTile);
      else if (pbrAlbedo) {
        state.finish.albedo = pbrAlbedo === 'original';
        syncControls();
      } else if (button.hasAttribute('data-pbr-reset')) {
        state.finish.roughness = 50;
        state.finish.specular = 100;
        syncControls();
      } else if (button.hasAttribute('data-pbr-compare')) {
        state.finish.compare = !state.finish.compare;
        syncControls();
      } else if (button.hasAttribute('data-pbr-motion')) {
        state.finish.sphereMotion = !state.finish.sphereMotion;
        syncControls();
      } else if (button.hasAttribute('data-pbr-favorite')) {
        if (state.favorites.has(state.selected)) state.favorites.delete(state.selected);
        else state.favorites.add(state.selected);
        updateCards();
      } else if (button.hasAttribute('data-pbr-adjust')) setOpen(true);
      else if (button.hasAttribute('data-pbr-close')) setOpen(false);
      else if (button.hasAttribute('data-pbr-inspector-close')) inspector.close();
      else if (button.hasAttribute('data-pbr-download')) downloadMaps();
    }, { signal });
    root.addEventListener('input', event => {
      const control = event.target;
      if (control === search) updateCards();
      if (control.dataset.pbrRange) {
        state.finish[control.dataset.pbrRange] = Number(control.value);
        syncControls();
      }
    }, { signal });
    root.addEventListener('change', event => {
      const { pbrSelect } = event.target.dataset;
      if (!pbrSelect) return;
      if (event.target.checked) state.selection.add(pbrSelect);
      else state.selection.delete(pbrSelect);
      updateDownloadLabel();
    }, { signal });
    root.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !inspector.open && root.classList.contains('settings-open')) setOpen(false);
    }, { signal });

    updateCards();
    showMaterial();
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      if (!onScreen) {
        previewRequest++;
        engines.forEach(([, engine]) => engine.pause());
        return;
      }
      refreshPreview();
    }, { threshold: .015 });
    observer.observe(root);
    views.push(() => {
      controller.abort();
      observer.disconnect();
      if (inspector.open) inspector.close();
      for (const [, engine] of engines) engine.destroy();
    });
  }
  function unmount(){while(views.length)views.pop()()}
  return {render,mount,unmount,buildArchive:archive};
})();
