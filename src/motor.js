import { PALETA } from './tipos';

// ─── Fábricas de dados ─────────────────────────────────────────────────────

function criarFilosofos(n) {
  return Array.from({ length: n }, (_, i) => ({
    id: i,
    nome:      `Filósofo ${PALETA[i].letra}`,
    letra:     PALETA[i].letra,
    estado:    'PENSANDO',
    garfoEsq:  i,
    garfoDir:  (i + 1) % n,
    garfos:    [],
    refeicoes: 0,
    temToken:  false,
    fundo:     PALETA[i].fundo,
    borda:     PALETA[i].borda,
    texto:     PALETA[i].texto,
  }));
}

function criarGarfos(n) {
  return Array.from({ length: n }, (_, i) => ({ id: i, dono: null }));
}

// ─── Motor da Simulação ────────────────────────────────────────────────────

export class Motor {
  /** @param {(estado: object) => void} aoAtualizar */
  constructor(aoAtualizar) {
    this.aoAtualizar = aoAtualizar;
    this.timer = null;
    this.velocidade = 1;

    const n = 5;
    this.tokens = n - 1;
    this.estado = {
      filosofos:    criarFilosofos(n),
      garfos:       criarGarfos(n),
      modo:         'SEM_SOLUCAO',
      rodando:      false,
      emDeadlock:   false,
      passo:        0,
      eventos:      [],
      qtdFilosofos: n,
    };
    this._log('INFO', 'Simulador iniciado. Selecione o modo e clique em Iniciar.');
  }

  // ── Leitura ──────────────────────────────────────────────────────────────

  obterEstado() {
    return this.estado;
  }

  // ── Configurações ────────────────────────────────────────────────────────

  definirVelocidade(v) {
    this.velocidade = v;
    if (this.estado.rodando) { this.pausar(); this.iniciar(); }
  }

  definirModo(modo) {
    this.reiniciar();
    this.estado.modo = modo;
    this._log('INFO', `Modo alterado para: ${modo === 'SEM_SOLUCAO' ? 'Sem Solução' : 'Com Semáforo'}`);
    this._notificar();
  }

  definirModoEIniciar(modo) {
    this.definirModo(modo);
    this.iniciar();
  }

  definirQtdFilosofos(n) {
    const qtd = Math.max(3, Math.min(9, n));
    this.pausar();
    this.tokens = qtd - 1;
    this.estado.filosofos    = criarFilosofos(qtd);
    this.estado.garfos       = criarGarfos(qtd);
    this.estado.emDeadlock   = false;
    this.estado.passo        = 0;
    this.estado.qtdFilosofos = qtd;
    this.estado.eventos      = [];
    this._log('INFO', `Mesa reconfigurada com ${qtd} filósofo(s). Clique em Iniciar.`);
    this._notificar();
  }

  // ── Controles de execução ────────────────────────────────────────────────

  iniciar() {
    if (this.estado.emDeadlock || this.estado.rodando) return;
    this.estado.rodando = true;
    this._notificar();
    const intervalo = Math.round(1000 / this.velocidade);
    this.timer = window.setInterval(() => this.avancar(), intervalo);
  }

  pausar() {
    this.estado.rodando = false;
    if (this.timer !== null) { clearInterval(this.timer); this.timer = null; }
    this._notificar();
  }

  reiniciar() {
    this.pausar();
    const n = this.estado.qtdFilosofos;
    this.tokens = n - 1;
    this.estado.filosofos  = criarFilosofos(n);
    this.estado.garfos     = criarGarfos(n);
    this.estado.emDeadlock = false;
    this.estado.passo      = 0;
    this._log('INFO', 'Mesa reiniciada. Todos os garfos foram liberados.');
    this._notificar();
  }

  forcarDeadlock() {
    this.reiniciar();
    this.estado.modo = 'SEM_SOLUCAO';
    this.estado.filosofos.forEach((f) => {
      f.estado = 'COM_FOME';
      f.garfos = [f.garfoEsq];
      this.estado.garfos[f.garfoEsq].dono = f.id;
    });
    this.estado.emDeadlock = true;
    this.estado.filosofos.forEach((f) => { f.estado = 'DEADLOCK'; });
    this._log('DEADLOCK', 'Deadlock forçado: todos pegaram o garfo esquerdo simultaneamente.');
    this._notificar();
  }

  avancar() {
    if (this.estado.emDeadlock) return;
    this.estado.passo += 1;
    if (this.estado.modo === 'SEM_SOLUCAO') {
      this._passoSemSolucao();
    } else {
      this._passoComSemaforo();
    }
    this._verificarDeadlock();
    this._notificar();
  }

  // ── Lógica dos algoritmos ────────────────────────────────────────────────

