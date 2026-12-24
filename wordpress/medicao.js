/* Aviso de cookies e medição do site workshopmognoafricano.org.br.
   Colado uma vez no WordPress, em Divi > Opções do Tema > Integração, no campo do <head>:
     <script src="https://deboraribeiro-ibf.github.io/imersaomogno/wordpress/medicao.js"></script>
   Substitui os códigos do Pixel da Meta e do Google Tag Manager que ficavam nesse campo.
   Nada do Google, da Meta ou do RD Station carrega antes da escolha do visitante. */
window.IBF_MEDICAO = {
  gtm: "GTM-NHG355N",
  pixel: "612015135880699",
  rd: "https://d335luupugsy2.cloudfront.net/js/loader-scripts/4fccbb86-3234-4930-8ae4-4da2dcea557e-loader.js",  // só na LP
  // botão flutuante da LP: mesmo número da Floresta Modelo, com mensagem e origem próprias
  whatsapp: "554391007361",
  mensagem: "Olá! Tenho interesse na inscrição da Imersão do Investimento em Mogno Africano.",
  origem: "Site da Imersão"
};
window.CONSENTIMENTO = {
  politica: "https://workshopmognoafricano.org.br/politicas-de-privacidade-workshop/",
  cor: "#22243D"
};

/* ---------- Aviso de cookies ---------- */
(function () {
  "use strict";
  var CFG = window.CONSENTIMENTO || {}, CHAVE = "ibf_consentimento", VERSAO = 1, DIAS = 180;
  var cor = CFG.cor || "#0C3733", caixa = null, voltar = null;

  function ler() {
    try {
      var c = JSON.parse(localStorage.getItem(CHAVE));
      if (!c || c.v !== VERSAO || Date.now() - c.em > DIAS * 864e5) return null;
      return { medicao: c.medicao === true, anuncios: c.anuncios === true };
    } catch (e) { return null; }
  }
  function salvar(medicao, anuncios) {
    var antes = ler(), esc = { medicao: medicao, anuncios: anuncios };
    try { localStorage.setItem(CHAVE, JSON.stringify({ v: VERSAO, em: Date.now(), medicao: medicao, anuncios: anuncios })); } catch (e) {}
    limpar(medicao, anuncios);
    fechar();
    document.dispatchEvent(new CustomEvent("consentimento", { detail: esc }));
    // retirou uma permissão já usada: recarrega para os códigos pararem
    if (antes && ((antes.medicao && !medicao) || (antes.anuncios && !anuncios))) location.reload();
  }
  // apaga os cookies que o Google e a Meta deixaram neste site
  function limpar(medicao, anuncios) {
    var h = location.hostname.split("."), dominios = [""];
    for (var i = 0; i < h.length - 1; i++) dominios.push("; domain=." + h.slice(i).join("."));
    document.cookie.split(";").forEach(function (c) {
      var n = c.split("=")[0].trim();
      if ((!medicao && /^(_ga|_gid|_gat|rdtrk|__trf)/.test(n)) || (!anuncios && /^(_fbp|_fbc|_gcl)/.test(n)))
        dominios.forEach(function (d) { document.cookie = n + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/" + d; });
    });
  }
  function fechar() {
    if (caixa) { caixa.remove(); caixa = null; }
    if (voltar && voltar.focus) voltar.focus();
    voltar = null;
  }
  var css = ".ck{position:fixed;z-index:2147483000;left:20px;bottom:20px;width:min(350px,calc(100vw - 24px));max-height:calc(100vh - 24px);overflow:auto;box-sizing:border-box;padding:16px 18px 14px;background:#fff;color:#3A4044;border:1px solid rgba(35,39,42,.08);border-radius:14px;box-shadow:0 8px 30px rgba(0,0,0,.12);font:400 13.5px/1.5 Montserrat,system-ui,sans-serif;text-align:left}" +
    ".ck *{box-sizing:border-box}.ck:focus{outline:none}.ck p{margin:0 0 12px;padding:0;color:inherit;font-size:13.5px;line-height:1.5}.ck a{color:inherit;text-decoration:underline;text-underline-offset:3px}" +
    ".ck__b{display:flex;align-items:center;gap:8px}.ck button{min-height:36px;margin:0;padding:6px 16px;border:1px solid rgba(35,39,42,.28);border-radius:999px;background:none;color:var(--ck);font:500 13px/1.2 Montserrat,system-ui,sans-serif;cursor:pointer;text-transform:none;letter-spacing:0;box-shadow:none;transition:background .15s,color .15s}" +
    ".ck button:hover{background:var(--ck);border-color:var(--ck);color:#fff}.ck button.ck__l{margin-left:auto;padding:6px 4px;border-color:transparent;font-weight:400;color:#50565A}.ck button.ck__l:hover{background:none;border-color:transparent;color:var(--ck);text-decoration:underline;text-underline-offset:3px}.ck :focus-visible{outline:2px solid var(--ck);outline-offset:2px}" +
    ".ck__o{margin:0 0 12px}.ck__o label{display:flex;gap:10px;align-items:flex-start;padding:7px 0;cursor:pointer;margin:0;font-weight:400}.ck__o input{flex:none;width:17px;height:17px;margin:2px 0 0;accent-color:var(--ck)}.ck__o b{font-weight:600;color:#23272A}.ck__o small{display:block;font-size:12.5px;line-height:1.4;color:#5B6165}.ck__o[hidden]{display:none}" +
    "@media (max-width:600px){.ck{left:12px;right:12px;width:auto;bottom:calc(12px + env(safe-area-inset-bottom))}.ck button{min-height:44px;padding:8px 18px}.ck__o label{padding:10px 0}}";

  function abrir(detalhe) {
    if (caixa) return;
    voltar = detalhe ? document.activeElement : null;
    if (!document.getElementById("ck-css")) {
      var st = document.createElement("style"); st.id = "ck-css"; st.textContent = css; document.head.appendChild(st);
    }
    var c = ler() || { medicao: false, anuncios: false };
    caixa = document.createElement("section");
    caixa.className = "ck"; caixa.setAttribute("role", "dialog"); caixa.setAttribute("aria-label", "Preferências de cookies"); caixa.setAttribute("aria-describedby", "ck-t"); caixa.tabIndex = -1; caixa.setAttribute("data-lenis-prevent", "");
    caixa.style.setProperty("--ck", cor);
    // texto fixo, sem dados do visitante
    caixa.innerHTML = '<p id="ck-t">Com a sua permissão, usamos cookies para medir visitas e anúncios. <a target="_blank" rel="noopener">Saiba mais</a></p>' +
      '<div class="ck__o" id="ck-o" hidden>' +
      '<label><input type="checkbox" checked disabled><span><b>Necessários</b><small>Página e formulário de pré-inscrição.</small></span></label>' +
      '<label><input type="checkbox" id="ck-m"><span><b>Medição</b><small>Google Analytics e RD Station</small></span></label>' +
      '<label><input type="checkbox" id="ck-a"><span><b>Anúncios</b><small>Google Ads e Meta</small></span></label></div>' +
      '<div class="ck__b"><button type="button" data-r>Recusar</button><button type="button" data-s>Aceitar</button>' +
      '<button type="button" class="ck__l" data-e aria-expanded="false" aria-controls="ck-o">Escolher</button></div>';
    var q = function (s) { return caixa.querySelector(s); };
    q("a").href = CFG.politica || "#";
    q("#ck-m").checked = c.medicao; q("#ck-a").checked = c.anuncios;
    q("[data-r]").onclick = function () { salvar(false, false); };
    q("[data-s]").onclick = function () { salvar(true, true); };
    q("[data-e]").onclick = function () {
      if (!q("#ck-o").hidden) return salvar(q("#ck-m").checked, q("#ck-a").checked);
      q("#ck-o").hidden = false; this.setAttribute("aria-expanded", "true"); this.textContent = "Salvar"; q("#ck-m").focus();
    };
    caixa.addEventListener("keydown", function (e) { if (e.key === "Escape" && ler()) fechar(); });
    document.body.insertBefore(caixa, document.body.firstChild);   // primeiro na ordem do teclado
    if (detalhe) { q("[data-e]").click(); }
  }
  window.Consentimento = { ler: ler, abrir: function () { abrir(true); } };
  document.addEventListener("click", function (e) {
    if (e.target.closest && e.target.closest("[data-cookies]")) { e.preventDefault(); abrir(true); }
  });
  function iniciar() { if (!ler()) abrir(false); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
})();

/* ---------- Medição, só depois da escolha ---------- */
(function () {
  "use strict";
  var CFG = window.IBF_MEDICAO, usado = null;
  function carregar(src) {
    var s = document.createElement("script"); s.async = true; s.src = src; document.head.appendChild(s);
  }
  function pronto(fn) {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn); else fn();
  }
  function naLP() { return !!document.querySelector("#imersao-lp-root,#imersao-lp"); }

  function medir(c) {
    if (!c || (!c.medicao && !c.anuncios)) return;
    // mudou a escolha com os códigos já carregados: recarrega para valer
    if (usado) { if (usado.medicao !== c.medicao || usado.anuncios !== c.anuncios) location.reload(); return; }
    usado = c;
    var dl = window.dataLayer = window.dataLayer || [];
    dl.length = 0;                                   // o que aconteceu antes do aceite não é enviado
    function gtag() { dl.push(arguments); }
    gtag("consent", "default", {
      analytics_storage: c.medicao ? "granted" : "denied",
      ad_storage: c.anuncios ? "granted" : "denied",
      ad_user_data: c.anuncios ? "granted" : "denied",
      ad_personalization: c.anuncios ? "granted" : "denied"
    });
    // sem permissão de anúncios, o GTM não dispara as tags da Meta (HTML personalizado)
    if (!c.anuncios) dl.push({ "gtm.blocklist": ["html", "nonGoogleScripts", "nonGooglePixels"] });

    if (c.anuncios) {
      (function (f, b, e, v, n, t, s) {
        if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
        if (!f._fbq) f._fbq = n; n.push = n; n.loaded = true; n.version = "2.0"; n.queue = [];
        t = b.createElement(e); t.async = true; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
      })(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
      window.fbq("init", CFG.pixel);
      window.fbq("track", "PageView");
    }
    dl.push({ "gtm.start": Date.now(), event: "gtm.js" });
    carregar("https://www.googletagmanager.com/gtm.js?id=" + CFG.gtm);
    if (c.medicao) pronto(function () { if (naLP()) carregar(CFG.rd); });
  }
  medir(window.Consentimento.ler());
  document.addEventListener("consentimento", function (e) { medir(e.detail); });

  pronto(function () {
    if (!naLP()) {
      // demais páginas do site: link no rodapé do tema para rever a escolha
      var rodape = document.querySelector("#footer-info,#footer-bottom .container");
      if (rodape) {
        var l = document.createElement("a");
        l.href = "#"; l.setAttribute("data-cookies", ""); l.textContent = "Preferências de cookies"; l.style.marginLeft = "12px";
        rodape.appendChild(l);
      }
      return;
    }
    // LP: WhatsApp simples, sem rastreamento, no lugar do botão flutuante do RD
    var st = document.createElement("style");
    st.textContent = "#bricks-component-iLC5NlKBEMsGMxVd_14QgQ-wrapper{display:none!important}" +
      "#wa-simples{position:fixed;right:20px;bottom:20px;z-index:2147482000;width:56px;height:56px;display:grid;place-items:center;border-radius:50%;background:#128C7E;color:#fff;box-shadow:0 6px 20px rgba(0,0,0,.22);transition:background .15s}" +
      "#wa-simples:hover{background:#0E7569}#wa-simples:focus-visible{outline:3px solid #22243D;outline-offset:3px;box-shadow:0 0 0 3px #fff}#wa-simples svg{width:30px;height:30px;display:block}" +
      "@media (max-width:767px){body:has(.sticky-cta) #wa-simples{bottom:92px}}";
    document.head.appendChild(st);
    var a = document.createElement("a");
    a.id = "wa-simples"; a.target = "_blank"; a.rel = "noopener";
    // a origem vai no fim da mensagem, com fonte e campanha do anúncio quando houver
    var qs = new URLSearchParams(location.search);
    var origem = [CFG.origem, qs.get("utm_source"), qs.get("utm_campaign")].filter(Boolean).map(function (v) { return v.slice(0, 60); }).join(" / ");
    a.href = "https://wa.me/" + CFG.whatsapp + "?text=" + encodeURIComponent(CFG.mensagem + "\n(Origem: " + origem + ")");
    a.setAttribute("aria-label", "Falar com a equipe pelo WhatsApp");
    a.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>';
    document.body.appendChild(a);
  });
})();
