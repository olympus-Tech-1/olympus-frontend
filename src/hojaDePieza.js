/* En qué hoja del informe está una pieza.

   Los informes de BM traen una hoja de resumen con la lista de todas las piezas y, después, una
   hoja por pieza que dice "Nº SERIE: <número>". Se busca el Nº de serie en el texto de cada hoja,
   en este orden de preferencia:
     1. la hoja donde aparece justo después de "Nº SERIE:" (la hoja propia de la pieza);
     2. una hoja donde aparece y que no es la de detalle ("REPORTE DE INSPECCIÓN - DETALLE");
     3. cualquier hoja donde aparece (si el informe no tiene hoja por pieza, se abre en el resumen).
   El número se compara entero: hay series parecidas (CC120517.5/2-1 y CC120517.1/2-2,
   EE01J01539 y EE01J01539-1). Si así no aparece en ninguna (el PDF lo partió en pedazos), se busca
   sin espacios ni signos. Sin coincidencias, null (el visor abre en la hoja 1).

   textos: el texto de cada hoja, en orden (textos[0] es la hoja 1). Devuelve el Nº de hoja o null. */
const limpiar = (s) => String(s ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');
const escapar = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function hojaDePieza(textos, serie) {
  const exacta = String(serie ?? '').trim().toUpperCase();
  const buscado = limpiar(exacta);
  if (buscado.length < 5) return null; // muy corto: coincidiría con cualquier número
  const num = escapar(exacta).replace(/\s+/g, '\\s*');
  // entero: ni antes ni después sigue otra letra o número, tampoco tras un - . / (EE01J01539-1)
  const fin = '(?![A-Z0-9])(?![-./][A-Z0-9])';
  const ini = '(?<![A-Z0-9])(?<![A-Z0-9][-./])';
  const reSerie = new RegExp(`N\\s*[º°O.]?\\s*(DE\\s*)?SERIE\\s*:?\\s*${num}${fin}`);
  const reNum = new RegExp(`${ini}${num}${fin}`);
  const t = textos.map((x) => String(x ?? '').toUpperCase());
  const hojas = (f) => t.map((x, i) => (f(x) ? i + 1 : 0)).filter(Boolean);

  const propias = hojas((x) => reSerie.test(x));
  if (propias.length) return propias[0];
  let con = hojas((x) => reNum.test(x));
  if (!con.length) con = hojas((x) => limpiar(x).includes(buscado));
  if (!con.length) return null;
  return con.find((n) => !t[n - 1].includes('DETALLE')) || con[0];
}
