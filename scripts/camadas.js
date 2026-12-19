// Gera as camadas realistas do Monte o Boss em PNG (mesmo quadro para todas).
// node camadas.js <pastaSaida>
const sharp = require('./tools/node_modules/sharp');
const fs = require('fs');
const path = require('path');
const OUT = process.argv[2] || 'camadas_out';
fs.mkdirSync(OUT, { recursive: true });

const VB = '0 220 1000 720'; // todas as camadas no mesmo quadro
const LARG = 1400;

function rng(seed) { let s = seed; return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; }
const f = (n) => n.toFixed(1);

// Filtros reutilizáveis (todos suportados pelo librsvg)
const defsBase = `
<filter id="sombra" x="-10%" y="-10%" width="120%" height="140%">
  <feGaussianBlur in="SourceAlpha" stdDeviation="7"/>
  <feOffset dy="7" result="b"/>
  <feFlood flood-color="#1a0d05" flood-opacity=".55"/>
  <feComposite in2="b" operator="in" result="s"/>
  <feMerge><feMergeNode in="s"/><feMergeNode in="SourceGraphic"/></feMerge>
</filter>
<filter id="brilho" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="10"/></filter>
<filter id="brilhoFino" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="2.5"/></filter>
`;
// Textura com relevo: ruído iluminado multiplicado pela cor
function textura(id, freq, escala, seed, k1 = 1.25, k3 = 0.1, oct = 4) {
  return `<filter id="${id}" x="-5%" y="-20%" width="110%" height="140%" color-interpolation-filters="sRGB">
  <feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="${oct}" seed="${seed}" result="n"/>
  <feDiffuseLighting in="n" surfaceScale="${escala}" lighting-color="#ffffff" result="l"><feDistantLight azimuth="235" elevation="52"/></feDiffuseLighting>
  <feComposite in="l" in2="SourceGraphic" operator="arithmetic" k1="${k1}" k2="0" k3="${k3}" k4="0" result="t"/>
  <feComposite in="t" in2="SourceGraphic" operator="in"/>
</filter>`;
}
const svg = (defs, corpo) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VB}" width="1000" height="720"><defs>${defsBase}${defs}</defs>${corpo}</svg>`;

// ---------- Pão de baixo ----------
function paoBase() {
  const casca = 'M118 814 Q118 800 140 800 H860 Q882 800 882 814 C880 862 824 900 500 902 C176 900 120 862 118 814 Z';
  return svg(`
    <linearGradient id="pbC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8a654"/><stop offset=".45" stop-color="#c87a32"/><stop offset="1" stop-color="#8e4c1a"/></linearGradient>
    <linearGradient id="pbL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".35"/><stop offset=".18" stop-color="#000" stop-opacity="0"/><stop offset=".82" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".4"/></linearGradient>
    ${textura('pbT', '.55', 1.6, 11, 1.15, 0.12)}
    ${textura('pbM', '.35', 2.4, 4, 1.2, 0.1)}`,
  `<g filter="url(#sombra)">
     <path d="${casca}" fill="url(#pbC)" filter="url(#pbT)"/>
     <path d="${casca}" fill="url(#pbL)"/>
     <path d="M126 812 Q126 803 142 803 H858 Q874 803 874 812 Q870 824 840 826 H160 Q130 824 126 812Z" fill="#f2d49c" filter="url(#pbM)"/>
     <path d="M150 826 H850" stroke="#b86e2c" stroke-width="3" opacity=".6"/>
     <ellipse cx="420" cy="858" rx="230" ry="14" fill="#ffd9a0" opacity=".28" filter="url(#brilho)"/>
   </g>`);
}

// ---------- Molho ----------
function molho() {
  const r = rng(5);
  let d = 'M132 806 Q132 794 150 794 H850 Q868 794 868 806';
  const gotas = [[300, 12], [560, 16], [740, 10]];
  // borda de baixo com gotas escorrendo
  let x = 868;
  d += ' L862 812';
  for (const [gx, len] of [...gotas].reverse()) {
    const w = 10 + r() * 6;
    d += ` L${f(gx + w)} 812 C${f(gx + w)} ${f(812 + len)} ${f(gx - w)} ${f(812 + len)} ${f(gx - w)} 812`;
    x = gx - w;
  }
  d += ' L138 812 Z';
  return svg(`
    <linearGradient id="mlG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7b886"/><stop offset=".6" stop-color="#ea8c4e"/><stop offset="1" stop-color="#d06e30"/></linearGradient>`,
  `<g filter="url(#sombra)">
     <path d="${d}" fill="url(#mlG)"/>
     <path d="M190 799 Q400 794 620 798" stroke="#fff3e6" stroke-width="4" stroke-linecap="round" opacity=".7" filter="url(#brilhoFino)"/>
     <circle cx="${gotas[2][0] - 4}" cy="${812 + gotas[2][1] - 12}" r="4" fill="#fff" opacity=".55"/>
   </g>`);
}

