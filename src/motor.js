import { PALETA, MS_POR_PASSO } from './tipos';
import { PROGRAMAS } from './programas';

// ─── Motor da simulação ────────────────────────────────────────────────────
//
// Cada filósofo é tratado como uma THREAD que executa o programa do modo atual
// (ver programas.js). A cada passo do relógio, cada thread executa UMA linha:
//
//   • pensar()/comer()/esperar() duram alguns passos (o pc fica parado na linha);
//   • acquire() pega o recurso ou BLOQUEIA (o pc fica parado até liberar);
//   • tryAcquire() nunca bloqueia: devolve sucesso ou falha na hora;
//   • release() devolve o recurso.
//
// Depois de cada passo o motor procura:
//   • DEADLOCK → um ciclo no grafo de espera (A espera B, B espera C, …, X espera A);
//   • LIVELOCK → todos presos no laço de tentativas, com muitas falhas e nenhuma refeição.

const DURACAO = {
  pensar: [2, 5],
  comer:  [2, 4],
};

const sortear = ([min, max]) => min + Math.floor(Math.random() * (max - min + 1));

function primeiraLinha(programa, op) {
  return programa.linhas.findIndex((l) => l.op === op);
}

function criarFilosofos(n) {
  return Array.from({ length: n }, (_, i) => ({
    id: i,
    letra: PALETA[i].letra,
    nome: `Filósofo ${PALETA[i].letra}`,
    cor: PALETA[i].cor,
    garfoEsq: i,
    garfoDir: (i + 1) % n,
    pc: 0,
    timer: 0,
    timerTotal: 0,
    garfos: [],
    temToken: false,
    aguardando: null,        // { tipo: 'garfo', id, dono } | { tipo: 'semaforo' }
    refeicoes: 0,
    falhas: 0,               // tryAcquire que falharam (livelock)
    estado: 'PENSANDO',
  }));
}

function criarGarfos(n) {
  return Array.from({ length: n }, (_, i) => ({ id: i, dono: null }));
}

export class Motor {
  /** @param {(estado: object) => void} aoAtualizar */
  constructor(aoAtualizar) {
    this.aoAtualizar = aoAtualizar;
    this.timer = null;
    this.velocidade = 1;
    this.eventos = [];
    this.estado = {
      modo: 'SEM_SOLUCAO',
      qtdFilosofos: 5,
      backoff: false,
      rodando: false,
    };
    this._montarMesa();
    this._log('INFO', null, 'Simulador iniciado. Escolha o modo e clique em Iniciar.');
  }

  // ── Leitura ──────────────────────────────────────────────────────────────

  get programa() {
    return PROGRAMAS[this.estado.modo];
  }

  obterEstado() {
    return this._snapshot();
  }

  // ── Configurações ────────────────────────────────────────────────────────

  definirVelocidade(v) {
    this.velocidade = v;
    if (this.estado.rodando) { this._pararRelogio(); this._iniciarRelogio(); }
  }

  definirModo(modo) {
    this.pausar();
    this.estado.modo = modo;
    this.estado.backoff = false;
    this._montarMesa();
    this._log('INFO', null, `Modo alterado para: ${PROGRAMAS[modo].titulo}.`);
    this._notificar();
  }

  definirModoEIniciar(modo) {
    this.definirModo(modo);
    this.iniciar();
  }

  definirQtdFilosofos(n) {
    const qtd = Math.max(3, Math.min(9, n));
    this.pausar();
    this.estado.qtdFilosofos = qtd;
    this._montarMesa();
    this._log('INFO', null, `Mesa reconfigurada com ${qtd} filósofos.`);
    this._notificar();
  }

  definirBackoff(ativo) {
    this.estado.backoff = ativo;
    this._log(ativo ? 'SOLUCAO' : 'INFO', null, ativo
      ? 'Backoff aleatório ATIVADO: cada filósofo agora espera um tempo diferente antes de tentar de novo.'
      : 'Backoff aleatório desativado: todos esperam o mesmo tempo.');
    this._notificar();
  }

  // ── Controles de execução ────────────────────────────────────────────────

  iniciar() {
    if (this.estado.alerta === 'DEADLOCK' || this.estado.rodando) return;
    this.estado.rodando = true;
    this._iniciarRelogio();
    this._notificar();
  }

  pausar() {
    this.estado.rodando = false;
    this._pararRelogio();
    this._notificar();
  }

