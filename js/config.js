/*
 * CONFIGURAÇÃO DO SITE — tudo o que muda com frequência fica aqui.
 * Lanches e combos ficam em data/lanches.js.
 */
window.BOSS = {
  // ---------- Links ----------
  links: {
    cardapio: 'https://cardapiodigitalbosssmashburgeer.ola.click/products?utm_source=site&utm_medium=botao',
    whatsapp: '5511930024742',
    whatsappMensagem: 'Oi! Vim pelo site da Boss.',
    instagram: 'https://www.instagram.com/bosssmashburgeer/',
    instagramMarcacoes: 'https://www.instagram.com/bosssmashburgeer/tagged/',
    instagramUsuario: '@bosssmashburgeer',
    comoChegar: 'https://www.google.com/maps/dir/?api=1&destination=-23.6801376,-46.4673031',
    mapaEmbed: 'https://www.google.com/maps?q=-23.6801376,-46.4673031&z=16&hl=pt-BR&output=embed',
  },

  endereco: {
    rua: 'R. José Delpoio, 439',
    bairro: 'Vila Assis Brasil',
    cidade: 'Mauá – SP',
    cep: '09370-760',
    lat: -23.6801376,
    lng: -46.4673031,
  },

  // ---------- Horário ----------
  // 0 = domingo ... 6 = sábado. null = fechado. '24:00' = meia-noite (fim do dia).
  // Sempre calculado no fuso de São Paulo, não importa onde o visitante esteja.
  fuso: 'America/Sao_Paulo',
  horario: {
    0: ['18:00', '24:00'],
    1: ['18:00', '24:00'],
    2: ['18:00', '24:00'],
    3: null,
    4: ['18:00', '24:00'],
    5: ['18:00', '24:00'],
    6: ['18:00', '24:00'],
  },

  servicos: ['Delivery 20–45 min', 'Retirada no local', 'Frete grátis acima de R$ 150'],

  // Mostrar preço nos lanches? O preço válido é sempre o do cardápio OlaClick.
  mostrarPreco: true,

  // Vitrine da home: 6 lanches com foto recortada (fundo removido com rembg).
  // id = o mesmo de data/lanches.js; recorte = arquivo em assets/recortes (sem .webp).
  vitrineHome: [
    { id: 'boss-crispy-supreme', recorte: 'assets/recortes/boss-crispy-supreme', w: 900, h: 885, alt: 'Boss Crispy Supreme: três smashes com cheddar, bacon e cebola crispy por cima' },
    { id: 'catupybacon', recorte: 'assets/recortes/catupybacon', w: 797, h: 712, alt: 'Catupybacon: disco de catupiry empanado, couve crispy e bacon sobre o smash' },
    { id: 'boss-supremo', recorte: 'assets/recortes/boss-supremo-camadas', w: 900, h: 750, alt: 'Boss Supremo: smash com cheddar, bacon, cebola roxa, tomate e alface' },
    { id: 'boss-bacon', recorte: 'assets/recortes/boss-bacon', w: 900, h: 640, alt: 'Boss Bacon: dois smashes com cheddar e tiras de bacon crocante' },
    { id: 'double-cheddar', recorte: 'assets/recortes/double-cheddar-sacola-boss', w: 900, h: 696, alt: 'Double Cheddar: dois smashes com cheddar duplo escorrendo' },
    { id: 'quarteirao', recorte: 'assets/recortes/quarteirao', w: 849, h: 679, alt: 'Quarteirãooo!: dois smashes com cheddar, alface e tomate' },
  ],

  // ---------- Monte o Boss ANTIGO (backup) ----------
  // Guardado: hoje a seção #monte usa a "jornada" (mais abaixo). O código antigo está em _antigo/js-backup/burger-camadas.js
  // e as imagens em _antigo/assets-backup/burger-camadas/. Para voltar, troque o <script> no index.html.
  // O site escolhe sozinho o melhor modo disponível:
  //  1. frames: sequência de imagens do vídeo da montagem (ver README). Ative pondo o total > 0.
  //  2. camadas: uma imagem transparente (PNG ou WebP) por ingrediente (campo "img"), todos no MESMO tamanho de quadro,
  //     cada ingrediente já na sua posição final. Só entra se todos os PNGs existirem.
  //  3. foto: foto real do lanche montado (reserva, se faltar alguma camada).
  burger: {
    lanche: {
      nome: 'Boss Supremo',
      descricao: 'Dois smashes, cheddar, bacon, cebola roxa, tomate, alface e molho da casa no brioche.',
    },
    frames: {
      total: 0, // ex.: 96 depois de gerar os frames
      caminho: '_antigo/assets-backup/burger-camadas/frames/frame_', // frame_001.webp, frame_002.webp...
      digitos: 3,
      ext: 'webp',
    },
    // true = usa as imagens das camadas (campo "img" abaixo).
    // Hoje: imagens geradas por IA (assets/burger/ia2/), provisórias até fotografar a montagem real.
    // As de ia2/ já estão na posição "encaixada" (mais juntas que as de ia/, que ficaram guardadas).
    // "img" pode ser uma lista: cada pedaço cai separado (ex.: duas tiras de bacon).
    camadasProntas: true,
    // Foto do lanche inteiro que aparece por cima das camadas no fim (troca suave).
    // Mesmo tamanho e posição das camadas. Deixe src vazio para não usar.
    // TODO: trocar pela foto real do Boss Supremo nesse ângulo.
    inteiro: {
      src: '_antigo/assets-backup/burger-camadas/ia2/inteiro.webp', // gerada por IA (Nano Banana), provisória
      alt: 'Boss Supremo montado: brioche, dois smashes, cheddar, bacon, cebola roxa, tomate e alface',
    },
    foto: {
      src: 'assets/fotos/boss-supremo-camadas',
      alt: 'Mão segurando o Boss Supremo: brioche, dois smashes, cheddar, bacon, cebola roxa, tomate e alface',
    },
    // Ordem de baixo para cima. TODO: revisar as frases com a casa.
    ingredientes: [
      { nome: 'Brioche', frase: 'Selado na chapa, firme pra segurar o lanche sem desmontar.', img: '_antigo/assets-backup/burger-camadas/ia2/pao-base.webp', tipo: 'pao' },
      { nome: 'Molho da casa', frase: 'A receita da casa, direto na base do pão.', img: '_antigo/assets-backup/burger-camadas/ia2/molho.webp', tipo: 'molho' },
      { nome: 'Dois smashes', frase: 'Prensados na chapa quente até a borda tostar.', img: '_antigo/assets-backup/burger-camadas/ia2/carne.webp', tipo: 'carne' },
      { nome: 'Cheddar', frase: 'Entra ainda na chapa, pra derreter por cima da carne.', img: '_antigo/assets-backup/burger-camadas/ia2/queijo.webp', tipo: 'queijo' },
      { nome: 'Bacon', frase: 'Em tiras, frito até ficar crocante.', img: ['_antigo/assets-backup/burger-camadas/ia2/bacon-1.webp', '_antigo/assets-backup/burger-camadas/ia2/bacon-2.webp'], tipo: 'tira' },
      { nome: 'Cebola roxa', frase: 'Crua, em rodelas finas, pra dar mordida.', img: '_antigo/assets-backup/burger-camadas/ia2/cebola.webp', tipo: 'rodela' },
      { nome: 'Tomate', frase: 'Duas rodelas firmes, pra equilibrar a gordura.', img: ['_antigo/assets-backup/burger-camadas/ia2/tomate-1.webp', '_antigo/assets-backup/burger-camadas/ia2/tomate-2.webp'], tipo: 'tomate' },
      { nome: 'Alface', frase: 'Crespa e fresca, assentada por cima.', img: '_antigo/assets-backup/burger-camadas/ia2/alface.webp', tipo: 'folha' },
      { nome: 'Brioche', frase: 'Fecha o Boss Supremo. Agora é com você.', img: '_antigo/assets-backup/burger-camadas/ia2/pao-topo.webp', tipo: 'tampa' },
    ],
  },

  // ---------- Jornada do lanche (seção #monte, js/jornada.js) ----------
  // O lanche fica parado no centro e muda conforme a rolagem, como um vídeo.
  // Imagens e frames gerados por IA, PROVISÓRIOS. TODO: trocar por fotos e vídeo reais da Boss, no mesmo ângulo.
  // Para trocar: ponha as imagens em assets/jornada/chaves/ (a, b, c, d) e os frames em assets/jornada/v1/, v2/, v3/
  // (f_001.webp, f_002.webp...). "frames: 0" = sem vídeo: o site faz uma troca suave entre as imagens-chave.
  jornada: {
    pasta: 'assets/jornada/',
    // Imagens-chave (pasta chaves/). Todas no mesmo ângulo, tamanho e fundo.
    chaves: {
      a: 'Boss Supremo montado, parado, sobre fundo creme',
      b: 'O mesmo lanche com as camadas separadas no ar: brioche, dois smashes, cheddar, bacon, cebola roxa, tomate e alface',
      c: 'Boss Supremo com uma porção de batata frita e um refri ao lado',
      d: 'Sacola kraft fechada com o carimbo BOSS',
    },
    cenas: [
      { titulo: 'Prensado na hora.', frase: 'Dois smashes na chapa quente, cheddar derretendo por cima.', img: 'a' },
      { titulo: 'Camada por camada.', frase: 'Brioche, carne, cheddar, bacon, cebola roxa, tomate e alface, cada um no seu lugar.', img: 'b' },
      { titulo: 'Do jeito Boss.', frase: 'Com batata e refri do lado, que lanche bom não anda sozinho.', img: 'c' },
      { titulo: 'Pronto pra viagem.', frase: 'Tudo na sacola kraft, fechado e direto pra sua casa.', img: 'd' },
    ],
    // Trechos da rolagem, em ordem. peso = quanto da rolagem o trecho ocupa.
    // chaves = imagens-chave do começo ao fim do trecho; frames = quadros do vídeo (0 = sem vídeo).
    trechos: [
      { cena: 0, peso: 0.5, chaves: ['a'] },
      { cena: 1, peso: 1.3, chaves: ['a', 'b', 'a'], video: 'v1', frames: 0 },
      { cena: 2, peso: 0.9, chaves: ['a', 'c'], video: 'v2', frames: 0 },
      { cena: 3, peso: 0.9, chaves: ['c', 'd'], video: 'v3', frames: 0 },
      { cena: 3, peso: 0.4, chaves: ['d'] },
    ],
  },
};
