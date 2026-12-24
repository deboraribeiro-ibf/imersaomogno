/* =========================================================
   Workshop do Mogno Africano — comportamento da LP
   Sem dependências. Tudo que muda de evento para evento fica em CONFIG.
   ========================================================= */
const CONFIG = {
  // Links dos botões (deixe "" enquanto não existirem: o botão cai na âncora indicada)
  links: {
    checkout:  { url: "", sameTab: true },  // Lastlink: link do checkout. Vazio = botões de compra inativos
    simulacao: { url: "https://ibflorestas.com.br/simulador-workshop/", fallback: "#inscricao" },  // simulador no site do IBF
    contato:   { url: "https://wa.me/554391007361?text=Ol%C3%A1!%20Tenho%20uma%20d%C3%BAvida%20sobre%20a%20Imers%C3%A3o%20do%20Investimento%20em%20Mogno%20Africano.%0A%28Origem%3A%20Site%20da%20Imers%C3%A3o%29", fallback: "#duvidas" } // WhatsApp de dúvidas gerais
  },
  // IDs dos vídeos no YouTube (só o ID, ex.: "dQw4w9WgXcQ")
  videos: {
    hero: "fqAIEYlnPT4",          // vídeo principal, na hero (começa sozinho, sem som)
    comoFunciona: "mL0Tfs-wlow",  // antigo vídeo da hero (sem uso no momento)
    afterMovie: "5o5UPxLktFs"
  }
};