  reiniciar() {
    this.pausar();
    this._montarMesa();
    this._log('INFO', null, 'Mesa reiniciada: todos pensando, garfos e permissões devolvidos.');
    this._notificar();
  }

  /**
   * Coloca TODOS os filósofos com fome no mesmo instante, prontos para a primeira
   * instrução de aquisição. É o pior caso para a concorrência:
   *   • Sem solução → em 2 passos todos pegam o garfo esquerdo e travam (deadlock);
   *   • Livelock    → todos pegam, falham e soltam juntos, para sempre;
   *   • Semáforo    → só N-1 recebem permissão e o sistema continua andando.
   */
  forcarSincronia() {
    this.reiniciar();
    const prog = this.programa;
    const alvo = this.estado.modo === 'COM_SEMAFORO'
      ? primeiraLinha(prog, 'semAcq')
      : primeiraLinha(prog, 'pegar');
    this.estado.filosofos.forEach((f) => { f.pc = alvo; f.timer = 0; });
    this._atualizarEstados();
    const msg = {
      SEM_SOLUCAO: 'Forçar Deadlock: todos ficaram com fome no MESMO instante e vão pedir o garfo esquerdo juntos.',
      LIVELOCK: 'Forçar Livelock: todos ficaram com fome no MESMO instante e vão tentar, falhar e soltar juntos.',
      COM_SEMAFORO: 'Todos com fome no MESMO instante: vamos ver o semáforo segurar um deles.',
    }[this.estado.modo];
    this._log(this.estado.modo === 'COM_SEMAFORO' ? 'INFO' : 'ALERTA', null, msg);
    this.estado.passoAtual = [];
    this.iniciar();
  }

  /** Executa um passo do relógio: cada thread executa uma linha. */
  avancar() {
    if (this.estado.alerta === 'DEADLOCK') return;
    const e = this.estado;
    e.passo += 1;
    this.passoAtual = [];

    for (const f of e.filosofos) this._executar(f);

    this._atualizarEstados();
    this._verificarDeadlock();
    this._verificarLivelock();
    e.passoAtual = this.passoAtual;
    this._notificar();
  }

  // ── Interpretador ────────────────────────────────────────────────────────

  _executar(f) {
    const prog = this.programa;
    const linha = prog.linhas[f.pc];
    const e = this.estado;
    f.linhaExecutada = f.pc;

    switch (linha.op) {
      case 'pensar':
      case 'comer':
      case 'esperar': {
        f.timer -= 1;
        if (f.timer > 0) return;
        if (linha.op === 'pensar') {
          this._passo(f, 'INFO', 'terminou de pensar e ficou com fome.');
        } else if (linha.op === 'comer') {
          f.refeicoes += 1;
          e.stats.refeicoes += 1;
          this._passo(f, 'COMENDO', `terminou de comer (refeição nº ${f.refeicoes}).`);
        } else {
          this._passo(f, 'INFO', `esperou ${f.timerTotal} passo(s) e vai tentar de novo.`);
        }
        this._irPara(f, linha.ir ?? this._proxima(f.pc));
        return;
      }

      case 'pegar': {
        const id = linha.lado === 'esq' ? f.garfoEsq : f.garfoDir;
        const garfo = e.garfos[id];
        if (garfo.dono === null) {
          garfo.dono = f.id;
          f.garfos.push(id);
          f.aguardando = null;
          this._passo(f, 'GARFO', `garfo[${linha.lado}].acquire() → pegou o Garfo ${id}.`);
          this._irPara(f, this._proxima(f.pc));
        } else {
          const dono = e.filosofos[garfo.dono];
          const jaEsperava = f.aguardando?.tipo === 'garfo' && f.aguardando.id === id;
          f.aguardando = { tipo: 'garfo', id, dono: garfo.dono };
          e.stats.bloqueios += 1;
          if (!jaEsperava) {
            this._passo(f, 'BLOQUEIO', `garfo[${linha.lado}].acquire() → BLOQUEOU: o Garfo ${id} está com ${dono.letra}.`);
          }
        }
        return;
      }

      case 'tentar': {
        const id = f.garfoDir;
        const garfo = e.garfos[id];
        if (garfo.dono === null) {
          garfo.dono = f.id;
          f.garfos.push(id);
          this._passo(f, 'GARFO', `tryAcquire() → conseguiu o Garfo ${id}! Sai do laço para comer.`);
          this._irPara(f, linha.ok);
        } else {
          f.falhas += 1;
          e.stats.falhas += 1;
          e.falhasSemProgresso += 1;
          const dono = e.filosofos[garfo.dono];
          this._passo(f, 'FALHA', `tryAcquire() → falhou: o Garfo ${id} está com ${dono.letra}.`);
          this._irPara(f, this._proxima(f.pc));
        }
        return;
      }

      case 'soltar': {
        const id = linha.lado === 'esq' ? f.garfoEsq : f.garfoDir;
        e.garfos[id].dono = null;
        f.garfos = f.garfos.filter((g) => g !== id);
        this._passo(f, linha.educado ? 'FALHA' : 'INFO', linha.educado
          ? `garfo[esq].release() → devolveu o Garfo ${id} "por educação" para tentar de novo.`
          : `garfo[${linha.lado}].release() → devolveu o Garfo ${id}.`);
        this._irPara(f, this._proxima(f.pc));
        return;
      }

      case 'semAcq': {
        const s = e.semaforo;
        if (s.permissoes > 0) {
          s.permissoes -= 1;
          f.temToken = true;
          f.aguardando = null;
          s.fila = s.fila.filter((id) => id !== f.id);
          this._passo(f, 'SEMAFORO', `garcom.acquire() → recebeu permissão (restam ${s.permissoes} de ${s.max}).`);
          this._irPara(f, this._proxima(f.pc));
        } else {
          const jaEsperava = f.aguardando?.tipo === 'semaforo';
          f.aguardando = { tipo: 'semaforo' };
          e.stats.bloqueios += 1;
          if (!jaEsperava) {
            s.fila.push(f.id);
            this._passo(f, 'BLOQUEIO', 'garcom.acquire() → BLOQUEOU: o semáforo está em 0. Espera alguém devolver.');
          }
        }
        return;
      }

      case 'semRel': {
        const s = e.semaforo;
        s.permissoes += 1;
        f.temToken = false;
        this._passo(f, 'SEMAFORO', `garcom.release() → devolveu a permissão (agora ${s.permissoes} de ${s.max}).`);
        this._irPara(f, this._proxima(f.pc));
        return;
      }

      default:
        this._irPara(f, this._proxima(f.pc));
    }
  }

