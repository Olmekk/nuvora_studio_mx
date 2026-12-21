# Nuvora, página de inicio

Ábrela con Live Server desde `index.html` (la parte 3D no carga si abres el archivo con doble clic).

## Dónde se cambia cada cosa
- **Teléfono, promociones de la portada, colores y fechas:** `js/config.js`
- **Textos, anuncios y diseños:** `index.html`. Para agregar un diseño, copia un `<li class="pieza">` completo.
- **Colores y tamaños:** `css/base.css` (toda la página) y `css/inicio.css` (secciones de inicio)
- **Fotos:** carpeta `img/`. Reemplaza el archivo con el mismo nombre; se ven mejor cuadradas, de 800 × 800 o más.

La portada cambia sola según la fecha. Los anuncios con `data-hasta="2026-12-25"` se ocultan después de ese día.

## Antes de publicar
- [ ] Confirmar con Nuvora las promociones: son ejemplos inventados
- [ ] Confirmar qué diseños ofrecen de verdad y cambiar las imágenes por fotos reales
- [ ] Pedir el logo original en vector (el de aquí se redibujó a partir de la imagen de 150 px)
- [ ] En `js/config.js`, poner `mostrarTemporadas: false`
- [ ] En `index.html`, poner la dirección completa en `og:image`

## Licencias
three.js (MIT). Tipografías Anybody, Onest y Bagel Fat One (SIL Open Font License 1.1).
