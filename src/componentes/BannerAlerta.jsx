export function BannerAlerta({ estado, aoAtivarSolucao, aoReiniciar, aoBackoff }) {
  const { alerta, ciclo, filosofos, falhasSemProgresso } = estado;
  if (!alerta) return null;

  if (alerta === 'DEADLOCK') {
    const seq = [...ciclo, ciclo[0]].map((id) => filosofos[id].letra).join(' → ');
    return (
      <div className="alerta alerta--deadlock" role="alert">
        <div>
          <strong>Deadlock Detectado!</strong>
          <p>Espera circular <b className="mono">{seq}</b>: cada um segura um garfo e espera o do vizinho. O sistema travou.</p>
        </div>
        <div className="alerta__acoes">
          <button type="button" className="btn" onClick={aoReiniciar}>Recomeçar</button>
          <button type="button" className="btn btn--primario" onClick={() => aoAtivarSolucao('COM_SEMAFORO')}>
            Ativar Solução (Semáforo)
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="alerta alerta--livelock" role="alert">
      <div>
        <strong>Livelock Detectado!</strong>
        <p>{falhasSemProgresso} tentativas falharam e ninguém comeu. Todos estão ativos, pegando e soltando garfos, mas sem progresso.</p>
      </div>
      <div className="alerta__acoes">
        <button type="button" className="btn" onClick={() => aoBackoff(true)}>Ativar backoff aleatório</button>
        <button type="button" className="btn btn--primario" onClick={() => aoAtivarSolucao('COM_SEMAFORO')}>
          Ativar Solução (Semáforo)
        </button>
      </div>
    </div>
  );
}
