# Iglesia Bíblica Por su Gracia

Sitio web de la Iglesia Bíblica Por su Gracia (Huáscar 1065, Maipú). Es un sitio estático publicado gratis con GitHub Pages en https://porsugracia.cl.

- `index.html`: página principal. `nuevo.html`: primera visita. `misiones.html`: misiones. `404.html`: página de error.
- `img/`: logo y fotos (en WebP para que carguen rápido). `img/og-image.jpg` es la imagen que aparece al compartir el sitio; su plantilla está en `.github/scripts/og-image.html` (si cambia el horario, edítala y vuelve a generar la imagen de 1200x630).
- `predicaciones.json` y `eventos.json` los actualiza solos la tarea de GitHub Actions `predicaciones.yml`: lee el canal de YouTube y el calendario público de Google de la iglesia.

## Eventos con fecha

Un evento se muestra hasta la fecha de su atributo `data-hasta="AAAA-MM-DD"` y se oculta solo al día siguiente (hora de Chile).

## En vivo

Los domingos de 10:50 a 13:15 (hora de Chile) el botón "Ver en vivo" se pone rojo y el reproductor muestra la transmisión en directo del canal.