// ---------- Carne (dois smashes) ----------
function smash(topo, base, seed, id) {
  const r = rng(seed);
  // contorno irregular: topo levemente ondulado, laterais rendadas
  const pts = [];
  const N = 46;
  for (let i = 0; i <= N; i++) { // topo, esquerda -> direita
    const x = 118 + (764 * i) / N;
    pts.push([x, topo + (r() - 0.5) * 7 + (i === 0 || i === N ? 8 : 0)]);
  }
  for (let i = 0; i <= 8; i++) { // lateral direita rendada
    const y = topo + ((base - topo) * i) / 8;
    pts.push([882 + 4 + Math.sin(i / 8 * Math.PI) * 10 + (r() - 0.5) * 6, y]);
  }
  for (let i = N; i >= 0; i--) { // base, direita -> esquerda
    const x = 118 + (764 * i) / N;
    pts.push([x, base + (r() - 0.5) * 8]);
  }
  for (let i = 8; i >= 0; i--) { // lateral esquerda rendada
    const y = topo + ((base - topo) * i) / 8;
    pts.push([118 - 4 - Math.sin(i / 8 * Math.PI) * 10 - (r() - 0.5) * 6, y]);
  }
  const d = 'M' + pts.map((p) => `${f(p[0])} ${f(p[1])}`).join(' L') + 'Z';
  // pontos de crosta
  let crosta = '';
  for (let i = 0; i < 140; i++) {
    const x = 130 + r() * 740, y = topo + 4 + r() * (base - topo - 8), rx = 1.5 + r() * 5;
    crosta += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(rx * 0.6)}" fill="${r() > 0.55 ? '#9a5a2c' : '#24100a'}" opacity="${f(0.35 + r() * 0.5)}"/>`;
  }
  // migalhas soltas na borda
  let renda = '';
  for (let i = 0; i < 26; i++) {
    const lado = r() > 0.5;
    const x = lado ? 875 + r() * 40 : 85 + r() * 40;
    const y = topo + 6 + r() * (base - topo - 10);
    const s = 4 + r() * 8;
    const xx = lado ? 880 + r() * 16 : 104 + r() * 16;
    renda += `<ellipse cx="${f(xx)}" cy="${f(y)}" rx="${f(s * 0.9)}" ry="${f(s * 0.5)}" fill="#3a1a0b" opacity=".85" filter="url(#brilhoFino)"/>`;
  }
  return `
    <clipPath id="cl${id}"><path d="${d}"/></clipPath>
    <g filter="url(#sombra)">
      ${renda}
      <path d="${d}" fill="url(#cnG)" filter="url(#cnT)"/>
      <g clip-path="url(#cl${id})">${crosta}
        <rect x="100" y="${topo - 4}" width="800" height="10" fill="#b97445" opacity=".45" filter="url(#brilhoFino)"/>
      </g>
    </g>`;
}
function carne() {
  return svg(`
    <linearGradient id="cnG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a4527"/><stop offset=".5" stop-color="#55291a"/><stop offset="1" stop-color="#2f150b"/></linearGradient>
    ${textura('cnT', '.045 .09', 5, 23, 1.35, 0.05, 5)}`,
  smash(744, 802, 7, 'a') + smash(690, 750, 19, 'b'));
}

// ---------- Cheddar ----------
function queijo() {
  const r = rng(13);
  let d = 'M140 690 Q500 668 860 690 L880 698 Q896 708 884 722 L872 760 Q866 772 856 760 L846 704';
  const gotas = [[790, 34], [660, 58], [520, 26], [410, 66], [280, 40]];
  for (const [gx, len] of gotas) {
    const w = 12 + r() * 9;
    d += ` L${f(gx + w)} 704 C${f(gx + w)} ${f(704 + len)} ${f(gx - w)} ${f(704 + len)} ${f(gx - w)} 704`;
  }
  d += ' L154 704 L144 768 Q134 780 126 766 L116 720 Q106 706 122 698 Z';
  return svg(`
    <linearGradient id="qjG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffcf4d"/><stop offset=".5" stop-color="#f7a920"/><stop offset="1" stop-color="#e48a0b"/></linearGradient>
    ${textura('qjT', '.012 .03', 3, 8, 1.05, 0.22, 2)}`,
  `<g filter="url(#sombra)">
     <path d="${d}" fill="url(#qjG)" filter="url(#qjT)" stroke="#d47a06" stroke-width="2" stroke-opacity=".5"/>
     <path d="M200 684 Q420 674 640 680" stroke="#fff7d1" stroke-width="5" stroke-linecap="round" opacity=".85" filter="url(#brilhoFino)"/>
     ${gotas.map(([gx, len]) => `<ellipse cx="${gx - 3}" cy="${704 + len * 0.62}" rx="3.5" ry="6" fill="#fff6c8" opacity=".7"/>`).join("")}
   </g>`);
}

