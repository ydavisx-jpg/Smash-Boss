/*
 * Lanches e combos do site (fica em .js, e não .json, para o site abrir até com dois cliques no arquivo).
 * O preço é só referência: o que vale é o do cardápio OlaClick. Para exibir preço, ligue mostrarPreco em js/config.js.
 * w/h: largura e altura reais da foto grande (servem para o navegador baixar o tamanho certo).
 * fotoConfirmar: true = foto associada por semelhança, falta confirmar com a casa.
 * Para editar: mude os textos entre aspas, mantendo vírgulas e chaves.
 */
window.BOSS_LANCHES = {
  "lanches": [
    {
      "id": "boss-crispy-supreme",
      "nome": "Boss Crispy Supreme",
      "descricao": "3 smashes de 70g, cheddar, bacon em dobro, barbecue, molho especial e cebola crispy.",
      "preco": 42.9,
      "foto": "assets/fotos/boss-crispy-supreme",
      "w": 1024,
      "h": 1536,
      "alt": "Smash triplo com cheddar escorrendo, bacon e cebola crispy por cima",
      "fotoConfirmar": true
    },
    {
      "id": "catupybacon",
      "nome": "Catupybacon",
      "descricao": "Disco de catupiry empanado, couve crispy, bacon em dobro, smash de 110g, cheddar, molho especial e barbecue.",
      "preco": 39.9,
      "foto": "assets/fotos/catupybacon",
      "w": 1280,
      "h": 1600,
      "alt": "Lanche com disco de catupiry empanado, couve crispy e bacon sobre tábua de madeira",
      "fotoConfirmar": true
    },
    {
      "id": "boss-supremo",
      "nome": "Boss Supremo",
      "descricao": "2 smashes, cheddar, bacon, cebola roxa, tomate, alface e molho da casa.",
      "preco": 35,
      "foto": "assets/fotos/boss-supremo-na-mao",
      "w": 1086,
      "h": 1448,
      "alt": "Smash duplo com cheddar, bacon, cebola roxa, tomate e alface diante do azulejo preto",
      "fotoConfirmar": true
    },
    {
      "id": "boss-bacon",
      "nome": "Boss Bacon",
      "descricao": "2 smashes de 70g, 3 tiras de bacon, cheddar, molho especial e barbecue.",
      "preco": 32,
      "foto": "assets/fotos/boss-bacon",
      "w": 1086,
      "h": 1448,
      "alt": "Smash com bacon e cheddar derretido, segurado na frente da sacola da Boss",
      "fotoConfirmar": true
    },
    {
      "id": "double-cheddar",
      "nome": "Double Cheddar",
      "descricao": "2 smashes de 70g, cheddar duplo da casa e bacon crocante.",
      "preco": 32,
      "foto": "assets/fotos/double-cheddar-sacola-boss",
      "w": 1312,
      "h": 1199,
      "alt": "Dois smashes duplos com cheddar escorrendo, na frente da sacola kraft da Boss",
      "fotoConfirmar": true
    },
    {
      "id": "boss-classic-salada",
      "nome": "Boss Classic Salada",
      "descricao": "2 smashes de 70g, cheddar, alface, tomate e molho especial.",
      "preco": 28.9,
      "foto": "assets/fotos/classic-salada",
      "w": 960,
      "h": 1280,
      "alt": "Smash duplo com cheddar, tomate e alface, com batata frita ao fundo",
      "fotoConfirmar": true
    },
    {
      "id": "quarteirao",
      "nome": "Quarteirãooo!",
      "descricao": "2 smashes de 70g, cheddar, picles, cebola roxa, ketchup, mostarda e molho especial.",
      "preco": 30,
      "foto": "assets/fotos/quarteirao",
      "w": 960,
      "h": 1280,
      "alt": "Smash com alface, tomate e cheddar segurado na mão, na frente de quadros coloridos",
      "fotoConfirmar": true
    },
    {
      "id": "smashinho",
      "nome": "Smashinho",
      "descricao": "2 smashes de 70g, cheddar e molho especial.",
      "preco": 25.9,
      "foto": "assets/fotos/smashinho",
      "w": 960,
      "h": 1280,
      "alt": "Smash com cheddar na caixa com batata frita",
      "fotoConfirmar": true
    }
  ],
  "combos": [
    {
      "id": "combo-par-perfeito",
      "nome": "Combo Par Perfeito",
      "descricao": "2 smashes, batata, onion rings, barbecue e Coca 1L.",
      "serve": "Para 2",
      "preco": 110,
      "foto": "assets/fotos/combo-par-perfeito",
      "w": 1200,
      "h": 1600,
      "alt": "Dois smashes, batata, molhos e refrigerante de 1 litro sobre a mesa de madeira",
      "fotoConfirmar": true
    },
    {
      "id": "combo-familia",
      "nome": "Combo Família",
      "descricao": "4 Cheddar Bacon e batata grande.",
      "serve": "Para 4",
      "preco": 128,
      "foto": "assets/fotos/trio-smash-maos",
      "w": 1254,
      "h": 1254,
      "alt": "Três smash burgers empilhados nas mãos de três pessoas",
      "fotoConfirmar": true
    },
    {
      "id": "piscininha-cheddar-bacon",
      "nome": "Piscininha Cheddar e Bacon",
      "descricao": "Smash mergulhado no cheddar, com batata cheddar e bacon.",
      "preco": 49.9,
      "foto": "assets/fotos/bandeja-cheddar-bacon",
      "w": 1280,
      "h": 1024,
      "alt": "Bandeja de smashes cobertos de cheddar, bacon picado e batata frita",
      "fotoConfirmar": true
    }
  ]
};
