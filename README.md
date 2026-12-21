# Workshop do Mogno Africano · LP

Landing page da Imersão do investimento em Mogno Africano (IBF), edição de 06/03/2027.
Site estático, sem build e sem dependências: HTML, CSS e JS puros.

```
index.html                  página principal
politica-de-privacidade.html
css/styles.css              tokens no topo (cores, fontes, espaçamentos)
js/main.js                  CONFIG no topo: links de checkout, simulação, contato e IDs dos vídeos
assets/img/                 fotos (hero, plateia, Higino, logo, og.jpg)
.nojekyll                   evita o processamento Jekyll do GitHub Pages
```

## Rodar localmente

```bash
python3 -m http.server 8080   # depois abra http://localhost:8080
```

## O que falta preencher

Tudo que está pendente aparece na página com contorno tracejado vermelho (classe `.tbd`) ou como placeholder cinza (`.ph`).

- [ ] Link de checkout do ingresso → `CONFIG.links.checkout` em `js/main.js`
- [ ] Link da simulação → `CONFIG.links.simulacao`
- [ ] Contato (e-mail ou WhatsApp) → `CONFIG.links.contato`
- [ ] IDs do YouTube: "Como funciona" e "After Movie" → `CONFIG.videos`
- [ ] Valores do 2º e 3º lote
- [ ] Horário do evento (FAQ e seção Local)
- [ ] Respostas: certificado, não comparecimento, prazo até a colheita, investimento mínimo
- [ ] Fotos: fundo do hero, plateia, Higino Aquino; logo oficial em SVG; `og.jpg` (1200×630)
- [ ] Texto da política de privacidade (ou apontar para a do site do IBF)
- [ ] Snippet do Google Tag Manager no `<head>`

## Publicação (GitHub Pages)

1. Settings → Pages → Source: **Deploy from a branch** → `main` / `/ (root)`.
2. A LP fica em `https://<usuario>.github.io/<repositorio>/`. Todos os caminhos são relativos, então funciona nesse endereço provisório.
3. Enquanto estiver no endereço provisório, a página tem `noindex` para não competir com a página atual no Google.

No plano gratuito do GitHub, o Pages só publica repositórios **públicos**. Para repositório privado é preciso um plano pago (ou publicar pela Vercel/Netlify, que funcionam igual com este projeto).

## Migração do domínio (hoje no WordPress)

Quando o endereço definitivo for liberado:

1. Criar o arquivo `CNAME` na raiz com o domínio, ex.: `workshop.ibflorestas.org.br` (uma linha, sem `https://`).
2. No painel de DNS do domínio, trocar o registro desse subdomínio para:
   `CNAME  workshop  →  <usuario>.github.io`
   (se hoje existir um registro A apontando para o servidor do WordPress, ele precisa ser removido).
3. Em Settings → Pages, informar o domínio, aguardar a verificação e marcar **Enforce HTTPS**.
4. Remover a linha `<meta name="robots" content="noindex, nofollow">` do `index.html` e preencher a `og:image` com o domínio final.
5. Se a URL antiga do WordPress tinha outro caminho (ex.: `/workshop-mogno`), criar um redirecionamento 301 no WordPress para o novo endereço antes de desligar a página antiga.