// ---------- Bacon ----------
function tira(y0, amp, fase, cor, gordura, seed) {
  const r = rng(seed);
  const onda = (x) => y0 + Math.sin(x / 60 + fase) * amp + Math.sin(x / 23 + fase * 2) * 2;
  let topo = 'M98 ' + f(onda(98));
  for (let x = 110; x <= 902; x += 12) topo += ` L${x} ${f(onda(x) + (r() - 0.5) * 2)}`;
  let base = '';
  for (let x = 902; x >= 98; x -= 12) base += ` L${x} ${f(onda(x) + 22 + (r() - 0.5) * 3)}`;
  const d = topo + base + 'Z';
  let listra = 'M104 ' + f(onda(104) + 9);
  for (let x = 116; x <= 896; x += 12) listra += ` L${x} ${f(onda(x) + 9 + Math.sin(x / 31) * 1.5)}`;
  let listra2 = 'M104 ' + f(onda(104) + 16);
  for (let x = 116; x <= 896; x += 12) listra2 += ` L${x} ${f(onda(x) + 16)}`;
  let crocante = '';
  for (let i = 0; i < 40; i++) {
    const x = 110 + r() * 780;
    crocante += `<ellipse cx="${f(x)}" cy="${f(onda(x) + 2 + r() * 18)}" rx="${f(3 + r() * 9)}" ry="${f(1.5 + r() * 2.5)}" fill="#4d170b" opacity="${f(0.3 + r() * 0.4)}"/>`;
  }
  return `<g filter="url(#sombra)">
    <path d="${d}" fill="${cor}" filter="url(#bcT)"/>
    <path d="${listra}" stroke="${gordura}" stroke-width="4" fill="none" stroke-linecap="round" opacity=".85"/>
    <path d="${listra2}" stroke="${gordura}" stroke-width="2" fill="none" opacity=".5"/>
    ${crocante}
    <path d="${topo.replace('M', 'M')}" stroke="#ffd2b8" stroke-width="2" fill="none" opacity=".35"/>
  </g>`;
}
function bacon() {
  return svg(textura('bcT', '.05 .25', 3, 31, 1.2, 0.12, 3),
    tira(664, 9, 1.2, '#7f2a18', '#e2a98a', 3) + tira(646, 10, 0, '#a8402a', '#f4c7aa', 9));
}

// ---------- Cebola roxa ----------
function cebola() {
  const r = rng(41);
  let s = '';
  const aneis = [[230, 646, 96], [380, 640, 110], [540, 648, 104], [690, 640, 112], [820, 650, 80], [300, 634, 70], [610, 632, 74]];
  for (const [cx, cy, rx] of aneis) {
    const ry = 9 + r() * 4;
    s += `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${f(ry)}" fill="none" stroke="#5a1546" stroke-width="9" opacity=".95"/>
          <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${f(ry)}" fill="none" stroke="#9a3b7d" stroke-width="5"/>
          <ellipse cx="${cx}" cy="${f(cy - 1.5)}" rx="${rx - 3}" ry="${f(ry - 2)}" fill="none" stroke="#efc6e2" stroke-width="1.6" opacity=".75"/>`;
  }
  return svg('', `<g filter="url(#sombra)">${s}</g>`);
}

