// ─── Programas executados por cada filósofo (thread) ──────────────────────
//
// Cada modo é um pequeno programa em pseudo-Java. O motor (motor.js) interpreta
// esse programa LINHA A LINHA: cada filósofo tem um "contador de programa" (pc)
// que aponta para a linha que ele está executando, exatamente como uma thread.
//
// Campos de cada linha:
//   cod      → texto exibido no painel de código
//   op       → instrução que o motor executa (linhas sem op são só estrutura: { } )
//   lado     → 'esq' | 'dir' (qual garfo a instrução usa)
//   ir       → índice da próxima linha (quando não é simplesmente a linha seguinte)
//   ok       → para tryAcquire: linha para onde vai se conseguir o garfo
//   explica  → explicação didática mostrada quando a linha está selecionada

export const PROGRAMAS = {
  SEM_SOLUCAO: {
    titulo: 'Sem solução',
    subtitulo: 'Pode causar deadlock',
    arquivo: 'FilosofoIngenuo.java',
    linhas: [
      { cod: 'while (true) {' },
      { cod: '  pensar();', op: 'pensar',
        explica: 'Pensa por um tempo aleatório. Não segura nenhum garfo enquanto pensa.' },
      { cod: '  garfo[esq].acquire();', op: 'pegar', lado: 'esq',
        explica: 'Pede o garfo da esquerda. Se ele estiver com o vizinho, a thread fica BLOQUEADA aqui até ele ser solto.' },
      { cod: '  garfo[dir].acquire();', op: 'pegar', lado: 'dir',
        explica: 'Segurando o garfo esquerdo, pede o da direita. Se todos chegarem aqui juntos, cada um espera o vizinho para sempre: DEADLOCK.' },
      { cod: '  comer();', op: 'comer',
        explica: 'Região crítica: está com os dois garfos e come por um tempo.' },
      { cod: '  garfo[dir].release();', op: 'soltar', lado: 'dir',
        explica: 'Devolve o garfo da direita para a mesa.' },
      { cod: '  garfo[esq].release();', op: 'soltar', lado: 'esq',
        explica: 'Devolve o garfo da esquerda e volta a pensar.' },
      { cod: '}' },
    ],
  },

  LIVELOCK: {
    titulo: 'Livelock',
    subtitulo: 'Educados demais: soltam e tentam de novo',
    arquivo: 'FilosofoEducado.java',
    linhas: [
      { cod: 'while (true) {' },
      { cod: '  pensar();', op: 'pensar',
        explica: 'Pensa por um tempo aleatório.' },
      { cod: '  while (true) {' },
      { cod: '    garfo[esq].acquire();', op: 'pegar', lado: 'esq',
        explica: 'Pega o garfo da esquerda (espera se estiver ocupado).' },
      { cod: '    if (garfo[dir].tryAcquire()) break;', op: 'tentar', lado: 'dir', ok: 8,
        explica: 'TENTA pegar o garfo da direita SEM bloquear. Se conseguir, sai do laço e vai comer. Se não, segue para a próxima linha.' },
      { cod: '    garfo[esq].release();', op: 'soltar', lado: 'esq', educado: true,
        explica: 'Não conseguiu o direito, então, "por educação", devolve o esquerdo. Isso evita o deadlock (quebra a condição de posse e espera).' },
      { cod: '    esperar(1);', codBackoff: '    esperar(aleatorio(1, 4));', op: 'esperar', ir: 3,
        explica: 'Espera um pouco e tenta de novo. Se TODOS esperam o MESMO tempo, repetem os mesmos passos juntos para sempre: LIVELOCK.',
        explicaBackoff: 'Backoff aleatório: cada um espera um tempo diferente, os filósofos saem de sincronia e alguém consegue comer.' },
      { cod: '  }' },
      { cod: '  comer();', op: 'comer',
        explica: 'Conseguiu os dois garfos: come.' },
      { cod: '  garfo[dir].release();', op: 'soltar', lado: 'dir',
        explica: 'Devolve o garfo da direita.' },
      { cod: '  garfo[esq].release();', op: 'soltar', lado: 'esq',
        explica: 'Devolve o garfo da esquerda e volta a pensar.' },
      { cod: '}' },
    ],
  },

  COM_SEMAFORO: {
    titulo: 'Com semáforo',
    subtitulo: 'Solução: no máximo N-1 disputando',
    arquivo: 'FilosofoComGarcom.java',
    linhas: [
      { cod: 'Semaphore garcom = new Semaphore(N - 1);',
        explica: 'Declaração: o semáforo começa com N-1 permissões (4 quando há 5 filósofos).' },
      { cod: 'while (true) {' },
      { cod: '  pensar();', op: 'pensar',
        explica: 'Pensa por um tempo aleatório.' },
      { cod: '  garcom.acquire();', op: 'semAcq',
        explica: 'Pede uma permissão ao semáforo. Se o contador for 0, a thread BLOQUEIA aqui, antes de tocar em qualquer garfo.' },
      { cod: '  garfo[esq].acquire();', op: 'pegar', lado: 'esq',
        explica: 'Com a permissão, pega o garfo da esquerda.' },
      { cod: '  garfo[dir].acquire();', op: 'pegar', lado: 'dir',
        explica: 'Pega o da direita. Como no máximo N-1 estão disputando, sempre sobra um garfo: alguém sempre consegue.' },
      { cod: '  comer();', op: 'comer',
        explica: 'Região crítica: come com os dois garfos.' },
      { cod: '  garfo[dir].release();', op: 'soltar', lado: 'dir',
        explica: 'Devolve o garfo da direita.' },
      { cod: '  garfo[esq].release();', op: 'soltar', lado: 'esq',
        explica: 'Devolve o garfo da esquerda.' },
      { cod: '  garcom.release();', op: 'semRel',
        explica: 'Devolve a permissão ao semáforo: o contador sobe 1 e quem estiver esperando pode entrar.' },
      { cod: '}' },
    ],
  },
};

export const ORDEM_MODOS = ['SEM_SOLUCAO', 'LIVELOCK', 'COM_SEMAFORO'];

/** Texto da linha, considerando o backoff aleatório no modo livelock */
export function textoLinha(linha, backoff) {
  return backoff && linha.codBackoff ? linha.codBackoff : linha.cod;
}

export function explicacaoLinha(linha, backoff) {
  return backoff && linha.explicaBackoff ? linha.explicaBackoff : linha.explica;
}
