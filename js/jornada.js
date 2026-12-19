/*
 * Monte o Boss: "jornada do lanche" (estilo página de produto).
 * O lanche fica parado no centro e muda conforme a rolagem, como um vídeo que avança e volta.
 * Segue skills/gsap/SKILL.md: quadros num <canvas>, ScrollTrigger com pin + scrub,
 * gsap.matchMedia() para celular, PC e "menos movimento".
 *
 * Dois jeitos de animar cada trecho (ver js/config.js > jornada):
 *   frames > 0  quadros de vídeo (assets/jornada/v1/f_001.webp...)
 *   frames = 0  troca suave entre imagens-chave (assets/jornada/chaves/a.webp...)
 * Se algum quadro ainda não carregou, usa o quadro pronto mais perto ou a imagem-chave.
 */
(function () {
  const J = window.BOSS && window.BOSS.jornada;
  const secao = document.getElementById('monte');
  if (!J || !secao) return;

  const pin = secao.querySelector('.jornada-pin');
  const canvas = document.getElementById('jornada-canvas');
  const ctx = canvas.getContext('2d');
  const lista = document.getElementById('jornada-cenas');
  const fim = document.getElementById('jornada-fim');
  const trechos = J.trechos;
  const pesoTotal = trechos.reduce((s, t) => s + t.peso, 0);

  // Tema escuro usa as versões com fundo escuro (assets/jornada/escuro/chaves/)
  const temaEscuro = () => document.documentElement.dataset.tema !== 'claro';
  let pastaChaves = temaEscuro() ? `${J.pasta}escuro/chaves/` : `${J.pasta}chaves/`;
  const urlChave = (k) => `${pastaChaves}${k}.webp`;
  const urlFrame = (t, i) => `${J.pasta}${t.video}/f_${String(i).padStart(3, '0')}.webp`;

  // ---------- Textos das cenas ----------
  const itens = J.cenas.map((c, i) => {
    const li = document.createElement('li');
    const fig = document.createElement('figure');
    fig.className = 'jornada-img';
    const img = document.createElement('img');
    img.alt = J.chaves[c.img] || '';
    img.width = 1440;
    img.height = 1080;
    img.loading = 'lazy';
    img.dataset.src = urlChave(c.img);
    fig.appendChild(img);
    const txt = document.createElement('div');
    const num = document.createElement('p');
    num.className = 'jornada-num';
    num.textContent = `0${i + 1} / 0${J.cenas.length}`;
    const h = document.createElement('h3');
    h.className = 'jornada-titulo';
    h.textContent = c.titulo;
    const p = document.createElement('p');
    p.className = 'jornada-frase';
    p.textContent = c.frase;
    txt.append(num, h, p);
    li.append(fig, txt);
    lista.appendChild(li);
    return li;
  });

  let cenaAtual = -1;
  function mostrarCena(n, final) {
    if (n !== cenaAtual) {
      cenaAtual = n;
      itens.forEach((li, i) => {
        li.classList.toggle('is-on', i === n);
        li.classList.toggle('is-passou', i < n);
      });
    }
    fim.classList.toggle('is-on', !!final);
  }

  // ---------- Modo parado (sem GSAP ou "menos movimento"): só a imagem final de cada cena ----------
  function estatico() {
    secao.classList.add('is-estatico');
    itens.forEach((li) => {
      const img = li.querySelector('img');
      if (!img.src) img.src = img.dataset.src;
      li.classList.add('is-on');
    });
    fim.classList.add('is-on');
  }

  if (!(window.gsap && window.ScrollTrigger)) return estatico();

  // ---------- Carregar imagens aos poucos ----------
  const cache = new Map(); // url -> { img, p }
  let filaDesenho = 0;
  function carregar(url) {
    if (cache.has(url)) return cache.get(url).p;
    const img = new Image();
    img.decoding = 'async';
    const p = new Promise((ok) => {
      img.onload = () => { img.pronta = true; pedirDesenho(); ok(img); };
      img.onerror = () => ok(null);
    });
    img.src = url;
    cache.set(url, { img, p });
    return p;
  }
  const pronta = (url) => {
    const c = cache.get(url);
    return c && c.img.pronta ? c.img : null;
  };

  // Fila com poucos downloads ao mesmo tempo: primeiro as imagens-chave,
  // depois os quadros do mais espaçado ao mais fino (dá pra rolar antes de tudo chegar).
  async function baixarTudo(passo) {
    await carregar(urlChave('a'));
    await Promise.all(Object.keys(J.chaves).map((k) => carregar(urlChave(k))));
    const urls = [];
    for (const salto of [passo * 8, passo * 4, passo * 2, passo]) {
      trechos.forEach((t) => {
        for (let i = 1; i <= (t.frames || 0); i += salto) urls.push(urlFrame(t, i));
      });
    }
    const unicas = [...new Set(urls)];
    let k = 0;
    const trabalhador = async () => {
      while (k < unicas.length) await carregar(unicas[k++]);
    };
    await Promise.all([trabalhador(), trabalhador(), trabalhador(), trabalhador()]);
  }

  // Cor do fundo igual à da imagem (canto da imagem "a"), pra não aparecer emenda.
  // Cor padrão de cada tema (vale quando o navegador não deixa ler o pixel, ex.: site aberto direto do arquivo).
  let fundo, fundoVazio;
  function definirFundo(r, g, b) {
    fundo = `rgb(${r}, ${g}, ${b})`;
    fundoVazio = `rgba(${r}, ${g}, ${b}, 0)`; // mesma cor, transparente
    secao.style.setProperty('--jornada-fundo', fundo);
  }
  const fundoPadrao = () => (temaEscuro() ? definirFundo(21, 18, 16) : definirFundo(241, 234, 217));
  fundoPadrao();
  function lerFundo(img) {
    fundoPadrao();
    try {
      const c = document.createElement('canvas');
      c.width = c.height = 8;
      const x = c.getContext('2d');
      x.drawImage(img, 0, 0, 8, 8);
      const d = x.getImageData(0, 0, 8, 1).data;
      const m = (o) => Math.round((d[o] + d[28 + o]) / 2);
      definirFundo(m(0), m(1), m(2));
    } catch (e) { /* sem leitura de pixel: fica a cor do CSS */ }
  }
  carregar(urlChave('a')).then((img) => img && lerFundo(img));
  new MutationObserver(() => {
    const nova = temaEscuro() ? `${J.pasta}escuro/chaves/` : `${J.pasta}chaves/`;
    if (nova === pastaChaves) return;
    pastaChaves = nova;
    fundoPadrao();
    pedirDesenho();
    carregar(urlChave('a')).then((img) => { if (img) { lerFundo(img); pedirDesenho(); } });
    Object.keys(J.chaves).forEach((k) => carregar(urlChave(k)));
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-tema'] });

  // ---------- Desenho ----------
  let W = 0, H = 0, celular = false, progresso = 0;

  function medir() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const r = canvas.getBoundingClientRect();
    W = r.width;
    H = r.height;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    desenhar();
  }

  // Onde a imagem (4:3) fica: PC à esquerda do texto; celular em cima, cortando as laterais.
  function caixa(img) {
    const ar = img.naturalWidth / img.naturalHeight;
    let w, h, cx, cy;
    if (celular) {
      w = W * 1.25; // corta só um pouco das laterais (batata e refri continuam aparecendo)
      h = w / ar;
      if (h > H * 0.62) { h = H * 0.62; w = h * ar; }
      cx = W / 2;
      cy = H * 0.41;
    } else {
      h = Math.min(H * 0.98, (W * 0.64) / ar);
      w = h * ar;
      cx = W * 0.4;
      cy = H * 0.52;
    }
    return { x: cx - w / 2, y: cy - h / 2, w, h };
  }

  function pintar(img, alfa, escala, dy) {
    if (!img) return;
    const b = caixa(img);
    const w = b.w * escala, h = b.h * escala;
    ctx.globalAlpha = alfa;
    ctx.drawImage(img, b.x - (w - b.w) / 2, b.y - (h - b.h) / 2 + dy, w, h);
    ctx.globalAlpha = 1;
  }

  // Esfuma as bordas da imagem no fundo da seção.
  function bordas(img) {
    if (!img) return;
    const b = caixa(img);
    const f = Math.min(b.w, b.h) * 0.12;
    const lados = [
      [b.x, 0, b.x + f, 0, b.x - 2, b.y - 2, f + 2, b.h + 4],
      [b.x + b.w, 0, b.x + b.w - f, 0, b.x + b.w - f, b.y - 2, f + 2, b.h + 4],
      [0, b.y, 0, b.y + f, b.x - 2, b.y - 2, b.w + 4, f + 2],
      [0, b.y + b.h, 0, b.y + b.h - f, b.x - 2, b.y + b.h - f, b.w + 4, f + 2],
    ];
    for (const [x0, y0, x1, y1, rx, ry, rw, rh] of lados) {
      const g = ctx.createLinearGradient(x0, y0, x1, y1);
      g.addColorStop(0, fundo);
      g.addColorStop(1, fundoVazio);
      ctx.fillStyle = g;
      ctx.fillRect(rx, ry, rw, rh);
    }
  }

  function localizar(p) {
    let acc = 0;
    for (let i = 0; i < trechos.length; i++) {
      const f = trechos[i].peso / pesoTotal;
      if (p <= acc + f || i === trechos.length - 1) {
        return { t: trechos[i], i, q: Math.min(1, Math.max(0, (p - acc) / f)) };
      }
      acc += f;
    }
  }

  // Quadro pronto mais perto do pedido (no celular usa um quadro sim, outro não: metade dos quadros).
  function quadro(t, q) {
    const passo = celular ? 2 : 1;
    const alvo = 1 + Math.round((q * (t.frames - 1)) / passo) * passo;
    for (let d = 0; d <= t.frames; d += passo) {
      const a = alvo - d >= 1 && pronta(urlFrame(t, alvo - d));
      if (a) return a;
      const b = alvo + d <= t.frames && pronta(urlFrame(t, alvo + d));
      if (b) return b;
    }
    return null;
  }

  const suave = (x, a, b) => {
    const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };

  function desenhar() {
    if (!W) return;
    const { t, i, q } = localizar(progresso);
    ctx.fillStyle = fundo;
    ctx.fillRect(0, 0, W, H);

    let base = null;
    if (t.frames > 0) base = quadro(t, q);
    if (base) {
      pintar(base, 1, 1, 0);
    } else {
      const ks = t.chaves;
      if (ks.length === 1) {
        base = pronta(urlChave(ks[0]));
        pintar(base, 1, 1, 0);
      } else {
        // Troca suave: a próxima imagem aparece por cima com um leve zoom e um pequeno movimento.
        const x = q * (ks.length - 1);
        const k = Math.min(Math.floor(x), ks.length - 2);
        const f = suave(x - k, 0.18, 0.82);
        const A = pronta(urlChave(ks[k]));
        const B = pronta(urlChave(ks[k + 1]));
        base = A || B;
        pintar(A, 1, 1 + 0.03 * f, -8 * f);
        if (B && f > 0) pintar(B, f, 1.03 - 0.03 * f, 8 * (1 - f));
      }
    }
    bordas(base);

    const ultimo = i === trechos.length - 1;
    mostrarCena(t.cena, ultimo && q > 0.25);
  }

  function pedirDesenho() {
    if (filaDesenho) return;
    filaDesenho = requestAnimationFrame(() => {
      filaDesenho = 0;
      desenhar();
    });
  }

  // ---------- Rolagem ----------
  let comecou = false;
  const mm = gsap.matchMedia();
  mm.add(
    {
      reduz: '(prefers-reduced-motion: reduce)',
      celular: '(max-width: 899px)',
      pc: '(min-width: 900px)', // o matchMedia só roda se alguma condição bater
    },
    (c) => {
      if (c.conditions.reduz) {
        estatico();
        return () => secao.classList.remove('is-estatico');
      }
      celular = c.conditions.celular;

      // Só começa a baixar quando a seção está chegando (uma tela antes).
      if (!comecou) {
        ScrollTrigger.create({
          trigger: secao,
          start: 'top bottom+=100%',
          once: true,
          onEnter: () => {
            comecou = true;
            baixarTudo(celular ? 2 : 1);
          },
        });
      }

      const estado = { p: 0 };
      gsap.to(estado, {
        p: 1,
        ease: 'none',
        onUpdate: () => {
          progresso = estado.p;
          pedirDesenho();
        },
        scrollTrigger: {
          trigger: secao,
          pin: pin,
          start: 'top top',
          end: '+=200%', // ~3 telas no total, contando a da própria seção
          scrub: 0.5,
        },
      });

      const ro = new ResizeObserver(medir);
      ro.observe(canvas);
      medir();
      return () => ro.disconnect();
    }
  );
})();
