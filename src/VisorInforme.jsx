import React, { useEffect, useRef, useState } from 'react';
import { X, Download, Loader2, FileText, Crosshair } from 'lucide-react';
import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { informePdf } from './api.js';
import { useEscape } from './ui.jsx';
import { hojaDePieza } from './hojaDePieza.js';

GlobalWorkerOptions.workerSrc = workerUrl;

/* Visor del informe en PDF, dentro de Olympus (en Android Chrome no abre PDFs solo).
   Dibuja las hojas una tras otra al ancho de la pantalla. Se carga recién al tocar "Ver informe".
   Con "serie" (Nº de serie de la pieza) busca la hoja de esa pieza, la dibuja primero y abre ahí. */
export default function VisorInforme({ numero, ibm, serie, onClose }) {
  useEscape(onClose);
  const cuerpo = useRef(null);
  const hojas = useRef(null);
  const datos = useRef(null);
  const [st, setSt] = useState({ cargando: true }); // { cargando } | { error } | { total, listas, hoja }

  // lleva la vista al principio de una hoja
  function irA(n) {
    const cv = hojas.current && hojas.current.children[n - 1];
    const caja = cuerpo.current;
    if (!cv || !caja) return;
    caja.scrollTop += cv.getBoundingClientRect().top - caja.getBoundingClientRect().top - 12;
  }

  useEffect(() => {
    let vivo = true;
    let doc = null;
    (async () => {
      try {
        const buf = await informePdf(numero, ibm);
        if (!vivo) return;
        datos.current = buf.slice(0); // copia para descargar (pdf.js se queda con el original)
        doc = await getDocument({ data: buf }).promise;
        if (!vivo) return;
        const total = doc.numPages;
        const caja = hojas.current;
        const ancho = Math.min(caja.clientWidth || 360, 1100);
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        // 1) todas las hojas en blanco y con su tamaño (así se puede ir directo a una), y su texto
        const lienzos = [];
        const textos = [];
        for (let n = 1; n <= total && vivo; n++) {
          const pag = await doc.getPage(n);
          const base = pag.getViewport({ scale: 1 });
          const vp = pag.getViewport({ scale: (ancho / base.width) * dpr });
          const cv = document.createElement('canvas');
          cv.width = vp.width; cv.height = vp.height;
          cv.style.width = '100%';
          cv.className = 'vi-hoja';
          cv.setAttribute('aria-label', `Hoja ${n} de ${total}`);
          caja.appendChild(cv);
          lienzos.push({ pag, cv, vp });
          if (serie) {
            const tc = await pag.getTextContent().catch(() => null);
            textos.push(tc ? tc.items.map((x) => x.str || '').join(' ') : '');
          }
        }
        if (!vivo) return;
        const hoja = serie ? hojaDePieza(textos, serie) : null;
        // 2) dibujarlas: primero la de la pieza (y abrir ahí), después el resto en orden
        const todas = Array.from({ length: total }, (_, i) => i + 1);
        const orden = hoja ? [hoja, ...todas.filter((n) => n !== hoja)] : todas;
        setSt({ total, listas: 0, hoja });
        let listas = 0;
        for (const n of orden) {
          if (!vivo) return;
          const { pag, cv, vp } = lienzos[n - 1];
          await pag.render({ canvasContext: cv.getContext('2d'), viewport: vp }).promise;
          listas++;
          if (!vivo) return;
          if (n === hoja && listas === 1) irA(hoja);
          setSt({ total, listas, hoja });
        }
      } catch (e) {
        if (vivo) setSt({ error: e.message || 'No se pudo abrir el informe.' });
      }
    })();
    return () => { vivo = false; if (doc) doc.destroy(); };
  }, [numero, ibm, serie]);

  function descargar() {
    if (!datos.current) return;
    const url = URL.createObjectURL(new Blob([datos.current], { type: 'application/pdf' }));
    const a = document.createElement('a');
    a.href = url; a.download = `Informe-${numero}${ibm ? `-IBM${ibm}` : ''}.pdf`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  return (
    <div className="vi" role="dialog" aria-label={`Informe ${numero}`}>
      <div className="vi-bar">
        <FileText size={16} color="var(--t-E7C15A)" />
        <div className="vi-tit">
          <b>Informe {numero}</b>{ibm ? <span> · IBM {ibm}</span> : null}
          {st.total ? <em>{st.listas < st.total ? `Cargando hojas: ${st.listas} de ${st.total}…` : `${st.total} ${st.total === 1 ? 'hoja' : 'hojas'}`}</em> : null}
        </div>
        {st.hoja ? <button className="axt-btn small" onClick={() => irA(st.hoja)} title={`Ir a la hoja de la pieza ${serie}`}><Crosshair size={13} /> <span className="vi-txt">Hoja {st.hoja}</span></button> : null}
        <button className="axt-btn small" onClick={descargar} disabled={!st.total} title="Descargar el PDF"><Download size={13} /> <span className="vi-txt">Descargar</span></button>
        <button className="axt-x sm" onClick={onClose} aria-label="Cerrar el informe"><X size={15} /></button>
      </div>
      <div ref={cuerpo} className="vi-cuerpo">
        {st.cargando && <div className="vi-estado"><Loader2 size={22} className="spin" /> Abriendo el informe…</div>}
        {st.error && <div className="vi-estado error">{st.error}</div>}
        <div ref={hojas} className="vi-hojas" />
      </div>
    </div>
  );
}
