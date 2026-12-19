/*
 * Horário de funcionamento: "Aberto agora / Fechado" no fuso de São Paulo.
 * Funções puras (testáveis no Node: node tests/horario.test.js).
 */
(function (root) {
  const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  const DIAS_CURTOS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  const IDX = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

  const toMin = (hhmm) => {
    const [h, m] = hhmm.split(':').map(Number);
    return h * 60 + m;
  };

  // "18:00" -> "18h", "18:30" -> "18h30", "24:00" -> "meia-noite"
  function fmtHora(hhmm) {
    const [h, m] = hhmm.split(':').map(Number);
    if (h === 24 || (h === 0 && m === 0)) return 'meia-noite';
    return m ? `${h}h${String(m).padStart(2, '0')}` : `${h}h`;
  }

  // Dia da semana e minutos do dia no fuso informado.
  function agoraNoFuso(date, fuso) {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: fuso,
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    }).formatToParts(date);
    const get = (t) => parts.find((p) => p.type === t).value;
    return { dia: IDX[get('weekday')], min: Number(get('hour')) * 60 + Number(get('minute')) };
  }

  /*
   * Retorna { aberto, texto, dia }.
   * Exemplos: "Aberto agora · até meia-noite", "Fechado · abre hoje às 18h",
   *           "Fechado hoje · abre quinta às 18h".
   */
  function status(horario, date = new Date(), fuso = 'America/Sao_Paulo') {
    const { dia, min } = agoraNoFuso(date, fuso);
    const hoje = horario[dia];

    if (hoje && min >= toMin(hoje[0]) && min < toMin(hoje[1])) {
      return { aberto: true, dia, texto: `Aberto agora · até ${fmtHora(hoje[1])}` };
    }
    if (hoje && min < toMin(hoje[0])) {
      return { aberto: false, dia, texto: `Fechado · abre hoje às ${fmtHora(hoje[0])}` };
    }
    for (let i = 1; i <= 7; i++) {
      const d = (dia + i) % 7;
      const h = horario[d];
      if (!h) continue;
      const prefixo = hoje ? 'Fechado' : 'Fechado hoje';
      return { aberto: false, dia, texto: `${prefixo} · abre ${DIAS[d]} às ${fmtHora(h[0])}` };
    }
    return { aberto: false, dia, texto: 'Fechado' };
  }

  // Linhas da tabela, começando na segunda.
  function tabela(horario) {
    return [1, 2, 3, 4, 5, 6, 0].map((d) => ({
      dia: d,
      nome: DIAS[d][0].toUpperCase() + DIAS[d].slice(1),
      curto: DIAS_CURTOS[d],
      texto: horario[d] ? `${fmtHora(horario[d][0])} à ${fmtHora(horario[d][1])}` : 'Fechado',
    }));
  }

  // "Todos os dias, 18h à meia-noite · fechado às quartas"
  function resumo(horario) {
    const abertos = [0, 1, 2, 3, 4, 5, 6].filter((d) => horario[d]);
    const fechados = [0, 1, 2, 3, 4, 5, 6].filter((d) => !horario[d]);
    const faixas = new Set(abertos.map((d) => horario[d].join('-')));
    if (faixas.size === 1 && abertos.length) {
      const h = horario[abertos[0]];
      const base = `${fmtHora(h[0])} à ${fmtHora(h[1])}`;
      if (!fechados.length) return `Todos os dias, ${base}`;
      const plural = fechados.map((d) => (DIAS[d] === 'sábado' || DIAS[d] === 'domingo' ? `aos ${DIAS[d]}s` : `às ${DIAS[d]}s`));
      return `${base} · fechado ${plural.join(' e ')}`;
    }
    return tabela(horario).map((r) => `${r.curto} ${r.texto}`).join(' · ');
  }

  const api = { status, tabela, resumo, fmtHora, agoraNoFuso };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.BossHorario = api;
})(typeof window !== 'undefined' ? window : globalThis);
