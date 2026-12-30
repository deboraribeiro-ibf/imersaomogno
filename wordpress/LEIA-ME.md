# LP do Workshop do Mogno Africano no WordPress

## Jeito recomendado: carregador (2 linhas)

Num bloco **HTML personalizado**, numa página com modelo em branco, cole só:

```html
<div id="imersao-lp-root"></div>
<script src="https://deboraribeiro-ibf.github.io/imersaomogno/wordpress/embed.js"></script>
```

O `embed.js` busca `wordpress/conteudo.html` no GitHub, carrega o CSS e monta a página. Assim, **qualquer**
mudança publicada no GitHub (texto, visual, imagens) aparece no WordPress sozinha. Depois de mudar
`index.html` ou `css/styles.css`, rode `python3 wordpress/build.py` e publique.

## Alternativa: HTML completo

O código continua no GitHub. O WordPress só mostra a página: estilos, scripts e imagens são carregados de
`https://deboraribeiro-ibf.github.io/imersaomogno/`. Por isso, ajustes de visual, imagens e comportamento
feitos no GitHub chegam ao WordPress sozinhos. Mudança de **texto** pede colar o HTML de novo (passo 4).

## Antes de começar

- Usuário com função **Administrador**. Outras funções removem os `<script>` do bloco e a página fica sem vídeo, galeria e formulário.
- O Google Tag Manager (GTM-NHG355N) deve estar no tema do WordPress. O pacote não repete o GTM.

## Passo a passo

1. **Páginas › Adicionar nova**. Título: `Workshop do Mogno Africano`.
2. Em **Modelo** (barra lateral), escolha a opção sem cabeçalho e rodapé do tema. O nome varia:
   "Página em branco", "Canvas", "Largura total" ou "Sem título".
3. Adicione um bloco **HTML personalizado** e cole todo o conteúdo de `pagina-imersao.html`.
4. Publique e confira a página pelo link de visualização.
5. Para virar a página inicial: **Configurações › Leitura › Sua página inicial exibe › Uma página estática**
   e escolha a página nova. Guarde a página antiga como rascunho, para voltar se precisar.

## Depois de mudar o site no GitHub

Na raiz do repositório: `python3 wordpress/build.py`. Ele gera de novo `pagina-imersao.html` e `styles-wp.css`.
Se só o visual mudou, publicar no GitHub basta. Se o texto mudou, cole o novo `pagina-imersao.html` no WordPress.

## Aviso de cookies e medição

`wordpress/medicao.js` mostra o aviso e só depois do aceite carrega Google Tag Manager, Pixel da Meta e RD Station.
Vale para o site todo. Fica em **Divi › Opções do Tema › Integração**, no campo do `<head>`:

```html
<script src="https://deboraribeiro-ibf.github.io/imersaomogno/wordpress/medicao.js"></script>
```

- Não recoloque o código do GTM nem o do Pixel nesses campos: eles voltariam a carregar sem permissão.
- Sem essa linha no Divi, o aviso não aparece e o RD Station carrega como antes.
- IDs e número do WhatsApp flutuante ficam no topo do `medicao.js`.
- Quem aceita só anúncios: o GA4 pode receber sinais sem cookies (modo de consentimento do Google).

## Diferenças da versão WordPress

- Todos os estilos ficam presos a `#imersao-lp`, para o tema não interferir.
- A LP ocupa a largura toda, mesmo dentro da coluna de conteúdo do tema.
- O link da política de privacidade aponta para `/politicas-de-privacidade-workshop/`, página que já existe no site.
