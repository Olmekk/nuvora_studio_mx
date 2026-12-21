/* Modelos de la marca: logotipo, llavero NFC y exhibidor NFC.
   Los usa la vista 360° de la página (y sirvieron para crear las fotos). */
import * as THREE from './vendor/three.module.min.js';
import { SVGLoader } from './vendor/SVGLoader.js';
import { plastico } from './letras3d.js';

const TRAZOS = [
  'M657 138 660 432C690 448 715 475 737 503L863 678 645 748C690 716 730 680 754 640L652 503 648 560C646 595 645 620 638 645L614 704 553 826 597 522 574 490C582 466 596 444 618 429L603 333 588 320Z',
  'M593 371 546 382C532 387 526 396 518 410 490 470 468 530 432 585 408 622 365 658 304 691L549 678 553 628H475C503 594 522 560 540 518Z',
  'M682 305 940 247 757 440 756 496 702 432 779 334 682 339Z',
];

/* Isotipo de Nuvora en 3D. ancho: tamaño final; centrado en x y y */
export function crearLogo(color, ancho = 1, grosor = 0.05) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg">${TRAZOS.map((d) => `<path d="${d}"/>`).join('')}</svg>`;
  const formas = new SVGLoader().parse(svg).paths.flatMap((p) => SVGLoader.createShapes(p));
  const geo = new THREE.ExtrudeGeometry(formas, { depth: grosor * 400, bevelEnabled: true, bevelThickness: 6, bevelSize: 4, bevelSegments: 2, curveSegments: 6 });
  geo.scale(1, -1, 1);
  geo.computeBoundingBox();
  const c = new THREE.Vector3();
  geo.boundingBox.getCenter(c);
  geo.translate(-c.x, -c.y, -geo.boundingBox.min.z);
  const e = ancho / (geo.boundingBox.max.x - geo.boundingBox.min.x);
  geo.scale(e, e, e);
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, plastico(color, { eje: 'z', capas: 24, fuerza: 0.12 }));
  m.castShadow = true;
  return m;
}

export const COLORES_NFC = {
  borgona: { nombre: 'Borgoña', cuerpo: '#66041f', logo: '#efe5d5' },
  negro: { nombre: 'Negro', cuerpo: '#1f1d1d', logo: '#efe5d5' },
  arena: { nombre: 'Arena', cuerpo: '#cdb595', logo: '#700528' },
  crema: { nombre: 'Crema', cuerpo: '#f1e9db', logo: '#700528' },
};

const metal = new THREE.MeshStandardMaterial({ color: '#cfd2d6', metalness: 1, roughness: 0.2 });

/* Llavero redondo con el logotipo en relieve y su argolla */
export function crearLlaveroNFC(color = 'borgona') {
  const g = new THREE.Group();
  const forma = new THREE.Shape();
  forma.absarc(0, 0, 1, 0, Math.PI * 2);
  const hoyo = new THREE.Path();
  hoyo.absarc(0, 0.74, 0.13, 0, Math.PI * 2, true);
  forma.holes.push(hoyo);
  const cuerpo = new THREE.Mesh(
    new THREE.ExtrudeGeometry(forma, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 5, curveSegments: 72 }),
    plastico(COLORES_NFC[color].cuerpo, { eje: 'z', capas: 30, fuerza: 0.14 }),
  );
  cuerpo.castShadow = cuerpo.receiveShadow = true;
  const logo = crearLogo(COLORES_NFC[color].logo, 1.05, 0.05);
  logo.position.set(0.02, -0.12, 0.2);
  const argolla = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.045, 16, 90), metal);
  // La parte de abajo de la argolla pasa justo por el centro del agujero
  argolla.rotation.y = 1.15;
  argolla.position.set(0, 0.74 + 0.62, 0.08);
  argolla.castShadow = true;
  g.add(cuerpo, logo, argolla);
  g.userData = { cuerpo, logo };
  return g;
}

export function pintarLlavero(llavero, color) {
  const { cuerpo, logo } = llavero.userData;
  cuerpo.material.color.set(COLORES_NFC[color].cuerpo);
  logo.material.color.set(COLORES_NFC[color].logo);
}

/* Exhibidor de mostrador con el logotipo y el símbolo de acercar el teléfono */
export function crearExhibidorNFC(color = '#1d1c1c', tinta = '#efe5d5') {
  const g = new THREE.Group();
  const r = (w, h, k) => {
    const s = new THREE.Shape();
    s.moveTo(-w + k, -h); s.lineTo(w - k, -h); s.quadraticCurveTo(w, -h, w, -h + k); s.lineTo(w, h - k);
    s.quadraticCurveTo(w, h, w - k, h); s.lineTo(-w + k, h); s.quadraticCurveTo(-w, h, -w, h - k); s.lineTo(-w, -h + k);
    s.quadraticCurveTo(-w, -h, -w + k, -h);
    return s;
  };
  const mat = plastico(color, { eje: 'z', capas: 30, fuerza: 0.12, rugosidad: 0.62 });
  const placa = new THREE.Mesh(new THREE.ExtrudeGeometry(r(0.82, 1.08, 0.16), { depth: 0.16, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3 }), mat);
  const frente = new THREE.Group();
  frente.add(placa);
  const logo = crearLogo(tinta, 0.86, 0.035);
  logo.position.set(0, 0.32, 0.2);
  frente.add(logo);
  for (let i = 0; i < 3; i++) {
    const arco = new THREE.Mesh(new THREE.TorusGeometry(0.1 + i * 0.075, 0.019, 10, 40, Math.PI / 2.1), plastico(tinta, { eje: 'z' }));
    arco.rotation.z = -Math.PI / 4.2;
    arco.position.set(-0.08, -0.5, 0.19);
    arco.castShadow = true;
    frente.add(arco);
  }
  frente.position.set(0, 1.12, 0.1);
  frente.rotation.x = -0.18;
  const pie = new THREE.Mesh(new THREE.ExtrudeGeometry(r(0.82, 0.32, 0.1), { depth: 0.12, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02 }), mat);
  pie.rotation.x = -Math.PI / 2;
  pie.position.set(0, 0, 0.32);
  [placa, pie].forEach((m) => { m.castShadow = m.receiveShadow = true; });
  g.add(frente, pie);
  return g;
}
