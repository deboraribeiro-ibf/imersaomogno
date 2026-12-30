/* Carregador da LP do Workshop do Mogno Africano para o WordPress.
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

  // O tema (Divi) bloqueia o zoom no celular. Libera, para quem precisa ampliar o texto.
  var vp = document.querySelector('meta[name="viewport"]');
  if (vp) vp.setAttribute("content", "width=device-width, initial-scale=1");

  // Esconde, só nesta página, o título, o cabeçalho e o rodapé do tema (Divi e temas de blocos).
  // Entra antes de tudo para o título não piscar na tela.
  var guarda = document.createElement("style");
  guarda.id = "imersao-lp-tema";
  guarda.textContent = [
    ".entry-title,.main_title,.et_pb_post_title,.page-title,.wp-block-post-title,",
    "#main-header,#top-header,#et-top-navigation,#main-footer,#footer-bottom,#sidebar,",
    "header.wp-block-template-part,footer.wp-block-template-part,.site-header:not(#imersao-lp .site-header),",
    ".site-footer:not(#imersao-lp .site-footer){display:none!important}",
    "#page-container{padding-top:0!important;margin-top:0!important}",
    "#main-content,#main-content .container,#left-area,#content-area,article.page,.entry-content,",
    ".wp-site-blocks,.wp-block-post-content{padding:0!important;margin:0!important;max-width:none!important;width:100%!important}",
    "#main-content .container:before{display:none!important}",
    "#main-content{background:transparent!important}"
  ].join("");
  document.head.appendChild(guarda);
  root.style.minHeight = "100vh";
  root.style.background = "#22243D";

  function falhou() {
    root.innerHTML = '<p style="padding:48px 24px;text-align:center;color:#fff;font:16px/1.5 sans-serif">' +
      'Não foi possível carregar a página agora. <a style="color:#fff" href="' + BASE + '">Abrir a página do Workshop</a></p>';
  }
  // Só carrega arquivos destas origens. Qualquer outro endereço no conteúdo é ignorado.
  var PERMITIDOS = [BASE, "https://fonts.googleapis.com/", "https://d335luupugsy2.cloudfront.net/js/loader-scripts/"];
  function permitido(url) {
    return typeof url === "string" && PERMITIDOS.some(function (p) { return url.indexOf(p) === 0; });
  }
  function addCss(href) {
    if (!permitido(href)) return Promise.resolve();
    return new Promise(function (ok) {
      var l = document.createElement("link");
      l.rel = "stylesheet"; l.href = href;
      l.onload = ok; l.onerror = ok;
      document.head.appendChild(l);
    });
  }

  // Esconde tudo do tema que fica fora da LP (cabeçalho, título, menus, rodapé), sem depender das classes do tema,
  // e libera os blocos em volta dela para o cabeçalho fixo e as animações funcionarem.
  // Ficam: a barra do administrador e botões flutuantes pequenos (ex.: widget de WhatsApp do site).
  function flutuantePequeno(el) {
    var cs = getComputedStyle(el);
    if (cs.position !== "fixed") return false;
    var r = el.getBoundingClientRect();
    return r.width < innerWidth * 0.6 && r.height < innerHeight * 0.6;
  }
  function limparTema(lp) {
    if (!lp) return;
    var el = lp;
    while (el.parentElement && el !== document.body) {
      var pai = el.parentElement;
      Array.prototype.forEach.call(pai.children, function (irmao) {
        if (irmao === el) return;
        var tag = irmao.tagName;
        if (tag === "SCRIPT" || tag === "STYLE" || tag === "LINK" || tag === "NOSCRIPT" || tag === "TEMPLATE") return;
        if (irmao.id === "wpadminbar" || irmao.classList.contains("ck") || flutuantePequeno(irmao)) return;   // .ck: aviso de cookies
        irmao.setAttribute("data-imersao-oculto", "");
        irmao.style.setProperty("display", "none", "important");
      });
      if (pai !== document.body) {
        ["padding", "margin", "border", "transform", "filter"].forEach(function (p) { pai.style.setProperty(p, p === "transform" || p === "filter" ? "none" : "0", "important"); });
        pai.style.setProperty("max-width", "none", "important");
        pai.style.setProperty("width", "auto", "important");
        pai.style.setProperty("overflow", "visible", "important");   // position:sticky precisa disso
        pai.style.setProperty("float", "none", "important");
        pai.style.setProperty("background", "transparent", "important");
      }
      el = pai;
    }
    document.body.style.setProperty("overflow-x", "visible", "important");
    document.body.style.setProperty("padding-top", "0", "important");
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
        limparTema(document.getElementById("imersao-lp"));
        // Com o aviso de cookies ativo (wordpress/medicao.js), o RD Station só carrega por ele, depois do aceite
        var comAviso = !!window.IBF_MEDICAO;
        var lista = document.querySelector("#imersao-lp .site-footer .footer-links");
        if (comAviso && lista) {
          var li = document.createElement("li"), pref = document.createElement("a");
          pref.href = "#"; pref.setAttribute("data-cookies", ""); pref.textContent = "Preferências de cookies";
          li.appendChild(pref); lista.appendChild(li);
        }
        (lp.getAttribute("data-js") || "").split(" ").filter(permitido).forEach(function (src) {
          if (comAviso && src === window.IBF_MEDICAO.rd) return;
          var s = document.createElement("script");
          s.src = src; s.async = false;            // mantém a ordem
          document.body.appendChild(s);
        });
      });
    })
    .catch(falhou);
})();
