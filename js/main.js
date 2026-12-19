/*
 * Comportamento geral: links do config, horário, menu, rolagem suave e microinterações.
 * Usado pelas duas páginas (index.html e lanches.html).
 */
(function () {
  const C = window.BOSS;
  const H = window.BossHorario;
  const doc = document.documentElement;
  document.body.classList.remove('no-js');

  const reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ponteiroFino = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const temGsap = !!(window.gsap && window.ScrollTrigger);
  if (temGsap) gsap.registerPlugin(ScrollTrigger);

  // ---------- Links (todos vêm do config.js) ----------
  const urls = {
    cardapio: C.links.cardapio,
    whatsapp: `https://wa.me/${C.links.whatsapp}?text=${encodeURIComponent(C.links.whatsappMensagem)}`,
    instagram: C.links.instagram,
    marcacoes: C.links.instagramMarcacoes,
    rota: C.links.comoChegar,
  };
  function aplicarLinks(raiz = document) {
    raiz.querySelectorAll('[data-link]').forEach((a) => {
      const url = urls[a.dataset.link];
      if (!url) return;
      a.href = url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
    });
  }
  aplicarLinks();
  document.querySelectorAll('[data-instagram-usuario]').forEach((el) => (el.textContent = C.links.instagramUsuario));
  const mapa = document.querySelector('[data-mapa]');
  if (mapa) mapa.src = C.links.mapaEmbed;

  // ---------- Horário ----------
  function atualizarStatus() {
    const s = H.status(C.horario, new Date(), C.fuso);
    document.querySelectorAll('[data-status]').forEach((el) => {
      el.dataset.aberto = String(s.aberto);
      const t = el.querySelector('[data-status-texto]');
      if (t) t.textContent = s.texto;
    });
    const tbody = document.getElementById('horario-tabela');
    if (tbody) {
      tbody.replaceChildren(
        ...H.tabela(C.horario).map((r) => {
          const tr = document.createElement('tr');
          const hoje = r.dia === s.dia;
          if (hoje) {
            tr.className = 'is-hoje';
            tr.setAttribute('aria-current', 'date');
          }
          const td1 = document.createElement('td');
          td1.textContent = r.nome;
          if (hoje) {
            const tag = document.createElement('span');
            tag.className = 'hoje-tag';
            tag.textContent = 'Hoje';
            td1.appendChild(tag);
          }
          const td2 = document.createElement('td');
          td2.textContent = r.texto;
          tr.append(td1, td2);
          return tr;
        })
      );
    }
  }
  atualizarStatus();
  setInterval(atualizarStatus, 60 * 1000);
  document.querySelectorAll('[data-horario-resumo]').forEach((el) => (el.textContent = H.resumo(C.horario)));

  const selos = document.getElementById('selos');
  if (selos) {
    selos.replaceChildren(
      ...C.servicos.map((s) => {
        const li = document.createElement('li');
        li.textContent = s;
        return li;
      })
    );
  }

  // ---------- Rolagem suave (Lenis) ----------
  let lenis = null;
  if (!reduz && window.Lenis) {
    lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1 });
    if (temGsap) {
      lenis.on('scroll', ScrollTrigger.update);
      // Quando a rolagem PARA perto do topo, força o parallax do título/lanche de
      // volta ao estado inicial: o scrub do ScrollTrigger às vezes some de sincronia
      // com o Lenis e deixa um deslocamento residual que cobre o status. Só limpa
      // depois que a rolagem fica parada (debounce) para não brigar com a animação
      // em andamento enquanto o usuário ainda está rolando.
      let idTopoParado;
      lenis.on('scroll', ({ scroll }) => {
        clearTimeout(idTopoParado);
        if (scroll < 2) {
          idTopoParado = setTimeout(() => {
            if (lenis.animatedScroll < 2) gsap.set('.entrada-palavra, .entrada-lanche', { clearProps: 'transform' });
          }, 120);
        }
      });
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (t) => {
        lenis.raf(t);
        requestAnimationFrame(raf);
      };
      requestAnimationFrame(raf);
    }
  }
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');
    const alvo = id === '#' ? document.body : document.querySelector(id);
    if (!alvo) return;
    e.preventDefault();
    fecharMenu(false);
    if (lenis) lenis.scrollTo(id === '#inicio' ? 0 : alvo, { duration: 1.2 }); // o Lenis já respeita o scroll-padding-top do CSS
    else alvo.scrollIntoView({ behavior: reduz ? 'auto' : 'smooth' });
    if (id !== '#inicio') history.replaceState(null, '', id);
    else history.replaceState(null, '', location.pathname);
  });

  // ---------- Header ----------
  const topo = document.getElementById('topo');
  const fixarTopo = () => topo.classList.toggle('is-solido', window.scrollY > 40 || document.body.dataset.pagina === 'lanches');
  fixarTopo();
  window.addEventListener('scroll', fixarTopo, { passive: true });

  // ---------- Menu do celular ----------
  const menuBtn = document.getElementById('menu-btn');
  const menu = document.getElementById('menu-mobile');
  const foraDoMenu = () => [document.getElementById('conteudo'), document.querySelector('.rodape')].filter(Boolean);
  function abrirMenu() {
    menu.hidden = false;
    requestAnimationFrame(() => requestAnimationFrame(() => menu.classList.add('is-aberto')));
    menuBtn.setAttribute('aria-expanded', 'true');
    menuBtn.setAttribute('aria-label', 'Fechar menu');
    foraDoMenu().forEach((el) => (el.inert = true));
    if (lenis) lenis.stop();
    else document.body.style.overflow = 'hidden';
    setTimeout(() => menu.querySelector('a')?.focus(), 250);
  }
  function fecharMenu(devolverFoco = true) {
    if (!menu || menu.hidden) return;
    menu.classList.remove('is-aberto');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', 'Abrir menu');
    foraDoMenu().forEach((el) => (el.inert = false));
    if (lenis) lenis.start();
    else document.body.style.overflow = '';
    setTimeout(() => (menu.hidden = true), reduz ? 0 : 550);
    if (devolverFoco) menuBtn.focus();
  }
  if (menuBtn && menu) {
    menuBtn.addEventListener('click', () => (menu.hidden ? abrirMenu() : fecharMenu()));
    document.addEventListener('keydown', (e) => e.key === 'Escape' && fecharMenu());
    menu.querySelectorAll('a[target="_blank"]').forEach((a) => a.addEventListener('click', () => fecharMenu(false)));
    window.matchMedia('(min-width: 1024px)').addEventListener('change', (m) => m.matches && fecharMenu(false));
  }

  // ---------- A Casa: passos do jeito Boss ----------
  // Cada passo troca a foto/vídeo do palco.
  //  - Computador: a seção fica presa na tela e cada trecho de rolagem ativa um passo (a barra acompanha o scroll).
  //  - Celular: avança sozinho (barra de tempo em CSS) enquanto está na tela; para no toque/foco.
  //  - Movimento reduzido: só troca no clique.
  const passos = document.getElementById('passos');
  const palcoPassos = document.getElementById('passos-palco');
  if (passos && palcoPassos) {
    const lis = [...passos.querySelectorAll('.passo')];
    const midias = [...palcoPassos.querySelectorAll('.passo-midia')];
    let atual = 0;
    let visivel = false;
    const tocar = () => {
      midias.forEach((m, k) => {
        const v = m.querySelector('video');
        if (!v) return;
        if (k === atual && visivel && !reduz) v.play().catch(() => {});
        else v.pause();
      });
    };
    const ativar = (i) => {
      atual = (i + lis.length) % lis.length;
      lis.forEach((li, k) => {
        li.classList.toggle('is-ativo', k === atual);
        const b = li.querySelector('.passo-botao');
        if (k === atual) b.setAttribute('aria-current', 'step');
        else b.removeAttribute('aria-current');
      });
      midias.forEach((m, k) => m.classList.toggle('is-on', k === atual));
      tocar();
    };
    let stPassos = null; // ScrollTrigger do modo rolagem (só no computador)
    lis.forEach((li, i) => {
      li.querySelector('.passo-botao').addEventListener('click', () => {
        ativar(i);
        if (stPassos) {
          // leva a rolagem até o trecho daquele passo
          const y = stPassos.start + ((i + 0.5) / lis.length) * (stPassos.end - stPassos.start);
          lenis ? lenis.scrollTo(y, { duration: 0.9 }) : window.scrollTo({ top: y, behavior: 'smooth' });
        }
      });
      li.querySelector('.passo-barra').addEventListener('animationend', () => ativar(i + 1));
    });
    if (reduz) {
      passos.classList.add('is-manual');
      midias.forEach((m) => m.querySelector('video') && ((m.querySelector('video').controls = true), (m.querySelector('video').preload = 'metadata')));
    } else {
      let parado = false;
      const pausar = (sim) => {
        if (sim != null) parado = sim;
        passos.classList.toggle('is-pausado', parado || !visivel);
      };
      passos.addEventListener('pointerenter', () => pausar(true));
      passos.addEventListener('pointerleave', () => pausar(false));
      passos.addEventListener('focusin', () => pausar(true));
      passos.addEventListener('focusout', () => pausar(false));
      new IntersectionObserver(([e]) => {
        visivel = e.isIntersecting;
        pausar();
        tocar();
      }, { threshold: 0.35 }).observe(palcoPassos);
      pausar();
    }

    if (temGsap && !reduz) {
      const grade = passos.closest('.casa-grid');
      const barras = lis.map((li) => li.querySelector('.passo-barra'));
      gsap.matchMedia().add('(min-width: 900px) and (min-height: 600px)', () => {
        passos.classList.add('is-scroll');
        const n = lis.length;
        stPassos = ScrollTrigger.create({
          trigger: grade,
          pin: grade,
          // se a seção cabe na tela, prende pelo topo; se não, prende quando os passos chegam ao pé da tela
          start: () => {
            const topo = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--topo')) || 76;
            return grade.offsetHeight + topo + 48 <= window.innerHeight ? `top top+=${topo + 24}` : 'bottom bottom-=32';
          },
          end: () => '+=' + Math.round(window.innerHeight * 0.55 * n),
          invalidateOnRefresh: true,
          anticipatePin: 1,
          onUpdate: (st) => {
            const x = st.progress * n;
            const i = Math.min(n - 1, Math.floor(x));
            if (i !== atual) ativar(i);
            barras.forEach((b, k) => (b.style.transform = `scaleX(${k === i ? Math.min(1, x - i).toFixed(3) : 0})`));
          },
        });
        return () => {
          passos.classList.remove('is-scroll');
          barras.forEach((b) => (b.style.transform = ''));
          stPassos = null;
        };
      });
    }
  }

  // ---------- Microinterações ----------
  const fx = { lenis, reduz, aplicarLinks, aposRender: () => {} };
  window.BossFX = fx;
  if (!temGsap) return;

  // Títulos revelados linha a linha
  function dividirLinhas(el) {
    const texto = el.textContent.trim();
    el.setAttribute('aria-label', texto);
    el.textContent = '';
    const palavras = texto.split(/\s+/).map((p) => {
      const s = document.createElement('span');
      s.textContent = p + ' ';
      s.style.display = 'inline-block';
      s.setAttribute('aria-hidden', 'true');
      el.appendChild(s);
      return s;
    });
    const linhas = [];
    let topoAtual = null;
    palavras.forEach((p) => {
      if (p.offsetTop !== topoAtual) {
        topoAtual = p.offsetTop;
        linhas.push([]);
      }
      linhas[linhas.length - 1].push(p.textContent);
    });
    el.textContent = '';
    return linhas.map((l) => {
      const fora = document.createElement('span');
      fora.className = 'linha';
      fora.setAttribute('aria-hidden', 'true');
      const dentro = document.createElement('span');
      dentro.className = 'linha-in';
      dentro.textContent = l.join('').trim();
      fora.appendChild(dentro);
      el.appendChild(fora);
      return dentro;
    });
  }

  function revelarTitulos(raiz = document) {
    raiz.querySelectorAll('[data-linhas]:not([data-dividido])').forEach((el) => {
      el.dataset.dividido = '1';
      const linhas = dividirLinhas(el);
      const noHero = el.closest('.hero');
      gsap.from(linhas, {
        yPercent: 110,
        duration: 1.1,
        ease: 'power4.out',
        stagger: 0.09,
        delay: noHero ? 0.2 : 0,
        scrollTrigger: noHero ? undefined : { trigger: el, start: 'top 85%', once: true },
      });
    });
  }

  // Imagens com máscara abrindo
  function revelarImagens(raiz = document) {
    raiz.querySelectorAll('.revela-img:not([data-revelado]), .combo-foto:not([data-revelado])').forEach((el) => {
      el.dataset.revelado = '1';
      const midia = el.querySelector('img, video');
      gsap.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, {
        clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'power3.inOut',
        scrollTrigger: { trigger: el, start: 'top 85%', once: true },
      });
      if (midia) gsap.fromTo(midia, { scale: 1.18 }, { scale: 1, duration: 1.6, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
    });
  }

  // Transição kraft -> escuro: a seção kraft anterior escurece enquanto a próxima (com borda rasgada) sobe por cima
  // (quem pediu menos movimento não vê esse escurecimento)
  if (!reduz) document.querySelectorAll('.rasgo-topo').forEach((sec) => {
    const ant = sec.previousElementSibling;
    if (!ant || !ant.matches('.t-kraft') || !sec.matches('.t-escuro')) return;
    ant.classList.add('escurece-saida');
    gsap.fromTo(ant, { '--escurece': 0 }, {
      '--escurece': 0.72, ease: 'none',
      scrollTrigger: { trigger: sec, start: 'top bottom', end: 'top 12%', scrub: true },
    });
  });

  // Parallax leve
  function parallax(raiz = document) {
    raiz.querySelectorAll('.combo-foto img:not([data-parallax])').forEach((img) => {
      img.dataset.parallax = '1';
      gsap.fromTo(img, { yPercent: -7 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  }

  // Botões magnéticos
  function magneticos(raiz = document) {
    if (!ponteiroFino) return;
    raiz.querySelectorAll('.magnetico:not([data-mag])').forEach((el) => {
      el.dataset.mag = '1';
      const x = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3.out' });
      const y = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3.out' });
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        x((e.clientX - r.left - r.width / 2) * 0.28);
        y((e.clientY - r.top - r.height / 2) * 0.38);
      });
      el.addEventListener('pointerleave', () => { x(0); y(0); });
    });
  }

  // Ao voltar pelo histórico (bfcache), a página não recarrega e a animação de
  // entrada não roda de novo — limpa os estilos que o GSAP aplicou para não
  // deixar os elementos presos num quadro intermediário (ex.: status cortado).
  window.addEventListener('pageshow', (e) => {
    if (!e.persisted || !temGsap) return;
    gsap.set('.entrada-palavra, .entrada-lanche-img, .entrada-sombra, .entrada-base > *', { clearProps: 'all' });
  });

  // Entrada: o lanche cai e assenta com peso (1 vez), segue o mouse de leve no PC
  // e desce no scroll rumo à jornada. Quem pediu menos movimento vê tudo parado.
  if (document.querySelector('.entrada')) {
    gsap.matchMedia().add({
      reduz: '(prefers-reduced-motion: reduce)',
      pc: '(min-width: 900px) and (pointer: fine)',
      todos: '(min-width: 0px)',
    }, (ctx) => {
      const { reduz, pc } = ctx.conditions;
      if (reduz) return;
      const img = '.entrada-lanche-img';
      gsap.timeline({ defaults: { ease: 'power3.out' } })
        .from('.entrada-palavra', { yPercent: 8, autoAlpha: 0, duration: 1.1 }, 0)
        .from(img, { yPercent: -70, rotation: -5, autoAlpha: 0, duration: 0.75, ease: 'power2.in' }, 0.1)
        .from('.entrada-sombra', { scale: 0.3, autoAlpha: 0, duration: 0.75, ease: 'power2.in' }, 0.1)
        .to(img, { scaleY: 0.93, scaleX: 1.04, duration: 0.12, ease: 'power1.out' }, 0.85)
        .to(img, { scaleY: 1, scaleX: 1, duration: 0.55, ease: 'elastic.out(1, 0.45)' }, 0.97)
        .from('.entrada-base > *', { y: 16, autoAlpha: 0, duration: 0.6, stagger: 0.08 }, 0.9);
      gsap.to('.entrada-lanche', { yPercent: 30, ease: 'none', scrollTrigger: { trigger: '.entrada', start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to('.entrada-palavra', { yPercent: -12, ease: 'none', scrollTrigger: { trigger: '.entrada', start: 'top top', end: 'bottom top', scrub: true } });
      if (!pc) return;
      const mx = gsap.quickTo('.entrada-mouse', 'x', { duration: 0.8, ease: 'power3.out' });
      const my = gsap.quickTo('.entrada-mouse', 'y', { duration: 0.8, ease: 'power3.out' });
      const mover = (e) => { mx((e.clientX / innerWidth - 0.5) * 24); my((e.clientY / innerHeight - 0.5) * 14); };
      addEventListener('pointermove', mover, { passive: true });
      return () => removeEventListener('pointermove', mover);
    });
  }

  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    doc.classList.add('anima');
    const fontes = document.fonts && document.fonts.ready ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 900))]) : Promise.resolve();
    fontes.then(() => revelarTitulos());
    revelarImagens();
    parallax();
    magneticos();

    // Cursor discreto
    const cursor = document.getElementById('cursor');
    if (ponteiroFino && cursor) {
      document.body.classList.add('tem-cursor');
      const cx = gsap.quickTo(cursor, 'x', { duration: 0.35, ease: 'power3.out' });
      const cy = gsap.quickTo(cursor, 'y', { duration: 0.35, ease: 'power3.out' });
      const mover = (e) => {
        cx(e.clientX);
        cy(e.clientY);
        cursor.classList.add('is-visivel');
        cursor.classList.toggle('is-sobre', !!e.target.closest('a, button, [data-cursor]'));
      };
      const sair = () => cursor.classList.remove('is-visivel');
      window.addEventListener('pointermove', mover, { passive: true });
      document.addEventListener('pointerleave', sair);
      return () => {
        window.removeEventListener('pointermove', mover);
        document.removeEventListener('pointerleave', sair);
        document.body.classList.remove('tem-cursor');
      };
    }
  });

  // Galeria com rolagem horizontal presa ao scroll (desktop)
  const galeria = document.querySelector('.galeria');
  if (galeria) {
    mm.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', () => {
      const trilho = document.getElementById('galeria-trilho');
      galeria.classList.add('is-pinada');
      const distancia = () => Math.max(0, trilho.scrollWidth - window.innerWidth);
      const tw = gsap.to(trilho, {
        x: () => -distancia(),
        ease: 'none',
        scrollTrigger: {
          trigger: galeria,
          pin: '.galeria-pin',
          start: 'top top',
          end: () => '+=' + distancia(),
          scrub: 0.8,
          invalidateOnRefresh: true,
        },
      });
      return () => {
        tw.scrollTrigger && tw.scrollTrigger.kill();
        tw.kill();
        gsap.set(trilho, { clearProps: 'transform' });
        galeria.classList.remove('is-pinada');
      };
    });
  }

  // Cartões de lanche: entram subindo um a um e, no PC, inclinam em 3D seguindo o mouse
  function cartoes(raiz = document) {
    const itens = raiz.querySelectorAll('.vitrine-home > li:not([data-entrou])');
    if (!itens.length || !itens[0].querySelector('.vcard')) return;
    itens.forEach((li) => li.setAttribute('data-entrou', ''));
    gsap.set(itens, { autoAlpha: 0, y: 70 });
    ScrollTrigger.batch(itens, {
      start: 'top 90%', once: true,
      onEnter: (lote) => gsap.to(lote, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.12, ease: 'power3.out', overwrite: true }),
    });
    if (!window.matchMedia('(pointer: fine)').matches) return;
    itens.forEach((li) => {
      const card = li.querySelector('.vcard');
      gsap.set(card, { transformPerspective: 900 });
      const rx = gsap.quickTo(card, 'rotationX', { duration: 0.5, ease: 'power3.out' });
      const ry = gsap.quickTo(card, 'rotationY', { duration: 0.5, ease: 'power3.out' });
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        ry((px - 0.5) * 14);
        rx((0.5 - py) * 10);
        card.style.setProperty('--mx', `${Math.round(px * 100)}%`);
        card.style.setProperty('--my', `${Math.round(py * 100)}%`);
      });
      card.addEventListener('pointerleave', () => { rx(0); ry(0); });
    });
  }

  // Chamado por lanches.js depois de montar a lista
  fx.aposRender = (raiz) => {
    aplicarLinks(raiz);
    if (!reduz) {
      revelarTitulos(raiz);
      revelarImagens(raiz);
      parallax(raiz);
      magneticos(raiz);
      cartoes(raiz);
    }
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
  };

  // Recalcula tudo quando fontes e imagens terminam de carregar
  const recalcular = () => {
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
  };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(recalcular);
  window.addEventListener('load', recalcular);
})();

// Tema escuro (padrão) / claro: o botão alterna e o navegador lembra a escolha
(() => {
  const btn = document.getElementById('tema-btn');
  if (!btn) return;
  const raiz = document.documentElement;
  const meta = document.querySelector('meta[name="theme-color"]');
  const aplicar = (claro) => {
    if (claro) raiz.dataset.tema = 'claro'; else delete raiz.dataset.tema;
    btn.setAttribute('aria-pressed', String(claro));
    btn.setAttribute('aria-label', claro ? 'Usar tema escuro' : 'Usar tema claro');
    if (meta) meta.setAttribute('content', claro ? '#f1e9da' : '#151210');
  };
  aplicar(raiz.dataset.tema === 'claro');
  btn.addEventListener('click', () => {
    const claro = raiz.dataset.tema !== 'claro';
    aplicar(claro);
    try { localStorage.setItem('tema', claro ? 'claro' : 'escuro'); } catch (e) { /* sem memória: tudo bem */ }
  });
})();
