#!/usr/bin/env python3
"""Gera a versão da LP para colar no WordPress.

Uso (na raiz do repositório):  python3 wordpress/build.py

Saídas:
  wordpress/pagina-imersao.html  -> conteúdo para o bloco "HTML personalizado"
  wordpress/styles-wp.css        -> css/styles.css com todos os seletores presos a #imersao-lp,
                                    para o tema do WordPress não interferir na página

Rode de novo sempre que mudar o index.html ou o css/styles.css.
"""
import re
from pathlib import Path

BASE = "https://deboraribeiro-ibf.github.io/imersaomogno/"
ROOT = Path(__file__).resolve().parent.parent
SCOPE = "#imersao-lp"
BODY_CLASSES = ("sem-checkout",)          # classes que o main.js coloca no <body>


# ---------------------------------------------------------------- CSS
def split_top(sel):
    """Divide uma lista de seletores pelas vírgulas de primeiro nível."""
    out, depth, cur = [], 0, ""
    for ch in sel:
        if ch in "([":
            depth += 1
        elif ch in ")]":
            depth -= 1
        if ch == "," and depth == 0:
            out.append(cur)
            cur = ""
        else:
            cur += ch
    out.append(cur)
    return [s.strip() for s in out if s.strip()]


def scope_selector(s):
    if s in (":root", "body"):
        return SCOPE
    if s == "html" or s.startswith("html"):
        return s                                   # regras do <html> ficam globais
    if s.startswith(".js "):
        return f".js {SCOPE} {s[4:]}"
    for c in BODY_CLASSES:
        if s.startswith(f".{c} "):
            return f".{c} {SCOPE} {s[len(c) + 2:]}"
    return f"{SCOPE} {s}"


def scope_block(css):
    out, i, n = [], 0, len(css)
    while i < n:
        j = css.find("{", i)
        if j < 0:
            out.append(css[i:])
            break
        head = css[i:j].strip()
        depth, k = 1, j + 1
        while depth and k < n:
            if css[k] == "{":
                depth += 1
            elif css[k] == "}":
                depth -= 1
            k += 1
        inner = css[j + 1:k - 1]
        if head.startswith("@media") or head.startswith("@supports"):
            out.append(f"{head}{{{scope_block(inner)}}}")
        elif head.startswith("@"):
            out.append(f"{head}{{{inner}}}")       # @keyframes etc. ficam como estão
        else:
            sels = ",".join(scope_selector(s) for s in split_top(head))
            out.append(f"{sels}{{{inner}}}")
        i = k
    return "\n".join(out)


css = (ROOT / "css/styles.css").read_text()
css = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
guard = f"""/* Gerado por wordpress/build.py a partir de css/styles.css. Não edite aqui. */
html{{overflow-x:clip}}
/* zera o que os temas costumam aplicar em textos, listas e imagens */
{SCOPE} :where(p,ul,ol,dl,dd,figure,blockquote,h1,h2,h3,h4){{margin:0;padding:0}}
{SCOPE} :where(ul,ol){{list-style:none}}
{SCOPE} :where(h1,h2,h3,h4,p,li,a,span,label,button){{text-transform:none}}
{SCOPE} img{{border:0;border-radius:0;box-shadow:none;margin:0}}
{SCOPE} :where(a){{text-decoration:inherit}}
{SCOPE} :where(button,input,select){{letter-spacing:normal;text-transform:none;box-shadow:none}}
"""
# vem por último, para não ser anulada pela regra do <body> (que zera margens)
bleed = f"""
/* a LP ocupa a largura toda, mesmo dentro da coluna de conteúdo do tema */
{SCOPE}{{position:relative;width:100vw;max-width:100vw;margin-left:calc(50% - 50vw)!important;margin-right:calc(50% - 50vw)!important}}
"""
# no <html> a variável --header-h não existe (ela vive em #imersao-lp): usa o valor fixo
corpo = scope_block(css).replace("scroll-padding-top:calc(var(--header-h) + 12px)", "scroll-padding-top:76px")
# barra do administrador do WordPress (só aparece para quem está logado)
bleed += f"""
html:has(body.admin-bar){{scroll-padding-top:108px}}
.admin-bar {SCOPE} .site-header{{top:32px}}
@media (max-width:782px){{html:has(body.admin-bar){{scroll-padding-top:122px}}.admin-bar {SCOPE} .site-header{{top:46px}}}}
@media (max-width:600px){{.admin-bar {SCOPE} .site-header{{top:0}}}}
"""
(ROOT / "wordpress/styles-wp.css").write_text(guard + corpo + bleed)

# ---------------------------------------------------------------- HTML
src = (ROOT / "index.html").read_text()
body = src[src.index("<body>") + 6:src.index("</body>")]
# o tema do WordPress já tem o GTM (mesmo container): não duplicar
body = re.sub(r'<noscript><iframe src="https://www.googletagmanager.com/ns.html[^<]*</iframe></noscript>\s*', "", body)
scripts = re.findall(r'<script[^>]*src="[^"]+"[^>]*></script>', body)
body = re.sub(r'<script[^>]*src="[^"]+"[^>]*></script>\s*', "", body)


def absol(m):
    attr, q, url = m.group(1), m.group(2), m.group(3)
    if re.match(r"^(https?:|mailto:|tel:|#|data:)", url) or url == "":
        return m.group(0)
    return f"{attr}={q}{BASE}{url}{q}"


body = re.sub(r'\b(src|href|srcset|data-full)=(["\'])([^"\']*)\2', absol, body)
# a política de privacidade no WordPress é a página do próprio site
body = body.replace(f'{BASE}politica-de-privacidade.html', "/politicas-de-privacidade-workshop/")
scripts = [re.sub(r'src="(?!https?:)([^"]+)"', lambda m: f'src="{BASE}{m.group(1)}"', s) for s in scripts]
ver = re.search(r"css/styles\.css\?v=(\d+)", src).group(1)
fonts = re.search(r'<link rel="stylesheet" href="(https://fonts\.googleapis\.com/[^"]+)">', src).group(1)

html = f"""<!-- =====================================================================
  LP Imersão do Investimento em Mogno Africano: versão para WordPress
  Cole TUDO num bloco "HTML personalizado", numa página com modelo em branco
  ou de largura total. Estilos, scripts e imagens vêm do GitHub:
  {BASE}
  Gerado por wordpress/build.py. Não edite aqui: edite no GitHub e gere de novo.
===================================================================== -->
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="{fonts}">
<link rel="stylesheet" href="{BASE}wordpress/styles-wp.css?v={ver}">
<script>document.documentElement.classList.add('js')</script>
<div id="imersao-lp">
{body.strip()}
</div>
{chr(10).join(scripts)}
"""
(ROOT / "wordpress/pagina-imersao.html").write_text(html)

# Conteúdo puro (sem <script> e <link>), que o embed.js busca e injeta na página do WordPress.
# O endereço do CSS e dos scripts vai em atributos, para o carregador saber o que carregar e em que ordem.
js_srcs = [re.search(r'src="([^"]+)"', s).group(1) for s in scripts]
conteudo = (f'<div id="imersao-lp" data-css="{BASE}wordpress/styles-wp.css?v={ver}" '
            f'data-fonts="{fonts}" data-js="{" ".join(js_srcs)}">\n{body.strip()}\n</div>\n')
(ROOT / "wordpress/conteudo.html").write_text(conteudo)
print("ok:", len(html), "bytes de HTML,", (ROOT / "wordpress/styles-wp.css").stat().st_size, "bytes de CSS")
