import { VELOCIDADES } from '../tipos';

const QUANTIDADES = [3, 4, 5, 6, 7];

const FORCAR = {
  SEM_SOLUCAO:  { rotulo: 'Forçar Deadlock', cls: 'btn--perigo', dica: 'Todos ficam com fome no mesmo instante' },
  LIVELOCK:     { rotulo: 'Forçar Livelock', cls: 'btn--roxo',   dica: 'Todos tentam, falham e soltam juntos' },
  COM_SEMAFORO: { rotulo: 'Todos com fome',  cls: 'btn--ambar',  dica: 'Pior caso: o semáforo segura um deles' },
};

export function BarraControles({
  estado, velocidade,
  aoIniciarPausar, aoAvancar, aoReiniciar, aoForcar,
  aoVelocidade, aoQtd,
}) {
  const { rodando, modo, qtdFilosofos, alerta } = estado;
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

      <button type="button" onClick={aoForcar} className={`btn ${f.cls}`} title={f.dica}>
        {f.rotulo}
      </button>

      <div className="controles__grupo controles__grupo--fim">
        <div className="rotulado">
          <span>Filósofos</span>
          <div className="segmentado" role="group" aria-label="Quantidade de filósofos">
            {QUANTIDADES.map((q) => (
              <button key={q} type="button" onClick={() => aoQtd(q)}
                className={qtdFilosofos === q ? 'ativo' : ''}
                title={`Mesa com ${q} filósofos (recomeça a simulação)`}>
                {q}
              </button>
            ))}
          </div>
        </div>
        <div className="rotulado">
          <span>Velocidade</span>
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
    </div>
  );
}
