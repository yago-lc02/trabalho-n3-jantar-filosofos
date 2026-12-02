// ─── Constantes visuais do simulador ──────────────────────────────────────

/** Cores de cada filósofo (até 9) — tons suaves para o visual minimalista */
export const PALETA = [
  { letra: 'A', cor: '#6b9cf0' },
  { letra: 'B', cor: '#4fc49a' },
  { letra: 'C', cor: '#f2b84b' },
  { letra: 'D', cor: '#a58cf0' },
  { letra: 'E', cor: '#f07e95' },
  { letra: 'F', cor: '#4cc3d9' },
  { letra: 'G', cor: '#f39a5a' },
  { letra: 'H', cor: '#46c2b3' },
  { letra: 'I', cor: '#8a92f0' },
];

/** Estados possíveis de um filósofo e como cada um aparece na tela */
export const ESTADOS = {
  PENSANDO:   { rotulo: 'Pensando',  cor: '#94a3b8', desc: 'Executando pensar(): não usa nenhum garfo.' },
  COM_FOME:   { rotulo: 'Com fome',  cor: '#f59e0b', desc: 'Executando as linhas que pegam ou soltam garfos.' },
  ESPERANDO:  { rotulo: 'Bloqueado', cor: '#f97316', desc: 'Parado num acquire(): o recurso está com outra thread.' },
  COMENDO:    { rotulo: 'Comendo',   cor: '#10b981', desc: 'Executando comer(): está com os dois garfos.' },
  DEADLOCK:   { rotulo: 'Deadlock',  cor: '#ef4444', desc: 'Faz parte de uma espera circular: nunca mais vai sair daqui.' },
  LIVELOCK:   { rotulo: 'Livelock',  cor: '#8b5cf6', desc: 'Ativo (pega e solta garfos), mas sem conseguir comer.' },
};

export const VELOCIDADES = [0.25, 0.5, 0.75, 1];

/** Duração (em passos) de cada passo do relógio na velocidade 1x */
export const MS_POR_PASSO = 900;
