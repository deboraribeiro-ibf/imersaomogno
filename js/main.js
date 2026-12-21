/* =========================================================
   Workshop do Mogno Africano — comportamento da LP
   Sem dependências. Tudo que muda de evento para evento fica em CONFIG.
   ========================================================= */
const CONFIG = {
  // Links dos botões (deixe "" enquanto não existirem: o botão cai na âncora indicada)
  links: {
    simulacao: { url: "https://ibflorestas.com.br/simulador-workshop/", fallback: "#inscricao" },  // simulador no site do IBF
    contato:   { url: "https://wa.me/5511985320039", fallback: "#duvidas" } // WhatsApp de dúvidas gerais
  },
  // Formulário de pré-inscrição do RD Station (código de incorporação: RD > Conversão > Formulários > Integrar ao site)
  // Cole aqui os dois valores de new RDStationForms('IDENTIFICADOR', 'TOKEN'). Vazio: aparece o botão de WhatsApp.
  rdForm: { id: "", token: "UA-8937815-4" },
  // IDs dos vídeos no YouTube (só o ID, ex.: "dQw4w9WgXcQ")
  videos: {
    hero: "ggpAV-8u3R0",          // vídeo principal, na hero
    comoFunciona: "mL0Tfs-wlow",  // antigo vídeo da hero (sem uso no momento)
    afterMovie: "5o5UPxLktFs"
  }
};

(() => {
  "use strict";
  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Ano no rodapé ---------- */
  $$("[data-year]").forEach(el => (el.textContent = new Date().getFullYear()));

  /* ---------- Links configuráveis ---------- */
  $$("[data-link]").forEach(a => {
    const cfg = CONFIG.links[a.dataset.link];
    if (!cfg) return;
    if (cfg.url) {
      a.href = cfg.url;
      if (/^https?:/.test(cfg.url)) { a.target = "_blank"; a.rel = "noopener"; }
    } else {
      a.href = cfg.fallback;
    }
  });

  /* ---------- Formulário do RD Station (mesmo padrão da LP Floresta Modelo) ---------- */
  (() => {
    const slot = document.getElementById("rd-form-slot");
    const fallback = document.getElementById("rd-fallback");
    if (!slot) return;
    const showFallback = (falhou = true) => {
      if (slot.children.length) return;
      const p = fallback.querySelector("[data-msg-erro]");
      if (falhou && p) p.textContent = p.dataset.msgErro;
      fallback.hidden = false;
    };
    const { id, token } = CONFIG.rdForm;
    if (!id) return showFallback(false);
    slot.id = id;                                   // o RD procura o elemento pelo identificador do formulário
    const sc = document.createElement("script");
    sc.src = "https://d335luupugsy2.cloudfront.net/js/rdstation-forms/stable/rdstation-forms.min.js";
    sc.onload = () => { try { new RDStationForms(id, token).createForm(); } catch (e) { showFallback(); } };
    sc.onerror = () => showFallback();
    document.body.append(sc);
    setTimeout(() => showFallback(), 8000);                 // bloqueador ou rede lenta: WhatsApp no lugar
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
    $(".video__play", box).addEventListener("click", () => {
      const f = document.createElement("iframe");
      f.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
      f.title = $(".video__play", box).getAttribute("aria-label").replace(/^Assistir ao (vídeo )?/, "");
      f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
      f.allowFullscreen = true;
      box.replaceChildren(f);
    });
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
    const track = $(".gal__track", gal);
    const originals = $$(".gal__item", track);
    // duplica as fotos para o movimento não ter emenda; a cópia fica fora da leitura e do Tab
    originals.forEach(li => {
      const c = li.cloneNode(true);
      c.setAttribute("aria-hidden", "true");
      $("button", c).tabIndex = -1;
      track.append(c);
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
    $$(".gal__btn", track).forEach((b, i) => b.addEventListener("click", () => {
      show(i % originals.length);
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
