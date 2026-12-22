# Workshop do Mogno Africano · LP

Landing page da Imersão do investimento em Mogno Africano (IBF), edição de 06/03/2027.
Site estático, sem build e sem dependências: HTML, CSS e JS puros.

```
index.html                  página principal
politica-de-privacidade.html
css/styles.css              tokens no topo (cores, fontes, espaçamentos)
js/main.js                  CONFIG no topo: checkout (Eventbrite), contato e IDs dos vídeos
assets/img/                 fotos (hero, plateia, Higino, logo, og.jpg)
.nojekyll                   evita o processamento Jekyll do GitHub Pages
```

## Pré-inscrição (RD Station)

O formulário da seção de inscrição é HTML próprio e envia para a mesma conversão da antiga LP do RD
(`conversion_identifier = workshop`, token público da conta), pelo endpoint `https://cta-redirect.rdstation.com/v2/conversions`.
Campos: `name`, `email`, `mobile_phone` (+55…), `cf_profissao_ii`, `cf_cpf` (só dígitos) e `cf_endereco_completo_p_envio_do_livro`.
No envio, a página dispara o evento `pre_inscricao_enviada` no dataLayer; o clique nos botões de compra dispara `clique_checkout`.

## Rodar localmente

```bash
python3 -m http.server 8080   # depois abra http://localhost:8080
```

## O que falta preencher

Tudo que está pendente aparece na página com contorno tracejado vermelho (classe `.tbd`) ou como placeholder cinza (`.ph`).

Já migrado da página atual (WordPress): pré-inscrição (RD), simulador, WhatsApp, vídeos do YouTube, GTM-NHG355N, FAQ completo, foto do Higino Aquino, horário (9h às 17h) e programação da 21ª edição. Ingresso com valor fixo (R$ 900), sem lotes. Marca da Imersão (versão sem a frase de tagline) no cabeçalho, rodapé e og.jpg; logo do Workshop só na seção +20 edições, marcando a transição de nome e ícone do IBF (favicon). Brandbook aplicado: Poppins nos títulos, azul #22243D, preto #0B0A00, borda serrilhada no ingresso e assinatura Imersão | IBF no rodapé. Vídeo "Como funciona" na hero. Edições anteriores como galeria automática de fotos (pausa, foto ampliada) com link para o artigo do blog. Foto da equipe na seção Sobre. Folhas de fundo removidas para refinamento.

- [ ] Prévia de compartilhamento e SEO da home no WordPress: precisa de plugin de SEO (pedido ao administrador)
- [ ] Teste real do formulário de pré-inscrição (conferir lead na conversão "workshop" do RD)
- [ ] Link do evento na Eventbrite em `CONFIG.links.checkout.url` (js/main.js). Vazio: botões de compra inativos e sem barra fixa no celular

## Cache dos navegadores

O `index.html` chama `css/styles.css?v=…` e `js/main.js?v=…`. A cada mudança no CSS ou no JS, troque esse número (data e hora servem) para o navegador baixar a versão nova.

## Publicação (GitHub Pages)

1. Settings → Pages → Source: **Deploy from a branch** → `main` / `/ (root)`.
2. A LP fica em `https://<usuario>.github.io/<repositorio>/`. Todos os caminhos são relativos, então funciona nesse endereço provisório.
3. Enquanto estiver no endereço provisório, a página tem `noindex` para não competir com a página atual no Google.

No plano gratuito do GitHub, o Pages só publica repositórios **públicos**. Para repositório privado é preciso um plano pago (ou publicar pela Vercel/Netlify, que funcionam igual com este projeto).

## Versão para o WordPress

A pasta `wordpress/` tem o pacote para substituir a página atual do WordPress, com o passo a passo em `wordpress/LEIA-ME.md`.
Depois de mudar `index.html` ou `css/styles.css`, rode `python3 wordpress/build.py`.

## Onde a LP está no ar

Desde 22/12/2026 a LP é a página inicial de https://workshopmognoafricano.org.br (WordPress, página 3089), carregada pelo `wordpress/embed.js`. O endereço do GitHub Pages continua como espelho, com `noindex`.

