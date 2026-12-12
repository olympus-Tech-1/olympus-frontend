import React from 'react';
import { createRoot } from 'react-dom/client';
import './tema.css';
import './styles.css';
import App from './App.jsx';
import { registerSW } from 'virtual:pwa-register';

// Versión nueva publicada: se instala y la app se recarga sola (antes quedaba la vieja
// hasta cerrarla y abrirla dos veces). Si queda abierta, revisa cada hora.
registerSW({
  immediate: true,
  onRegisteredSW(_url, reg) { if (reg) setInterval(() => reg.update().catch(() => {}), 60 * 60 * 1000); },
});

// Ambiente de pruebas (VITE_AMBIENTE=pruebas en Render): franja fija para que nadie lo confunda
// con producción. En producción la variable no está y no se muestra nada.
const PRUEBAS = import.meta.env.VITE_AMBIENTE === 'pruebas';
if (PRUEBAS) {
  document.title = 'PRUEBAS · ' + document.title;
  document.documentElement.classList.add('ambiente-pruebas');
}
const Franja = () => (
  <div className="franja-pruebas" role="status">
    AMBIENTE DE PRUEBAS · datos inventados · no grabar tags de equipos reales
  </div>
);

createRoot(document.getElementById('root')).render(PRUEBAS ? <><Franja /><App /></> : <App />);
