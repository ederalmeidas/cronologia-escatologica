/**
 * Fontes institucionais citadas no briefing do projeto.
 * Atenção: a ligação de cada evento a um capítulo da Declaração de Fé
 * (XXII ou XXIII) segue os títulos dos capítulos e ainda precisa ser
 * conferida no texto da Declaração.
 */
export const fontes: Record<string, { autor: string; obra: string; editora: string; ano?: number; detalhe?: string }> = {
  df22: {
    autor: 'CGADB',
    obra: 'Declaração de Fé das Assembleias de Deus',
    editora: 'CPAD',
    ano: 2017,
    detalhe: 'Capítulo XXII — Sobre a Segunda Vinda de Cristo',
  },
  df23: {
    autor: 'CGADB',
    obra: 'Declaração de Fé das Assembleias de Deus',
    editora: 'CPAD',
    ano: 2017,
    detalhe: 'Capítulo XXIII — Sobre o Mundo Vindouro',
  },
  eetad: {
    autor: 'Antonio Gilberto da Silva',
    obra: 'Escatologia Bíblica — Deus Revela o Futuro',
    editora: 'EETAD',
    detalhe: 'Lição 10 — Sumário dos Eventos Futuros',
  },
  cpad2016: {
    autor: 'Elinaldo Renovato',
    obra: 'Lições Bíblicas — O Final de Todas as Coisas',
    editora: 'CPAD',
    ano: 2016,
    detalhe: '1º trimestre',
  },
  melo2021: {
    autor: 'Esdras de Melo',
    obra: 'Escatologia Pentecostal',
    editora: 'CPAD',
    ano: 2021,
  },
};

export const rotuloFonte = (id: string) => {
  const f = fontes[id];
  if (!f) return id;
  return `${f.autor}, ${f.obra}${f.detalhe ? ` — ${f.detalhe}` : ''}`;
};