  /** Muda o pc da thread; se a nova linha tiver duração, sorteia o tempo. */
  _irPara(f, idx) {
    const linha = this.programa.linhas[idx];
    f.pc = idx;
    f.timer = 0;
    if (linha.op === 'pensar' || linha.op === 'comer') {
      f.timer = sortear(DURACAO[linha.op]);
    } else if (linha.op === 'esperar') {
      f.timer = this.estado.backoff ? sortear([1, 4]) : 1;
    }
    f.timerTotal = f.timer;
    if (linha.op === 'comer') {
      this.estado.ultimaRefeicao = this.estado.passo;
      this.estado.falhasSemProgresso = 0;
      this._passo(f, 'COMENDO', 'está com os dois garfos e começou a comer.');
    }
  }

  /** Próxima linha executável (pula as linhas de estrutura { } e volta ao topo do laço). */
  _proxima(idx) {
    const linhas = this.programa.linhas;
    for (let j = idx + 1; j < linhas.length; j++) {
      if (linhas[j].op) return j;
    }
    return primeiraLinha(this.programa, 'pensar');
  }

  // ── Detecção de deadlock e livelock ──────────────────────────────────────

  /** Grafo de espera: quem está bloqueado esperando um garfo → dono desse garfo. */
  _grafoEspera() {
    const arestas = new Map();
    for (const f of this.estado.filosofos) {
      if (f.aguardando?.tipo === 'garfo') {
        const dono = this.estado.garfos[f.aguardando.id].dono;
        if (dono !== null) arestas.set(f.id, dono);
      }
    }
    return arestas;
  }

  _verificarDeadlock() {
    const e = this.estado;
    const arestas = this._grafoEspera();
    e.esperas = [...arestas].map(([de, para]) => ({ de, para }));

    for (const inicio of arestas.keys()) {
      const caminho = [];
      let atual = inicio;
      while (arestas.has(atual) && !caminho.includes(atual)) {
        caminho.push(atual);
        atual = arestas.get(atual);
      }
      if (caminho.includes(atual)) {
        const ciclo = caminho.slice(caminho.indexOf(atual));
        e.alerta = 'DEADLOCK';
        e.ciclo = ciclo;
        this._pararRelogio();
        e.rodando = false;
        this._atualizarEstados();
        const seq = [...ciclo, ciclo[0]].map((id) => e.filosofos[id].letra).join(' → ');
        this._log('DEADLOCK', null, `DEADLOCK detectado! Espera circular: ${seq}. Ninguém vai soltar o garfo que já tem.`);
        return;
      }
    }
  }

