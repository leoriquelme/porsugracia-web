/**
 * Canasta para el Pastor: guarda las inscripciones de canasta-pastor.html en una planilla de Google.
 *
 * Cómo instalarlo: ver la sección "Canasta para el Pastor" del README.md.
 * La clave NO va en este archivo (el repositorio es público): se guarda en
 * Configuración del proyecto > Propiedades del script, con el nombre CLAVE.
 */

const HOJA = 'Inscripciones';
const COLUMNAS = ['Fecha', 'Nombre', 'Tipo', 'Producto', 'Cantidad', 'Monto', 'Comentario'];
const TIPOS = { producto: 'Producto', mercaderia: 'Mercadería (monto)', dinero: 'Aguinaldo en plata' };

function hoja_() {
  const libro = SpreadsheetApp.getActiveSpreadsheet();
  let h = libro.getSheetByName(HOJA);
  if (!h) {
    h = libro.insertSheet(HOJA);
    h.appendRow(COLUMNAS);
    h.setFrozenRows(1);
    h.getRange(1, 1, 1, COLUMNAS.length).setFontWeight('bold');
    h.getRange('F:F').setNumberFormat('$#,##0');
  }
  return h;
}

function claveOk_(k) {
  const clave = PropertiesService.getScriptProperties().getProperty('CLAVE');
  return !!clave && String(k || '') === clave;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// Lo que ven los hermanos: productos, cuántos se anotaron y el TOTAL en dinero.
// Nunca nombres ni montos de cada persona: eso queda solo en la planilla.
function lista_() {
  const h = hoja_();
  const n = h.getLastRow() - 1;
  if (n < 1) return { ok: true, filas: [], total: 0, anotados: 0 };
  const datos = h.getRange(2, 1, n, COLUMNAS.length).getValues();
  const inverso = { 'Producto': 'producto', 'Mercadería (monto)': 'mercaderia', 'Aguinaldo en plata': 'dinero' };
  let total = 0;
  const personas = {};
  const filas = datos.filter(f => f[1]).map(f => {
    total += Number(f[5]) || 0;
    personas[String(f[1]).trim().toLowerCase()] = true;
    return { tipo: inverso[f[2]] || 'producto', producto: String(f[3]), cantidad: String(f[4]) };
  });
  return { ok: true, filas: filas, total: total, anotados: Object.keys(personas).length };
}

function texto_(v, max) {
  // Quita saltos y evita que un texto se interprete como fórmula en la planilla.
  let s = String(v || '').replace(/\s+/g, ' ').trim().slice(0, max);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function doGet(e) {
  if (!claveOk_(e.parameter.k)) return json_({ ok: false, error: 'clave' });
  return json_(lista_());
}

function doPost(e) {
  let d;
  try { d = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, error: 'datos' }); }
  if (!claveOk_(d.k)) return json_({ ok: false, error: 'clave' });

  const tipo = TIPOS[d.tipo] ? d.tipo : null;
  const nombre = texto_(d.nombre, 80);
  const producto = tipo === 'producto' ? texto_(d.producto, 80) : '';
  const monto = tipo === 'producto' ? 0 : Math.max(0, Math.min(10000000, Math.round(Number(d.monto) || 0)));
  if (!tipo || !nombre) return json_({ ok: false, error: 'datos' });
  if (tipo === 'producto' && !producto) return json_({ ok: false, error: 'datos' });
  if (tipo !== 'producto' && monto < 100) return json_({ ok: false, error: 'datos' });

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    hoja_().appendRow([new Date(), nombre, TIPOS[tipo], producto,
      tipo === 'producto' ? texto_(d.cantidad, 30) : '', monto || '', texto_(d.nota, 200)]);
  } finally {
    lock.releaseLock();
  }
  return json_(lista_());
}

// ===== Ejemplos para ver cómo luce la página =====
// En Apps Script elige la función en la lista de arriba y presiona "Ejecutar".
// agregarEjemplos: agrega 9 filas marcadas con "EJEMPLO" en Comentario.
// borrarEjemplos: borra solo las filas marcadas con "EJEMPLO"; las inscripciones reales no se tocan.
const MARCA_EJEMPLO = 'EJEMPLO';

function agregarEjemplos() {
  const h = hoja_();
  const ahora = new Date();
  [
    ['Familia Muñoz', 'Producto', 'Pan de pascua', '2', ''],
    ['Hna. Carmen', 'Producto', 'Café', '1 frasco', ''],
    ['Familia Rojas', 'Producto', 'Aceite', '2 botellas', ''],
    ['Hno. Pedro', 'Mercadería (monto)', '', '', 15000],
    ['Familia Díaz', 'Mercadería (monto)', '', '', 20000],
    ['Hna. Rosa', 'Mercadería (monto)', '', '', 10000],
    ['Familia Torres', 'Aguinaldo en plata', '', '', 30000],
    ['Hno. Luis', 'Aguinaldo en plata', '', '', 20000],
    ['Familia Vega', 'Aguinaldo en plata', '', '', 25000]
  ].forEach(f => h.appendRow([ahora, f[0], f[1], f[2], f[3], f[4], MARCA_EJEMPLO]));
}

function borrarEjemplos() {
  const h = hoja_();
  const n = h.getLastRow();
  for (let fila = n; fila >= 2; fila--) {
    if (String(h.getRange(fila, 7).getValue()).trim() === MARCA_EJEMPLO) h.deleteRow(fila);
  }
}
