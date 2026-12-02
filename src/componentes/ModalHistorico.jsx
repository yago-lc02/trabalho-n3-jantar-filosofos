const COR = {
  DEADLOCK: '#ef4444', LIVELOCK: '#8b5cf6', BLOQUEIO: '#f97316', FALHA: '#a855f7',
  COMENDO: '#10b981', SEMAFORO: '#d97706', SOLUCAO: '#2563eb', ALERTA: '#ef4444',
};

export function ModalHistorico({ aberto, aoFechar, eventos }) {
  if (!aberto) return null;

  return (
    <div className="modal" onClick={aoFechar}>
      <div className="modal__caixa" onClick={(e) => e.stopPropagation()}>
        <header className="modal__topo">
          <h2>Histórico <span className="muted">({eventos.length} eventos)</span></h2>
          <button type="button" onClick={aoFechar} className="modal__x" aria-label="Fechar">✕</button>
        </header>

        <div className="historico">
          {eventos.length === 0 && <p className="muted">Nenhum evento registrado até o momento.</p>}
          {eventos.map((ev) => (
            <div key={ev.id} className="historico__item" style={{ '--tipo': COR[ev.tipo] ?? '#a8a29e' }}>
              <span className="historico__hora">{ev.hora}</span>
              <span className="historico__passo">#{ev.passo}</span>
              <span className="historico__msg">{ev.mensagem}</span>
            </div>
          ))}
        </div>

        <footer className="modal__rodape">
          <button type="button" onClick={aoFechar} className="btn btn--primario">Fechar</button>
        </footer>
      </div>
    </div>
  );
}
