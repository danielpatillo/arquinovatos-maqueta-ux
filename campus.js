/* Navegación y contenido ficticio para la revisión visual local. */
window.createCampus = function createCampus({catalog, safe, toast, refresh, go}) {
  const state = {
    menu: false,
    lesson: 'Iluminación interior',
    lessonTab: 'Clase',
    library: 'Todos',
    message: 'Mariana López',
    conversation: [],
    posts: [],
    deliveries: [],
    reviewStatus: 'En revisión',
    coupons: [],
    course: 'D5 Render',
    classDraft: 'Iluminación interior',
    classDirty: false,
    classFilesSelected: false,
    completed: false,
    currentFilter: 'Todos'
  };
  const studentGroups = [
    ['APRENDER', [['/campus', 'Inicio'], ['/campus/cursos', 'Mis cursos'], ['/campus/bibliotecas', 'Bibliotecas'], ['/campus/entregas', 'Mis entregas'], ['/campus/opiniones', 'Mis opiniones']]],
    ['COMUNIDAD', [['/campus/comunidad', 'Comunidad'], ['/campus/mensajes', 'Mensajes'], ['/campus/mapa', 'Mapa de alumnos']]],
    ['MI CUENTA', [['/campus/compras', 'Mis compras'], ['/campus/beneficios', 'Mis beneficios'], ['/campus/cuenta', 'Mi perfil'], ['/campus/seguridad', 'Seguridad'], ['/campus/docencia', 'Docencia']]]
  ];
  const authorGroups = [
    ['CONTENIDO', [['/estudio', 'Resumen'], ['/estudio/clases', 'Clases'], ['/estudio/revisiones', 'Revisiones'], ['/estudio/productos', 'Productos'], ['/estudio/bibliotecas', 'Bibliotecas'], ['/estudio/archivos', 'Archivos']]],
    ['PERSONAS', [['/estudio/alumnos', 'Alumnos y accesos'], ['/estudio/autores', 'Autores'], ['/estudio/mensajes', 'Mensajes'], ['/estudio/comunidad', 'Comunidad'], ['/estudio/mapa', 'Mapa de alumnos']]],
    ['COMERCIAL', [['/estudio/ventas', 'Ventas y referidos'], ['/estudio/cupones', 'Cupones'], ['/estudio/opiniones', 'Opiniones'], ['/estudio/estadisticas', 'Estadísticas'], ['/estudio/marketing', 'Marketing']]],
    ['PLATAFORMA', [['/estudio/asistente', 'Asistente'], ['/estudio/seguridad', 'Seguridad'], ['/estudio/migracion', 'Migración']]]
  ];
  const courses = [
    {name: 'D5 Render', progress: 62, image: 'assets/exterior.webp', next: 'Iluminación interior', lessons: '18 de 29 clases'},
    {name: 'Twinmotion', progress: 72, image: 'assets/architecture.webp', next: 'Materiales y luz', lessons: '13 de 18 clases'},
    {name: 'Inteligencia Artificial', progress: 36, image: 'assets/interior.webp', next: 'Composición y referencias', lessons: '5 de 14 clases'}
  ];
  const icons = {
    'Inicio':'⌂', 'Mis cursos':'▤', 'Bibliotecas':'▦', 'Mis entregas':'□', 'Mis opiniones':'☆',
    'Comunidad':'◉', 'Mensajes':'✉', 'Mapa de alumnos':'◎', 'Mis compras':'▣', 'Mis beneficios':'◇',
    'Mi perfil':'◌', 'Seguridad':'♢', 'Docencia':'▤', 'Resumen':'⌂', 'Clases':'▤', 'Revisiones':'□',
    'Productos':'▦', 'Archivos':'▥', 'Alumnos y accesos':'◉', 'Autores':'◌', 'Ventas y referidos':'▣',
    'Cupones':'◇', 'Opiniones':'☆', 'Estadísticas':'▥', 'Marketing':'↗', 'Asistente':'✦', 'Migración':'⇄'
  };
  const heading = (label, title, description = '', action = '') =>
    `<div class="c-heading"><div><span class="c-eyebrow">${label}</span><h1>${title}</h1>${description ? `<p>${description}</p>` : ''}</div>${action}</div>`;
  const btn = (label, attr, tone = '') => `<button class="c-btn ${tone}" ${attr}>${label}</button>`;
  const link = (label, target, tone = '') => `<a class="c-btn ${tone}" href="#${target}">${label}</a>`;
  const badge = (label, tone = '') => `<span class="c-badge ${tone}">${label}</span>`;
  const panel = (title, body, extra = '') => `<section class="c-panel ${extra}"><h2>${title}</h2>${body}</section>`;
  const row = (title, detail, end = '', icon = '▤') =>
    `<div class="c-row"><span class="c-row-icon">${icon}</span><span class="c-row-text"><strong>${title}</strong><small>${detail}</small></span>${end}</div>`;
  const section = (title, body, action = '') =>
    `<section class="c-section"><div class="c-section-head"><h2>${title}</h2>${action}</div>${body}</section>`;
  const field = (label, control) => `<label class="c-field"><span>${label}</span>${control}</label>`;
  const progress = value => `<div class="c-progress" aria-label="${value}% completado"><span style="width:${value}%"></span></div>`;
  const mobileQuery = window.matchMedia('(max-width: 800px)');
  const themeKey = 'arquinovatos-maqueta-tema';
  let theme = 'dark';
  try {
    if (localStorage.getItem(themeKey) === 'light') theme = 'light';
  } catch {}
  document.documentElement.dataset.campusTheme = theme;

  function themeControl() {
    const label = theme === 'light' ? 'Tema oscuro' : 'Tema claro';
    const icon = theme === 'light' ? '☾' : '☼';
    return `<span class="c-theme-icon" aria-hidden="true">${icon}</span><span class="c-theme-label">${label}</span>`;
  }

  function toggleTheme(button) {
    theme = theme === 'light' ? 'dark' : 'light';
    document.documentElement.dataset.campusTheme = theme;
    try { localStorage.setItem(themeKey, theme); } catch {}
    button.innerHTML = themeControl();
    button.setAttribute('aria-label', theme === 'light' ? 'Cambiar a tema oscuro' : 'Cambiar a tema claro');
  }
  function currentPath() { return (location.hash.slice(1) || '/campus').split('?')[0]; }
  function pageName(path, groups) {
    if (path.includes('/clase')) return 'Clase';
    if (path.includes('/pbr')) return 'PBR Studio';
    return groups.flatMap(group => group[1]).find(([url]) => path === url)?.[1] || 'Campus';
  }
  function navLink([url, title], path) {
    let selected = path === url || (url !== '/campus' && url !== '/estudio' && path.startsWith(url + '/'));
    if (path.startsWith('/campus/clase') && url === '/campus/cursos') selected = true;
    if ((path.startsWith('/campus/pbr') || path.startsWith('/campus/biblioteca/')) && url === '/campus/bibliotecas') selected = true;
    return `<a class="c-nav-item ${selected ? 'is-active' : ''}" href="#${url}" ${selected ? 'aria-current="page"' : ''}><span aria-hidden="true">${icons[title] || '○'}</span>${title}</a>`;
  }
  function shell(path, content) {
    const author = path.startsWith('/estudio');
    const groups = author ? authorGroups : studentGroups;
    const title = pageName(path, groups);
    return `<div class="c-shell">
      <aside class="c-sidebar ${state.menu ? 'is-open' : ''}" id="campus-navigation" aria-label="Navegación del campus" ${mobileQuery.matches && !state.menu ? 'inert aria-hidden="true"' : ''}>
        <div class="c-side-top"><a href="#/" class="c-brand"><img src="assets/logo.webp" alt=""><span>ARQUI<br><strong>NOVATOS</strong></span></a>
        <button class="c-close" data-campus-action="menu" aria-label="Cerrar menú">×</button></div>
        <div class="c-workspace-switch"><a class="${!author ? 'is-active' : ''}" href="#/campus">Aprender</a><a class="${author ? 'is-active' : ''}" href="#/estudio">Gestionar</a></div>
        <nav>${groups.map(([label, items]) => `<div class="c-nav-group"><p>${label}</p>${items.map(item => navLink(item, path)).join('')}</div>`).join('')}</nav>
        <div class="c-side-bottom"><a href="#/catalogo">↗　Ir a la tienda</a><a class="c-person" href="#/campus/cuenta"><span>EC</span><div><strong>Mi cuenta</strong><small>Vista de ejemplo</small></div></a></div>
      </aside>
      ${state.menu ? '<button class="c-scrim" data-campus-action="menu" aria-label="Cerrar menú"></button>' : ''}
      <div class="c-main"><div class="c-topbar"><div><button class="c-menu" data-campus-action="menu" aria-label="Abrir navegación" aria-controls="campus-navigation" aria-expanded="${state.menu}">☰</button><span class="c-breadcrumb">${author ? 'Estudio de autor' : 'Campus'} <span>/</span> <strong>${title}</strong></span></div>
      <div class="c-top-actions"><button type="button" class="c-theme-toggle" data-campus-action="theme" aria-label="${theme === 'light' ? 'Cambiar a tema oscuro' : 'Cambiar a tema claro'}">${themeControl()}</button><a href="#/campus/mensajes" aria-label="Mensajes">✉</a><a class="c-top-profile" href="#/campus/cuenta" aria-label="Mi perfil">EC</a></div></div>
      <main class="c-content ${path === '/campus' ? 'is-home' : ''} ${path === '/campus/pbr' ? 'is-pbr' : ''}">${content}</main></div>
    </div>`;
  }
  function courseRows(managing = false) {
    return courses.map(course => `<a class="c-course-row" href="#${managing ? '/estudio/clases/editor' : '/campus/clase'}" ${managing ? 'data-edit-course' : 'data-open-course'}="${course.name}">
      <img src="${course.image}" alt=""><div><strong>Curso ${course.name}</strong><small>${course.lessons}</small>${progress(course.progress)}</div><span>${course.progress}%</span><b>›</b></a>`).join('');
  }
  function home() {
    return `<section class="c-feature">
      <div class="c-feature-copy"><p>D5 Render · Ambientación</p><h1>Retoma tu clase</h1><div class="c-feature-meta">▶　12:40 <span>·</span> Iluminación interior</div>
      <div class="c-feature-progress"><span></span><i></i></div><a class="c-hero-button" href="#/campus/clase">▶ <span>Continuar clase</span></a></div>
      <div class="c-feature-bottom"><strong>Otros cursos</strong>${courses.slice(1).map(course => `<a href="#/campus/clase" class="c-feature-course" data-open-course="${course.name}"><img src="${course.image}" alt=""><span><b>Curso ${course.name === 'Inteligencia Artificial' ? 'de IA' : course.name}</b>${progress(course.progress)}</span><strong>${course.progress}%</strong><b>›</b></a>`).join('')}</div>
    </section>
    <div class="c-home-below"><div class="c-home-grid">${section('Tu progreso', `<div class="c-list">${courseRows()}</div>`, '<a class="c-text-link" href="#/campus/cursos">Ver mis cursos →</a>')}
      ${section('Avisos', '<div class="c-list">'+row('Tu entrega tiene comentarios','Proyecto de iluminación · Hoy', '<a href="#/campus/entregas/revision" class="c-text-link">Ver →</a>', '✦')+row('Continúa tu curso','Tu última clase está lista para ti', '<a href="#/campus/clase" class="c-text-link">Abrir →</a>', '▶')+'</div>')}</div>
      ${section('Explora tus bibliotecas', libraryCards(), '<a class="c-text-link" href="#/campus/bibliotecas">Ver todas →</a>')}</div>`;
  }
  function libraryCards() {
    const list = [
      ['Biblioteca D5 Render','Modelos y recursos','d5-library.webp','/campus/biblioteca/d5'],
      ['Biblioteca Twinmotion','Modelos y recursos','tm-library.webp','/campus/biblioteca/twinmotion'],
      ['PBR Studio','Materiales y mapas','pbr.webp','/campus/pbr'],
      ['Plugins para SketchUp','Herramientas','skp-plugins.webp','/campus/biblioteca/sketchup']
    ];
    return `<div class="c-library-grid">${list.map(([title, subtitle, image, href]) => `<a class="c-library-card" href="#${href}"><div class="c-library-art"><img src="assets/mockups/${image}" alt=""></div><div><small>${subtitle}</small><h3>${title}</h3><span>Explorar ↗</span></div></a>`).join('')}</div>`;
  }
  function myCourses() {
    return `${heading('TU APRENDIZAJE','Mis cursos','Continúa aprendiendo a tu ritmo.', link('Explorar tienda ↗','/catalogo','quiet'))}
      <div class="c-toolbar"><button class="c-tab is-active">Mis cursos</button><a class="c-tab" href="#/campus/compras">Mis compras</a><span></span><input class="c-search" data-campus-search="courses" placeholder="Buscar un curso" aria-label="Buscar un curso"></div>
      <div class="c-course-cards">${courses.map(c => `<article class="c-course-card" data-search-item="${c.name.toLowerCase()}"><div class="c-course-image"><img src="${c.image}" alt=""></div><div class="c-course-copy"><small>CURSO</small><h2>${c.name}</h2><p>${c.lessons}</p>${progress(c.progress)}<div class="c-inline"><span>${c.progress}% completado</span><a href="#/campus/clase" data-open-course="${c.name}">Continuar →</a></div></div></article>`).join('')}</div>`;
  }
  function classroom() {
    const lessons=['Introducción','Materiales','Iluminación interior','Cámaras y composición','Render final'];
    const tabs=['Clase','Recursos','Entrega'];
    let content = '<p>En esta clase trabajaremos la luz, los materiales y la atmósfera de una escena interior.</p><p>Continúa desde donde lo dejaste o selecciona otra clase del temario.</p>';
    if(state.lessonTab==='Recursos') content = `${row('Archivos de la clase','Recursos para practicar',btn('Ver archivos','data-campus-action="sample"','quiet'),'↓')}${row('Notas de la clase','Material de apoyo',btn('Abrir','data-campus-action="sample"','quiet'),'▤')}`;
    if(state.lessonTab==='Entrega') content = '<p>Comparte tus renders para recibir comentarios del profesor.</p>'+link('Enviar una entrega →','/campus/entregas/nueva','lime');
    return `<a class="c-back" href="#/campus/cursos">← Mis cursos</a><div class="c-classroom">
      <aside class="c-outline"><div><span class="c-eyebrow">CURSO</span><h2>${safe(state.course)}</h2><p>18 de 29 clases · 62%</p>${progress(62)}</div><h3>Ambientación</h3>${lessons.map((name,i)=>`<button class="c-lesson-link ${state.lesson===name?'is-active':''}" data-campus-lesson="${name}"><span>${i<2?'✓':'▶'}</span><span>${name}<small>${i===2?'12:40 · En progreso':'Clase '+(i+1)}</small></span></button>`).join('')}</aside>
      <div><div class="c-video"><button class="c-play" data-campus-action="play" aria-label="Reproducir clase">▶</button><div class="c-video-caption">Vista previa de la clase</div></div>
      <div class="c-lesson-heading"><div><span class="c-eyebrow">D5 RENDER · AMBIENTACIÓN</span><h1>${safe(state.lesson)}</h1><p>${state.completed ? 'Clase completada' : 'Continúa desde 12:40'}</p></div>${btn(state.completed?'✓ Completada':'Marcar como completada','data-campus-action="complete"',state.completed?'quiet':'lime')}</div>
      <div class="c-toolbar c-lesson-tabs">${tabs.map(tab=>`<button class="c-tab ${tab===state.lessonTab?'is-active':''}" data-campus-tab="${tab}">${tab}</button>`).join('')}<span></span><label>Audio <select aria-label="Audio de la clase"><option>Original</option><option>Alternativo</option></select></label><label>Subtítulos <select aria-label="Subtítulos"><option>Desactivados</option><option>Español</option></select></label></div><div class="c-panel c-reading">${content}</div></div></div>`;
  }
  function libraries() {
    return `${heading('TUS RECURSOS','Bibliotecas','Modelos, materiales y herramientas para tus proyectos.')}${libraryCards()}`;
  }
  function libraryDetail(path) {
    const name = path.endsWith('twinmotion') ? 'Twinmotion' : path.endsWith('sketchup') ? 'SketchUp' : 'D5 Render';
    const title = name === 'SketchUp' ? 'Plugins para SketchUp' : 'Biblioteca ' + name;
    const isSketch = name === 'SketchUp';
    return `<a class="c-back" href="#/campus/bibliotecas">← Bibliotecas</a>${heading('TUS RECURSOS',title,isSketch?'Herramientas para incorporar a tu flujo de trabajo.':'Encuentra recursos para construir tus escenas.')}
      <div class="c-toolbar">${['Todos',isSketch?'Herramientas':'Mobiliario',isSketch?'Manuales':'Vegetación','Favoritos'].map(tab=>`<button class="c-tab ${state.library===tab?'is-active':''}" data-campus-library="${tab}">${tab}</button>`).join('')}<span></span><input class="c-search" placeholder="Buscar recursos" aria-label="Buscar recursos" data-campus-search="resources"></div>
      <div class="c-resource-grid">${(isSketch?['FloorCraft','Cleaner','Maestro Carpintero']:['Sala contemporánea','Mesa de centro','Sillón','Comedor','Luminaria','Vegetación']).map((name,i)=>`<article class="c-resource" data-search-item="${name.toLowerCase()}"><div class="c-resource-art"><img src="${isSketch?'assets/mockups/skp-plugins.webp':i%2?'assets/architecture.webp':'assets/interior.webp'}" alt=""></div><div><small>${isSketch?'PLUGIN':'RECURSO'}</small><strong>${name}</strong><button data-campus-action="sample">Ver detalles ↗</button></div></article>`).join('')}</div>`;
  }
  function pbr() {
    return window.PBRDemo.render('campus');
  }
  function deliveries(path) {
    if(path.endsWith('/nueva')) return `<a class="c-back" href="#/campus/entregas">← Mis entregas</a>${heading('MIS ENTREGAS','Nueva entrega','Comparte tus renders con el profesor.')}
      <form class="c-panel c-form" data-campus-form="delivery">${field('Clase de la entrega','<select required><option value="">Seleccionar clase</option><option>Iluminación interior · D5 Render</option><option>Materiales y luz · Twinmotion</option></select>')}
      ${field('Título','<input name="title" placeholder="Ej. Mi escena interior" required maxlength="150">')}
      ${field('Nota para el profesor','<textarea rows="4" placeholder="Cuéntale qué te gustaría revisar"></textarea>')}
      ${field('Renders','<input type="file" accept="image/jpeg,image/png,image/webp" multiple>')}<p class="c-help">Puedes seleccionar hasta ocho imágenes JPG, PNG o WebP.</p>
      <div class="c-actions">${btn('Enviar entrega →','type="submit"','lime')}${link('Cancelar','/campus/entregas','quiet')}</div></form>`;
    if(path.endsWith('/revision')) return `<a class="c-back" href="#/campus/entregas">← Mis entregas</a>${heading('RETROALIMENTACIÓN','Proyecto de iluminación','Curso D5 Render · Versión 1',badge('Revisada','success'))}
      <div class="c-split"><div class="c-panel"><img class="c-review-image" src="assets/exterior.webp" alt="Proyecto de ejemplo"><div class="c-actions">${link('Enviar nueva versión','/campus/entregas/nueva','lime')}</div></div>
      <div class="c-panel"><h2>Comentarios del profesor</h2><p>Buen avance. Prueba suavizar la luz del fondo y revisar el contraste de los materiales.</p>${row('1 · Iluminación','Equilibra la luz de la escena.','','①')}${row('2 · Materiales','Ajusta las reflexiones.','','②')}<details class="c-details"><summary>Versiones anteriores</summary><p>Versión 1 · Enviada para revisión</p></details></div></div>`;
    return `${heading('TU APRENDIZAJE','Mis entregas','Consulta el estado de tus proyectos.',link('+ Nueva entrega','/campus/entregas/nueva','lime'))}
      <div class="c-list c-panel">${state.deliveries.map(d=>row(safe(d),'Enviada ahora · Versión 1',badge('En revisión'))).join('')}
      <a href="#/campus/entregas/revision" class="c-row c-row-link"><img class="c-row-image" src="assets/exterior.webp" alt=""><span class="c-row-text"><strong>Proyecto de iluminación</strong><small>Curso D5 Render · Versión 1</small></span>${badge('Revisada','success')}<b>›</b></a>
      ${row('Materiales de interior','Curso D5 Render · Versión 1',badge('En revisión'))}</div>`;
  }
  function opinions(author) {
    return `${heading(author?'COMERCIAL':'MI CUENTA',author?'Opiniones de tus productos':'Mis opiniones',author?'Consulta las reseñas recibidas.':'Comparte tu experiencia con los cursos.')}
      <div class="c-split"><div class="c-panel"><div class="c-review-score"><strong>4.9</strong><div><span>★★★★★</span><p>Valoración de ejemplo</p></div></div><div class="c-divider"></div>
      ${row('Curso D5 Render','★★★★★ · Hace 3 días',btn(author?'Ver opinión':'Editar opinión','data-campus-action="opinion"','quiet'),'☆')}
      ${row('Curso Twinmotion','★★★★★ · Hace 2 semanas',btn('Ver opinión','data-campus-action="opinion"','quiet'),'☆')}</div>
      <div class="c-panel"><h2>${author?'Comentarios recientes':'Tu experiencia importa'}</h2><p>${author?'Revisa la experiencia de los alumnos.':'Tu opinión ayuda a otros a elegir el curso adecuado.'}</p><div class="c-quote">“Explicaciones claras y ejemplos que puedo aplicar en mis proyectos.”</div>${btn(author?'Responder':'Escribir opinión','data-campus-action="opinion"','outline')}</div></div>`;
  }
  function community(author) {
    return `${heading(author?'ESTUDIO DE AUTOR':'COMUNIDAD','Comunidad','Aprende y comparte con otros creadores.',btn('+ Crear publicación','data-campus-action="post"','lime'))}
      <div class="c-toolbar"><button class="c-tab is-active">Para ti</button><button class="c-tab" data-campus-action="sample">Proyectos</button><button class="c-tab" data-campus-action="sample">Preguntas</button><span></span><input class="c-search" placeholder="Buscar en comunidad" aria-label="Buscar en comunidad" data-campus-search="community"></div>
      <div class="c-community">${state.posts.map(post=>`<article class="c-panel"><div class="c-author"><span>YO</span><div><strong>Mi publicación</strong><small>Ahora · Comunidad</small></div></div><p>${safe(post)}</p><button class="c-text-link" data-campus-action="like">♡ Me gusta</button></article>`).join('')}
      <article class="c-panel" data-search-item="mariana visualización interior"><div class="c-author"><span>ML</span><div><strong>Mariana López</strong><small>Proyecto · Hace 2 horas</small></div></div><h2>Mi primera visualización interior</h2><p>Estoy practicando la iluminación de atardecer. ¿Qué les parece el resultado?</p><img class="c-post-image" src="assets/architecture.webp" alt="Proyecto arquitectónico de ejemplo"><div class="c-post-actions"><button data-campus-action="like">♡ Me gusta</button><button data-campus-action="comment">◌ Comentar</button></div></article>
      <article class="c-panel" data-search-item="diego materiales d5"><div class="c-author"><span>DG</span><div><strong>Diego García</strong><small>Pregunta · Ayer</small></div></div><h2>Materiales en D5</h2><p>¿Qué ajustes recomiendan para lograr reflejos más suaves?</p><div class="c-post-actions"><button data-campus-action="like">♡ Me gusta</button><button data-campus-action="comment">◌ Comentar</button></div></article></div>`;
  }
  function messages(author) {
    const names=['Mariana López','Equipo Arquinovatos','Diego García'];
    return `${heading(author?'ESTUDIO DE AUTOR':'COMUNIDAD','Mensajes','Tus conversaciones en un solo lugar.')}
      <div class="c-messenger"><aside><h2>Conversaciones</h2><input class="c-search" placeholder="Buscar conversación" aria-label="Buscar conversación" data-campus-search="contacts">${names.map(name=>`<button class="c-contact ${name===state.message?'is-active':''}" data-campus-contact="${name}" data-search-item="${name.toLowerCase()}"><span>${name.split(' ').map(s=>s[0]).join('')}</span><div><strong>${name}</strong><small>Conversación de ejemplo</small></div></button>`).join('')}</aside>
      <section class="c-conversation"><div class="c-conversation-top"><strong>${safe(state.message)}</strong><small>Conversación de ejemplo</small></div><div class="c-conversation-body"><div class="c-bubble">Hola, ¿me puedes ayudar con la clase de iluminación?<small>10:24</small></div><div class="c-bubble mine">Claro, revisemos tu proyecto.<small>10:28</small></div>${state.conversation.map(message=>`<div class="c-bubble mine">${safe(message)}<small>Ahora</small></div>`).join('')}</div><form class="c-compose" data-campus-form="message"><input name="message" placeholder="Escribe un mensaje" aria-label="Escribe un mensaje" required><button class="c-btn lime" type="submit">Enviar →</button></form></section></div>`;
  }
  function mapPage(author) {
    return heading(author ? 'ESTUDIO DE AUTOR' : 'COMUNIDAD', 'Mapa de alumnos') + window.StudentAtlas.render('campus');
  }
  function benefits() {
    return `${heading('MI CUENTA','Mis beneficios','Recursos disponibles para tu aprendizaje.')}
      <div class="c-cards"><article class="c-panel c-benefit"><span>✦</span><small>PARA ALUMNOS</small><h2>Recursos para tus proyectos</h2><p>Explora las bibliotecas incluidas con tus compras.</p>${link('Ver bibliotecas →','/campus/bibliotecas','outline')}</article>
      <article class="c-panel c-benefit"><span>◇</span><small>COMUNIDAD</small><h2>Comparte tu avance</h2><p>Encuentra inspiración y recibe comentarios.</p>${link('Ir a comunidad →','/campus/comunidad','outline')}</article></div>`;
  }
  function purchases() {
    return `${heading('MI CUENTA','Mis compras','Tus cursos, bibliotecas y comprobantes.',link('Explorar tienda ↗','/catalogo','quiet'))}
      <div class="c-list c-panel">${['combo-d5','biblioteca-twinmotion','pbr-studio'].map(slug=>{const p=catalog.find(x=>x.slug===slug);return `<div class="c-row"><img class="c-row-image" src="${p.image}" alt=""><span class="c-row-text"><strong>${p.title}</strong><small>Compra de ejemplo · Acceso disponible</small></span><a class="c-text-link" href="#${slug==='pbr-studio'?'/campus/pbr':'/campus/cursos'}">Abrir →</a><button class="c-text-link" data-campus-action="sample">Comprobante</button></div>`;}).join('')}</div>`;
  }
  function profile() {
    return `${heading('MI CUENTA','Mi perfil','Personaliza la información que ves en el campus.')}
      <form class="c-panel c-form" data-campus-form="profile"><div class="c-profile-head"><div class="c-avatar-large">EC</div><div><strong>Foto de perfil</strong><p>Tu imagen en la comunidad.</p><label class="c-file-button">Cambiar foto<input type="file" accept="image/*"></label></div></div><div class="c-two-fields">${field('Nombre','<input name="name" value="Eduardo" required>')}${field('Apellido','<input value="Cardona">')}</div>${field('Correo electrónico','<input type="email" value="ejemplo@correo.com" readonly>')}${field('Acerca de ti','<textarea rows="4" placeholder="Cuéntanos sobre ti"></textarea>')}<div class="c-actions">${btn('Guardar cambios','type="submit"','lime')}${link('Seguridad de mi cuenta','/campus/seguridad','quiet')}</div></form>`;
  }
  function security(author) {
    if(author) return `${heading('PLATAFORMA','Actividad de cuentas','Consulta eventos y accesos de ejemplo.')}
      <div class="c-stats"><div><small>Eventos recientes</small><strong>12</strong></div><div><small>Revisiones pendientes</small><strong>2</strong></div><div><small>Estado</small><strong>Activo</strong></div></div><div class="c-panel c-section"><h2>Actividad reciente</h2>${row('Inicio de sesión','Hoy · Navegador de ejemplo',badge('Correcto','success'),'♢')}${row('Acceso actualizado','Ayer · Alumno de ejemplo',badge('Registrado'),'◌')}${btn('Ver detalles','data-campus-action="sample"','quiet')}</div>`;
    return `${heading('MI CUENTA','Seguridad de mi cuenta','Configura cómo accedes a tu cuenta.')}
      <div class="c-settings"><div class="c-panel"><div class="c-inline"><div><h2>Entrar con huella o PIN</h2><p>Usa una passkey para acceder de forma sencilla.</p></div>${badge('Disponible')}</div>${btn('Crear passkey','data-campus-action="sample"','outline')}</div>
      <div class="c-panel"><div class="c-inline"><div><h2>Verificación en dos pasos</h2><p>Protege tu acceso con una aplicación de autenticación.</p></div>${badge('Sin activar')}</div>${btn('Configurar','data-campus-action="sample"','outline')}</div>
      <div class="c-panel"><div class="c-inline"><div><h2>Navegadores vinculados</h2><p>Administra los navegadores de tu cuenta.</p></div><span>1 de 3</span></div>${row('Este navegador','Dispositivo de ejemplo',badge('Actual','success'),'▣')}</div></div>`;
  }
  function teaching() {
    return `${heading('ENSEÑAR','Mi docencia','Un espacio para acompañar a tus alumnos.')}
      <div class="c-cards"><div class="c-panel"><h2>Mis clases</h2><p>Organiza el contenido de tus cursos.</p>${link('Ver clases →','/estudio/clases','outline')}</div><div class="c-panel"><h2>Entregas por revisar</h2><p>Consulta los proyectos que necesitan retroalimentación.</p>${link('Ver revisiones →','/estudio/revisiones','outline')}</div><div class="c-panel"><h2>Mis cupones</h2><p>Consulta descuentos de ejemplo.</p>${link('Ver cupones →','/estudio/cupones','outline')}</div></div>`;
  }
  function student(path) {
    if(path==='/campus') return home();
    if(path==='/campus/cursos') return myCourses();
    if(path.startsWith('/campus/clase') || path.startsWith('/campus/curso/')) return classroom();
    if(path==='/campus/bibliotecas' || path==='/campus/recursos') return libraries();
    if(path.startsWith('/campus/biblioteca/')) return libraryDetail(path);
    if(path==='/campus/pbr') return pbr();
    if(path.startsWith('/campus/entregas')) return deliveries(path);
    if(path==='/campus/opiniones') return opinions(false);
    if(path==='/campus/comunidad') return community(false);
    if(path==='/campus/mensajes') return messages(false);
    if(path==='/campus/mapa') return mapPage(false);
    if(path==='/campus/beneficios') return benefits();
    if(path==='/campus/compras') return purchases();
    if(path==='/campus/cuenta') return profile();
    if(path==='/campus/seguridad') return security(false);
    if(path.startsWith('/campus/docencia')) return teaching();
    return `${heading('CAMPUS','Página no encontrada','Elige una sección del menú para continuar.')}${link('Volver al inicio','/campus','outline')}`;
  }
  function authorHome() {
    return `${heading('ESTUDIO DE AUTOR','Gestionar Arquinovatos','Todo lo que necesitas para acompañar a tus alumnos.',link('+ Nueva clase','/estudio/clases/editor','lime'))}
      <div class="c-stats"><div><small>ALUMNOS</small><strong>128</strong><span>Con acceso a un curso</span></div><div><small>ENTREGAS</small><strong>3</strong><span>Pendientes de revisión</span></div><div><small>PRODUCTOS</small><strong>14</strong><span>En tu catálogo</span></div></div>
      <div class="c-home-grid">${section('Últimas entregas',`<div class="c-list">${row('Proyecto de iluminación','Mariana López · D5 Render',link('Revisar →','/estudio/revisiones/detalle','quiet'),'□')}${row('Materiales exteriores','Diego García · Twinmotion',badge('Pendiente'))}</div>`,'<a class="c-text-link" href="#/estudio/revisiones">Ver todas →</a>')}
      ${section('Accesos rápidos',`<div class="c-quick"><a href="#/estudio/clases">▤ <strong>Organizar clases</strong><span>›</span></a><a href="#/estudio/bibliotecas">▦ <strong>Productos y recursos</strong><span>›</span></a><a href="#/estudio/alumnos">◌ <strong>Alumnos y accesos</strong><span>›</span></a><a href="#/estudio/ventas">▣ <strong>Ventas</strong><span>›</span></a></div>`)}</div>
      ${section('Tus cursos',`<div class="c-list">${courseRows(true)}</div>`,'<a class="c-text-link" href="#/estudio/clases">Gestionar clases →</a>')}`;
  }
  function authorClasses(path) {
    if(path.endsWith('/editor')) return `<a class="c-back" href="#/estudio/clases">← Todos los cursos</a>${heading('CLASES','Editor de clase','Organiza el contenido y los recursos de tu curso.')}
      <div class="c-editor"><aside class="c-panel c-editor-outline"><div class="c-inline"><h2>${safe(state.course)}</h2>${badge('Curso')}</div><input class="c-search" placeholder="Buscar clase" aria-label="Buscar clase"><details open><summary>Ambientación</summary>${['Introducción','Materiales','Iluminación interior','Cámaras y composición'].map(name=>`<button class="c-editor-item ${state.classDraft===name?'is-active':''}" data-campus-edit-class="${name}">▶　${name}<small>Publicada</small></button>`).join('')}</details><button class="c-text-link" data-campus-action="new-class">+ Añadir clase</button><button class="c-text-link" data-campus-action="new-module">+ Nuevo módulo</button></aside>
      <form class="c-panel c-form" data-campus-form="class"><div class="c-inline"><h2>Editar clase</h2>${badge('Borrador de ejemplo')}</div>
      ${field('Título',`<input name="title" value="${safe(state.classDraft)}" required>`)}${field('Módulo','<input name="module" value="Ambientación">')}
      ${field('Contenido','<textarea name="content" rows="4" placeholder="Descripción de la clase"></textarea>')}
      <div class="c-media-fields"><h3>Archivos de la clase</h3><p>Selecciona video, audio, subtítulos y recursos antes de guardar.</p>
      <div class="c-two-fields">${field('Video','<input type="file" name="video" accept="video/*">')}${field('Audio alternativo','<input type="file" name="audio" accept="audio/*">')}${field('Subtítulos SRT','<input type="file" name="subtitles" accept=".srt,.vtt">')}${field('Recursos','<input type="file" name="resources" multiple>')}</div></div>
      <label class="c-check"><input type="checkbox" checked> Habilitar entrega de renders en esta clase</label><label class="c-check"><input type="checkbox"> Obligatoria antes de avanzar</label>
      <div class="c-actions">${btn('Guardar borrador','type="submit" name="action" value="draft"','outline')}${btn('Guardar y publicar','type="submit" name="action" value="publish"','lime')}${link('Vista de alumno ↗','/campus/clase','quiet')}</div></form></div>`;
    return `${heading('CONTENIDO','Clases','Elige un curso para organizar sus módulos y clases.',link('+ Nueva clase','/estudio/clases/editor','lime'))}
      <div class="c-list c-panel">${courses.map(course=>`<a href="#/estudio/clases/editor" class="c-row c-row-link" data-edit-course="${course.name}"><img class="c-row-image" src="${course.image}" alt=""><span class="c-row-text"><strong>Curso ${course.name}</strong><small>Organizar módulos y clases</small></span><span>Editar →</span></a>`).join('')}</div>`;
  }
  function reviews(path) {
    if(path.endsWith('/detalle')) return `<a class="c-back" href="#/estudio/revisiones">← Todas las revisiones</a>${heading('REVISIÓN DE ENTREGA','Proyecto de iluminación','Mariana López · Curso D5 Render',badge(state.reviewStatus))}
      <div class="c-split"><div class="c-panel"><img class="c-review-image" src="assets/exterior.webp" alt="Render de ejemplo"><p class="c-help">Imagen 1 de 2 · Selecciona un área para comentar.</p><div class="c-actions">${btn('① Añadir anotación','data-campus-action="annotation"','outline')}${btn('Ver otra imagen','data-campus-action="sample"','quiet')}</div></div>
      <form class="c-panel c-form" data-campus-form="review"><h2>Retroalimentación</h2><p>Comparte observaciones claras sobre la entrega.</p>${field('Comentario para el alumno','<textarea rows="6" required placeholder="Escribe tus comentarios"></textarea>')}
      <div class="c-actions">${btn('Solicitar nueva versión','type="submit" name="result" value="revision"','outline')}${btn('Aprobar entrega','type="submit" name="result" value="approved"','lime')}</div></form></div>`;
    return `${heading('CONTENIDO','Revisiones','Revisa los proyectos y envía retroalimentación.')}
      <div class="c-toolbar">${['Pendientes','Revisadas','Todas'].map((t,i)=>`<button class="c-tab ${i===0?'is-active':''}" data-campus-filter="${t}">${t}</button>`).join('')}<span></span><input class="c-search" placeholder="Buscar una entrega" data-campus-search="reviews" aria-label="Buscar una entrega"></div>
      <div class="c-list c-panel"><a href="#/estudio/revisiones/detalle" class="c-row c-row-link" data-search-item="mariana iluminación d5"><img class="c-row-image" src="assets/exterior.webp" alt=""><span class="c-row-text"><strong>Proyecto de iluminación</strong><small>Mariana López · D5 Render · Versión 1</small></span>${badge(state.reviewStatus)}<span>Revisar →</span></a>
      ${row('Materiales exteriores','Diego García · Twinmotion · Versión 2',link('Revisar →','/estudio/revisiones/detalle','quiet'))}
      ${row('Render final','Ana Torres · D5 Render · Versión 1',link('Revisar →','/estudio/revisiones/detalle','quiet'))}</div>`;
  }
  function authorProducts(path) {
    const isLibrary=path==='/estudio/bibliotecas';
    const list=catalog.filter(p=>isLibrary?p.kind==='library':true).slice(0,isLibrary?4:8);
    return `${heading('CONTENIDO',isLibrary?'Productos y recursos':'Productos',isLibrary?'Organiza las bibliotecas y su contenido.':'Administra el catálogo visible para los alumnos.',btn(isLibrary?'+ Nueva biblioteca':'+ Nuevo producto','data-campus-action="product"','lime'))}
      <div class="c-toolbar"><button class="c-tab is-active">Todos</button><button class="c-tab" data-campus-filter="Publicados">Publicados</button><button class="c-tab" data-campus-filter="Borradores">Borradores</button><span></span><input class="c-search" placeholder="Buscar productos" data-campus-search="products" aria-label="Buscar productos"></div>
      <div class="c-list c-panel">${list.map(p=>`<div class="c-row" data-search-item="${safe(p.title.toLowerCase())}"><img class="c-row-image" src="${p.image}" alt=""><span class="c-row-text"><strong>${safe(p.title)}</strong><small>${safe(p.kind==='library'?'Biblioteca':p.kind==='course'?'Curso':'Combo')} · ${safe(p.status)}</small></span>${badge('Publicado','success')}<button class="c-text-link" data-campus-action="product">Gestionar →</button></div>`).join('')}</div>
      ${isLibrary?'<p class="c-help">Los archivos seleccionados se publican junto con los cambios de la biblioteca.</p>':''}`;
  }
  function files() {
    return `${heading('CONTENIDO','Archivos','Organiza los recursos de tus cursos y bibliotecas.',btn('+ Nueva carpeta','data-campus-action="folder"','lime'))}
      <div class="c-toolbar"><button class="c-tab is-active">Mis archivos</button><button class="c-tab" data-campus-filter="Recientes">Recientes</button><span></span><input class="c-search" placeholder="Buscar archivos" data-campus-search="files" aria-label="Buscar archivos"></div>
      <div class="c-folder-grid">${[['Cursos','24 archivos'],['Bibliotecas','18 archivos'],['Entregas','8 archivos'],['Recursos de clase','12 archivos']].map(([title,detail])=>`<button class="c-folder" data-campus-action="folder-open" data-search-item="${title.toLowerCase()}"><span>▰</span><strong>${title}</strong><small>${detail}</small><b>↗</b></button>`).join('')}</div>
      ${section('Archivos recientes',`<div class="c-list">${row('Materiales de la clase','PDF · Hace 2 días',btn('Abrir','data-campus-action="sample"','quiet'),'▤')}${row('Escena interior','Archivo de ejemplo',btn('Abrir','data-campus-action="sample"','quiet'),'▥')}</div>`)}`;
  }
  function people(authors) {
    const title=authors?'Autores':'Alumnos y accesos';
    const list=authors?[['Ana Torres','Docente · D5 Render'],['Diego García','Docente · Twinmotion']]:[['Mariana López','D5 Render · Acceso activo'],['Diego García','Twinmotion · Acceso activo'],['Ana Torres','D5 Render · Acceso activo']];
    return `${heading('PERSONAS',title,authors?'Administra la docencia y sus permisos.':'Consulta alumnos y gestiona sus accesos.',btn(authors?'+ Añadir autor':'+ Dar acceso','data-campus-action="person"','lime'))}
      <div class="c-toolbar"><button class="c-tab is-active">Todos</button><button class="c-tab" data-campus-filter="Activos">Activos</button><span></span><input class="c-search" placeholder="Buscar por nombre o correo" data-campus-search="people" aria-label="Buscar por nombre o correo"></div>
      <div class="c-list c-panel">${list.map(([name,detail])=>`<div class="c-row" data-search-item="${name.toLowerCase()}"><span class="c-initials">${name.split(' ').map(x=>x[0]).join('')}</span><span class="c-row-text"><strong>${name}</strong><small>${detail}</small></span>${badge('Activo','success')}${btn('Ver perfil','data-campus-action="person"','quiet')}</div>`).join('')}</div>`;
  }
  function sales() {
    return `${heading('COMERCIAL','Ventas y referidos','Consulta ventas y accesos de ejemplo.')}
      <div class="c-stats"><div><small>VENTAS</small><strong>24</strong><span>Últimos 30 días</span></div><div><small>INGRESOS</small><strong>MXN 48,950</strong><span>Ejemplo</span></div><div><small>REFERIDOS</small><strong>6</strong><span>Compras de ejemplo</span></div></div>
      ${section('Ventas recientes',`<div class="c-list">${row('Combo D5 Render','Mariana López · Hoy',badge('Aprobada','success'),'▣')}${row('Curso Twinmotion','Diego García · Ayer',badge('Aprobada','success'),'▣')}${row('PBR Studio','Ana Torres · 24 nov',badge('Aprobada','success'),'▣')}</div>`,btn('Exportar','data-campus-action="sample"','quiet'))}`;
  }
  function coupons(path) {
    if(path.endsWith('/nuevo')) return `<a class="c-back" href="#/estudio/cupones">← Cupones</a>${heading('COMERCIAL','Nuevo cupón','Configura un descuento de ejemplo.')}
      <form class="c-panel c-form" data-campus-form="coupon"><div class="c-two-fields">${field('Código','<input name="code" placeholder="ARQUI2026" required>')}${field('Nombre interno','<input name="name" placeholder="Campaña de ejemplo" required>')}</div><div class="c-two-fields">${field('Tipo de descuento','<select name="kind"><option>Porcentaje</option><option>Importe fijo</option></select>')}${field('Valor','<input name="amount" type="number" min="1" max="100" placeholder="20" required>')}</div><div class="c-two-fields">${field('Usos totales','<input type="number" min="1" placeholder="Sin límite">')}${field('Caduca','<input type="date">')}</div><fieldset class="c-fieldset"><legend>Productos incluidos</legend><label class="c-check"><input type="checkbox" checked> Combo D5 Render</label><label class="c-check"><input type="checkbox"> Curso Twinmotion</label><label class="c-check"><input type="checkbox"> PBR Studio</label></fieldset><div class="c-actions">${btn('Crear cupón','type="submit"','lime')}${link('Cancelar','/estudio/cupones','quiet')}</div></form>`;
    return `${heading('COMERCIAL','Cupones','Crea y administra descuentos de ejemplo.',link('+ Nuevo cupón','/estudio/cupones/nuevo','lime'))}
      <div class="c-list c-panel">${state.coupons.map(code=>row(safe(code),'Cupón creado en esta maqueta',badge('Activo','success'),'◇')).join('')}${row('BIENVENIDA','20% · Todos los cursos',badge('Activo','success'),'◇')}${row('ARQUINOVATOS','15% · Productos seleccionados',badge('Activo','success'),'◇')}</div>`;
  }
  function statistics() {
    return `${heading('COMERCIAL','Visitas y conversión','Resumen visual con datos de ejemplo.')}
      <div class="c-stats"><div><small>VISITAS</small><strong>2,480</strong><span>Últimos 30 días</span></div><div><small>COMPRAS</small><strong>24</strong><span>Últimos 30 días</span></div><div><small>CONVERSIÓN</small><strong>0.97%</strong><span>Datos de ejemplo</span></div></div>
      <div class="c-split c-section"><div class="c-panel"><h2>Visitas a productos</h2><p>Actividad durante el último mes.</p><div class="c-chart">${[30,45,38,63,52,71,58,82,73,95,78,100].map(n=>`<span style="height:${n}%"></span>`).join('')}</div><div class="c-inline c-help"><span>Inicio del periodo</span><span>Hoy</span></div></div><div class="c-panel"><h2>Productos más vistos</h2>${row('Combo D5 Render','1,024 visitas',badge('1'),'▤')}${row('Curso Twinmotion','780 visitas',badge('2'),'▤')}${row('PBR Studio','676 visitas',badge('3'),'▤')}</div></div>`;
  }
  function marketing() {
    return `${heading('COMERCIAL','Remarketing','Consulta intereses, ofertas y seguimiento de ejemplo.')}
      <div class="c-toolbar"><button class="c-tab is-active">Todos los intereses</button><button class="c-tab" data-campus-filter="Pendientes">Pendientes</button><span></span><input class="c-search" placeholder="Buscar producto o contacto" aria-label="Buscar producto o contacto" data-campus-search="marketing"></div>
      <div class="c-list c-panel">${row('Interés en Combo D5','Contacto de ejemplo · Hace 1 día',btn('Ver seguimiento','data-campus-action="marketing"','quiet'),'↗')}${row('Interés en PBR Studio','Contacto de ejemplo · Hace 3 días',btn('Ver seguimiento','data-campus-action="marketing"','quiet'),'↗')}</div>`;
  }
  function assistant() {
    return `${heading('PLATAFORMA','Asistente','Revisa cómo se presenta el asistente a los alumnos.')}
      <div class="c-split"><div class="c-panel"><div class="c-inline"><div><h2>Asistente de Arquinovatos</h2><p>Ayuda con la navegación y dudas sobre el contenido.</p></div>${badge('Vista de ejemplo')}</div>${field('Mensaje de bienvenida','<textarea rows="4">Hola, ¿en qué puedo ayudarte?</textarea>')}<div class="c-actions">${btn('Guardar cambios','data-campus-action="save"','lime')}${btn('Probar asistente','data-campus-action="assistant"','outline')}</div></div><div class="c-panel"><h2>Vista previa</h2><div class="c-bubble">Hola, ¿en qué puedo ayudarte?<small>Asistente</small></div><div class="c-bubble mine">Quiero encontrar mis clases.<small>Alumno</small></div><div class="c-bubble">Puedes abrir “Mis cursos” desde el menú.<small>Asistente</small></div></div></div>`;
  }
  function migration() {
    return `${heading('PLATAFORMA','Migración de compras','Revisa el flujo para registrar compras anteriores.')}
      <div class="c-split"><div class="c-panel"><h2>Importar ventas anteriores</h2><p>Selecciona un archivo para revisar su contenido antes de continuar.</p><form class="c-form" data-campus-form="migration">${field('Archivo de ventas','<input type="file" accept=".csv">')}${btn('Revisar archivo','type="submit"','outline')}</form></div><div class="c-panel"><h2>Historial</h2><div class="c-empty">Las importaciones aparecerán aquí.</div></div></div>`;
  }
  function author(path) {
    if(path==='/estudio') return authorHome();
    if(path.startsWith('/estudio/clases')) return authorClasses(path);
    if(path.startsWith('/estudio/revisiones')) return reviews(path);
    if(path==='/estudio/productos'||path==='/estudio/bibliotecas') return authorProducts(path);
    if(path==='/estudio/archivos') return files();
    if(path==='/estudio/alumnos') return people(false);
    if(path==='/estudio/autores') return people(true);
    if(path==='/estudio/mensajes') return messages(true);
    if(path==='/estudio/comunidad') return community(true);
    if(path==='/estudio/mapa') return mapPage(true);
    if(path==='/estudio/ventas') return sales();
    if(path.startsWith('/estudio/cupones')) return coupons(path);
    if(path==='/estudio/opiniones') return opinions(true);
    if(path==='/estudio/estadisticas') return statistics();
    if(path==='/estudio/marketing') return marketing();
    if(path==='/estudio/asistente') return assistant();
    if(path==='/estudio/seguridad') return security(true);
    if(path==='/estudio/migracion') return migration();
    return `${heading('ESTUDIO','Página no encontrada','Elige una sección del menú.')}${link('Volver al resumen','/estudio','outline')}`;
  }
  function modal(title, body) {
    document.getElementById('campus-modal')?.remove();
    const container=document.createElement('div');
    container.id='campus-modal';
    container.className='c-modal-backdrop';
    container.innerHTML=`<div class="c-modal" role="dialog" aria-modal="true" aria-labelledby="c-modal-title"><div class="c-inline"><h2 id="c-modal-title">${title}</h2><button class="c-icon-button" data-campus-action="close-modal" aria-label="Cerrar">×</button></div>${body}</div>`;
    document.body.append(container);
    container.querySelector('input,textarea,button')?.focus();
  }
  function openAction(name) {
    const actions={
      post:['Crear publicación','post','Comparte una pregunta o un avance con la comunidad.','¿Qué te gustaría compartir?','Publicar'],
      comment:['Añadir comentario','comment','Escribe tu respuesta.','Tu comentario','Comentar'],
      opinion:['Tu opinión','opinion','Comparte cómo fue tu experiencia con el curso.','Escribe tu opinión','Guardar opinión'],
      annotation:['Añadir anotación','annotation','Describe la observación para el alumno.','Escribe una observación','Añadir'],
      person:['Datos de acceso','person','Consulta o añade un acceso de ejemplo.','Nombre o correo','Guardar'],
      product:['Gestionar producto','product','Edita el nombre del producto de ejemplo.','Nombre del producto','Guardar'],
      folder:['Nueva carpeta','folder','Organiza tus recursos en una carpeta de ejemplo.','Nombre de la carpeta','Crear carpeta'],
      'new-module':['Nuevo módulo','module','Agrupa las clases de tu curso.','Nombre del módulo','Crear módulo']
    };
    if(actions[name]){
      const [title,form,description,placeholder,label]=actions[name];
      modal(title,`<p>${description}</p><form class="c-form" data-campus-form="${form}">${field(placeholder,`<input name="value" placeholder="${placeholder}" required>`)}<div class="c-actions">${btn(label,'type="submit"','lime')}${btn('Cancelar','type="button" data-campus-action="close-modal"','quiet')}</div></form>`);
      return;
    }
    if(name==='assistant') modal('Asistente',`<p>Hola, ¿en qué puedo ayudarte?</p><div class="c-bubble mine">¿Dónde encuentro mis cursos?</div><div class="c-bubble">Puedes abrir “Mis cursos” en el menú del campus.</div>${link('Ir a mis cursos','/campus/cursos','lime')}`);
    else if(name==='marketing') modal('Seguimiento',`<p>Interés en Combo D5 · Contacto de ejemplo</p><div class="c-list">${row('Seguimiento actual','Primer contacto pendiente',badge('Pendiente'),'↗')}${row('Oferta personal','Descuento de ejemplo',badge('Borrador'),'◇')}</div>`);
    else if(name==='folder-open') modal('Archivos de la carpeta',`<div class="c-list">${row('Recurso de clase','Archivo de ejemplo',badge('Disponible'),'▤')}${row('Imagen de proyecto','Archivo de ejemplo',badge('Disponible'),'▥')}</div>`);
  }
  function syncMenu({restoreFocus = false} = {}) {
    const sidebar=document.getElementById('campus-navigation');
    const trigger=document.querySelector('.c-menu');
    if(!sidebar) return;
    const expanded=mobileQuery.matches && state.menu;
    sidebar.classList.toggle('is-open',expanded);
    sidebar.inert=mobileQuery.matches && !expanded;
    if(sidebar.inert) sidebar.setAttribute('aria-hidden','true');
    else sidebar.removeAttribute('aria-hidden');
    trigger?.setAttribute('aria-expanded',String(expanded));
    let scrim=document.querySelector('.c-scrim');
    if(expanded && !scrim){
      scrim=document.createElement('button');
      scrim.className='c-scrim';
      scrim.dataset.campusAction='menu';
      scrim.setAttribute('aria-label','Cerrar menú');
      sidebar.after(scrim);
    } else if(!expanded) scrim?.remove();
    if(expanded) sidebar.querySelector('.c-close')?.focus();
    else if(restoreFocus && mobileQuery.matches) trigger?.focus();
  }
  mobileQuery.addEventListener('change',()=>{state.menu=false;syncMenu();});
  function handleClick(event) {
    const anchor=event.target.closest('a[href^="#"]');
    if(anchor && currentPath()==='/estudio/clases/editor' && state.classDirty && anchor.getAttribute('href')!=='#/estudio/clases/editor'){
      if(!window.confirm('Tienes cambios o archivos seleccionados sin guardar. ¿Quieres salir de esta clase?')) {event.preventDefault();return true;}
      state.classDirty=false;
      state.classFilesSelected=false;
    }
    if(anchor?.dataset.openCourse) state.course=anchor.dataset.openCourse;
    if(anchor?.dataset.editCourse) state.course=anchor.dataset.editCourse;
    if(anchor && state.menu){state.menu=false;syncMenu();}
    const button=event.target.closest('button');
    if(!button) return false;
    const action=button.dataset.campusAction;
    if(button.dataset.campusLesson){state.lesson=button.dataset.campusLesson;state.lessonTab='Clase';refresh();return true;}
    if(button.dataset.campusTab){state.lessonTab=button.dataset.campusTab;refresh();return true;}
    if(button.dataset.campusLibrary){
      state.library=button.dataset.campusLibrary;
      const toolbar=button.closest('.c-toolbar');
      toolbar.querySelectorAll('.c-tab').forEach(tab=>tab.classList.toggle('is-active',tab===button));
      const showFavorites=state.library==='Favoritos';
      document.querySelectorAll('.c-resource').forEach(item=>{item.hidden=showFavorites;});
      toast(showFavorites?'Todavía no hay favoritos.':'Categoría seleccionada');
      return true;
    }
    if(button.dataset.campusContact){state.message=button.dataset.campusContact;state.conversation=[];refresh();return true;}
    if(button.dataset.campusEditClass){
      if(state.classDirty && !window.confirm('Tienes cambios o archivos seleccionados sin guardar. ¿Quieres cambiar de clase?'))return true;
      state.classDraft=button.dataset.campusEditClass;state.classDirty=false;state.classFilesSelected=false;refresh();return true;
    }
    if(button.dataset.campusFilter){
      const toolbar=button.closest('.c-toolbar');
      toolbar?.querySelectorAll('.c-tab').forEach(tab=>tab.classList.toggle('is-active',tab===button));
      state.currentFilter=button.dataset.campusFilter;
      toast('Filtro de ejemplo: '+state.currentFilter);
      return true;
    }
    if(!action) return false;
    if(action==='menu'){state.menu=!state.menu;syncMenu({restoreFocus:!state.menu});}
    else if(action==='theme') toggleTheme(button);
    else if(action==='close-modal') document.getElementById('campus-modal')?.remove();
    else if(action==='sample') toast('Vista de ejemplo en la maqueta');
    else if(action==='play') toast('El reproductor es una vista de ejemplo');
    else if(action==='complete'){state.completed=!state.completed;refresh();toast(state.completed?'Clase marcada como completada':'Clase marcada como pendiente');}
    else if(action==='like'){button.textContent=button.textContent.includes('♥')?'♡ Me gusta':'♥ Me gusta';}
    else if(action==='save') toast('Cambios guardados en esta vista de ejemplo');
    else if(action==='new-class'){
      if(state.classDirty && !window.confirm('Tienes cambios o archivos seleccionados sin guardar. ¿Quieres crear otra clase?'))return true;
      state.classDraft='Nueva clase';state.classDirty=false;state.classFilesSelected=false;refresh();
    } else openAction(action);
    return true;
  }
  function handleInput(event) {
    if(event.target.dataset.campusSearch !== undefined){
      const query=event.target.value.toLocaleLowerCase().trim();
      document.querySelectorAll('[data-search-item]').forEach(item=>{item.hidden=!item.dataset.searchItem.includes(query);});
    }
    if(event.target.closest('[data-campus-form="class"]')) state.classDirty=true;
  }
  function handleChange(event) {
    if(event.target.closest('[data-campus-form="class"]')){
      state.classDirty=true;
      if(event.target.type==='file') state.classFilesSelected=true;
    }
  }
  function handleSubmit(event) {
    const type=event.target.dataset.campusForm;
    if(!type) return false;
    event.preventDefault();
    const data=new FormData(event.target);
    if(type==='delivery'){
      const selected=event.target.querySelector('input[type="file"]');
      if(!selected?.files.length){toast('Selecciona al menos un render para continuar');return true;}
      if(selected.files.length>8){toast('Puedes seleccionar hasta ocho imágenes');return true;}
      state.deliveries.unshift(String(data.get('title')||'Nueva entrega'));go('/campus/entregas');toast('Entrega simulada enviada');
    } else if(type==='message'){
      state.conversation.push(String(data.get('message')||''));refresh();
    } else if(type==='coupon'){
      state.coupons.unshift(String(data.get('code')||'').toUpperCase());go('/estudio/cupones');toast('Cupón de ejemplo creado');
    } else if(type==='class'){
      state.classDraft=String(data.get('title')||'Nueva clase');state.classDirty=false;state.classFilesSelected=false;
      toast('Clase guardada en la maqueta');
    } else if(type==='review'){
      state.reviewStatus=event.submitter?.value==='approved'?'Aprobada':'Nueva versión solicitada';go('/estudio/revisiones');toast('Revisión simulada guardada');
    } else if(type==='post'){
      state.posts.unshift(String(data.get('value')||''));document.getElementById('campus-modal')?.remove();refresh();toast('Publicación de ejemplo creada');
    } else if(['comment','opinion','annotation','person','product','folder','module'].includes(type)){
      document.getElementById('campus-modal')?.remove();toast('Cambios guardados en esta vista de ejemplo');
    } else if(type==='migration'){
      toast('Revisión simulada. No se importaron archivos');
    } else toast('Cambios guardados en esta vista de ejemplo');
    return true;
  }
  function onNavigate() {
    state.menu=false;
    document.getElementById('campus-modal')?.remove();
  }
  function canNavigate(previous, next) {
    if(previous==='/estudio/clases/editor' && next!==previous && state.classDirty){
      if(!window.confirm('Tienes cambios o archivos seleccionados sin guardar. ¿Quieres salir de esta clase?')) return false;
      state.classDirty=false;
      state.classFilesSelected=false;
    }
    return true;
  }
  function handleKeydown(event) {
    if(event.key==='Escape' && document.getElementById('campus-modal')) {
      document.getElementById('campus-modal').remove();
    } else if(event.key==='Escape' && state.menu) {
      state.menu=false;
      syncMenu({restoreFocus:true});
    }
  }
  window.addEventListener('beforeunload',event=>{
    if(currentPath()==='/estudio/clases/editor' && state.classDirty){event.preventDefault();event.returnValue='';}
  });
  return {render:path=>shell(path,path.startsWith('/estudio')?author(path):student(path)),handleClick,handleInput,handleChange,handleSubmit,handleKeydown,canNavigate,onNavigate};
};
