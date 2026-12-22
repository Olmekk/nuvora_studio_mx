/* Construye las letras con ojitos en 3D.
   No necesitas tocar este archivo para cambiar textos o promociones: eso está en config.js */
import * as THREE from './vendor/three.module.min.js';
import { Font } from './vendor/FontLoader.js';

export const TAM = 1;
const GROSOR = 0.34;

export async function cargarFuente(url = 'fonts/letras3d.json') {
  const respuesta = await fetch(url);
  if (!respuesta.ok) throw new Error('No se pudo cargar la fuente 3D');
  return new Font(await respuesta.json());
}

/* Plástico impreso: mate, con las líneas de capa que deja la impresora.
   uCorte oculta todo lo que está arriba de esa altura (sirve para "imprimir"). */
export function plastico(color, { capas = 72, fuerza = 0.2, eje = 'y', rugosidad = 0.74 } = {}) {
  const material = new THREE.MeshStandardMaterial({ color, roughness: rugosidad, side: THREE.DoubleSide });
  const uCorte = { value: 1e6 };
  material.userData.uCorte = uCorte;
  const direccion = eje === 'z' ? 'vec3(0.7071,0.7071,0.0)' : 'vec3(0.0,1.0,0.0)';
  material.onBeforeCompile = (s) => {
    s.uniforms.uCorte = uCorte;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vLocal;\nvarying vec3 vEje;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvLocal = position;\nvEje = normalMatrix * ${direccion};`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vLocal;\nvarying vec3 vEje;\nuniform float uCorte;')
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif (vLocal.y > uCorte) discard;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        float fase = dot(vLocal, ${direccion}) * ${(capas * 6.2832).toFixed(2)};
        float nitidez = 1.0 - smoothstep(0.6, 2.6, fwidth(fase));
        normal = normalize(normal + normalize(vEje) * cos(fase) * ${fuerza.toFixed(2)} * nitidez);`);
  };
  material.customProgramCacheKey = () => `capas${capas}-${fuerza}-${eje}`;
  return material;
}

const dentro = (x, y, contornos) => {
  let si = false;
  for (const c of contornos) {
    for (let i = 0, j = c.length - 1; i < c.length; j = i++) {
      const a = c[i], b = c[j];
      if ((a.y > y) !== (b.y > y) && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) si = !si;
    }
  }
  return si;
};

/* Busca en cada letra el mejor lugar para los ojos y para el accesorio */
function analizar(shapes, caja) {
  const contornos = shapes.flatMap((s) => {
    const p = s.extractPoints(8);
    return [p.shape, ...p.holes];
  });
  const ancho = caja.max.x - caja.min.x, alto = caja.max.y - caja.min.y;
  const cx = (caja.min.x + caja.max.x) / 2;
  const r = Math.min(0.125, ancho * 0.2);
  const cubre = (x, y, radio) => {
    let n = dentro(x, y, contornos) ? 2 : 0;
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      if (dentro(x + Math.cos(a) * radio, y + Math.sin(a) * radio, contornos)) n++;
    }
    return n / 12;
  };
  let ojos = { puntos: -1 };
  for (let sep = r * 1.02; sep <= Math.max(r * 1.02, ancho * 0.36); sep += 0.03) {
    for (let iy = 0; iy <= 22; iy++) {
      const y = caja.min.y + alto * (0.42 + (0.46 * iy) / 22);
      for (let ix = -6; ix <= 6; ix++) {
        const x = cx + (ix / 6) * ancho * 0.24;
        const puntos = cubre(x - sep, y, r) + cubre(x + sep, y, r)
          - Math.abs(x - cx) * 0.7 - (sep - r) * 1.1 - Math.abs((y - caja.min.y) / alto - 0.68) * 0.5;
        if (puntos > ojos.puntos) ojos = { x, y, sep, r, puntos };
      }
    }
  }
  let boca = null;
  for (const dy of [2.0, 2.3, 1.8]) {
    const y = ojos.y - r * dy;
    if (cubre(ojos.x, y, r * 0.55) > 0.95) { boca = { x: ojos.x, y }; break; }
  }
  let cima = { x: cx, y: caja.max.y, lejos: 9 };
  for (let i = 1; i < 24; i++) {
    const x = caja.min.x + (ancho * i) / 24;
    if (dentro(x, caja.max.y - alto * 0.07, contornos) && Math.abs(x - cx) < cima.lejos) {
      cima = { x, y: caja.max.y, lejos: Math.abs(x - cx) };
    }
  }
  return { ojos, boca, cima };
}

