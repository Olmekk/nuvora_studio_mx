# Nuvora, página de inicio

Ábrela con Live Server desde `inicio.html` (la parte 3D no carga si abres el archivo con doble clic).

## Dónde se cambia cada cosa
- **Teléfono, promociones de la portada, colores y fechas:** `js/config.js`
- **Fotos del carrusel:** `img/hero-*.webp` (1800 × 820, con la pieza a la derecha)
- **Llavero NFC (colores y vista 360°):** fotos `img/nfc-*.webp`; el modelo 3D está en `js/marca3d.js`
- **Los 50 nombres de la portada:** `js/nombres.js`
- **Textos, anuncios y diseños:** `inicio.html` (`index.html` solo redirige). Para agregar un diseño, copia un `<li class="pieza">` completo.
- **Colores y tamaños:** `css/base.css` (toda la página) y `css/inicio.css` (secciones de inicio)
- **Animaciones:** `css/animaciones.css` y `js/animaciones.js`; las de las letras 3D, en `js/portada3d.js`
- **Fotos:** carpeta `img/`. Reemplaza el archivo con el mismo nombre; se ven mejor cuadradas, de 800 × 800 o más.

La portada cambia sola según la fecha. Los anuncios con `data-hasta="2026-12-25"` se ocultan después de ese día.

## Dirección de la propuesta
https://olmekk.github.io/nuvora_studio_mx/

## Antes del lanzamiento oficial
- [ ] Confirmar con Nuvora las promociones: son ejemplos inventados
- [ ] Confirmar qué diseños ofrecen de verdad y cambiar las imágenes por fotos reales
- [ ] Pedir el logo original en vector (el de aquí se redibujó a partir de la imagen de 150 px)
- [ ] En `js/config.js`, poner `mostrarTemporadas: false`
- [ ] En `inicio.html` y en `index.html`, borrar la línea `noindex` y cambiar `og:url` y `og:image` por el dominio propio

## Licencias
three.js (MIT). Tipografías Anybody, Onest y Bagel Fat One (SIL Open Font License 1.1).