// ---------- Tomate e alface ----------
function salada() {
  const r = rng(77);
  let tomates = '';
  for (const [cx, rx] of [[275, 150], [520, 160], [745, 135]]) {
    tomates += `<g>
      <ellipse cx="${cx}" cy="634" rx="${rx}" ry="20" fill="#a8180c"/>
      <ellipse cx="${cx}" cy="630" rx="${rx - 6}" ry="15" fill="url(#tmG)"/>
      <ellipse cx="${cx - rx * 0.45}" cy="631" rx="${rx * 0.18}" ry="6" fill="#f9b07a" opacity=".75"/>
      <ellipse cx="${cx + rx * 0.45}" cy="631" rx="${rx * 0.18}" ry="6" fill="#f9b07a" opacity=".75"/>
      <ellipse cx="${cx}" cy="630" rx="${rx * 0.16}" ry="5" fill="#f9b07a" opacity=".6"/>
      <path d="M${cx - rx * 0.7} 622 Q${cx} 616 ${cx + rx * 0.5} 621" stroke="#fff" stroke-width="3" opacity=".6" fill="none" filter="url(#brilhoFino)"/>
    </g>`;
  }
  // alface: faixa com bordas onduladas que passam do pão
  let topo = 'M86 612';
  for (let x = 86; x <= 914; x += 18) topo += ` Q${x + 9} ${f(586 + r() * 14)} ${x + 18} ${f(600 + r() * 10)}`;
  let base = '';
  for (let x = 914; x >= 86; x -= 22) base += ` Q${x - 11} ${f(640 + r() * 18)} ${x - 22} ${f(618 + r() * 8)}`;
  const d = topo + ' L918 616' + base + ' Z';
  let veias = '';
  for (let i = 0; i < 16; i++) {
    const x = 110 + i * 52 + r() * 20;
    veias += `<path d="M${f(x)} 628 q${f(10 + r() * 10)} ${f(-14 - r() * 8)} ${f(26 + r() * 10)} ${f(-20 - r() * 6)}" stroke="#e4f5b0" stroke-width="2" fill="none" opacity=".55"/>`;
  }
  return svg(`
    <radialGradient id="tmG" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="#ff6a4a"/><stop offset=".7" stop-color="#e2321c"/><stop offset="1" stop-color="#b81d0e"/></radialGradient>
    <linearGradient id="alG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c8e57a"/><stop offset=".45" stop-color="#86bd43"/><stop offset="1" stop-color="#4c8424"/></linearGradient>
    ${textura('alT', '.03 .12', 2.5, 51, 1.1, 0.2, 3)}`,
  `<g filter="url(#sombra)">${tomates}</g>
   <g filter="url(#sombra)"><path d="${d}" fill="url(#alG)" filter="url(#alT)"/>${veias}</g>`);
}

// ---------- Pão de cima ----------
function paoTopo() {
  const r = rng(99);
  const domo = 'M128 588 C128 420 290 304 500 304 C710 304 872 420 872 588 Q872 604 850 606 H150 Q128 604 128 588 Z';
  let sementes = '';
  for (let i = 0; i < 34; i++) {
    const t = r();
    const x = 210 + t * 580;
    const yTopo = 304 + Math.pow((x - 500) / 372, 2) * 230;
    const y = yTopo + 20 + r() * 120;
    const ang = (x - 500) / 7 + (r() - 0.5) * 60;
    const esc = 1 - Math.abs(x - 500) / 900;
    sementes += `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(ang)}) scale(${f(esc)} ${f(esc * 0.85)})">
      <ellipse cx="1.5" cy="3" rx="10" ry="4.6" fill="#5a2a0c" opacity=".45" filter="url(#brilhoFino)"/>
      <ellipse rx="10" ry="4.6" fill="url(#sdG)"/>
    </g>`;
  }
  return svg(`
    <radialGradient id="ptG" cx=".42" cy=".22" r=".85"><stop offset="0" stop-color="#f8c67a"/><stop offset=".35" stop-color="#e49a42"/><stop offset=".75" stop-color="#b8661f"/><stop offset="1" stop-color="#8a4512"/></radialGradient>
    <linearGradient id="sdG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#e3cb98"/></linearGradient>
    <linearGradient id="ptB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9782f"/><stop offset="1" stop-color="#f1d39b"/></linearGradient>
    ${textura('ptT', '.7', 1.2, 61, 1.12, 0.14, 3)}`,
  `<g filter="url(#sombra)">
     <path d="${domo}" fill="url(#ptG)" filter="url(#ptT)"/>
     <path d="M136 590 Q500 612 864 590 L866 598 Q864 606 848 606 H152 Q136 606 134 598Z" fill="url(#ptB)" opacity=".9"/>
     <ellipse cx="380" cy="372" rx="170" ry="46" fill="#fff4dc" opacity=".38" transform="rotate(-13 380 372)" filter="url(#brilho)"/>
     <ellipse cx="760" cy="470" rx="60" ry="120" fill="#000" opacity=".12" filter="url(#brilho)"/>
     ${sementes}
   </g>`);
}

const camadas = { 'pao-base': paoBase, molho, carne, queijo, bacon, cebola, salada, 'pao-topo': paoTopo };
(async () => {
  const bufs = [];
  for (const [nome, fn] of Object.entries(camadas)) {
    const s = fn();
    fs.writeFileSync(path.join(OUT, nome + '.svg'), s);
    const png = await sharp(Buffer.from(s), { density: 72 * (LARG / 1000) }).resize(LARG).png({ compressionLevel: 9, palette: false }).toBuffer();
    fs.writeFileSync(path.join(OUT, nome + '.png'), png);
    await sharp(png).webp({ quality: 84, alphaQuality: 90, effort: 6 }).toFile(path.join(OUT, nome + '.webp'));
    bufs.push(png);
    console.log(nome, (png.length / 1024).toFixed(0) + 'KB');
  }
  // prévia composta
  await sharp({ create: { width: LARG, height: Math.round(LARG * 0.72), channels: 4, background: '#151210' } })
    .composite(bufs.map((b) => ({ input: b }))).png().toFile(path.join(OUT, '_previa.png'));
})();
