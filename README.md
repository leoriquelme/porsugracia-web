# Iglesia Bíblica Por su Gracia

Sitio web de la Iglesia Bíblica Por su Gracia (Huáscar 1065, Maipú). Es un sitio estático publicado gratis con GitHub Pages en https://porsugracia.cl.

- `index.html`: página principal. `nuevo.html`: primera visita. `misiones.html`: misiones. `404.html`: página de error.
- `img/`: logo y fotos (en WebP para que carguen rápido). `img/og-image.jpg` es la imagen que aparece al compartir el sitio; su plantilla está en `.github/scripts/og-image.html` (si cambia el horario, edítala y vuelve a generar la imagen de 1200x630).
- `predicaciones.json` y `eventos.json` los actualiza solos la tarea de GitHub Actions `predicaciones.yml`: lee el canal de YouTube y el calendario público de Google de la iglesia.

## Eventos con fecha

Un evento se muestra hasta la fecha de su atributo `data-hasta="AAAA-MM-DD"` y se oculta solo al día siguiente (hora de Chile).

## En vivo

Los domingos de 10:50 a 13:15 (hora de Chile) el botón "Ver en vivo" se pone rojo y el reproductor muestra la transmisión en directo del canal.

## Canasta para el Pastor (página privada)

`canasta-pastor.html` es una página que no aparece en el menú ni en el buscador (`noindex`). Los hermanos se anotan con su nombre o familia y marcan una o varias formas de aportar: llevar un producto, un monto para mercadería o un aguinaldo monetario (cada aporte queda como una fila en la planilla). Las inscripciones se guardan en una planilla de Google; la página solo muestra los productos ya cubiertos, cuántos se han anotado y el total reunido (los nombres y el monto de cada persona se ven solo en la planilla).

Solo funciona con el enlace completo, que lleva una clave: `https://porsugracia.cl/canasta-pastor.html#k=CLAVE`. La clave no está en el repositorio. Sin ella la página dice que el enlace no está completo. Para probar el diseño sin planilla: `canasta-pastor.html#demo`.

### Conectar la planilla (una sola vez, unos 10 minutos)

1. En Google Drive crea una planilla nueva, por ejemplo "Canasta Pastor 2026".
2. En la planilla: **Extensiones > Apps Script**. Borra lo que aparece y pega todo el contenido de `.github/scripts/canasta-apps-script.gs`. Guarda.
3. En Apps Script, abre **Configuración del proyecto** (el engranaje) > **Propiedades del script** > **Agregar propiedad**. Nombre: `CLAVE`. Valor: una palabra difícil de adivinar, por ejemplo `belen-pesebre-4821`. Guarda.
4. Arriba a la derecha: **Implementar > Nueva implementación**. Tipo: **Aplicación web**. Ejecutar como: **Yo**. Quién tiene acceso: **Cualquier usuario**. Presiona **Implementar** y autoriza con tu cuenta de Google (si aparece "Google no verificó esta app", entra en "Configuración avanzada" y continúa: es tu propio script).
5. Copia la **URL de la aplicación web** (termina en `/exec`) y pégala en `API_URL` dentro de `canasta-pastor.html` (bloque CONFIGURACIÓN al final del archivo).
6. Envía a los hermanos el enlace: `https://porsugracia.cl/canasta-pastor.html#k=` seguido de tu clave.

Las inscripciones aparecen en la hoja "Inscripciones" de la planilla, con fecha, nombre, tipo, producto, cantidad, monto y comentario. Ahí puedes corregir o borrar filas. Si cambias el código del script, usa **Implementar > Administrar implementaciones > Editar > Nueva versión** para que la URL siga siendo la misma.

En el mismo bloque CONFIGURACIÓN puedes cambiar la fecha de entrega, la lista de ideas de productos y los datos de la cuenta para transferir (`CUENTA`), que aparecen al marcar "Aporte para mercadería" o "Aguinaldo monetario".

### Inscripciones de ejemplo

- Para ver la página con datos de muestra sin tocar la planilla, abre `canasta-pastor.html#demo`: trae 9 inscripciones de ejemplo (3 productos, 3 en mercadería y 3 de aguinaldo) que viven solo en ese navegador.
- Para que los ejemplos aparezcan en la página real: en Apps Script elige la función `agregarEjemplos` en la lista de arriba y presiona **Ejecutar**. Se agregan 9 filas con la palabra `EJEMPLO` en Comentario. Para quitarlas, ejecuta `borrarEjemplos`: borra solo esas filas.