  _passoSemSolucao() {
    for (const f of this.estado.filosofos) {
      if (f.estado === 'PENSANDO') {
        if (Math.random() < 0.5) {
          f.estado = 'COM_FOME';
          this._log('INFO', `O ${f.nome} ficou com fome.`);
        }
      } else if (f.estado === 'COM_FOME') {
        if (!f.garfos.includes(f.garfoEsq)) {
          if (this.estado.garfos[f.garfoEsq].dono === null) {
            this.estado.garfos[f.garfoEsq].dono = f.id;
            f.garfos.push(f.garfoEsq);
            this._log('GARFO', `O ${f.nome} pegou o Garfo ${f.garfoEsq} (esquerdo).`);
          }
        } else if (!f.garfos.includes(f.garfoDir)) {
          if (this.estado.garfos[f.garfoDir].dono === null) {
            this.estado.garfos[f.garfoDir].dono = f.id;
            f.garfos.push(f.garfoDir);
            f.estado = 'COMENDO';
            this._log('COMENDO', `O ${f.nome} pegou o Garfo ${f.garfoDir} e começou a comer.`);
          }
        }
      } else if (f.estado === 'COMENDO') {
        if (Math.random() < 0.6) {
          this._soltarGarfos(f);
          f.estado = 'PENSANDO';
          f.refeicoes += 1;
          this._log('INFO', `O ${f.nome} terminou e soltou os garfos.`);
        }
      }
    }
  }

  _passoComSemaforo() {
    for (const f of this.estado.filosofos) {
      if (f.estado === 'PENSANDO') {
        if (Math.random() < 0.5) {
          f.estado = 'COM_FOME';
          this._log('INFO', `O ${f.nome} ficou com fome.`);
        }
      } else if (f.estado === 'COM_FOME') {
        if (f.garfos.length === 0) {
          // acquire(): pega a permissão uma única vez e a mantém até terminar de comer
          if (!f.temToken && this.tokens > 0) {
            this.tokens -= 1;
            f.temToken = true;
            this._log('INFO', `O ${f.nome} obteve permissão do semáforo (${this.tokens} restante(s)).`);
          }
          if (f.temToken && this.estado.garfos[f.garfoEsq].dono === null) {
            this.estado.garfos[f.garfoEsq].dono = f.id;
            f.garfos.push(f.garfoEsq);
            this._log('GARFO', `O ${f.nome} pegou o Garfo ${f.garfoEsq} (esquerdo).`);
          }
        } else if (!f.garfos.includes(f.garfoDir)) {
          if (this.estado.garfos[f.garfoDir].dono === null) {
            this.estado.garfos[f.garfoDir].dono = f.id;
            f.garfos.push(f.garfoDir);
            f.estado = 'COMENDO';
            this._log('COMENDO', `O ${f.nome} pegou o Garfo ${f.garfoDir} e começou a comer.`);
          }
        }
      } else if (f.estado === 'COMENDO') {
        if (Math.random() < 0.6) {
          this._soltarGarfos(f);
          // release(): devolve a permissão ao semáforo
          this.tokens += 1;
          f.temToken = false;
          f.estado = 'PENSANDO';
          f.refeicoes += 1;
          this._log('INFO', `O ${f.nome} terminou e liberou o token do semáforo.`);
        }
      }
    }
  }

  // ── Utilitários internos ─────────────────────────────────────────────────

  _soltarGarfos(f) {
    f.garfos.forEach((id) => { this.estado.garfos[id].dono = null; });
    f.garfos = [];
  }

  _verificarDeadlock() {
    const fs = this.estado.filosofos;
    const todosTravados     = fs.every((f) => f.estado === 'COM_FOME' || f.estado === 'DEADLOCK');
    const todosComUmGarfo   = fs.every((f) => f.garfos.length === 1);
    const garfosOcupados    = this.estado.garfos.every((g) => g.dono !== null);

    if (todosTravados && todosComUmGarfo && garfosOcupados && !this.estado.emDeadlock) {
      this.estado.emDeadlock = true;
      this.pausar();
      fs.forEach((f) => { f.estado = 'DEADLOCK'; });
      this._log('DEADLOCK', 'Deadlock detectado: todos os filósofos estão travados segurando 1 garfo.');
    }
  }

  _log(tipo, mensagem) {
    const agora = new Date();
    const hora = [agora.getHours(), agora.getMinutes(), agora.getSeconds()]
      .map((v) => String(v).padStart(2, '0')).join(':');

    this.estado.eventos = [
      { id: Math.random().toString(36).slice(2, 9), hora, tipo, mensagem },
      ...this.estado.eventos.slice(0, 39),
    ];
  }

  _notificar() {
    this.aoAtualizar({ ...this.estado });
  }
}

