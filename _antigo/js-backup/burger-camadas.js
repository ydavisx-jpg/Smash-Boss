/*
 * Monte o Boss: lanche montado pelo scroll.
 * Modos (o primeiro disponível vence, ver js/config.js > burger):
 *   frames  - sequência de imagens do vídeo, desenhada num <canvas> (estilo página de produto)
 *   camadas - uma imagem por ingrediente, caindo e empilhando (padrão)
 *   foto    - reserva: foto real do lanche montado, com a câmera subindo pelas camadas
 */
(async function () {
  const C = window.BOSS;
  const B = C.burger;
  const secao = document.getElementById('monte');
  if (!secao) return;

  const pin = secao.querySelector('.monte-pin');
  const palco = document.getElementById('monte-palco');
  const canvas = document.getElementById('monte-canvas');
  const camadasBox = document.getElementById('monte-camadas');
  const fotoBox = document.getElementById('monte-foto');
  const fotoImg = document.getElementById('monte-foto-img');
  const sombra = palco.querySelector('.monte-sombra');
  const intro = document.getElementById('monte-intro');
  const listaIng = document.getElementById('monte-ingredientes');
  const final = document.getElementById('monte-final');
  const ings = B.ingredientes;
  const n = ings.length;

  const reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const temGsap = !!(window.gsap && window.ScrollTrigger);

  // ---------- Textos ----------
  document.querySelectorAll('[data-burger-nome]').forEach((e) => (e.textContent = B.lanche.nome));
  document.querySelectorAll('[data-burger-desc]').forEach((e) => (e.textContent = B.lanche.descricao));
  const itens = ings.map((ing) => {
    const li = document.createElement('li');
    const nome = document.createElement('p');
    nome.className = 'ingrediente-nome';
    nome.textContent = ing.nome;
    const frase = document.createElement('p');
    frase.className = 'ingrediente-frase';
    frase.textContent = ing.frase;
    li.append(nome, frase);
    listaIng.appendChild(li);
    return li;
  });

  // ---------- Escolha do modo ----------
  const carregar = (src) =>
    new Promise((ok, falha) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => ok(img);
      img.onerror = falha;
      img.src = src;
    });
  const nomeFrame = (i) => `${B.frames.caminho}${String(i + 1).padStart(B.frames.digitos, '0')}.${B.frames.ext}`;

  async function escolherModo() {
    if (B.frames.total > 0) {
      try {
        const primeiro = await carregar(nomeFrame(0));
        return { modo: 'frames', primeiro };
      } catch (e) { /* sem frames: tenta o próximo modo */ }
    }
    if (B.camadasProntas && ings.every((i) => i.img)) {
      try {
        // "img" pode ser um arquivo só ou uma lista de pedaços (ex.: duas tiras de bacon)
        const grupos = await Promise.all(ings.map((i) => Promise.all([].concat(i.img).map(carregar))));
        // foto do lanche inteiro para a troca suave no fim (opcional)
        const inteiro = B.inteiro && B.inteiro.src ? await carregar(B.inteiro.src).catch(() => null) : null;
        return { modo: 'camadas', grupos, inteiro };
      } catch (e) { /* falta algum PNG */ }
    }
    return { modo: 'foto' };
  }

  const escolha = await escolherModo();
  secao.dataset.modo = escolha.modo;

  // ---------- Preparação de cada modo ----------
  if (escolha.modo === 'foto' && B.foto && B.foto.src) {
    fotoBox.hidden = false;
    fotoImg.srcset = `${B.foto.src}-800.webp 800w, ${B.foto.src}.webp 1200w`;
    fotoImg.src = `${B.foto.src}.webp`;
    fotoImg.alt = B.foto.alt || '';
  }
  let desenhar = () => {};
  let frames = [];

  if (escolha.modo === 'frames') {
    fotoBox.hidden = true;
    canvas.hidden = false;
    const w0 = escolha.primeiro.naturalWidth;
    const h0 = escolha.primeiro.naturalHeight;
    palco.style.setProperty('--palco-ratio', `${w0} / ${h0}`);
    frames = new Array(B.frames.total);
    frames[0] = escolha.primeiro;
    const ctx = canvas.getContext('2d');
    let atual = 0;
    desenhar = (i, forcar) => {
      i = Math.max(0, Math.min(frames.length - 1, Math.round(i)));
      if (i === atual && !forcar) return;
      let k = i; // usa o quadro carregado mais próximo
      while (k > 0 && !frames[k]) k--;
      const img = frames[k];
      if (!img) return;
      atual = i;
      const cw = canvas.width, ch = canvas.height;
      const s = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
      const w = img.naturalWidth * s, h = img.naturalHeight * s;
      ctx.clearRect(0, 0, cw, ch);
      ctx.drawImage(img, (cw - w) / 2, (ch - h) / 2, w, h);
    };
    const ajustar = () => {
      const r = palco.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(r.width * dpr);
      canvas.height = Math.round(r.height * dpr);
      desenhar(atual, true);
    };
    for (let i = 1; i < frames.length; i++) {
      carregar(nomeFrame(i)).then((img) => (frames[i] = img)).catch(() => {});
    }
    window.addEventListener('resize', ajustar);
    ajustar();
  }

  // ---------- Física das camadas ----------
  // Cada ingrediente tem um material (campo "tipo" em js/config.js), que diz como ele se comporta:
  //   inclina = quanto gira caindo (graus) · amassa = quanto achata ao bater
  //   cede = quanto afunda quando outro cai em cima · espalha = é espalhado, não cai · derrete = escorre depois de pousar
  //   leve = cai devagar balançando (folha) · acomoda = escorrega um tiquinho ao tocar · pesado = cai com mais força
  const MATERIAIS = {
    pao: { inclina: 2.5, amassa: 0.05, cede: 0.035 },
    molho: { espalha: true },
    carne: { inclina: 1.2, amassa: 0.03, cede: 0.02 },
    queijo: { inclina: 1.5, derrete: 0.24 },
    tira: { inclina: 6, amassa: 0.06, cede: 0.03 },
    rodela: { inclina: 3, amassa: 0.04, cede: 0.02 },
    tomate: { inclina: 7, amassa: 0.04, cede: 0.02, acomoda: true },
    folha: { inclina: 6, amassa: 0.06, cede: 0.05, leve: true },
    tampa: { inclina: 1.5, amassa: 0.06, cede: 0.03, pesado: true },
  };
  // sombra de contato: cada camada escurece a de baixo, como no lanche de verdade
  const SOMBRA = 'drop-shadow(0px 0.6vh 0.9vh rgba(10, 8, 6, 0.55))';

  // Caixa do ingrediente dentro do quadro (em %), para girar e amassar a partir do "pé" dele
  function caixa(img) {
    const L = 120;
    const cv = document.createElement('canvas');
    cv.width = cv.height = L;
    const cx = cv.getContext('2d', { willReadFrequently: true });
    cx.drawImage(img, 0, 0, L, L);
    const a = cx.getImageData(0, 0, L, L).data;
    let x0 = L, x1 = 0, y0 = L, y1 = 0;
    for (let y = 0; y < L; y++) {
      for (let x = 0; x < L; x++) {
        if (a[(y * L + x) * 4 + 3] > 40) {
          if (x < x0) x0 = x; if (x > x1) x1 = x;
          if (y < y0) y0 = y; if (y > y1) y1 = y;
        }
      }
    }
    if (x1 < x0) return { cx: 50, topo: 0, pe: 100, meio: 50 };
    const p = (v) => Math.round((v / L) * 1000) / 10;
    return { cx: p((x0 + x1 + 1) / 2), topo: p(y0), pe: p(y1 + 1), meio: p((y0 + y1 + 1) / 2) };
  }

  let grupos = []; // grupos[i] = pedaços (imagens) do ingrediente i
  let caixas = []; // caixas[i][j] = caixa do pedaço j do ingrediente i
  let inteiro = null; // foto do lanche inteiro (troca suave no fim)
  if (escolha.modo === 'camadas') {
    camadasBox.hidden = false;
    const p = escolha.grupos[0][0];
    palco.style.setProperty('--palco-ratio', `${p.naturalWidth} / ${p.naturalHeight}`);
    let z = 0;
    grupos = escolha.grupos.map((imgs, i) =>
      imgs.map((img) => {
        img.alt = '';
        img.style.zIndex = String(++z);
        if (i > 0) img.style.filter = SOMBRA;
        camadasBox.appendChild(img);
        return img;
      })
    );
    try {
      caixas = grupos.map((g) => g.map(caixa));
    } catch (e) {
      caixas = grupos.map((g) => g.map(() => ({ cx: 50, topo: 0, pe: 100, meio: 50 })));
    }
    if (escolha.inteiro) {
      inteiro = escolha.inteiro;
      inteiro.alt = B.inteiro.alt || '';
      inteiro.className = 'monte-inteiro';
      inteiro.style.zIndex = String(z + 1);
      inteiro.style.opacity = '0';
      camadasBox.appendChild(inteiro);
    }
  }
  const todas = grupos.flat();

  // ---------- Sem animação ----------
  function estatico() {
    secao.classList.add('is-estatico');
    final.classList.add('is-on');
    final.inert = false;
    if (escolha.modo === 'frames') desenhar(frames.length - 1, true);
    if (inteiro) {
      inteiro.style.opacity = '1';
      todas.forEach((img) => (img.style.opacity = '0'));
    }
  }
  if (reduz || !temGsap) {
    estatico();
    return;
  }

  // ---------- Linha do tempo presa ao scroll ----------
  const INICIO = 0.08; // fim da introdução
  const FIM = 0.86; // último ingrediente
  const FINAL = 0.9; // aparece o lanche montado
  const fatia = (FIM - INICIO) / n;

  let ativo = -2;
  function sincronizar(p) {
    intro.classList.toggle('is-fora', p >= INICIO * 0.6);
    let i = -1;
    if (p >= INICIO && p < FINAL) i = Math.min(n - 1, Math.floor((p - INICIO) / fatia));
    if (i !== ativo) {
      itens.forEach((li, k) => {
        li.classList.toggle('is-ativo', k === i);
        li.classList.toggle('is-passou', i >= 0 && k < i);
      });
      ativo = i;
    }
    const naFinal = p >= FINAL;
    final.classList.toggle('is-on', naFinal);
    final.inert = !naFinal;
  }

  const mm = gsap.matchMedia();
  mm.add(
    {
      desktop: '(min-width: 900px) and (prefers-reduced-motion: no-preference)',
      celular: '(max-width: 899px) and (prefers-reduced-motion: no-preference)',
    },
    (ctx) => {
      const telasPorIngrediente = ctx.conditions.desktop ? 0.55 : 0.32;
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: secao,
          pin,
          start: 'top top',
          end: () => '+=' + Math.round(window.innerHeight * (n * telasPorIngrediente + 1)),
          scrub: 0.8,
          invalidateOnRefresh: true,
          anticipatePin: 1,
        },
        onUpdate: () => sincronizar(tl.progress()),
      });
      tl.set({}, {}, 1); // duração total = 1: os tempos abaixo são frações do scroll

      if (escolha.modo === 'foto') {
        // Máscara abrindo + câmera subindo do pão de baixo até o lanche inteiro
        tl.fromTo(fotoBox, { clipPath: 'inset(30% 10% 30% 10%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: INICIO + 0.04, ease: 'power2.out' }, 0);
        tl.fromTo(fotoImg, { scale: 1.9, yPercent: -6 }, { scale: 1, yPercent: 0, duration: FIM - 0.02, ease: 'power1.inOut' }, 0.02);
        tl.fromTo(sombra, { opacity: 0 }, { opacity: 0.8, duration: 0.2 }, 0);
      }

      if (escolha.modo === 'frames') {
        const proxy = { f: 0 };
        tl.to(proxy, { f: frames.length - 1, duration: FIM - INICIO + 0.04, onUpdate: () => desenhar(proxy.f) }, INICIO - 0.02);
      }

      if (escolha.modo === 'camadas') {
        tl.fromTo(sombra, { opacity: 0, scaleX: 0.5 }, { opacity: 0.85, scaleX: 1, duration: fatia, ease: 'power2.out' }, INICIO);
        const queda = fatia * 0.62; // caindo
        const impacto = fatia * 0.07; // achatando ao bater
        const assenta = fatia * 0.24; // voltando devagar, sem quique
        // desfoque de movimento só no desktop: no celular o filtro pesa e trava a rolagem
        const desfoque = ctx.conditions.desktop ? 6 : 0;
        // o filtro tem sempre as mesmas partes no começo e no fim, para o GSAP conseguir animar
        const filtro = (b, i) => `blur(${b}px)${i > 0 ? ' ' + SOMBRA : ''}`;

        // Peso: cada camada que chega empurra as de baixo um pouco para dentro do pão.
        // O pão de baixo nunca se mexe (está na mesa); quanto mais alto, mais afunda.
        const COMPRIME = 6; // em % da altura do quadro (a camada do meio da pilha chega a afundar ~1,5%)
        const afunda = (k, j) => (-COMPRIME * (n - 1 - j) * k) / ((n - 1) * (n - 1));

        grupos.forEach((pecas, i) => {
          const m = MATERIAIS[ings[i].tipo] || MATERIAIS.pao;
          const t = INICIO + i * fatia;
          // com vários pedaços, cada um cai mais rápido e um depois do outro
          const varios = pecas.length > 1;
          const q = varios ? fatia * 0.46 : m.leve ? fatia * 0.72 : queda;
          const passo = varios ? fatia * 0.2 : 0;
          const pousa0 = t + q; // primeiro pedaço encosta

          pecas.forEach((img, j) => {
            const c = caixas[i][j];
            const t0 = t + j * passo;
            const pousa = t0 + q;
            const pe = `${c.cx}% ${c.pe}%`;
            const lado = (i + j) % 2 ? 1 : -1;
            tl.fromTo(img, { opacity: 0 }, { opacity: 1, duration: q * 0.25 }, t0);

            if (m.espalha) {
              // molho não cai: é espalhado do centro para a borda do pão
              tl.fromTo(img, { yPercent: afunda(i, i), scaleX: 0.3, scaleY: 0.5, transformOrigin: `${c.cx}% ${c.meio}%` },
                { scaleX: 1, scaleY: 1, duration: q, ease: 'power2.out' }, t0 + q * 0.2);
              return;
            }

            // cai com gravidade (acelera até encostar), girando um pouco no ar
            const de = { y: () => -window.innerHeight * 0.55, yPercent: afunda(i, i), transformOrigin: pe };
            const para = { y: 0, duration: q, ease: m.pesado ? 'power3.in' : m.leve ? 'sine.in' : 'power2.in' };
            if (!m.leve) {
              Object.assign(de, { x: lado * -10, rotation: m.inclina * lado });
              Object.assign(para, { x: 0, rotation: 0 });
            }
            if (m.derrete) {
              // fatia de queijo ainda dura, sem escorrer (presa pelo topo, para as pontas crescerem para baixo)
              de.scaleY = 1 - m.derrete;
              de.transformOrigin = `${c.cx}% ${c.topo}%`;
            }
            if (desfoque) {
              const b = m.leve ? desfoque * 0.4 : desfoque;
              de.filter = filtro(b, i);
              para.filter = filtro(0, i);
            }
            tl.fromTo(img, de, para, t0);

            if (m.leve) {
              // folha: desce balançando de um lado para o outro, como no ar de verdade
              tl.fromTo(img, { x: lado * -22, rotation: m.inclina * lado }, { x: lado * 16, rotation: -m.inclina * 0.6 * lado, duration: q * 0.38, ease: 'sine.inOut' }, t0)
                .to(img, { x: lado * -7, rotation: m.inclina * 0.3 * lado, duration: q * 0.34, ease: 'sine.inOut' }, t0 + q * 0.38)
                .to(img, { x: 0, rotation: 0, duration: q * 0.28, ease: 'sine.out' }, t0 + q * 0.72);
            }

            if (m.derrete) {
              // pousou na carne quente: o queijo amolece e escorre pelas bordas
              tl.to(img, { scaleY: 1, duration: fatia * 0.5, ease: 'power1.out' }, pousa);
            } else {
              // bate, achata e volta devagar
              tl.to(img, { scaleY: 1 - m.amassa, scaleX: 1 + m.amassa * 0.5, duration: impacto, ease: 'power2.out' }, pousa)
                .to(img, { scaleY: 1, scaleX: 1, duration: assenta, ease: 'power3.out' }, pousa + impacto);
              if (m.acomoda) {
                // a rodela escorrega um tiquinho e para no lugar
                tl.to(img, { x: lado * 5, duration: impacto, ease: 'power1.out' }, pousa)
                  .to(img, { x: 0, duration: assenta, ease: 'power2.out' }, pousa + impacto);
              }
            }
          });

          if (i > 0) {
            // as camadas de baixo afundam com o peso novo
            for (let k = 1; k < i; k++) {
              tl.to(grupos[k], { yPercent: afunda(k, i), duration: assenta, ease: 'power2.out' }, pousa0);
            }
            // e a que levou a pancada amassa um pouco (mais ainda quando é o pão de cima)
            const b = MATERIAIS[ings[i - 1].tipo] || MATERIAIS.pao;
            if (b.cede && !m.espalha) {
              const cede = b.cede * (m.pesado ? 2 : 1);
              grupos[i - 1].forEach((img, j) => {
                const cb = caixas[i - 1][j];
                tl.to(img, { scaleY: 1 - cede, transformOrigin: `${cb.cx}% ${cb.pe}%`, duration: impacto, ease: 'power2.out' }, pousa0)
                  .to(img, { scaleY: 1, duration: assenta, ease: 'power3.out' }, pousa0 + impacto);
              });
            }
          }
        });

        // Vira um lanche: a mão aperta o pão de cima, tudo afunda junto e solta só um pouco
        const APERTO = 2.6; // em % da altura do quadro, para o pão de cima
        const aperta = FIM + 0.004;
        grupos.forEach((pecas, k) => {
          if (k === 0) return;
          const desce = (APERTO * k) / (n - 1);
          tl.to(pecas, { yPercent: desce, duration: 0.018, ease: 'power2.in' }, aperta)
            .to(pecas, { yPercent: desce * 0.4, duration: 0.03, ease: 'power3.out' }, aperta + 0.018);
        });

        // Troca suave para a foto do lanche inteiro (mesmo tamanho e posição)
        if (inteiro) {
          tl.fromTo(inteiro, { opacity: 0 }, { opacity: 1, duration: 0.035, ease: 'power1.inOut' }, FINAL - 0.005)
            .to(todas, { opacity: 0, duration: 0.03, ease: 'power1.in' }, FINAL + 0.005);
        }
        const topo = grupos[n - 1][0];
        const ct = caixas[n - 1][0];
        tl.to(topo, { scaleY: 0.95, scaleX: 1.015, transformOrigin: `${ct.cx}% ${ct.pe}%`, duration: 0.018, ease: 'power2.in' }, aperta)
          .to(topo, { scaleY: 1, scaleX: 1, duration: 0.03, ease: 'power3.out' }, aperta + 0.018);
        tl.to(sombra, { scaleX: 1.06, opacity: 1, duration: 0.018, ease: 'power2.in' }, aperta)
          .to(sombra, { scaleX: 1, opacity: 0.9, duration: 0.03, ease: 'power3.out' }, aperta + 0.018);
      }

      // Leve aproximação no final, sem quique
      tl.fromTo(palco, { scale: 1 }, { scale: 1.04, duration: 1 - FINAL, ease: 'power1.out' }, FINAL);

      sincronizar(0);
      return () => {
        itens.forEach((li) => li.classList.remove('is-ativo', 'is-passou'));
        intro.classList.remove('is-fora');
        final.classList.remove('is-on');
        ativo = -2;
      };
    }
  );

  ScrollTrigger.sort();
  ScrollTrigger.refresh();
})();
