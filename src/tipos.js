// ─── Constantes e descrições do Simulador ──────────────────────────────────

/** Paleta de cores para até 9 filósofos */
export const PALETA = [
  { letra: 'A', fundo: 'bg-blue-100',    borda: 'border-blue-400',    texto: 'text-blue-900'    },
  { letra: 'B', fundo: 'bg-emerald-100', borda: 'border-emerald-400', texto: 'text-emerald-900' },
  { letra: 'C', fundo: 'bg-amber-100',   borda: 'border-amber-400',   texto: 'text-amber-900'   },
  { letra: 'D', fundo: 'bg-purple-100',  borda: 'border-purple-400',  texto: 'text-purple-900'  },
  { letra: 'E', fundo: 'bg-rose-100',    borda: 'border-rose-400',    texto: 'text-rose-900'    },
  { letra: 'F', fundo: 'bg-cyan-100',    borda: 'border-cyan-400',    texto: 'text-cyan-900'    },
  { letra: 'G', fundo: 'bg-orange-100',  borda: 'border-orange-400',  texto: 'text-orange-900'  },
  { letra: 'H', fundo: 'bg-teal-100',    borda: 'border-teal-400',    texto: 'text-teal-900'    },
  { letra: 'I', fundo: 'bg-indigo-100',  borda: 'border-indigo-400',  texto: 'text-indigo-900'  },
];

/** Modos de execução disponíveis */
export const MODOS = {
  SEM_SOLUCAO: {
    nome: '1. Sem Solução (Causa Deadlock)',
    descricao:
      'Cada filósofo tenta pegar o garfo esquerdo e, em seguida, o garfo direito. ' +
      'Se todos ficarem com fome ao mesmo tempo e pegarem o garfo esquerdo, ocorre Deadlock circular.',
  },
  COM_SEMAFORO: {
    nome: '2. Com Solução (Semáforo de Controle)',
    descricao:
      'Um semáforo limita a no máximo N-1 filósofos tentando comer ao mesmo tempo. ' +
      'Isso garante que sempre haverá garfo disponível e elimina o risco de Deadlock.',
  },
};

