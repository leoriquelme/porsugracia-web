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

// Lo que ven los hermanos: nombres y productos, y solo el TOTAL en dinero (no el monto de cada uno).
function lista_() {
  const h = hoja_();
  const n = h.getLastRow() - 1;
  if (n < 1) return { ok: true, filas: [], total: 0 };
  const datos = h.getRange(2, 1, n, COLUMNAS.length).getValues();
  const inverso = { 'Producto': 'producto', 'Mercadería (monto)': 'mercaderia', 'Aguinaldo en plata': 'dinero' };
  let total = 0;
  const filas = datos.filter(f => f[1]).map(f => {
    total += Number(f[5]) || 0;
    return { nombre: String(f[1]), tipo: inverso[f[2]] || 'producto', producto: String(f[3]), cantidad: String(f[4]) };
  });
  return { ok: true, filas: filas, total: total };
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