## Alternativa: apontar o domínio direto para o GitHub

Quando o endereço definitivo for liberado:

1. Criar o arquivo `CNAME` na raiz com o domínio, ex.: `workshop.ibflorestas.org.br` (uma linha, sem `https://`).
2. No painel de DNS do domínio, trocar o registro desse subdomínio para:
   `CNAME  workshop  →  <usuario>.github.io`
   (se hoje existir um registro A apontando para o servidor do WordPress, ele precisa ser removido).
3. Em Settings → Pages, informar o domínio, aguardar a verificação e marcar **Enforce HTTPS**.
4. Remover a linha `<meta name="robots" content="noindex, nofollow">` do `index.html` e preencher a `og:image` com o domínio final.
5. Se a URL antiga do WordPress tinha outro caminho (ex.: `/workshop-mogno`), criar um redirecionamento 301 no WordPress para o novo endereço antes de desligar a página antiga.

## Segurança

- O checkout só aceita endereço `https://` da Eventbrite (eventbrite.com, eventbrite.com.br e subdomínios). Outro endereço é ignorado e os botões ficam inativos.
- O `wordpress/embed.js` só carrega CSS e JS do próprio GitHub Pages, do Google Fonts e do loader do RD Station.
- O formulário envia direto ao RD Station por HTTPS. Nenhum dado pessoal (CPF, endereço, telefone, e-mail) vai para o dataLayer/GTM.
- Quem pode publicar neste repositório controla a home do site. Mantenha a verificação em duas etapas ativa na conta do GitHub e poucos colaboradores com acesso de escrita.

## Eventos (dataLayer → GTM-NHG355N)

O GTM é carregado pelo tema do WordPress (Divi > Integração), uma vez só. A LP só envia eventos para o `dataLayer`. A cópia do GitHub Pages não carrega GTM, para as visitas de teste não entrarem no GA4.
Configuração no GTM: arquivo de importação `GTM-importacao-imersao-eventos.json` (GA4 G-EGM4X1SG2F + Meta), gatilhos só em workshopmognoafricano.org.br.
Todo evento leva `local` (dobra onde aconteceu: cabecalho, topo, sobre, programacao, edicoes, inscricao, duvidas, local, rodape, barra_fixa).

| Evento | Quando | Parâmetros | Sugestão no GA4 / Meta |
|---|---|---|---|
| `pre_inscricao_enviada` | RD confirmou o envio do formulário | form_id | GA4 `generate_lead` (evento-chave) · Meta `Lead` |
| `clique_checkout` | clique em botão de compra (quando houver link da Eventbrite) | cta, value 900, currency BRL | GA4 `begin_checkout` · Meta `InitiateCheckout` |
| `formulario_iniciado` | primeiro clique/foco no formulário | form_id | GA4 `form_start` |
| `formulario_erro` | tentou enviar com campo inválido | form_id, campos (nomes, sem valores) | GA4 `form_erro` |
| `clique_whatsapp` | clique em qualquer link de WhatsApp | numero | GA4 `clique_whatsapp` · Meta `Contact` |
| `clique_menu` | clique em âncora (menu, botões internos) | destino | GA4 `clique_menu` |
| `clique_link_externo` | link para outro site (blog, mapa) | url | GA4 `clique_link_externo` |
| `video_play` | play no vídeo pelo visitante (a hero começa sozinha e não conta) | video | GA4 `video_play` |
| `galeria_foto_aberta` | foto da galeria ampliada | foto | GA4 `galeria_foto_aberta` |
| `faq_aberta` | pergunta do FAQ aberta (uma vez por pergunta) | pergunta, aba | GA4 `faq_aberta` |
| `secao_visualizada` | dobra apareceu na tela (uma vez cada) | secao | GA4 `secao_visualizada` |

A compra acontece na Eventbrite: o evento de compra é registrado pelos pixels cadastrados no painel do evento (Marketing > Pixels de rastreamento): Meta Pixel 612015135880699 e GA4 G-EGM4X1SG2F.
