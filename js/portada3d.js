/* Escena 3D de la portada: imprime el nombre capa por capa */
import * as THREE from './vendor/three.module.min.js';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';
import { cargarFuente, crearLetra, mirar } from './letras3d.js';

const caja = document.querySelector('#cama');
// Versión suave: imprime el nombre, pero sin brincos ni acercamientos
const suave = matchMedia('(prefers-reduced-motion: reduce)').matches;
const SURTIDO = ['#f7c31c', '#5cbfe6', '#f47a1f', '#22a35a', '#f3a0c6', '#8b5bd0'];
const SEPARACION = 0.07, ESPACIO = 0.35, SEGUNDOS = 0.6;

iniciar().catch((error) => {
  console.warn('Portada sin 3D:', error);
  caja.innerHTML = '<img src="img/letras.webp" alt="">';
});

async function iniciar() {
  const fuente = await cargarFuente();
  const render = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  render.setPixelRatio(Math.min(devicePixelRatio, 2));
  render.toneMapping = THREE.NeutralToneMapping;
  render.toneMappingExposure = 1.05;
  render.shadowMap.enabled = true;
  render.shadowMap.type = THREE.PCFSoftShadowMap;
  caja.append(render.domElement);

  const escena = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(render);
  escena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  escena.environmentIntensity = 0.62;
  const camara = new THREE.PerspectiveCamera(24, 1, 0.1, 60);

  const sol = new THREE.DirectionalLight('#ffffff', 2.3);
  sol.position.set(-3.5, 6, 5);
  sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048);
  Object.assign(sol.shadow.camera, { left: -6, right: 6, top: 4, bottom: -4, far: 20 });
  sol.shadow.bias = -0.0006;
  sol.shadow.normalBias = 0.02;
  sol.shadow.radius = 5;
  escena.add(sol);

  // Cama de impresión
  const lienzo = document.createElement('canvas');
  lienzo.width = lienzo.height = 128;
  const x2 = lienzo.getContext('2d');
  x2.fillStyle = '#fff'; x2.fillRect(0, 0, 128, 128);
  x2.fillStyle = 'rgba(0,0,0,.13)'; x2.fillRect(0, 0, 128, 3); x2.fillRect(0, 0, 3, 128);
  const cuadros = new THREE.CanvasTexture(lienzo);
  cuadros.wrapS = cuadros.wrapT = THREE.RepeatWrapping;
  cuadros.repeat.set(80, 8);
  cuadros.anisotropy = 8;
  cuadros.colorSpace = THREE.SRGBColorSpace;
  const mesa = new THREE.MeshStandardMaterial({ map: cuadros, roughness: 0.85 });
  const canto = new THREE.MeshStandardMaterial({ roughness: 0.7 });
  const cama = new THREE.Mesh(new THREE.BoxGeometry(40, 0.12, 2.6), [canto, canto, mesa, canto, canto, canto]);
  cama.position.set(0, -0.06, -0.15);
  cama.receiveShadow = true;
  escena.add(cama);

  // Boquilla de la impresora
  const boquilla = new THREE.Group();
  const laton = new THREE.MeshStandardMaterial({ color: '#d9a441', metalness: 1, roughness: 0.3 });
  const acero = new THREE.MeshStandardMaterial({ color: '#d5d7dc', metalness: 0.5, roughness: 0.4 });
  const parte = (g, m, y) => { const p = new THREE.Mesh(g, m); p.position.y = y; p.castShadow = true; boquilla.add(p); };
  parte(new THREE.CylinderGeometry(0.075, 0.018, 0.1, 24), laton, 0.05);
  parte(new THREE.CylinderGeometry(0.1, 0.1, 0.08, 6), laton, 0.14);
  parte(new THREE.BoxGeometry(0.34, 0.2, 0.26), acero, 0.28);
  parte(new THREE.CylinderGeometry(0.07, 0.07, 2.4, 20), acero, 1.5);
  boquilla.position.set(0, 3, 0);
  escena.add(boquilla);

  const fila = new THREE.Group();
  escena.add(fila);
  let letras = [], accesorio = null, largo = 1, cima = 1, distancia = 0;

  const tonoMesa = new THREE.Color();
  const fiesta = { lista: false, pendiente: true };

  const soltar = (l) => {
    fila.remove(l);
    // Las geometrías de cada letra se guardan para volver a usarlas
    l.userData.material.dispose();
  };

  function actualizar({ texto, color, temporada }) {
    const nuevas = [...texto.trimEnd()];
    const cambiaTodo = temporada.accesorio !== accesorio;
    accesorio = temporada.accesorio;
    const anteriores = letras;
    letras = nuevas.map((c, i) => {
      if (c === ' ') return null;
      const tono = color.valor || SURTIDO[i % SURTIDO.length];
      const vieja = anteriores[i];
      if (vieja && !cambiaTodo && vieja.userData.letra === c) {
        vieja.userData.material.color.set(tono);
        anteriores[i] = null;
        return vieja;
      }
      const l = crearLetra(fuente, c, tono, accesorio);
      l.userData.avance = 0;
      l.userData.nueva = true;
      fila.add(l);
      return l;
    });
    anteriores.forEach((l) => l && soltar(l));

    let x = 0;
    letras.forEach((l) => {
      if (!l) { x += ESPACIO; return; }
      const a = l.userData.ancho;
      l.userData.x = x + a / 2;
      x += a + SEPARACION;
    });
    // Altura de la letra más alta, con su accesorio
    cima = Math.max(0.8, ...letras.filter(Boolean).map((l) => l.userData.yMax - l.userData.yMin)) + (accesorio ? 0.42 : 0.1);
    largo = Math.max(x - SEPARACION, 0.5);
    letras.forEach((l) => {
      if (!l) return;
      l.userData.x -= largo / 2;
      if (l.userData.nueva) { l.position.x = l.userData.x; l.userData.nueva = false; }
      imprimir(l);
    });
    caja.setAttribute('aria-label', `Vista 3D del nombre ${texto.trim() || 'vacío'} con ojitos`);
    const cs = getComputedStyle(document.querySelector('.nombres'));
    const tono = cs.getPropertyValue('--mesa').trim();
    tonoMesa.set(tono);
    if (!fiesta.lista) { mesa.color.copy(tonoMesa); canto.color.copy(tonoMesa).multiplyScalar(0.75); }
    fiesta.lista = true;
    fiesta.pendiente = true;
  }

  // Muestra la letra hasta la altura impresa; ojos y accesorio salen al final
  function imprimir(l) {
    const u = l.userData, p = Math.min(1, u.avance / 0.8), e = Math.max(0, (u.avance - 0.8) / 0.2);
    u.uCorte.value = p >= 1 ? 1e6 : u.yMin - 0.04 + (u.yMax - u.yMin + 0.08) * p;
    u.cuerpo.castShadow = p > 0.4;
    const s = e <= 0 ? 0.0001 : 1 + 2.7 * (e - 1) ** 3 + 1.7 * (e - 1) ** 2;
    u.cara.visible = e > 0;
    u.cara.scale.z = Math.max(s, 0.0001);
    for (const o of u.ojos) o.scale.setScalar(Math.max(s, 0.0001));
    if (u.extra) { u.extra.visible = e > 0; u.extra.scale.setScalar(Math.max(s, 0.0001)); }
  }

  function encuadrar(directo) {
    const t = Math.tan((camara.fov * Math.PI) / 360);
    const alto = cima + 0.75, ancho = Math.max(largo + 0.7, 2.6);
    const meta = Math.max(alto / (2 * t), ancho / (2 * t * camara.aspect));
    distancia = directo || !distancia ? meta : distancia + (meta - distancia) * 0.09;
    const centro = cima / 2 - 0.12;
    camara.position.set(0, centro + distancia * 0.2, distancia);
    camara.lookAt(0, centro, 0);
  }

  const medir = () => {
    const { clientWidth: w, clientHeight: h } = caja;
    if (!w || !h) return;
    render.setSize(w, h, false);
    camara.aspect = w / h;
    camara.updateProjectionMatrix();
    encuadrar(true);
    pintar();
  };
  const pintar = () => render.render(escena, camara);

  // Los ojos siguen el cursor; sin cursor, voltean solos de vez en cuando
  const mirada = { x: 0, y: 0, usada: -9 };
  const punto = new THREE.Vector3();
  let ahora = 0, cuando = 0;
  const azar = { x: 0, y: 0 };
  addEventListener('pointermove', (e) => {
    const r = caja.getBoundingClientRect();
    mirada.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    mirada.y = 1 - ((e.clientY - r.top) / r.height) * 2;
    mirada.usada = ahora;
  }, { passive: true });

  // Al tocar una letra, brinca
  const rayo = new THREE.Raycaster(), donde = new THREE.Vector2();
  const tocada = (e) => {
    const r = caja.getBoundingClientRect();
    donde.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2);
    rayo.setFromCamera(donde, camara);
    return letras.find((l) => l && l.userData.avance >= 1 && rayo.intersectObject(l, true).length);
  };
  caja.addEventListener('click', (e) => { const l = tocada(e); if (l && !suave) l.userData.salto = 0; });

  function brincar(l, dt) {
    const u = l.userData;
    if (u.salto === undefined) return;
    u.salto += dt / 0.62;
    if (u.salto < 0) return;
    if (u.salto >= 1) { u.salto = undefined; l.position.y = 0; l.scale.set(1, 1, 1); return; }
    // Se agacha, salta y se aplasta un poco al caer
    const s = u.salto, aire = Math.min(1, Math.max(0, (s - 0.18) / 0.6));
    l.position.y = Math.sin(aire * Math.PI) * 0.24;
    const y = s < 0.18 ? 1 - 0.1 * Math.sin((s / 0.18) * Math.PI / 2)
      : s < 0.78 ? 0.9 + 0.14 * Math.min(1, aire * 3) - 0.04 * aire
        : 1 - 0.07 * Math.sin(((s - 0.78) / 0.22) * Math.PI);
    l.scale.set(1 + (1 - y) * 0.5, y, 1);
  }

  const reloj = new THREE.Clock();
  function cuadro() {
    const dt = Math.min(reloj.getDelta(), 0.05);
    ahora += dt;
    mesa.color.lerp(tonoMesa, 0.1);
    canto.color.copy(mesa.color).multiplyScalar(0.75);
    const siguiente = letras.find((l) => l && l.userData.avance < 1);
    if (siguiente) {
      const u = siguiente.userData;
      u.avance = Math.min(1, u.avance + dt / SEGUNDOS);
      imprimir(siguiente);
      const p = Math.min(1, u.avance / 0.8);
      const y = (u.yMax - u.yMin) * p + 0.02;
      boquilla.position.x += (u.x + (suave ? 0 : Math.sin(ahora * 34) * u.ancho * 0.36) - boquilla.position.x) * 0.45;
      boquilla.position.y += (y - boquilla.position.y) * 0.4;
    } else {
      if (fiesta.pendiente) {
        // Nombre terminado: una ola de brincos
        fiesta.pendiente = false;
        if (!suave) letras.forEach((l, i) => { if (l) l.userData.salto = -0.4 - i * 0.16; });
      }
      boquilla.position.y += (5 - boquilla.position.y) * 0.05;
    }
    boquilla.visible = boquilla.position.y < 4.5;
    if (ahora > cuando) { cuando = ahora + 1.4 + Math.random() * 2; azar.x = Math.random() * 1.6 - 0.8; azar.y = Math.random() * 1.2 - 0.7; }
    const conCursor = ahora - mirada.usada < 4;
    letras.forEach((l) => {
      if (!l) return;
      const u = l.userData;
      l.position.x += (u.x - l.position.x) * 0.15;
      brincar(l, dt);
      let dx = azar.x, dy = azar.y;
      if (conCursor) {
        punto.set(l.position.x, 0.5, 0.3).project(camara);
        dx = (mirada.x - punto.x) * camara.aspect; dy = mirada.y - punto.y;
        const n = Math.hypot(dx, dy); if (n > 1) { dx /= n; dy /= n; }
      }
      u.mx = (u.mx || 0) + (dx - (u.mx || 0)) * 0.14;
      u.my = (u.my || 0) + (dy - (u.my || 0)) * 0.14;
      mirar(l, u.mx, u.my);
    });
    encuadrar(suave);
    pintar();
  }

  new ResizeObserver(medir).observe(caja);
  document.addEventListener('nuvora:nombre', (e) => actualizar(e.detail));
  actualizar(window.nuvoraEstado);
  medir();
  // Solo trabaja mientras la portada está a la vista
  new IntersectionObserver(([v]) => { reloj.getDelta(); render.setAnimationLoop(v.isIntersecting ? cuadro : null); }).observe(caja);
}