  _verificarLivelock() {
    const e = this.estado;
    if (e.modo !== 'LIVELOCK') return;
    const prog = this.programa;
    const inicioLaco = primeiraLinha(prog, 'pegar');
    const fimLaco = primeiraLinha(prog, 'esperar');
    const todosNoLaco = e.filosofos.every((f) => f.pc >= inicioLaco && f.pc <= fimLaco);
    const limite = e.filosofos.length * 2;

    if (e.alerta !== 'LIVELOCK' && todosNoLaco && e.falhasSemProgresso >= limite) {
      e.alerta = 'LIVELOCK';
      this._atualizarEstados();
      this._log('LIVELOCK', null, `LIVELOCK detectado! ${e.falhasSemProgresso} tentativas falharam e ninguém comeu. Todos estão ativos, mas sem progresso.`);
    } else if (e.alerta === 'LIVELOCK' && e.falhasSemProgresso === 0) {
      e.alerta = null;
      this._atualizarEstados();
      this._log('SOLUCAO', null, 'Livelock resolvido: um filósofo saiu de sincronia e conseguiu comer.');
    }
  }

  _atualizarEstados() {
    const e = this.estado;
    const prog = this.programa;
    for (const f of e.filosofos) {
      const op = prog.linhas[f.pc].op;
      if (e.alerta === 'DEADLOCK' && e.ciclo.includes(f.id)) f.estado = 'DEADLOCK';
      else if (op === 'pensar') f.estado = 'PENSANDO';
      else if (op === 'comer') f.estado = 'COMENDO';
      else if (f.aguardando) f.estado = 'ESPERANDO';
      else if (e.alerta === 'LIVELOCK') f.estado = 'LIVELOCK';
      else f.estado = 'COM_FOME';
    }
  }

  // ── Utilitários internos ─────────────────────────────────────────────────

  _montarMesa() {
    const e = this.estado;
    const n = e.qtdFilosofos;
    const prog = this.programa;
    const pensar = primeiraLinha(prog, 'pensar');

    e.filosofos = criarFilosofos(n);
    e.garfos = criarGarfos(n);
    e.semaforo = { max: n - 1, permissoes: n - 1, fila: [] };
    e.passo = 0;
    e.alerta = null;
    e.ciclo = [];
    e.esperas = [];
    e.passoAtual = [];
    e.ultimaRefeicao = 0;
    e.falhasSemProgresso = 0;
    e.stats = { refeicoes: 0, bloqueios: 0, falhas: 0 };
    this.passoAtual = [];
    e.filosofos.forEach((f) => this._irPara(f, pensar));
    this._atualizarEstados();
  }

  _iniciarRelogio() {
    this._pararRelogio();
    const intervalo = Math.round(MS_POR_PASSO / this.velocidade);
    this.timer = window.setInterval(() => this.avancar(), intervalo);
  }

  _pararRelogio() {
    if (this.timer !== null) { clearInterval(this.timer); this.timer = null; }
  }

  /** Registra o que uma thread fez neste passo (painel "Neste passo" + histórico). */
  _passo(f, tipo, texto) {
    this.passoAtual.push({ fid: f.id, linha: f.pc, tipo, texto });
    this._log(tipo, f.id, `${f.nome} ${texto}`);
  }

  _log(tipo, fid, mensagem) {
    const agora = new Date();
    const hora = [agora.getHours(), agora.getMinutes(), agora.getSeconds()]
      .map((v) => String(v).padStart(2, '0')).join(':');
    this.eventos = [
      { id: Math.random().toString(36).slice(2, 9), hora, passo: this.estado.passo ?? 0, tipo, fid, mensagem },
      ...this.eventos.slice(0, 299),
    ];
  }

  _snapshot() {
    const e = this.estado;
    return {
      ...e,
      velocidade: this.velocidade,
      filosofos: e.filosofos.map((f) => ({ ...f, garfos: [...f.garfos] })),
      garfos: e.garfos.map((g) => ({ ...g })),
      semaforo: { ...e.semaforo, fila: [...e.semaforo.fila] },
      eventos: this.eventos,
    };
  }

  _notificar() {
    this.aoAtualizar(this._snapshot());
  }
}
