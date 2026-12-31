// Contador de visitas (GoatCounter), sem cookies. Desligado enquanto CODIGO estiver vazio.
// Para ligar: crie a conta em https://www.goatcounter.com e ponha aqui o código dela (o começo do endereço).
(() => {
  const CODIGO = '';
  if (!CODIGO || navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;
  // Guarda só a data da última visita, para saber se a pessoa voltou em outro dia. A data não é enviada.
  let voltou = false;
  try {
    const d = new Date(), hoje = [d.getFullYear(), d.getMonth() + 1, d.getDate()].join('-'), antes = localStorage.getItem('jogai_visita');
    voltou = !!antes && antes !== hoje;
    localStorage.setItem('jogai_visita', hoje);
  } catch {}
  const s = document.createElement('script');
  s.async = true; s.src = 'https://gc.zgo.at/count.js';
  s.dataset.goatcounter = 'https://' + CODIGO + '.goatcounter.com/count';
  s.onload = () => { if (voltou && window.goatcounter && goatcounter.count) goatcounter.count({ path: 'voltou-outro-dia', title: 'Voltou em outro dia', event: true }); };
  document.head.append(s);
})();
