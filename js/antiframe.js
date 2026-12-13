/*
 * Proteção contra clickjacking: impede que outro site abra estas páginas dentro de um <iframe>
 * escondido para enganar cliques. (O GitHub Pages não deixa configurar o cabeçalho
 * X-Frame-Options / frame-ancestors, então a proteção é feita aqui.)
 * Molduras do próprio site (mesma origem) continuam permitidas.
 */
(function () {
  var emMoldura = window.top !== window.self;
  var mesmaOrigem = false;
  if (emMoldura) {
    try { mesmaOrigem = window.top.location.origin === window.location.origin; } catch (e) { mesmaOrigem = false; }
  }
  if (emMoldura && !mesmaOrigem) {
    try { window.top.location.replace(window.location.href); } catch (e) { /* sem permissão: segue escondida */ }
    return; // a classe "protegido" continua: a página fica invisível dentro da moldura
  }
  document.documentElement.classList.remove("protegido");
})();