const cache = new Map();
export function geometriaLetra(fuente, letra) {
  if (cache.has(letra)) return cache.get(letra);
  const shapes = fuente.generateShapes(letra, TAM);
  const geo = new THREE.ExtrudeGeometry(shapes, {
    depth: GROSOR, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.035, bevelSegments: 4, curveSegments: 10,
  });
  geo.computeBoundingBox();
  const caja = geo.boundingBox.clone();
  const datos = { geo, caja, ...analizar(shapes, caja) };
  cache.set(letra, datos);
  return datos;
}

// Ojos y boca impresos en plástico mate, como las piezas reales
const blanco = new THREE.MeshStandardMaterial({ color: '#f3f0ea', roughness: 0.62 });
const negro = new THREE.MeshStandardMaterial({ color: '#1a1716', roughness: 0.55 });
const discoOjo = new THREE.CylinderGeometry(1, 1.04, 1, 36).rotateX(Math.PI / 2);

export function crearOjo(r) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(discoOjo, blanco);
  base.scale.set(r, r, 0.04);
  const pupila = new THREE.Mesh(discoOjo, negro);
  pupila.scale.set(r * 0.52, r * 0.52, 0.012);
  pupila.position.z = 0.023;
  base.castShadow = true;
  g.add(base, pupila);
  g.userData = { pupila, r };
  return g;
}

function crearBoca(r) {
  const s = new THREE.Shape();
  s.absarc(0, 0, r * 0.52, Math.PI, Math.PI * 2);
  const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.025, bevelEnabled: false }), negro);
  return m;
}

