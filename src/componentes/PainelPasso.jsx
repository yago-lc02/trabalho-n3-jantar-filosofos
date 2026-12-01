const ICONE = {
  GARFO: '🍴', BLOQUEIO: '⏳', FALHA: '↩', COMENDO: '🍝', SEMAFORO: '🎟', INFO: '•',
};

export function PainelPasso({ estado, aoSelecionar }) {
  const { passoAtual, passo, filosofos, stats } = estado;

  return (
    <section className="card">
      <header className="card__head">
        <div>
          <h2 className="card__title">Neste passo</h2>
          <p className="card__sub">O que cada thread executou no último tique do relógio.</p>
        </div>
        <span className="arquivo">passo {passo}</span>
      </header>

      <ul className="passo">
        {passoAtual.length === 0 && (
          <li className="passo__vazio">
            {passo === 0 ? 'Clique em Iniciar ou em Passo a Passo.' : 'Nenhuma mudança: todos pensando, comendo ou parados.'}
          </li>
        )}
        {passoAtual.map((p, i) => {
          const f = filosofos[p.fid];
          return (
            <li key={i} className={`passo__item passo__item--${p.tipo.toLowerCase()}`}>
              <button type="button" className="thread" style={{ '--cor': f.cor, '--estado': f.cor }} onClick={() => aoSelecionar(f.id)}>
                {f.letra}
              </button>
              <span className="passo__linha">L{p.linha + 1}</span>
              <span className="passo__txt"><span aria-hidden>{ICONE[p.tipo] ?? '•'} </span>{p.texto}</span>
            </li>
          );
        })}
      </ul>

      <div className="stats">
        <div><b>{stats.refeicoes}</b><span>refeições</span></div>
        <div><b>{stats.bloqueios}</b><span>passos bloqueados</span></div>
        <div><b>{stats.falhas}</b><span>tryAcquire falhos</span></div>
      </div>
    </section>
  );
}
