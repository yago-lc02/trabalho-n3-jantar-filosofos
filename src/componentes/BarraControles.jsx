import { VELOCIDADES } from '../tipos';

const FORCAR = {
  SEM_SOLUCAO:  { rotulo: 'Forçar Deadlock', cls: 'btn--perigo', dica: 'Todos ficam com fome no mesmo instante' },
  LIVELOCK:     { rotulo: 'Forçar Livelock', cls: 'btn--roxo',   dica: 'Todos tentam, falham e soltam juntos' },
  COM_SEMAFORO: { rotulo: 'Todos com fome',  cls: 'btn--ambar',  dica: 'Pior caso: o semáforo segura um deles' },
};

export function BarraControles({
  estado, velocidade,
  aoIniciarPausar, aoAvancar, aoReiniciar, aoForcar,
  aoVelocidade, aoQtd, aoBackoff,
}) {
  const { rodando, modo, qtdFilosofos, backoff, alerta } = estado;
  const f = FORCAR[modo];

  return (
    <div className="controles">
      <div className="controles__grupo">
        <button type="button" onClick={aoIniciarPausar} disabled={alerta === 'DEADLOCK'}
          className={`btn ${rodando ? 'btn--pausa' : 'btn--primario'}`} title="Atalho: barra de espaço">
          {rodando ? 'Pausar' : 'Iniciar'}
        </button>
        <button type="button" onClick={aoAvancar} disabled={rodando || alerta === 'DEADLOCK'} className="btn" title="Atalho: seta →">
          Passo a Passo
        </button>
        <button type="button" onClick={aoReiniciar} className="btn" title="Atalho: R">
          Recomeçar
        </button>
      </div>

      <div className="controles__grupo">
        <button type="button" onClick={aoForcar} className={`btn ${f.cls}`} title={f.dica}>
          {f.rotulo}
        </button>
        {modo === 'LIVELOCK' && (
          <label className="chave" title="Cada filósofo espera um tempo aleatório antes de tentar de novo">
            <input type="checkbox" checked={backoff} onChange={(e) => aoBackoff(e.target.checked)} />
            <span className="chave__trilho"><span className="chave__bola" /></span>
            Backoff
          </label>
        )}
      </div>

      <div className="controles__grupo controles__grupo--fim">
        <label className="campo">
          <span>Filósofos</span>
          <input type="number" min={3} max={9} value={qtdFilosofos} disabled={rodando}
            onChange={(e) => { const v = parseInt(e.target.value, 10); if (!Number.isNaN(v)) aoQtd(v); }} />
        </label>
        <div className="segmentado" role="group" aria-label="Velocidade">
          {VELOCIDADES.map((v) => (
            <button key={v} type="button" onClick={() => aoVelocidade(v)}
              className={velocidade === v ? 'ativo' : ''}>
              {v === 1 ? '1x' : `${v.toFixed(2)}x`}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