/* Accesorios de temporada */
const malla = (geo, mat, x = 0, y = 0, z = 0) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  return m;
};
export const formaCorazon = (e = 1) => {
  const s = new THREE.Shape();
  s.moveTo(0, -0.95 * e);
  s.bezierCurveTo(-0.35 * e, -0.6 * e, -1.1 * e, -0.15 * e, -1.05 * e, 0.42 * e);
  s.bezierCurveTo(-1.0 * e, 1.0 * e, -0.25 * e, 1.08 * e, 0, 0.5 * e);
  s.bezierCurveTo(0.25 * e, 1.08 * e, 1.0 * e, 1.0 * e, 1.05 * e, 0.42 * e);
  s.bezierCurveTo(1.1 * e, -0.15 * e, 0.35 * e, -0.6 * e, 0, -0.95 * e);
  return s;
};
export const ACCESORIOS = {
  gorro() {
    const g = new THREE.Group();
    const rojo = plastico('#e01b30'), nieve = plastico('#ffffff', { fuerza: 0.15 });
    const puntos = [[0.2, 0], [0.185, 0.1], [0.14, 0.2], [0.085, 0.29], [0.03, 0.36], [0, 0.37]].map((p) => new THREE.Vector2(...p));
    const cono = new THREE.LatheGeometry(puntos, 28);
    const p = cono.attributes.position;
    for (let i = 0; i < p.count; i++) { const t = p.getY(i) / 0.37; p.setX(i, p.getX(i) + t * t * 0.17); p.setY(i, p.getY(i) - t * t * t * 0.07); }
    cono.computeVertexNormals();
    g.add(malla(cono, rojo, 0, 0.03));
    g.add(malla(new THREE.TorusGeometry(0.195, 0.052, 14, 32).rotateX(Math.PI / 2), nieve, 0, 0.03));
    g.add(malla(new THREE.SphereGeometry(0.068, 20, 14), nieve, 0.18, 0.31));
    g.rotation.z = -0.12;
    return g;
  },
  corona() {
    const g = new THREE.Group();
    const oro = plastico('#f3b51d', { rugosidad: 0.32 });
    g.add(malla(new THREE.CylinderGeometry(0.2, 0.175, 0.13, 30), oro, 0, 0.07));
    const joyas = ['#e01b30', '#2f9be0', '#22a35a'];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.26, x = Math.sin(a) * 0.175, z = Math.cos(a) * 0.175;
      g.add(malla(new THREE.ConeGeometry(0.072, 0.17, 4), oro, x, 0.2, z));
      g.add(malla(new THREE.SphereGeometry(0.032, 12, 10), oro, x, 0.295, z));
      g.add(malla(new THREE.SphereGeometry(0.03, 12, 10), new THREE.MeshStandardMaterial({ color: joyas[i % 3], roughness: 0.2 }), x * 1.1, 0.07, z * 1.1));
    }
    g.rotation.z = 0.1;
    return g;
  },
  corazon() {
    const g = new THREE.Group();
    const geo = new THREE.ExtrudeGeometry(formaCorazon(0.17), { depth: 0.08, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.025, bevelSegments: 4 });
    g.add(malla(geo, plastico('#e01b48'), 0, 0.2, -0.04));
    g.rotation.z = -0.14;
    return g;
  },
  flor() {
    const g = new THREE.Group();
    const petalo = plastico('#ffffff', { fuerza: 0.15 });
    const esfera = new THREE.SphereGeometry(1, 18, 14);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const m = malla(esfera, petalo, Math.cos(a) * 0.115, 0.17 + Math.sin(a) * 0.115, 0.06);
      m.scale.set(0.075, 0.075, 0.035);
      g.add(m);
    }
    const centro = malla(esfera, plastico('#f7c31c'), 0, 0.17, 0.085);
    centro.scale.set(0.068, 0.068, 0.045);
    g.add(centro);
    return g;
  },
};

export function crearLetra(fuente, letra, color, accesorio) {
  const d = geometriaLetra(fuente, letra);
  const g = new THREE.Group();
  const material = plastico(color);
  const cuerpo = new THREE.Mesh(d.geo, material);
  cuerpo.castShadow = cuerpo.receiveShadow = true;
  const cx = (d.caja.min.x + d.caja.max.x) / 2;
  cuerpo.position.set(-cx, -d.caja.min.y, -GROSOR / 2);
  g.add(cuerpo);
  const cara = new THREE.Group();
  const frente = GROSOR + 0.06;
  const ojos = [-1, 1].map((lado) => {
    const o = crearOjo(d.ojos.r);
    o.position.set(d.ojos.x + lado * d.ojos.sep, d.ojos.y, frente);
    cara.add(o);
    return o;
  });
  if (d.boca) {
    const b = crearBoca(d.ojos.r);
    b.position.set(d.boca.x, d.boca.y + d.ojos.r * 0.3, frente - 0.025);
    cara.add(b);
  }
  cuerpo.add(cara);
  let extra = null;
  if (ACCESORIOS[accesorio]) {
    extra = ACCESORIOS[accesorio]();
    extra.position.set(d.cima.x, d.cima.y - 0.03, GROSOR / 2);
    cuerpo.add(extra);
  }
  g.userData = {
    letra, material, cuerpo, cara, ojos, extra, uCorte: material.userData.uCorte,
    yMin: d.caja.min.y, yMax: d.caja.max.y, ancho: d.caja.max.x - d.caja.min.x,
  };
  return g;
}

/* Dirige la mirada: dx y dy van de -1 a 1 */
export function mirar(letra, dx, dy) {
  for (const o of letra.userData.ojos) {
    const { pupila, r } = o.userData;
    pupila.position.x = dx * r * 0.4;
    pupila.position.y = dy * r * 0.4;
  }
}
