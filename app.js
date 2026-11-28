(() => {
  const catalog = window.catalogo;
  const app = document.getElementById('app');
  const notice = document.getElementById('notice');
  const money = value => 'MXN ' + Number(value).toLocaleString('es-MX', {minimumFractionDigits: 2, maximumFractionDigits: 2});
  const safe = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const lookup = slug => catalog.find(item => item.slug === slug);
  let lastPath = (location.hash.slice(1) || '/').split('?')[0];
  let cart = ['combo-d5'];
  let filter = 'combo';
  let query = '';
  let coupon = true;
  let menuOpen = false;
  let toastTimer;
  const shuffle = array => {const out=[...array];for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]]}return out};
  const studentImages=shuffle([
    ['004.webp','@by.pipes','Vivienda en el paisaje'],['018.webp','@oscarrqz31','Vivienda de una planta'],['001.webp','Alexander Orozco','Cabañas en el bosque'],['019.webp','@studiokrear','Arquitectura entre árboles'],['020.webp','@jr.arqv','Fachada contemporánea'],['002.webp','@jesusroobles','Interior de baño'],['007.webp','Alumno anónimo','Sala de tonos cálidos'],['008.webp','Alumno anónimo','Detalle de fachada'],['012.webp','@jesusroobles','Café con mobiliario'],['013.webp','@jesusroobles','Comedor e iluminación cálida'],['016.webp','@gerardo.castellanos.1402','Dormitorio y ambientación'],['017.webp','@cesar_lml_slva','Fachada de vivienda'],['021.webp','@grupomgmx','Edificio y plaza'],['022.webp','@oscarrqz31','Vivienda Twinmotion'],['023.webp','@vaneecss','Sala con madera y mármol']
  ]);
  const studentQuotes=shuffle([
    ['Hola Eduardo, voy siguiendo el curso de D5, muy bien explicado y práctico. Está de 10. Gracias.','Sergio'],
    ['me parece muy didactico y llevadero','Catriel'],
    ['La mejor decisión en años haberme unido a esta comunidad, orgulloso y agradecido.','Kevin Hernández'],
    ['Excelente tu curso súper bueno D5 logrando grandes cambios en mis Render. Valió la pena apuntarme a tu curso','@misorivelazco2367'],
    ['Encantado con los modelos hermano, otra cosa quedan las vistas así. La verdad que excelente inversión','Alam'],
    ['acabo de terminar un trabajo de renders el cual pagó completamente el costo del curso','Jorge García'],
    ['Algo que valoro especialmente es el acompañamiento constante...','Gerardo López'],
    ['Por eso te doy las gracias me funciona genial','Juanfran']
  ]);
  const quoteColumns = shuffle([
    { width: 218, offset: 0, cells: [['quote', 134], ['image', 184]] },
    { width: 270, offset: 24, cells: [['quote', 170], ['quote', 118]] },
    { width: 175, offset: 7, cells: [['image', 220], ['quote', 104]] },
    { width: 236, offset: 33, cells: [['quote', 123], ['image', 151]] },
    { width: 183, offset: 16, cells: [['quote', 116], ['quote', 164]] },
    { width: 257, offset: 0, cells: [['image', 166], ['quote', 154]] }
  ]);

  function toast(message) {
    notice.className = 'notice';
    notice.textContent = message;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { notice.textContent = ''; notice.className = ''; }, 3000);
  }
  function go(route) { location.hash = route; }
  function showRouteStart() {
    window.scrollTo({ top: 0, behavior: 'instant' });
    const [path, query = ''] = (location.hash.slice(1) || '/').split('?');
    if (path !== '/') return;
    const name = new URLSearchParams(query).get('seccion');
    const sections = { mapa: '[data-student-atlas="landing"]', comentarios: '.p-comments', mobiliario: '[data-furniture]', materiales: '.p-home-pbr', plugins: '[data-plugins-showcase]' };
    if (Object.hasOwn(sections, name)) app.querySelector(sections[name])?.scrollIntoView({ block: 'start', behavior: 'instant' });
  }
  const campus = window.createCampus({catalog, safe, toast, refresh: () => render(), go});
  function count() { return cart.length; }
  function total() { return cart.reduce((sum, slug) => sum + (lookup(slug)?.price || 0), 0); }
  function listValue(item) {
    const included = item.includes.map(title => catalog.find(product => product.title === title)?.price || 0).reduce((a,b)=>a+b,0);
    return Math.max(item.price, included);
  }
  function originalTotal() { return cart.reduce((sum,slug)=>sum+listValue(lookup(slug)),0); }
  function finalTotal() { return coupon ? Math.round(total() * .6 * 100) / 100 : total(); }
  function displayPrice(item) { return coupon ? Math.round(item.price * .6 * 100) / 100 : item.price; }
  function add(slug) {
    if (cart.includes(slug)) {
      toast('Este producto ya está en tu selección');
      return;
    }
    cart.push(slug);
    toast('Producto añadido a tu selección');
    render();
  }
  function header() {
    return `<header><div class="header-inner"><a class="brand" href="#/" aria-label="Arquinovatos"><img src="assets/logo.webp" alt="Arquinovatos"></a>
      <nav class="nav"><a href="#/resultados">Resultados</a><a href="#/catalogo">Cursos y tienda</a><a href="#/campus/bibliotecas">Bibliotecas</a><a href="#/campus/comunidad">Comunidad</a></nav>
      <div class="header-actions"><a class="pill" href="#/campus">Entrar al campus ↗</a><a class="icon-btn" href="#/carrito" aria-label="Carrito">Carrito <span class="counter">${count()}</span></a><button class="icon-btn menu-btn" data-action="menu" aria-label="Abrir menú" aria-expanded="${menuOpen}">☰</button></div></div></header>
      <nav class="mobile-nav ${menuOpen ? 'open' : ''}"><a href="#/">Inicio</a><a href="#/catalogo">Tienda</a><a href="#/resultados">Resultados</a><a href="#/campus">Campus</a><a href="#/estudio">Estudio</a></nav>`;
  }
  function footer() {
    return `<footer class="footer"><div class="wrap"><div><strong>ARQUINOVATOS</strong><p>Tu arquitectura, mejor presentada.</p></div><div><a href="#/catalogo">Tienda</a>　<a href="#/campus">Campus</a>　<a href="#/condiciones">Condiciones</a>　<a href="#/privacidad">Privacidad</a></div></div></footer>`;
  }
  function card(item) {
    const label={combo:'Combo',course:'Curso',library:'Biblioteca',tools:'Plugins'}[item.kind] || 'Recurso';
    return `<article class="product p-product" data-store-card><a class="product-image" href="#/producto/${item.slug}"><img src="${item.image}" alt="${safe(item.title)}"></a><div class="product-body">
      <div class="p-product-meta"><span>${label}</span>${cart.includes(item.slug)?'<span>✓ En tu carrito</span>':''}</div>
      <h3><a href="#/producto/${item.slug}">${safe(item.title)}</a></h3>
      ${item.status.toLowerCase().includes('preventa')?'<span class="p-preventa">Preventa</span>':''}
      <p>${safe(item.includes.length?item.includes.join(' · '):item.description)}</p>
      ${coupon?`<del>${money(item.price)}</del>`:''}<div class="p-price-line"><div><div class="price">${money(displayPrice(item))}</div><small>${coupon?'Promoción de ejemplo · pago único':'Pago único'}</small></div><button class="secondary p-add" data-add="${item.slug}">${cart.includes(item.slug)?'✓ Añadido':'+ Añadir al carrito'}</button></div>
      <a class="p-detail-link" href="#/producto/${item.slug}">Ver detalles ↗</a></div></article>`;
  }
  function itemList() {
    if (!cart.length) return '<p class="muted">Tu carrito está vacío.</p><a href="#/catalogo" class="secondary full">Explorar productos</a>';
    return cart.map(slug => {const item=lookup(slug);return `<div class="cart-item p-cart-item"><img src="${item.image}" alt=""><div><h3>${safe(item.title)}</h3>${item.includes.length?`<p>${item.includes.map(safe).join(' · ')}</p>`:''}${coupon?`<del>${money(item.price)}</del>`:''}<strong>${money(displayPrice(item))}</strong></div><button class="plain small" data-remove="${slug}" aria-label="Quitar ${safe(item.title)}">Quitar</button></div>`;}).join('');
  }
  function summary() {
    const upgrade=cart.includes('combo-d5') ? `<div class="p-upgrade"><strong>Cambia tu combo</strong><small>Conserva los demás productos.</small><div><span>Super Combo D5</span><button data-swap="super-combo-d5">Cambiar combo</button></div><div><span>Super Mega Combo</span><button data-swap="super-mega-combo">Cambiar combo</button></div></div>` : '';
    const couponBlock=coupon ? '<div class="p-coupon-applied">✓ Cupón DEMO40 aplicado <button data-action="remove-coupon">Quitar</button></div>' : '<label class="p-coupon"><span>Código de descuento</span><span><input id="coupon" placeholder="DEMO40"><button data-action="coupon">Aplicar</button></span></label>';
    return `<aside class="summary p-selection"><div class="p-selection-title"><h3>Tu selección</h3><span>${count()}</span></div>${itemList()}${cart.length ? `${upgrade}${couponBlock}<div class="p-totals"><div class="row"><span>Subtotal sin descuentos</span><span>${money(originalTotal())}</span></div>${originalTotal()>total()?`<div class="row"><span>Ahorro por combos</span><span>−${money(originalTotal()-total())}</span></div>`:''}${coupon?`<div class="row"><span>Cupón de ejemplo</span><span>−${money(total()-finalTotal())}</span></div>`:''}<small>Pesos mexicanos · MXN</small><div class="row total"><span>Total</span><span>${money(finalTotal())}</span></div></div><a href="#/checkout" class="primary full p-buy">Continuar al pago →</a><p class="small muted p-safe">Compra simulada</p>` : ''}</aside>`;
  }
  function resultsGallery() {
    const cards = studentImages.map(([file, author, title], index) => `<figure data-float class="p-result-card"
      style="--float-y:${[28, 0, 38, 12, 21][index % 5]}px; --work-size:${[.88, 1, .82, .93, .91][index % 5]}">
      <img src="assets/resultados/${file}" alt="${safe(title)}" draggable="false" ${index > 4 ? 'loading="lazy"' : ''}>
      <figcaption>◎　${safe(author)}</figcaption></figure>`).join('');
    return `<section class="p-results"><div class="p-results-intro"><p>Resultados reales de alumnos de Arquinovatos</p><h1>Lo que nuestros alumnos<br><span>ya están creando.</span></h1></div>
      <div id="results-track" class="p-results-track" data-autoscroll tabindex="0" role="region" aria-label="Galería de resultados de alumnos">
        <div class="p-track-cycle">${cards}</div><div class="p-track-cycle" aria-hidden="true">${cards}</div>
      </div>
      <div class="p-gallery-controls"><a href="#/resultados">Ver resultados ↗</a><div><button type="button" data-track="results-track" data-step="-1" aria-label="Resultado anterior">←</button><button type="button" data-track="results-track" data-pause aria-label="Pausar galería">Ⅱ</button><button type="button" data-track="results-track" data-step="1" aria-label="Resultado siguiente">→</button></div></div>
      <div class="p-results-actions"><a href="#/campus" class="p-text-link">Probar el campus ↗</a><a href="#/catalogo" class="primary p-round">Comprar curso ↗</a></div></section>`;
  }

  function proofSection() {
    let quoteIndex = 0;
    let imageIndex = 0;
    const columns = quoteColumns.map(({ width, offset, cells }) => `
      <div class="p-mosaic-column" style="--mosaic-width:${width}px; --mosaic-offset:${offset}px">
        ${cells.map(([kind, height]) => {
          if (kind === 'image') {
            const [file, , title] = studentImages[imageIndex++];
            return `<figure class="p-quote p-quote-image" data-float style="--mosaic-height:${height}px">
              <img src="assets/resultados/${file}" alt="${safe(title)}" loading="lazy" draggable="false"></figure>`;
          }
          const [quote, author] = studentQuotes[quoteIndex++];
          return `<figure class="p-quote" data-float style="--mosaic-height:${height}px"><blockquote>“${safe(quote)}”</blockquote><figcaption>${safe(author)}</figcaption></figure>`;
        }).join('')}
      </div>`).join('');
    return `${window.StudentAtlas.render('landing')}<section class="p-comments">
      <div class="p-proof-title"><h2>Comentarios de alumnos</h2><div>
        <button type="button" data-track="quotes-track" data-step="-1" aria-label="Comentarios anteriores">←</button>
        <button type="button" data-track="quotes-track" data-pause aria-label="Pausar comentarios">Ⅱ</button>
        <button type="button" data-track="quotes-track" data-step="1" aria-label="Comentarios siguientes">→</button>
      </div></div>
      <div id="quotes-track" class="p-quote-track" data-autoscroll tabindex="0" role="region" aria-label="Comentarios de alumnos">
        <div class="p-track-cycle">${columns}</div><div class="p-track-cycle" aria-hidden="true">${columns}</div>
      </div>
    </section>`;
  }
  function home() {
    return `${header()}<main>${resultsGallery()}${proofSection()}<div class="p-home-stack">
      ${window.FurnitureShowcase.render()}
      <section class="p-stack-panel p-home-pbr">${window.PBRDemo.render('public')}</section>
      ${window.PluginShowcase.render()}
      <section class="p-home-store p-stack-panel"><div class="wrap"><div class="section-head"><div><span class="eyebrow">Cursos y recursos</span><h2>Todo para tus proyectos.</h2></div><a href="#/catalogo" class="secondary">Ver la tienda →</a></div><div class="store-layout">${summary()}<div><div class="p-home-tabs"><strong>Combos ${catalog.filter(item=>item.kind==='combo').length}</strong><a href="#/catalogo">Cursos</a><a href="#/catalogo">Bibliotecas</a></div><div class="product-grid">${catalog.filter(item=>item.kind==='combo').map(card).join('')}</div></div></div></div></section></div></main>${footer()}`;
  }
  function store() {
    const visible=catalog.filter(item => (filter==='Todos'||item.kind===filter) && (item.title+' '+item.description+' '+item.engine).toLocaleLowerCase().includes(query.toLocaleLowerCase()));
    const filters=[['Todos','Todos'],['combo','Combos'],['course','Cursos'],['library','Bibliotecas'],['tools','Plugins']];
    return `${header()}<main class="wrap p-store"><div class="page-heading"><span class="eyebrow">Cursos y recursos</span><h1>Encuentra lo que necesitas.</h1></div><div class="store-layout">${summary()}<div><div class="filters p-store-filters">${filters.map(([id,label])=>`<button class="filter ${filter===id?'active':''}" data-filter="${id}">${label} <span>${id==='Todos'?catalog.length:catalog.filter(p=>p.kind===id).length}</span></button>`).join('')}<input class="search" id="search" placeholder="⌕  Buscar un producto" value="${safe(query)}" aria-label="Buscar un producto"></div><p class="muted small">${visible.length} productos</p><div class="product-grid">${visible.map(card).join('')}</div>${visible.length?'':'<div class="empty">No encontramos productos con esa búsqueda.</div>'}</div></div></main><div style="height:70px"></div>${footer()}`;
  }
  function product(slug) {
    const item=lookup(slug); if (!item) return `${header()}<main class="wrap empty"><h1>Producto no encontrado</h1><a href="#/catalogo" class="secondary">Ver catálogo</a></main>`;
    const includes=item.includes.length?item.includes:[item.description];
    return `${header()}<main class="wrap"><div class="detail"><div class="detail-img"><img src="${item.image}" alt="${safe(item.title)}"></div><div><a class="back" href="#/catalogo">← Volver a la tienda</a><br><span class="tag">${safe(item.status)}</span><h1>${safe(item.title)}</h1><p>${safe(item.description)}</p><h3>Qué incluye</h3><ul class="checklist">${includes.map(x=>`<li>${safe(x)}</li>`).join('')}</ul>${coupon?`<del>${money(item.price)}</del>`:''}<p class="price">${money(displayPrice(item))}</p><div class="actions"><button class="primary" data-add="${item.slug}">${cart.includes(item.slug)?'Añadido al carrito ✓':'Añadir al carrito →'}</button><a class="secondary" href="#/carrito">Ver carrito (${count()})</a></div><p class="small muted">Precio de referencia. La disponibilidad se muestra según los datos de ejemplo.</p></div></div></main>${footer()}`;
  }
  function cartPage() {
    return `${header()}<main class="wrap"><div class="page-heading"><a class="back" href="#/catalogo">← Seguir explorando</a><h1>Tu carrito.</h1><p>Revisa tu selección antes de continuar.</p></div><div class="checkout-grid"><div><h2>Productos (${count()})</h2>${itemList()}<a href="#/catalogo" class="secondary" style="margin-top:20px">Añadir más productos</a></div>${summary()}</div></main><div style="height:80px"></div>${footer()}`;
  }
  function checkout() {
    if(!cart.length) return cartPage();
    return `<div class="p-dialog-background" inert aria-hidden="true">${store()}</div><div class="p-overlay"><main class="p-checkout" role="dialog" aria-modal="true" aria-labelledby="checkout-title"><div class="p-checkout-top"><a href="#/carrito">←　Volver al carrito</a><img src="assets/logo.webp" alt="Arquinovatos"><span>♧　Compra simulada</span></div>
      <h1 id="checkout-title">Finaliza tu compra</h1><div class="checkout-grid"><form id="checkout-form" autocomplete="off"><div class="form-field"><label for="email">Correo electrónico</label><input id="email" type="email" value="alumno@example.com" readonly></div><div class="form-field"><label for="student">Nombre del alumno <span class="muted">(opcional)</span></label><input id="student" placeholder="Alumno de ejemplo" readonly></div>
      <div class="form-field p-payment"><label for="payment">Elige tu promoción</label><select id="payment"><option>Pago único · ${money(finalTotal())}</option></select><div class="row"><span>Total a pagar</span><strong id="payment-total">${money(finalTotal())}</strong></div><p class="small muted">La promoción mostrada es de ejemplo.</p></div>
      <div class="form-field"><label for="card-name">Nombre en la tarjeta</label><input id="card-name" placeholder="Nombre de ejemplo" readonly></div><div class="form-field"><label for="card-number">Número de tarjeta</label><input id="card-number" placeholder="0000 0000 0000 0000" inputmode="numeric" readonly></div><div class="form-row"><div class="form-field"><label for="expiry">Vencimiento</label><input id="expiry" placeholder="MM/AA" readonly></div><div class="form-field"><label for="cvv">Código de seguridad</label><input id="cvv" placeholder="•••" readonly></div></div>
      <p class="muted small">Los campos muestran datos de ejemplo. Puedes completar la compra simulada.</p><button class="primary full p-buy" id="checkout-submit" type="submit">Comprar por ${money(finalTotal())} →</button></form><div>${summaryCheckout()}<p class="p-legal"><a href="#/condiciones">Términos y condiciones</a> | <a href="#/privacidad">Aviso de privacidad</a></p></div></div></main></div>`;
  }
  function summaryCheckout() {
    return `<aside class="summary p-checkout-summary" id="purchase-summary"><h3>⌄ Tu pedido</h3>${itemList()}${coupon?'<div class="p-coupon-applied">✓ Cupón DEMO40 aplicado</div>':''}<div class="row"><span>Subtotal sin descuentos</span><span>${money(originalTotal())}</span></div>${originalTotal()>total()?`<div class="row"><span>Ahorro por combos</span><span>−${money(originalTotal()-total())}</span></div>`:''}${coupon?`<div class="row"><span>Cupón de ejemplo</span><span>−${money(total()-finalTotal())}</span></div>`:''}<div class="row total"><span>Total</span><span>${money(finalTotal())}</span></div><p class="muted small">Pesos mexicanos · MXN</p></aside>`;
  }
  function render() {
    window.PBRDemo.unmount();
    window.HomeMotion.unmount();
    window.FurnitureShowcase.unmount();
    window.StudentAtlas.unmount();
    window.PluginShowcase.unmount();
    const path=(location.hash.slice(1)||'/').split('?')[0];
    document.documentElement.dataset.appArea = /^\/(campus|estudio)(\/|$)/.test(path) ? 'campus' : 'public';
    if(path==='/') app.innerHTML=home();
    else if(path==='/catalogo') app.innerHTML=store();
    else if(path.startsWith('/producto/')) app.innerHTML=product(path.split('/')[2]);
    else if(path==='/carrito') app.innerHTML=cartPage();
    else if(path==='/checkout') app.innerHTML=checkout();
    else if(path==='/confirmacion') app.innerHTML=`${header()}<main class="wrap empty"><span class="eyebrow">Compra simulada</span><h1>Tu compra de ejemplo está lista.</h1><p>Así se verá la confirmación y el acceso al campus.</p><a class="primary" href="#/campus">Ir al campus →</a></main>${footer()}`;
    else if(path.startsWith('/campus') || path.startsWith('/estudio')) app.innerHTML=campus.render(path);
    else if(path==='/resultados') app.innerHTML=`${header()}<main>${resultsGallery()}</main>${footer()}`;
    else if(['/condiciones','/privacidad','/reembolsos'].includes(path)) app.innerHTML=`${header()}<main class="wrap section legal"><h1>${path==='/condiciones'?'Términos y condiciones':path==='/privacidad'?'Aviso de privacidad':'Reembolsos'}</h1><p>Espacio reservado para el contenido legal vigente.</p><a href="#/" class="secondary">Volver al inicio</a></main>${footer()}`;
    else app.innerHTML=home();
    app.querySelectorAll('[data-pbr-demo]').forEach(root=>window.PBRDemo.mount(root));
    app.querySelectorAll('[data-student-atlas]').forEach(root=>window.StudentAtlas.mount(root));
    window.PluginShowcase.mount(app.querySelector('[data-plugins-showcase]'));
    window.FurnitureShowcase.mount(app.querySelector('[data-furniture]'));
    window.HomeMotion.mount(app);
  }
  document.addEventListener('click', event => {
    if(campus.handleClick(event)) return;
    const button=event.target.closest('button');
    if(!button) return;
    if(button.dataset.add) add(button.dataset.add);
    if(button.dataset.remove) {
      cart=cart.filter(slug=>slug!==button.dataset.remove);
      if(location.hash==='#/checkout' && cart.length) {
        document.getElementById('purchase-summary').outerHTML=summaryCheckout();
        document.getElementById('payment').options[0].textContent='Pago único · '+money(finalTotal());
        document.getElementById('payment-total').textContent=money(finalTotal());
        document.getElementById('checkout-submit').textContent='Comprar por '+money(finalTotal())+' →';
      } else if(location.hash==='#/checkout') go('/carrito');
      else render();
      toast('Producto retirado');
    }
    if(button.dataset.swap) {
      const replacement=button.dataset.swap;
      cart=cart.filter(slug=>slug!=='combo-d5' && slug!==replacement);
      cart.unshift(replacement);
      render();
      toast('Combo actualizado');
    }
    if(button.dataset.filter) {filter=button.dataset.filter;render();}
    if(button.dataset.action==='menu') {menuOpen=!menuOpen;render();}
    if(button.dataset.action==='demo') toast('Acción de ejemplo en la maqueta');
    if(button.dataset.action==='play') toast('Reproductor de muestra');
    if(button.dataset.action==='remove-coupon') {coupon=false;render();toast('Cupón de ejemplo retirado');}
    if(button.dataset.action==='coupon') {coupon=document.getElementById('coupon').value.trim().toUpperCase()==='DEMO40';toast(coupon?'Cupón de ejemplo aplicado':'Prueba con el código DEMO40');render();}
  });
  document.addEventListener('input', event => {
    campus.handleInput(event);
    if(event.target.id==='search') {
      query=event.target.value;
      const position=event.target.selectionStart;
      render();
      const input=document.getElementById('search');
      input.focus();
      input.setSelectionRange(position,position);
    }
  });
  document.addEventListener('change', event => campus.handleChange(event));
  document.addEventListener('keydown', event => campus.handleKeydown(event));
  document.addEventListener('submit', event => {
    if(campus.handleSubmit(event)) return;
    if(event.target.id==='checkout-form') {event.preventDefault();go('/confirmacion');}
  });
  window.addEventListener('hashchange',()=>{
    const nextPath=(location.hash.slice(1)||'/').split('?')[0];
    if(!campus.canNavigate(lastPath,nextPath)) {
      history.replaceState(null,'','#'+lastPath);
      return;
    }
    lastPath=nextPath;
    menuOpen=false;
    campus.onNavigate();
    render();
    showRouteStart();
  });
  render();
  showRouteStart();
})();
