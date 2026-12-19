/*
 * Lanches e combos a partir de data/lanches.js (window.BOSS_LANCHES).
 * Home: lista com foto grande que troca no hover (desktop) / carrossel (celular) + painéis de combos.
 * lanches.html: vitrine com todos os lanches e combos.
 */
(function () {
  const C = window.BOSS;
  const dados = window.BOSS_LANCHES;
  const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  const lista = document.getElementById('lista-lanches');
  const combos = document.getElementById('combos-lista');
  const vitrineLanches = document.getElementById('vitrine-lanches');
  const vitrineCombos = document.getElementById('vitrine-combos');
  const vitrineHome = document.getElementById('vitrine-home');
  if (!lista && !combos && !vitrineLanches && !vitrineHome) return;

  const el = (tag, cls, texto) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (texto != null) e.textContent = texto;
    return e;
  };

  // Tamanho real da foto grande (campos w/h em data/lanches.js), para o srcset não mentir
  function medidas(item) {
    const w = item.w || 1200;
    const h = item.h || 1500;
    return { w, h, h800: Math.round((800 * h) / w) };
  }
  function fontes(img, item) {
    const m = medidas(item);
    img.src = `${item.foto}-800.webp`;
    img.srcset = `${item.foto}-800.webp 800w, ${item.foto}.webp ${m.w}w`;
    img.width = 800;
    img.height = m.h800;
  }

  function foto(item, sizes, cls = 'lanche-foto', lazy = true) {
    const fig = el('figure', cls);
    const img = el('img');
    fontes(img, item);
    img.sizes = sizes;
    img.alt = item.alt || item.nome;
    if (lazy) img.loading = 'lazy';
    img.decoding = 'async';
    fig.appendChild(img);
    return fig;
  }

  function preco(item) {
    if (!C.mostrarPreco || !item.preco) return null;
    return el('span', 'lanche-preco num', brl.format(item.preco));
  }

  function botaoPedir(item, classe = 'btn btn-contorno lanche-cta', texto = 'Pedir este') {
    const a = el('a', classe, texto);
    a.dataset.link = 'cardapio';
    a.href = C.links.cardapio;
    a.setAttribute('aria-label', `${texto}: ${item.nome}, no cardápio online (abre em nova aba)`);
    return a;
  }

  // ---------- Home: lista + foto grande ----------
  function montarLista(lanches) {
    lista.replaceChildren(
      ...lanches.map((l, i) => {
        const li = el('li', 'lanche');
        const desc = el('p', 'lanche-desc', l.descricao);
        const p = preco(l);
        if (p) desc.appendChild(p);
        li.append(
          foto(l, '78vw'),
          el('span', 'lanche-n num', String(i + 1).padStart(2, '0')),
          el('h3', 'lanche-nome', l.nome),
          desc,
          botaoPedir(l)
        );
        return li;
      })
    );
    vitrineQueTroca(lanches);
  }

  // Foto grande ao lado da lista.
  //  - Computador com tela alta: a seção fica presa e a rolagem passa pelos lanches (a lista desliza,
  //    o lanche da vez acende e a foto troca com uma cortina na direção do scroll).
  //  - Sem esse modo: a foto acompanha o lanche sob o mouse ou com o foco do teclado.
  function vitrineQueTroca(lanches) {
    const box = document.getElementById('lanches-vitrine');
    if (!box) return;
    const secao = document.getElementById('lanches');
    const janela = lista.closest('.lista-janela');
    const nome = box.querySelector('.lanches-vitrine-nome');
    const itens = [...lista.querySelectorAll('.lanche')];
    const temGsap = !!(window.gsap && window.ScrollTrigger);
    const reduz = window.BossFX && window.BossFX.reduz;
    const imgs = lanches.map((l, i) => {
      const img = el('img', 'vitrine-img');
      fontes(img, l);
      img.sizes = '(min-width: 900px) 46vw, 1px';
      img.alt = '';
      img.decoding = 'async';
      if (i > 0) img.loading = 'lazy';
      box.insertBefore(img, nome);
      return img;
    });

    let atual = -1;
    let rolo = null; // ScrollTrigger do modo rolagem
    const mostrar = (i) => {
      if (i === atual) return;
      const desce = i > atual;
      const img = imgs[i];
      // camadas fixas (1, 2, 3): a nova cobre a anterior e o nome do lanche (z 99) fica sempre por cima
      imgs.forEach((im, k) => { im.style.zIndex = k === atual ? '2' : '1'; });
      img.style.zIndex = '3';
      if (temGsap && !reduz && atual >= 0) {
        gsap.fromTo(img,
          { clipPath: desce ? 'inset(100% 0% 0% 0%)' : 'inset(0% 0% 100% 0%)', scale: 1.12 },
          { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: 0.9, ease: 'power3.out', overwrite: true });
      } else {
        img.style.clipPath = 'inset(0% 0% 0% 0%)';
      }
      atual = i;
      itens.forEach((li, k) => li.classList.toggle('is-ativo', k === i));
      nome.textContent = `${String(i + 1).padStart(2, '0')} · ${lanches[i].nome}`;
    };

    itens.forEach((li, i) => {
      li.addEventListener('pointerenter', () => !rolo && mostrar(i));
      li.addEventListener('focusin', () => mostrar(i));
      li.addEventListener('click', (e) => {
        if (!rolo || e.target.closest('a')) return;
        const y = rolo.start + ((i + 0.5) / itens.length) * (rolo.end - rolo.start);
        const lenis = window.BossFX && window.BossFX.lenis;
        lenis ? lenis.scrollTo(y, { duration: 0.9 }) : window.scrollTo({ top: y, behavior: 'smooth' });
      });
    });
    mostrar(0);

    if (!temGsap || reduz || !secao || !janela) return;
    gsap.matchMedia().add('(min-width: 900px) and (min-height: 640px)', () => {
      secao.classList.add('is-rolo');
      const n = itens.length;
      rolo = ScrollTrigger.create({
        trigger: secao,
        pin: secao,
        start: 'top top',
        end: () => '+=' + Math.round(window.innerHeight * 0.42 * n),
        invalidateOnRefresh: true,
        anticipatePin: 1,
        onUpdate: (st) => {
          const p = st.progress;
          mostrar(Math.min(n - 1, Math.floor(p * n)));
          gsap.set(lista, { y: -p * Math.max(0, lista.scrollHeight - janela.clientHeight) });
        },
      });
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
      return () => {
        secao.classList.remove('is-rolo');
        gsap.set(lista, { clearProps: 'y' });
        rolo = null;
      };
    });
  }

  // ---------- Home: combos em painéis que abrem ----------
  function montarCombos(itens) {
    combos.replaceChildren(
      ...itens.map((c, i) => {
        const art = el('article', 'combo' + (i === 0 ? ' is-aberto' : ''));
        const info = el('div', 'combo-info');
        if (c.serve) info.appendChild(el('p', 'combo-serve', c.serve));
        info.append(el('h3', 'combo-nome', c.nome));
        const detalhe = el('div', 'combo-detalhe');
        detalhe.append(el('p', 'combo-desc', c.descricao));
        const p = preco(c);
        if (p) detalhe.appendChild(p);
        detalhe.appendChild(botaoPedir(c, 'btn btn-claro combo-cta', 'Pedir este combo'));
        info.appendChild(detalhe);
        art.append(foto(c, '(min-width: 900px) 50vw, 86vw', 'combo-foto'), info);
        return art;
      })
    );
    const arts = [...combos.querySelectorAll('.combo')];
    const abrir = (alvo) => arts.forEach((a) => a.classList.toggle('is-aberto', a === alvo));
    arts.forEach((a) => {
      a.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && abrir(a));
      a.addEventListener('focusin', () => abrir(a));
      a.addEventListener('click', () => abrir(a));
    });
  }

  // ---------- lanches.html: vitrine ----------
  function card(item, i) {
    const art = el('article', 'card-lanche');
    const desc = el('p', 'lanche-desc', item.descricao);
    const p = preco(item);
    if (p) desc.appendChild(p);
    const corpo = el('div', 'card-corpo');
    if (item.serve) corpo.appendChild(el('p', 'combo-serve', item.serve));
    corpo.append(el('span', 'card-n num', String(i + 1).padStart(2, '0')), el('h3', 'lanche-nome', item.nome), desc, botaoPedir(item, 'btn btn-escuro'));
    art.append(foto(item, '(min-width: 900px) 50vw, 100vw', 'lanche-foto', i > 1), corpo);
    return art;
  }

  // ---------- Home: vitrine com 6 lanches recortados (o card inteiro abre o OlaClick) ----------
  function montarVitrineHome(lanches) {
    const porId = new Map(lanches.map((l) => [l.id, l]));
    const itens = (C.vitrineHome || []).filter((v) => porId.has(v.id));
    vitrineHome.replaceChildren(...itens.map((v) => {
      const item = porId.get(v.id);
      const li = el('li');
      const a = el('a', 'vcard');
      a.dataset.link = 'cardapio';
      a.href = C.links.cardapio;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.setAttribute('aria-label', `${item.nome}${C.mostrarPreco && item.preco ? ", " + brl.format(item.preco) : ""}: ver no cardápio online (abre em nova aba)`);
      const fig = el('span', 'vcard-foto');
      const img = el('img');
      img.src = `${v.recorte}.webp`;
      img.width = v.w;
      img.height = v.h;
      img.alt = v.alt || item.nome;
      img.loading = 'lazy';
      img.decoding = 'async';
      fig.appendChild(img);
      const nome = el('span', 'vcard-nome', item.nome);
      a.append(fig, nome);
      const p = preco(item);
      if (p) { p.className = 'vcard-preco num'; a.appendChild(p); }
      const pedir = el('span', 'vcard-pedir', 'Pedir →');
      pedir.setAttribute('aria-hidden', 'true');
      a.appendChild(pedir);
      li.appendChild(a);
      return li;
    }));
  }

  function erro(alvo, comoLista) {
    const box = el(comoLista ? 'li' : 'div', 'lista-erro');
    box.append(el('p', null, 'Não foi possível carregar os lanches agora. '));
    const a = el('a', 'link-seta', 'Ver no cardápio online');
    a.dataset.link = 'cardapio';
    a.href = C.links.cardapio;
    box.appendChild(a);
    alvo.replaceChildren(box);
  }

  if (dados && dados.lanches) {
    if (lista) montarLista(dados.lanches);
    if (vitrineHome) montarVitrineHome(dados.lanches);
    if (combos) montarCombos(dados.combos);
    if (vitrineLanches) vitrineLanches.replaceChildren(...dados.lanches.map(card));
    if (vitrineCombos) vitrineCombos.replaceChildren(...dados.combos.map(card));
  } else {
    if (lista) erro(lista, true);
    if (vitrineHome) erro(vitrineHome, true);
    if (combos) erro(combos);
    if (vitrineLanches) erro(vitrineLanches);
  }
  window.BossFX && window.BossFX.aposRender(document);
})();
