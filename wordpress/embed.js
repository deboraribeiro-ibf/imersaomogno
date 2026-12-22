/* Carregador da LP da Imersão para o WordPress.
   No WordPress, um bloco "HTML personalizado" com só isto:
     <div id="imersao-lp-root"></div>
     <script src="https://deboraribeiro-ibf.github.io/imersaomogno/wordpress/embed.js"></script>
   Ele busca o conteúdo publicado no GitHub (wordpress/conteudo.html), carrega o CSS e só então mostra a página.
   Assim, qualquer mudança publicada no GitHub aparece no WordPress sem colar nada de novo. */
(function () {
  "use strict";
  var BASE = "https://deboraribeiro-ibf.github.io/imersaomogno/";
  var root = document.getElementById("imersao-lp-root");
  if (!root) return;
  document.documentElement.classList.add("js");
  root.style.minHeight = "100vh";
  root.style.background = "#22243D";

  function falhou() {
    root.innerHTML = '<p style="padding:48px 24px;text-align:center;color:#fff;font:16px/1.5 sans-serif">' +
      'Não foi possível carregar a página agora. <a style="color:#fff" href="' + BASE + '">Abrir a página da Imersão</a></p>';
  }
  function addCss(href) {
    return new Promise(function (ok) {
      var l = document.createElement("link");
      l.rel = "stylesheet"; l.href = href;
      l.onload = ok; l.onerror = ok;
      document.head.appendChild(l);
    });
  }

  fetch(BASE + "wordpress/conteudo.html", { cache: "no-cache" })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
    .then(function (html) {
      var tpl = document.createElement("template");
      tpl.innerHTML = html;
      var lp = tpl.content.querySelector("#imersao-lp");
      if (!lp) throw new Error("conteúdo inválido");
      addCss(lp.getAttribute("data-fonts"));
      return addCss(lp.getAttribute("data-css")).then(function () {
        root.replaceWith(tpl.content);
        (lp.getAttribute("data-js") || "").split(" ").filter(Boolean).forEach(function (src) {
          var s = document.createElement("script");
          s.src = src; s.async = false;            // mantém a ordem
          document.body.appendChild(s);
        });
      });
    })
    .catch(falhou);
})();
