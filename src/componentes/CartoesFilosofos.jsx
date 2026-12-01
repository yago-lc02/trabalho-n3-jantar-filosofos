import { ESTADOS } from '../tipos';

export function CartoesFilosofos({ estado, selecionado, aoSelecionar }) {
  const { filosofos, modo } = estado;

  return (
    <div className="cartoes" style={{ gridTemplateColumns: `repeat(${filosofos.length}, minmax(0, 1fr))` }}>
      {filosofos.map((f) => {
        const est = ESTADOS[f.estado];
        return (
          <button
            key={f.id}
            type="button"
            onClick={() => aoSelecionar(f.id)}
            className={`cartao ${selecionado === f.id ? 'cartao--sel' : ''}`}
            style={{ '--cor': f.cor, '--estado': est.cor }}
          >
            <span className="cartao__topo">
              <span className="cartao__letra">{f.letra}</span>
              <span className="cartao__estado">{est.rotulo}</span>
            </span>
            <span className="cartao__info">
              <span>L{f.pc + 1}</span>
              <span>🍴 {f.garfos.length ? f.garfos.map((g) => `G${g}`).join(' ') : '—'}</span>
              {modo === 'COM_SEMAFORO' && <span title="Tem permissão do semáforo">{f.temToken ? '🎟' : ''}</span>}
              {modo === 'LIVELOCK' && <span title="tryAcquire que falharam">↩ {f.falhas}</span>}
              <span title="Refeições">🍝 {f.refeicoes}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
