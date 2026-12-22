/* Vista 360° del llavero NFC: se gira arrastrando con el dedo o el mouse */
import * as THREE from './vendor/three.module.min.js';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';
import { crearLlaveroNFC, pintarLlavero } from './marca3d.js';

export function iniciarVista(caja, color) {
  const suave = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const render = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  render.setPixelRatio(Math.min(devicePixelRatio, 2));
  render.toneMapping = THREE.NeutralToneMapping;
  render.domElement.setAttribute('aria-label', 'Llavero NFC en 3D. Arrastre para girarlo.');
  render.domElement.setAttribute('role', 'img');
  caja.prepend(render.domElement);

  const escena = new THREE.Scene();
  escena.environment = new THREE.PMREMGenerator(render).fromScene(new RoomEnvironment(), 0.04).texture;
  escena.environmentIntensity = 0.55;
  const luz = new THREE.DirectionalLight('#fff0e0', 2.2);
  luz.position.set(-3, 4, 5);
  escena.add(luz);
  const camara = new THREE.PerspectiveCamera(26, 1, 0.1, 50);
  camara.position.set(0, 0, 7.2);

  const llavero = crearLlaveroNFC(color);
  const giro = new THREE.Group();
  llavero.position.y = -0.35;
  giro.add(llavero);
  giro.rotation.x = -0.12;
  escena.add(giro);

  let angulo = -0.5, velocidad = suave ? 0 : 0.35, arrastre = null, visible = true;
  render.domElement.addEventListener('pointerdown', (e) => {
    arrastre = { x: e.clientX, angulo };
    render.domElement.setPointerCapture(e.pointerId);
  });
  render.domElement.addEventListener('pointermove', (e) => {
    if (!arrastre) return;
    angulo = arrastre.angulo + (e.clientX - arrastre.x) * 0.012;
  });
  const soltar = () => { arrastre = null; };
  render.domElement.addEventListener('pointerup', soltar);
  render.domElement.addEventListener('pointercancel', soltar);

  const medir = () => {
    const { clientWidth: w, clientHeight: h } = caja;
    if (!w || !h) return;
    render.setSize(w, h, false);
    camara.aspect = w / h;
    camara.position.z = Math.max(6.4, 7.2 / Math.min(1, camara.aspect));
    camara.updateProjectionMatrix();
  };
  new ResizeObserver(medir).observe(caja);
  medir();

  const reloj = new THREE.Clock();
  render.setAnimationLoop(() => {
    const dt = Math.min(reloj.getDelta(), 0.05);
    if (!visible) return;
    if (!arrastre) angulo += velocidad * dt;
    giro.rotation.y += (angulo - giro.rotation.y) * 0.2;
    render.render(escena, camara);
  });

  return {
    pintar: (nuevo) => pintarLlavero(llavero, nuevo),
    mostrar: (si) => { visible = si; render.domElement.hidden = !si; },
  };
}
