// Mostra o estado dos recursos compartilhados: o semáforo (quando existe) e cada garfo.

export function PainelRecursos({ estado }) {
  const { modo, semaforo, garfos, filosofos } = estado;
  const donoDaFicha = filosofos.filter((f) => f.temToken);

  return (
    <section className="card">
      <header className="card__head">
        <div>
          <h2 className="card__title">Recursos compartilhados</h2>
          <p className="card__sub">Quem está com cada recurso e quem está esperando por ele.</p>
        </div>
      </header>

      {modo === 'COM_SEMAFORO' && (
        <div className="semaforo">
          <div className="semaforo__topo">
            <span className="semaforo__nome">Semaphore garcom</span>
            <span className="semaforo__valor">
              contador = <b>{semaforo.permissoes}</b>
              <span className="muted"> / {semaforo.max}</span>
            </span>
          </div>
          <div className="fichas">
            {Array.from({ length: semaforo.max }, (_, k) => {
              const livre = k < semaforo.permissoes;
              const dono = livre ? null : donoDaFicha[k - semaforo.permissoes];
              return (
                <div key={k} className={`ficha ${livre ? 'ficha--livre' : ''}`} style={dono ? { '--cor': dono.cor } : undefined}>
                  {livre ? '' : dono?.letra}
                </div>
              );
            })}
          </div>
          <p className="semaforo__fila">
            {semaforo.fila.length
              ? <>Bloqueados em <code>garcom.acquire()</code>: <b>{semaforo.fila.map((id) => filosofos[id].letra).join(', ')}</b></>
              : 'Ninguém esperando permissão.'}
          </p>
        </div>
      )}

      <div className="garfos">
        {garfos.map((g) => {
          const dono = g.dono !== null ? filosofos[g.dono] : null;
          const esperando = filosofos.filter((f) => f.aguardando?.tipo === 'garfo' && f.aguardando.id === g.id);
          return (
            <div key={g.id} className={`garfo ${dono ? 'garfo--ocupado' : ''}`} style={dono ? { '--cor': dono.cor } : undefined}>
              <span className="garfo__id">G{g.id}</span>
              <span className="garfo__dono">{dono ? dono.letra : 'livre'}</span>
              {esperando.length > 0 && (
                <span className="garfo__fila" title="Bloqueados esperando este garfo">
                  ⏳ {esperando.map((f) => f.letra).join(',')}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
