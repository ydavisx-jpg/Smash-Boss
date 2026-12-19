# Boss Smash Burger · site

Site vitrine da Boss Smash Burger (Vila Assis Brasil, Mauá). Mostra a casa, os lanches, a galeria e o endereço. **Não tem compra no site:** todo botão de pedido abre o cardápio OlaClick em nova aba.

HTML, CSS e JavaScript puro, sem build. Bibliotecas locais em `vendor/` (GSAP, ScrollTrigger e Lenis) e fontes locais em `fonts/` (Oswald e Hanken Grotesk).

---

## Rodar no computador

Precisa do [Node.js](https://nodejs.org) 18 ou mais novo.

```bash
node scripts/servidor.js
```

Abra **http://localhost:5520**. Esse servidor aplica os mesmos headers de segurança da Vercel, então o que funciona nele funciona no ar.

> Dá para abrir o `index.html` com dois cliques para uma olhada rápida: lanches, combos e animações funcionam. Só as fontes não carregam assim (o navegador bloqueia fontes em arquivos locais) e o site aparece com uma fonte reserva. Para ver como fica no ar, use o servidor.

Teste do horário de funcionamento:

```bash
node tests/horario.test.js
```

---

## Onde editar cada coisa

| O quê | Arquivo |
|---|---|
| Links (cardápio, WhatsApp, Instagram, rota, mapa) | `js/config.js` → `links` |
| Endereço | `js/config.js` → `endereco` e o texto em `index.html` (seção Onde estamos, rodapé e schema) |
| Horário de funcionamento | `js/config.js` → `horario` |
| Selos de serviço (delivery, retirada, frete) | `js/config.js` → `servicos` |
| Mostrar ou esconder preço | `js/config.js` → `mostrarPreco` |
| Lanches e combos | `data/lanches.js` |
| Monte o Boss (textos, modo, foto) | `js/config.js` → `burger` |
| Textos da casa | `index.html`, seção `#casa` (procure por `TODO`) |
| Cores e fontes | `css/style.css`, no começo (`:root`) |

### Horário

```js
horario: {
  0: ['18:00', '24:00'],  // domingo
  1: ['18:00', '24:00'],  // segunda
  2: ['18:00', '24:00'],
  3: null,                // quarta: fechado
  4: ['18:00', '24:00'],
  5: ['18:00', '24:00'],
  6: ['18:00', '24:00'],  // sábado
}
```

- `'24:00'` é meia-noite, o fim do dia.
- O "Aberto agora / Fechado" usa sempre o fuso de São Paulo, não importa onde o visitante esteja.
- Fechado, ele mostra quando reabre ("Fechado hoje · abre quinta às 18h").
- **Se mudar o horário**, atualize também o bloco `openingHoursSpecification` no `<head>` do `index.html`. É o horário que o Google lê.

### Lanches (`data/lanches.js`)

O arquivo é JavaScript (e não JSON) para o site abrir até com dois cliques. Edite só o que está entre aspas e mantenha vírgulas e chaves. Cada lanche:

```js
{
  "id": "boss-bacon",
  "nome": "Boss Bacon",
  "descricao": "2 smashes de 70g, 3 tiras de bacon, cheddar, molho especial e barbecue.",
  "preco": 32.0,
  "foto": "assets/fotos/boss-bacon",
  "alt": "Smash com bacon e cheddar derretido, segurado na frente da sacola da Boss",
  "fotoConfirmar": true
}
```

- `foto` vai **sem extensão**: o site usa `boss-bacon.webp` (grande) e `boss-bacon-800.webp` (celular).
- `preco` é só referência. O preço que vale é o do cardápio OlaClick. Ele só aparece se `mostrarPreco` estiver `true`.
- `fotoConfirmar: true` marca que a foto foi associada por semelhança e falta confirmar com a casa.
- A home mostra todos os lanches, na ordem do arquivo. O `lanches.html` mostra lanches e combos.

### Fotos novas

Salve em `assets/fotos/` em WebP, em dois tamanhos, com nome descritivo e sem espaços:

```bash
ffmpeg -i foto.jpg -vf "scale='min(1600,iw)':-2" -quality 78 assets/fotos/nome-do-lanche.webp
ffmpeg -i foto.jpg -vf "scale='min(800,iw)':-2"  -quality 74 assets/fotos/nome-do-lanche-800.webp
```

Sem ffmpeg, dá para usar o [Squoosh](https://squoosh.app) no navegador (WebP, qualidade ~78).

---

## Monte o Boss

O site escolhe sozinho o melhor modo disponível, nesta ordem:

1. **Frames do vídeo (o ideal):** o lanche sendo montado, controlado pelo scroll, estilo página de produto.
2. **Camadas (o modo atual):** cada ingrediente cai desfocado e se encaixa na pilha, como na v1. Hoje são ilustrações geradas por `scripts/camadas.js`; troque por fotos recortadas quando houver.
3. **Foto real (reserva):** se faltar alguma camada, mostra a foto do Boss Supremo.

Os nomes e frases dos ingredientes ficam em `js/config.js` → `burger.ingredientes`, de baixo para cima.

### 1. Frames do vídeo

**Como filmar**
- Celular no tripé, câmera parada, enquadramento vertical ou quadrado.
- Fundo escuro e liso, luz lateral suave.
- Montagem de baixo para cima: pão, molho, carne, queijo, bacon, cebola, salada, pão.
- De 4 a 8 segundos, sem mão cobrindo o lanche no fim.
- Filme em 4K ou 1080p, 30 ou 60 fps.

**Como gerar os frames** (60 a 120 imagens)

Escolha o `fps` para dar o número de frames que você quer: `fps = frames ÷ duração`. Um vídeo de 6 s a 16 fps dá 96 frames.

```bash
# corta o trecho (opcional): -ss início -t duração
ffmpeg -i montagem.mp4 -ss 0.5 -t 6 -vf "fps=16,scale=900:-2" -c:v libwebp -quality 72 assets/burger/frames/frame_%03d.webp
```

Depois conte os arquivos gerados e informe em `js/config.js`:

```js
frames: { total: 96, caminho: 'assets/burger/frames/frame_', digitos: 3, ext: 'webp' },
```

Pronto: com `total` maior que 0, o site usa o canvas. Tente manter a pasta abaixo de ~6 MB (diminua `scale` ou `quality` se passar).

> Para instalar o ffmpeg no Windows: `winget install ffmpeg`.

### 2. Camadas

- Uma imagem transparente (PNG ou WebP) por ingrediente, **todas no mesmo tamanho de quadro** (hoje 1400×1008).
- Cada ingrediente já na posição final dentro do quadro, como camadas exportadas de um mesmo arquivo do Photoshop.
- Caminhos em `js/config.js` → `burger.ingredientes[].img` (`assets/burger/pao-base.webp`, `molho.webp`...). `camadasProntas: true` liga o modo.
- **Para trocar por fotos reais:** fotografe cada ingrediente sozinho, de lado, no fundo escuro e com a mesma câmera parada; recorte, posicione cada um onde fica no lanche montado e exporte no mesmo quadro, com os mesmos nomes.
- As ilustrações atuais saem de `scripts/camadas.js` (precisa do pacote `sharp`: `npm i sharp` numa pasta à parte e ajuste o `require` no topo).

### 3. Foto

`js/config.js` → `burger.foto.src` (sem extensão, como nos lanches) e `burger.lanche` (nome e descrição do final).

---

## Publicar na Vercel

1. Crie uma conta em [vercel.com](https://vercel.com).
2. Para publicar:
   - **Pelo terminal:** `npx vercel` na pasta do projeto e responda às perguntas. Depois, `npx vercel --prod` publica a versão final.
   - **Pelo GitHub:** suba a pasta para um repositório, clique em *Add New → Project* na Vercel e importe o repositório.
3. Em ambos: *Framework Preset* **Other**, sem comando de build, pasta de saída a raiz.
4. Com o domínio definitivo, troque `https://bosssmashburger.vercel.app` pelo endereço real em `index.html` e `lanches.html` (canonical, Open Graph e schema). Procure por `TODO`.

O `.vercelignore` deixa de fora as fotos originais (`Lanches/`), os scripts e os testes.

### Segurança

O `vercel.json` envia:
- **Content-Security-Policy:** só carrega script, estilo, fonte e imagem do próprio site; o único iframe permitido é o Google Maps.
- **X-Content-Type-Options**, **Referrer-Policy**, **Permissions-Policy** e **X-Frame-Options**.
- **Strict-Transport-Security**.

Se um dia adicionar algo de fora (um pixel de anúncio, uma fonte externa), libere o domínio na CSP, senão o navegador bloqueia.

O Instagram entra só como link, sem embed ou widget de feed: não pesa, não rastreia o visitante e não quebra.

---

## Estrutura

```
index.html          home
lanches.html        todos os lanches e combos
css/style.css
js/config.js        links, horário, serviços, Monte o Boss
js/horario.js       aberto/fechado (fuso de São Paulo)
js/main.js          menu, rolagem suave, passos da Casa, revelações, cursor, galeria
js/lanches.js       lista com foto que troca, carrossel, combos e vitrine
js/burger.js        Monte o Boss (frames, camadas ou foto)
data/lanches.js     lanches e combos
assets/logo/        logo vetorizada (preta e creme), favicon, imagem de compartilhamento
assets/fotos/       fotos em WebP
assets/video/       vídeo da prensa (passo 1 da Casa)
assets/burger/      frames e camadas do Monte o Boss
vendor/  fonts/
scripts/servidor.js servidor local com os headers da Vercel
scripts/camadas.js  gera as ilustrações das camadas do Monte o Boss
tests/              teste do horário
Lanches/            fotos originais (não vão para o ar)
```

A logo em `assets/logo/logo.svg` foi vetorizada a partir da foto do carimbo (`logo-original.png`), sem redesenho. Se a casa tiver o arquivo original do designer, substitua `logo.svg` e `logo-creme.svg`.
