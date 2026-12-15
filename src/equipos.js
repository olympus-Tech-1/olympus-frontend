// Lista del cliente con equipos: un equipo (lleva el tag) se muestra como una fila que se
// despliega con sus piezas; las piezas sueltas (con su propio tag) van como fila común.
// Las piezas de un equipo vienen del servidor con equipo_id = id del equipo.

const ORDEN = ['no_apto', 'overdue', 'due', 'certified', 'sin_cert'];
const peor = (estados) => ORDEN.find((s) => estados.includes(s)) || 'sin_cert';
const primero = (fechas) => fechas.filter(Boolean).sort()[0] || null;

// assets: ya con status y next_expiry. coincide(a): si la pieza pasa los filtros y la búsqueda.
// Devuelve filas: { tipo: 'pieza', a } o { tipo: 'equipo', a, piezas, visibles, status, next_expiry, abierto }
export function armarLista(assets, coincide, hayFiltro) {
  const porId = new Map(assets.map((a) => [a.id, a]));
  const hijos = new Map();
  for (const a of assets) {
    if (a.equipo_id != null && porId.has(a.equipo_id)) {
      if (!hijos.has(a.equipo_id)) hijos.set(a.equipo_id, []);
      hijos.get(a.equipo_id).push(a);
    }
  }
  const filas = [];
  for (const a of assets) {
    if (a.equipo_id != null && porId.has(a.equipo_id)) continue; // va adentro de su equipo
    const piezas = hijos.get(a.id);
    if (!piezas || !piezas.length) {
      if (coincide(a)) filas.push({ tipo: 'pieza', a });
      continue;
    }
    const status = peor([a.status, ...piezas.map((p) => p.status)]);
    const next_expiry = primero([a.next_expiry, ...piezas.map((p) => p.next_expiry)]);
    const eq = { ...a, status, next_expiry };
    const elMismo = coincide(eq);
    const quePasan = piezas.filter(coincide);
    if (!elMismo && !quePasan.length) continue;
    // con filtro o búsqueda: se ven (y se abren solas) las piezas que coinciden; si coincide solo el
    // equipo (por su nombre o N.º), todas. Sin filtro, todas y cerrado.
    const visibles = hayFiltro && quePasan.length ? quePasan : piezas;
    filas.push({ tipo: 'equipo', a, piezas, visibles, status, next_expiry, abierto: hayFiltro && quePasan.length > 0 });
  }
  return filas;
}
