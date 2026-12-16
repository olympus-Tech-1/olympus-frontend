/* En qué hoja del informe está una pieza.

   Los informes de BM traen una hoja de resumen con la lista de todas las piezas y, después, una
   hoja por pieza que dice "Nº SERIE: <número>". Se abre en esa hoja, y solo en esa: si el número
   aparece en otro lado (el resumen, o "Equipo / SAP" en los informes de equipos), no cuenta y el
   visor abre en la hoja 1. Los equipos (muchas piezas con un solo tag) se leen desde el principio:
   a ellos y a sus piezas ni se les pasa el número (ver CertRow en ui.jsx).
   El número se compara entero: hay series parecidas (CC120517.5/2-1 y CC120517.1/2-2,
   EE01J01539 y EE01J01539-1).

   textos: el texto de cada hoja, en orden (textos[0] es la hoja 1). Devuelve el Nº de hoja o null. */
const limpiar = (s) => String(s ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');
const escapar = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function hojaDePieza(textos, serie) {
  const exacta = String(serie ?? '').trim().toUpperCase();
  const buscado = limpiar(exacta);
  if (buscado.length < 5) return null; // muy corto: coincidiría con cualquier número
  const num = escapar(exacta).replace(/\s+/g, '\\s*');
  // entero: después no sigue otra letra o número, tampoco tras un - . / (EE01J01539 no es EE01J01539-1)
  const reSerie = new RegExp(`N\\s*[º°O.]?\\s*(DE\\s*)?SERIE\\s*:?\\s*${num}(?![A-Z0-9])(?![-./][A-Z0-9])`);
  const n = textos.findIndex((x) => reSerie.test(String(x ?? '').toUpperCase()));
  return n >= 0 ? n + 1 : null;
}
