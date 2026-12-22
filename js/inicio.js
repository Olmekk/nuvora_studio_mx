/* Carrusel, colecciones, llavero NFC, nombres en 3D, catálogo, cotizador y enlaces de WhatsApp */
(() => {
  const $ = (s) => document.querySelector(s);

  // En la página publicada, la dirección queda como /inicio en lugar de /inicio.html
  const local = /^(localhost|127\.|192\.168\.|10\.)/.test(location.hostname);
  if (!local && location.pathname.endsWith('/inicio.html')) {
    history.replaceState(null, '', location.pathname.slice(0, -5) + location.search + location.hash);
  }
  const enlace = (texto) => `https://wa.me/${NUVORA.whatsapp}?text=${encodeURIComponent(texto)}`;
  const abrir = (texto) => window.open(enlace(texto), '_blank', 'noopener');

  document.querySelectorAll('[data-whatsapp]').forEach((a) => {
    a.href = enlace(a.dataset.whatsapp);
    a.target = '_blank';
    a.rel = 'noopener';
  });
  document.querySelectorAll('[data-instagram]').forEach((a) => { a.href = NUVORA.instagram; });

  // Menú en celular
  const boton = $('#boton-menu'), menu = $('#menu');
  const alternar = (abierto) => { menu.classList.toggle('abierto', abierto); boton.setAttribute('aria-expanded', abierto); };
  boton.addEventListener('click', () => alternar(!menu.classList.contains('abierto')));
  menu.addEventListener('click', (e) => e.target.closest('a') && alternar(false));
  document.addEventListener('keydown', (e) => e.key === 'Escape' && alternar(false));

  // Fecha de hoy
  const hoy = new Date();
  const dos = (n) => String(n).padStart(2, '0');
  const mesDia = `${dos(hoy.getMonth() + 1)}-${dos(hoy.getDate())}`;
  const fecha = `${hoy.getFullYear()}-${mesDia}`;

  // Anuncios vencidos
  document.querySelectorAll('.anuncio[data-hasta]').forEach((a) => { if (fecha > a.dataset.hasta) a.remove(); });

  // Temporada
  const activa = NUVORA.temporadas.find(({ desde, hasta }) => desde && hasta && (desde <= hasta
    ? mesDia >= desde && mesDia <= hasta
    : mesDia >= desde || mesDia <= hasta)) || NUVORA.temporadas.at(-1);
  const nombre = $('#nombre');
  const estado = { temporada: activa, texto: '', color: NUVORA.colores[0] };
  const avisar = () => document.dispatchEvent(new CustomEvent('nuvora:nombre', { detail: estado }));
  window.nuvoraEstado = estado;

  const limpiar = (t) => t.toLocaleUpperCase('es-MX').replace(/[^A-ZÑÁÉÍÓÚÜ0-9&! ]/g, '').slice(0, 10);

  const nombres = typeof NOMBRES === 'undefined' ? ['NUVORA'] : NOMBRES;

  // Saca los nombres de una baraja: no se repite ninguno hasta que salgan todos
  function nombreAlAzar() {
    let baraja = [], ultimo = '';
    try { ({ baraja = [], ultimo = '' } = JSON.parse(localStorage.getItem('nuvora-nombres')) || {}); } catch { /* sin memoria: igual sale al azar */ }
    baraja = Array.isArray(baraja) ? baraja.filter((n) => nombres.includes(n)) : [];
    if (!baraja.length) {
      baraja = nombres.length > 1 ? nombres.filter((n) => n !== ultimo) : [...nombres];
      for (let i = baraja.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [baraja[i], baraja[j]] = [baraja[j], baraja[i]];
      }
    }
    const elegido = baraja.pop();
    try { localStorage.setItem('nuvora-nombres', JSON.stringify({ baraja, ultimo: elegido })); } catch { /* modo privado */ }
    return limpiar(elegido);
  }

  function ponerTemporada(t, palabra = t.palabra || nombreAlAzar()) {
    estado.temporada = t;
    document.documentElement.dataset.temporada = t.id;
    $('#portada-titulo').textContent = t.titulo;
    $('#portada-promo').textContent = t.promo;
    nombre.value = estado.texto = palabra;
    document.querySelectorAll('#temporadas button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.id === t.id));
    avisar();
  }

  if (NUVORA.mostrarTemporadas) {
    const caja = $('#temporadas');
    caja.hidden = false;
    NUVORA.temporadas.forEach((t) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.id = t.id;
      b.textContent = t.nombre;
      b.addEventListener('click', () => ponerTemporada(t));
      caja.append(b);
    });
  }

  NUVORA.colores.forEach((c, i) => {
    const l = document.createElement('label');
    l.className = 'color';
    l.title = c.nombre;
    const r = document.createElement('input');
    r.type = 'radio';
    r.name = 'color';
    r.checked = i === 0;
    r.setAttribute('aria-label', c.nombre);
    r.addEventListener('change', () => { estado.color = c; avisar(); });
    const s = document.createElement('span');
    s.style.setProperty('--c', c.valor || 'conic-gradient(#e01b30 0 17%, #f7c31c 0 34%, #22a35a 0 50%, #5cbfe6 0 67%, #8b5bd0 0 84%, #f3a0c6 0)');
    l.append(r, s);
    $('#colores').append(l);
  });

  nombre.addEventListener('focus', () => nombre.select());
  nombre.addEventListener('input', () => {
    const limpio = limpiar(nombre.value);
    if (nombre.value !== limpio) nombre.value = limpio;
    estado.texto = limpio;
    avisar();
  });
  $('#armador').addEventListener('submit', (e) => {
    e.preventDefault();
    const t = estado.texto.trim();
    if (!t) { nombre.focus(); return; }
    // Cada elemento es un renglón; '' deja un renglón vacío
    const lineas = [
      `Hola, Nuvora, quiero cotizar el nombre "${t}" en letras 3D con ojitos.`,
      '',
      `Color: ${estado.color.nombre.toLowerCase()}.`,
    ];
    if (estado.temporada.accesorio) lineas.push(`Tema: ${estado.temporada.nombre}.`);
    abrir(lineas.join('\n'));
  });
  ponerTemporada(activa, nombreAlAzar());

  // Catálogo: filtrar por colección
  const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function filtrar(valor, animar = true) {
    const aplicar = () => {
      document.querySelectorAll('#filtros button').forEach((x) => x.setAttribute('aria-pressed', x.dataset.filtro === valor));
      document.querySelectorAll('.pieza').forEach((p) => { p.hidden = !!valor && p.dataset.coleccion !== valor; });
    };
    // En navegadores recientes las piezas se deslizan a su nuevo lugar
    if (!animar || !document.startViewTransition || reducido) { aplicar(); return; }
    const piezas = document.querySelectorAll('.pieza');
    piezas.forEach((p, i) => { p.style.viewTransitionName = `pieza-${i}`; });
    document.startViewTransition(aplicar).finished.finally(() => piezas.forEach((p) => { p.style.viewTransitionName = ''; }));
  }
  $('#filtros').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b) filtrar(b.dataset.filtro);
  });
  // Las fotos de colecciones abren el catálogo ya filtrado
  document.querySelectorAll('[data-ver]').forEach((a) => a.addEventListener('click', () => filtrar(a.dataset.ver, false)));

  // Carrusel de la portada
  const diapositivas = [...document.querySelectorAll('.diapositiva')];
  const hero = $('.hero');
  let actual = 0, reloj = 0;
  function mostrar(n) {
    actual = (n + diapositivas.length) % diapositivas.length;
    diapositivas.forEach((d, i) => {
      d.classList.toggle('activa', i === actual);
      d.setAttribute('aria-hidden', i !== actual);
      if (Math.abs(i - actual) <= 1) d.querySelector('img').loading = 'eager';
    });
    $('#hero-numero').textContent = `${dos(actual + 1)} / ${dos(diapositivas.length)}`;
    $('#hero-nombre').textContent = diapositivas[actual].dataset.nombre;
  }
  const parar = () => clearInterval(reloj);
  const seguir = () => { parar(); if (!reducido) reloj = setInterval(() => mostrar(actual + 1), 6000); };
  $('#hero-anterior').addEventListener('click', () => { mostrar(actual - 1); seguir(); });
  $('#hero-siguiente').addEventListener('click', () => { mostrar(actual + 1); seguir(); });
  hero.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && parar());
  hero.addEventListener('pointerleave', (e) => e.pointerType === 'mouse' && seguir());
  hero.addEventListener('focusin', parar);
  document.addEventListener('visibilitychange', () => (document.hidden ? parar() : seguir()));
  // Deslizar con el dedo en celular
  let inicioX = null;
  hero.addEventListener('touchstart', (e) => { inicioX = e.touches[0].clientX; }, { passive: true });
  hero.addEventListener('touchend', (e) => {
    if (inicioX === null) return;
    const dx = e.changedTouches[0].clientX - inicioX;
    inicioX = null;
    if (Math.abs(dx) > 45) { mostrar(actual + (dx < 0 ? 1 : -1)); seguir(); }
  });
  mostrar(0);
  seguir();

  // Llavero NFC: color, cantidad, logotipo y vista 360°
  const COLORES_NFC = [
    { id: 'borgona', nombre: 'Borgoña', muestra: '#700528' },
    { id: 'negro', nombre: 'Negro', muestra: '#1f1d1d' },
    { id: 'arena', nombre: 'Arena', muestra: '#d4bfa3' },
    { id: 'crema', nombre: 'Crema', muestra: '#f1e9db' },
  ];
  const nfc = { color: COLORES_NFC[0], archivo: '', vista: null };
  const foto = $('#nfc-imagen');
  COLORES_NFC.forEach((c, i) => {
    const l = document.createElement('label');
    l.className = 'muestra';
    l.title = c.nombre;
    const r = document.createElement('input');
    r.type = 'radio';
    r.name = 'nfc-color';
    r.checked = i === 0;
    r.setAttribute('aria-label', c.nombre);
    r.addEventListener('change', () => {
      nfc.color = c;
      $('#nfc-color').textContent = c.nombre;
      foto.src = `img/nfc-${c.id}.webp?v=8`;
      foto.alt = `Llavero NFC color ${c.nombre.toLowerCase()} con el logotipo en relieve`;
      if (nfc.vista) nfc.vista.pintar(c.id);
    });
    // Precarga las otras fotos para que el cambio sea inmediato
    l.addEventListener('pointerenter', () => { new Image().src = `img/nfc-${c.id}.webp?v=8`; }, { once: true });
    const s = document.createElement('span');
    s.style.setProperty('--c', c.muestra);
    l.append(r, s);
    $('#nfc-colores').append(l);
  });
  const cantidad = $('#nfc-cantidad');
  const ajustar = (n) => { cantidad.value = Math.min(9999, Math.max(1, Math.round(n) || 1)); };
  document.querySelectorAll('.contador button').forEach((b) => b.addEventListener('click', () => ajustar(+cantidad.value + +b.dataset.paso)));
  cantidad.addEventListener('change', () => ajustar(+cantidad.value));
  $('#nfc-logo').addEventListener('change', (e) => {
    nfc.file = e.target.files[0] || null;
    nfc.archivo = nfc.file?.name || '';
    $('#falta-logo').hidden = true;
    $('#logo-nombre').textContent = nfc.archivo || 'Subir archivo';
    $('.archivo').classList.toggle('listo', !!nfc.archivo);
  });
  $('#nfc').addEventListener('submit', (e) => {
    e.preventDefault();
    ajustar(+cantidad.value);
    abrir([
      'Hola, Nuvora, quiero cotizar llaveros NFC.',
      '',
      `Color: ${nfc.color.nombre.toLowerCase()}.`,
      `Cantidad: ${cantidad.value}.`,
      nfc.archivo ? `Logotipo: se lo envío en este chat (${nfc.archivo}).` : 'Logotipo: se lo envío en este chat.',
    ].join('\n'));
    // WhatsApp solo recibe texto desde un enlace: se ofrece un segundo paso para mandar el archivo
    if (!nfc.file) return;
    const compartible = navigator.canShare?.({ files: [nfc.file] });
    $('#enviar-logo').hidden = !compartible;
    $('#falta-logo-texto').textContent = compartible
      ? 'WhatsApp no permite adjuntar archivos desde una página web. Toque el botón, elija WhatsApp y el chat de Nuvora.'
      : 'WhatsApp no permite adjuntar archivos desde una página web. Arrastre el archivo al chat que se abrió o adjúntelo con el clip.';
    $('#falta-logo').hidden = false;
  });
  $('#enviar-logo').addEventListener('click', async () => {
    try {
      await navigator.share({ files: [nfc.file], title: 'Logotipo para Nuvora' });
      $('#falta-logo').hidden = true;
    } catch { /* la persona cerró la ventana de compartir */ }
  });

  const boton360 = $('#boton-360');
  boton360.addEventListener('click', async () => {
    const activo = boton360.getAttribute('aria-pressed') !== 'true';
    boton360.setAttribute('aria-pressed', activo);
    try {
      if (activo && !nfc.vista) {
        const { iniciarVista } = await import(new URL('js/vista360.js?v=12', document.baseURI).href);
        nfc.vista = iniciarVista($('#nfc-foto'), nfc.color.id);
      }
      nfc.vista?.mostrar(activo);
      foto.hidden = activo;
    } catch (error) {
      console.warn('Sin vista 360°:', error);
      boton360.setAttribute('aria-pressed', false);
      boton360.hidden = true;
      foto.hidden = false;
    }
  });

  // Cotizador
  const f = { pieza: $('#c-pieza'), cantidad: $('#c-cantidad'), fecha: $('#c-fecha'), detalles: $('#c-detalles') };
  f.fecha.min = fecha;
  const redactar = () => {
    const n = Math.max(1, parseInt(f.cantidad.value, 10) || 1);
    const lineas = [`Hola, Nuvora, quiero cotizar: ${f.pieza.value.toLowerCase()}.`, '', `Piezas: ${n}`];
    if (f.fecha.value) {
      const [a, m, d] = f.fecha.value.split('-').map(Number);
      lineas.push(`Para: ${new Date(a, m - 1, d).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' })}`);
    }
    if (f.detalles.value.trim()) lineas.push(`Detalles: ${f.detalles.value.trim()}`);
    return lineas.join('\n');
  };
  const pintar = () => { $('#mensaje').textContent = redactar(); };
  $('#cotizador').addEventListener('input', pintar);
  $('#cotizador').addEventListener('submit', (e) => { e.preventDefault(); abrir(redactar()); });
  pintar();
})();