(() => {
  "use strict";
  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Eventos para o Google Tag Manager (dataLayer) ----------
     Todos os eventos levam "local": a dobra onde a ação aconteceu (topo, sobre, inscricao, cabecalho, rodape…).
     Nenhum dado pessoal vai para o dataLayer. A lista completa está no README (seção Eventos). */
  const track = (event, params = {}) => (window.dataLayer = window.dataLayer || []).push({ event, ...params });
  const localDe = el => {
    if (el.closest(".site-header")) return "cabecalho";
    if (el.closest(".site-footer")) return "rodape";
    if (el.closest(".sticky-cta")) return "barra_fixa";
    const sec = el.closest("section[id]");
    if (sec) return sec.id;
    return el.closest(".section--stats") ? "numeros" : el.closest(".section--quotes") ? "depoimentos" : "pagina";
  };

  /* ---------- Ano no rodapé ---------- */
  $$("[data-year]").forEach(el => (el.textContent = new Date().getFullYear()));

  /* ---------- Links configuráveis ---------- */
  // Proteção: o checkout só aceita endereço https da Lastlink. Qualquer outro fica como "sem link".
  const checkoutSeguro = url => {
    try { const u = new URL(url); return u.protocol === "https:" && /(^|\.)lastlink\.com$/.test(u.hostname); }
    catch { return false; }
  };
  if (CONFIG.links.checkout.url && !checkoutSeguro(CONFIG.links.checkout.url)) {
    console.warn("Link de checkout ignorado: use um endereço https da Lastlink.");
    CONFIG.links.checkout.url = "";
  }
  // Sem link da Lastlink: botões de compra ficam inativos (visíveis, sem clique)
  if (!CONFIG.links.checkout.url) {
    $$('[data-link="checkout"]').forEach(a => {
      a.removeAttribute("href");
      a.setAttribute("aria-disabled", "true");
      a.setAttribute("role", "link");
      a.classList.add("is-disabled");
      a.title = "Link de pagamento em breve";
    });
    $$("[data-checkout-note]").forEach(p => (p.textContent = "Link de pagamento em breve"));
    document.querySelector(".sticky-cta")?.remove();   // barra fixa do celular só faz sentido com o link
    document.body.classList.add("sem-checkout");
  }

  $$("[data-link]").forEach(a => {
    const cfg = CONFIG.links[a.dataset.link];
    if (!cfg || a.classList.contains("is-disabled")) return;
    if (cfg.url) {
      a.href = cfg.url;
      if (/^https?:/.test(cfg.url) && !cfg.sameTab) { a.target = "_blank"; a.rel = "noopener"; }
      if (a.dataset.link === "checkout") a.addEventListener("click", () =>
        track("clique_checkout", { cta: a.dataset.cta || "", local: localDe(a), value: 900, currency: "BRL" }));
    } else {
      a.href = cfg.fallback;
    }
  });

  /* ---------- WhatsApp: acrescenta fonte e campanha do anúncio à origem da mensagem ---------- */
  const utm = new URLSearchParams(location.search);
  const campanha = ["utm_source", "utm_campaign"].map(k => (utm.get(k) || "").slice(0, 60)).filter(Boolean).join(" / ");
  if (campanha) $$("a[data-wa]").forEach(a => {
    const [base, texto] = a.href.split("?text=");
    a.href = base + "?text=" + encodeURIComponent(decodeURIComponent(texto).replace(/\)$/, () => " / " + campanha + ")"));
  });

  /* ---------- Pré-inscrição: envia para a conversão "workshop" do RD Station ---------- */
  (() => {
    const form = document.getElementById("lead-form");
    if (!form) return;
    const sink = document.querySelector('iframe[name="rd-sink"]');
    const ok = document.getElementById("form-success");
    const formErr = document.getElementById("form-err");
    const digits = v => (v || "").replace(/\D/g, "");

    // máscaras leves
    const cel = form.elements.mobile_phone, cpf = form.elements.cf_cpf;
    cel.addEventListener("input", () => {
      const d = digits(cel.value).slice(0, 11);
      cel.value = d.length > 10 ? d.replace(/(\d{2})(\d{5})(\d{0,4})/, "($1) $2-$3")
               : d.length > 6 ? d.replace(/(\d{2})(\d{4})(\d{0,4})/, "($1) $2-$3")
               : d.length > 2 ? d.replace(/(\d{2})(\d{0,5})/, "($1) $2") : d;
    });
    cpf.addEventListener("input", () => {
      const d = digits(cpf.value).slice(0, 11);
      cpf.value = d.replace(/(\d{3})(\d)/, "$1.$2").replace(/(\d{3})(\d)/, "$1.$2").replace(/(\d{3})(\d{1,2})$/, "$1-$2");
    });

    const cpfValido = c => {
      c = digits(c);
      if (c.length !== 11 || /^(\d)\1+$/.test(c)) return false;
      for (let t = 9; t < 11; t++) {
        let s = 0;
        for (let i = 0; i < t; i++) s += +c[i] * (t + 1 - i);
        if (((10 * s) % 11) % 10 !== +c[t]) return false;
      }
      return true;
    };
    const regras = {
      name: v => v.trim().length >= 3 || "Informe seu nome completo.",
      email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || "Informe um e-mail válido.",
      mobile_phone: v => digits(v).length >= 10 || "Informe o celular com DDD.",
      cf_cpf: v => cpfValido(v) || "Confira o CPF.",
      cf_profissao_ii: v => !!v || "Selecione sua profissão.",
      cf_endereco_completo_p_envio_do_livro: v => v.trim().length >= 10 || "Informe o endereço completo, com CEP e cidade."
    };
    const checar = el => {
      const r = regras[el.name](el.value);
      const err = document.getElementById(el.id + "-err");
      const msg = r === true ? "" : r;
      err.textContent = msg;
      if (msg) { el.setAttribute("aria-invalid", "true"); el.setAttribute("aria-describedby", err.id); }
      else { el.removeAttribute("aria-invalid"); el.removeAttribute("aria-describedby"); }
      return !msg;
    };
    form.addEventListener("focusin", () => track("formulario_iniciado", { form_id: "imersao_workshop" }), { once: true });
    Object.keys(regras).forEach(n => form.elements[n].addEventListener("blur", e => { if (e.target.value) checar(e.target); }));

    // origem do lead (cookies do código de monitoramento do RD), como na LP do RD
    const cookie = n => (document.cookie.match("(^|;)\\s*" + n + "=([^;]*)") || [])[2] || "";
    // cookie malformado não pode travar o envio
    const decodificar = v => { try { return decodeURIComponent(v); } catch { return ""; } };
    const preencherOrigem = () => {
      form.elements.traffic_source.value = decodificar(cookie("__trf.src"));
      form.elements.c_utmz.value = decodificar(cookie("__utmz"));
      try { form.elements.client_tracking_id.value = JSON.parse(decodeURIComponent(cookie("rdtrk"))).id || ""; } catch (e) {}
    };

    let enviando = false;
    form.addEventListener("submit", e => {
      e.preventDefault();
      formErr.textContent = "";
      const campos = Object.keys(regras).map(n => form.elements[n]);
      const invalidos = campos.filter(el => !checar(el));
      if (invalidos.length) {
        track("formulario_erro", { form_id: "imersao_workshop", campos: invalidos.map(el => el.name).join(",") });
        invalidos[0].focus(); return;
      }
      if (enviando) return;
      enviando = true;
      const btn = form.querySelector('button[type="submit"]');
      btn.disabled = true; btn.textContent = "Enviando…";
      preencherOrigem();
      // envia os números do celular com +55 e o CPF só com dígitos, como a LP do RD
      const celOrig = cel.value, cpfOrig = cpf.value;
      cel.value = "+55" + digits(celOrig); cpf.value = digits(cpfOrig);
      let terminou = false;
      const concluir = () => {
        if (terminou) return; terminou = true;
        track("pre_inscricao_enviada", { form_id: "imersao_workshop", local: "inscricao" });
        form.hidden = true; ok.hidden = false; ok.focus();
      };
      sink.addEventListener("load", concluir, { once: true });
      form.submit();
      cel.value = celOrig; cpf.value = cpfOrig;
      setTimeout(() => {
        if (terminou) return;
        enviando = false; btn.disabled = false; btn.textContent = "Enviar pré-inscrição";
        formErr.innerHTML = 'Não conseguimos confirmar o envio. Tente de novo ou faça sua pré-inscrição pelo <a href="https://wa.me/554391007361?text=Ol%C3%A1!%20Quero%20fazer%20minha%20pr%C3%A9-inscri%C3%A7%C3%A3o%20na%20Imers%C3%A3o%20do%20Investimento%20em%20Mogno%20Africano.%0A%28Origem%3A%20Site%20da%20Imers%C3%A3o%29" target="_blank" rel="noopener">WhatsApp</a>.';
      }, 15000);
    });
  })();

  /* ---------- Vídeos do YouTube: carregam só no clique ---------- */
  $$("[data-video]").forEach(box => {
    const id = CONFIG.videos[box.dataset.video];
    if (!id) return;                      // sem ID: fica o placeholder
    box.classList.add("has-video");
    const poster = document.createElement("img");
    poster.className = "video__poster";
    poster.alt = "";
    poster.loading = "lazy";
    poster.src = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
    box.prepend(poster);
    const titulo = $(".video__play", box).getAttribute("aria-label").replace(/^Assistir ao (vídeo )?/, "");
    const tocar = (auto = false) => {
      const f = document.createElement("iframe");
      // automático: começa sem som (regra dos navegadores) e em loop; o som liga pelo controle do YouTube
      const extra = auto ? `&mute=1&loop=1&playlist=${id}&playsinline=1` : "";
      f.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1${extra}`;
      f.title = titulo;
      f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
      f.allowFullscreen = true;
      box.replaceChildren(f);
    };
    $(".video__play", box).addEventListener("click", () => {
      track("video_play", { video: box.dataset.video, local: localDe(box) });
      tocar(false);
    });
    // vídeo da hero: começa sozinho depois que a página carrega (menos para quem pede menos movimento)
    if (box.hasAttribute("data-autoplay") && !reduceMotion) {
      const iniciar = () => setTimeout(() => { if (box.querySelector(".video__play")) tocar(true); }, 600);
      if (document.readyState === "complete") iniciar(); else addEventListener("load", iniciar, { once: true });
    }
  });

  /* ---------- Abas do FAQ ---------- */
  const tabs = $$('[role="tab"]');
  const select = tab => {
    tabs.forEach(t => {
      const on = t === tab;
      t.setAttribute("aria-selected", on);
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
    });
  };
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => select(t));
    t.addEventListener("keydown", e => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      const next = tabs[(i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length];
      select(next); next.focus();
    });
  });

  /* ---------- Cabeçalho, barra de progresso, CTA fixo e menu ativo ---------- */
  const header = $(".site-header");
  const bar = $(".progress span");
  const sticky = $(".sticky-cta");
  const hero = $(".hero");
  const tickets = $("#inscricao");
  let ticking = false;
  const onScroll = () => {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    header.classList.toggle("is-scrolled", y > 8);
    if (bar) bar.style.transform = `scaleX(${max > 0 ? Math.min(y / max, 1) : 0})`;
    if (sticky) {
      const pastHero = hero.getBoundingClientRect().bottom < 0;
      const r = tickets.getBoundingClientRect();
      const onTickets = r.top < innerHeight && r.bottom > 0;
      const on = pastHero && !onTickets;
      sticky.classList.toggle("is-on", on);
      sticky.setAttribute("aria-hidden", !on);
      $("a", sticky).tabIndex = on ? 0 : -1;
    }
    ticking = false;
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  const navLinks = $$(".topnav a");
  if ("IntersectionObserver" in window && navLinks.length) {
    const spy = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        navLinks.forEach(a => a.classList.toggle("is-current", a.getAttribute("href") === `#${e.target.id}`));
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    navLinks.forEach(a => { const s = $(a.getAttribute("href")); if (s) spy.observe(s); });
  }

  /* ---------- Galeria: faixa contínua + foto ampliada ---------- */
  const gal = $("[data-gallery]");
  if (gal) {
    const trilho = $(".gal__track", gal);
    const originals = $$(".gal__item", trilho);
    // duplica as fotos para o movimento não ter emenda; a cópia fica fora da leitura e do Tab
    originals.forEach(li => {
      const c = li.cloneNode(true);
      c.setAttribute("aria-hidden", "true");
      $("button", c).tabIndex = -1;
      trilho.append(c);
    });
    const toggle = $(".gal__toggle");
    toggle?.addEventListener("click", () => {
      const paused = gal.classList.toggle("is-paused");
      toggle.setAttribute("aria-pressed", paused);
      $(".gal__toggle-txt", toggle).textContent = paused ? "Retomar" : "Pausar";
    });

    const dlg = $(".lightbox");
    const big = $(".lightbox__img", dlg);
    let idx = 0;
    const show = i => {
      idx = (i + originals.length) % originals.length;
      const b = $("button", originals[idx]);
      big.src = b.dataset.full;
      big.alt = $("img", b).alt;
    };
    $$(".gal__btn", trilho).forEach((b, i) => b.addEventListener("click", () => {
      show(i % originals.length);
      track("galeria_foto_aberta", { foto: i % originals.length + 1, local: "edicoes" });
      dlg.showModal();
    }));
    $(".lightbox__close", dlg).addEventListener("click", () => dlg.close());
    $(".lightbox__nav--prev", dlg).addEventListener("click", () => show(idx - 1));
    $(".lightbox__nav--next", dlg).addEventListener("click", () => show(idx + 1));
    dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener("keydown", e => {
      if (e.key === "ArrowRight") show(idx + 1);
      if (e.key === "ArrowLeft") show(idx - 1);
    });
  }

  /* ---------- Cliques: WhatsApp, menu e links externos ---------- */
  document.addEventListener("click", e => {
    const a = e.target.closest("a[href]");
    if (!a || a.dataset.link === "checkout") return;
    const href = a.getAttribute("href");
    if (/wa\.me\//.test(href)) track("clique_whatsapp", { local: localDe(a), numero: href.match(/wa\.me\/(\d+)/)?.[1] || "" });
    else if (href.startsWith("#")) track("clique_menu", { destino: href.slice(1) || "topo", local: localDe(a) });
    else if (/^https?:/.test(href) && new URL(href).hostname !== location.hostname)
      track("clique_link_externo", { url: href.split("?")[0], local: localDe(a) });
  });

  /* ---------- FAQ: pergunta aberta ---------- */
  $$("#duvidas details").forEach(d => d.addEventListener("toggle", () => {
    if (d.open && !d.dataset.vista) {
      d.dataset.vista = "1";
      track("faq_aberta", { pergunta: $("summary", d).textContent.trim().slice(0, 100), aba: d.closest('[role="tabpanel"]')?.id || "" });
    }
  }));

  /* ---------- Dobras vistas (uma vez cada): mostra até onde a pessoa chegou ---------- */
  if ("IntersectionObserver" in window) {
    const vistas = new IntersectionObserver(entries => entries.forEach(e => {
      if (!e.isIntersecting) return;
      track("secao_visualizada", { secao: e.target.id });
      vistas.unobserve(e.target);
    }), { threshold: 0.35 });
    $$("section[id]").forEach(s => vistas.observe(s));
  }

  /* ---------- Entradas suaves ---------- */
  const reveals = $$(".reveal");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    reveals.forEach(el => el.classList.add("is-in"));
  } else {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -10% 0px" });
    reveals.forEach(el => io.observe(el));
  }
})();
