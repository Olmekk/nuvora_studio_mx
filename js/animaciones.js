/* Activa las animaciones de css/animaciones.css conforme se baja por la página */
(() => {
  if (!('IntersectionObserver' in window)) return;
  const suave = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Separa un título en palabras para que suban una por una
  const separar = (titulo) => {
    const palabras = titulo.textContent.trim().split(/\s+/);
    titulo.textContent = '';
    titulo.classList.add('palabras');
    palabras.forEach((texto, n) => {
      const fuera = document.createElement('span');
      const dentro = document.createElement('span');
      fuera.className = 'palabra';
      dentro.textContent = texto;
      dentro.style.setProperty('--n', n);
      fuera.append(dentro);
      if (n) titulo.append(' ');
      titulo.append(fuera);
    });
  };

  const alVer = new IntersectionObserver((entradas) => {
    entradas.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('visto');
      alVer.unobserve(e.target);
    });
  }, { threshold: 0.25 });

  document.querySelectorAll('.hero h1, main h2, .anuncio h3').forEach((t) => { separar(t); alVer.observe(t); });
  document.querySelectorAll('.pieza-foto, .coleccion-foto, .anuncio-foto, .mayoreo-foto').forEach((f) => { f.classList.add('imprime'); alVer.observe(f); });

  // Las piezas de una misma fila salen una tras otra
  const ordenar = () => {
    const columnas = getComputedStyle(document.querySelector('#piezas')).gridTemplateColumns.split(' ').length;
    document.querySelectorAll('.pieza').forEach((p, i) => p.style.setProperty('--orden', i % columnas));
  };
  ordenar();

  // Las esferas solo se mecen mientras se ven
  const enVista = new IntersectionObserver((entradas) => entradas.forEach((e) => e.target.classList.toggle('en-vista', e.isIntersecting)));
  document.querySelectorAll('.colgantes').forEach((c) => enVista.observe(c));

  // Los Reyes vuelven a brincar al pasar el cursor o tocarlos
  if (!suave) document.querySelectorAll('.saltarines').forEach((s) => {
    s.addEventListener('pointerenter', () => s.classList.contains('visto') && s.classList.add('brinca'));
    s.addEventListener('animationend', (e) => { if (e.target === s.lastElementChild) { s.classList.add('quietos'); s.classList.remove('brinca'); } });
  });

  // Título de la portada, también al cambiar de temporada
  const portada = document.querySelector('#nombres'), titulo = document.querySelector('#portada-titulo');
  const presentar = () => {
    separar(titulo);
    titulo.classList.remove('visto');
    portada.classList.add('cambiando');
    titulo.getBoundingClientRect();
    requestAnimationFrame(() => { titulo.classList.add('visto'); portada.classList.remove('cambiando'); });
  };
  let temporada = '';
  const revisar = () => {
    const id = document.documentElement.dataset.temporada;
    if (id === temporada) return;
    // La primera vez el título se anima al llegar a la sección
    const primera = !temporada;
    temporada = id;
    if (!primera) presentar();
  };
  document.addEventListener('nuvora:nombre', revisar);
  revisar();

  // Línea bajo el encabezado al bajar
  const encabezado = document.querySelector('.encabezado');
  const despegar = () => encabezado.classList.toggle('despegado', scrollY > 8);
  addEventListener('scroll', despegar, { passive: true });
  despegar();

  // Mensaje del cotizador
  const mensaje = document.querySelector('#mensaje');
  document.querySelector('#cotizador').addEventListener('change', () => {
    mensaje.classList.remove('late');
    mensaje.getBoundingClientRect();
    mensaje.classList.add('late');
  });
})();
