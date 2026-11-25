export function ModalHistorico({ aberto, aoFechar, eventos }) {
  if (!aberto) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
      <div className="w-full max-w-lg bg-white border border-slate-300 rounded-lg shadow-md p-5 space-y-3 flex flex-col max-h-[85vh]">

        {/* Cabeçalho */}
        <div className="flex items-center justify-between border-b border-slate-200 pb-2">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-bold text-slate-900">Histórico de Eventos</h2>
            <span className="text-[11px] text-slate-500 font-mono">({eventos.length} registros)</span>
          </div>
          <button onClick={aoFechar} className="text-slate-500 hover:text-slate-800 text-sm font-bold px-1">✕</button>
        </div>

        {/* Lista */}
        <div className="flex-1 overflow-y-auto bg-slate-50 border border-slate-200 rounded p-3 font-mono text-xs space-y-1.5 select-text min-h-[220px]">
          {eventos.length === 0 ? (
            <div className="text-slate-400 text-center py-8 font-sans text-xs">
              Nenhum evento registrado até o momento.
            </div>
          ) : (
            eventos.map((ev) => (
              <div key={ev.id} className="text-slate-700 leading-relaxed">
                <span className="text-slate-400 mr-2">[{ev.hora}]</span>
                <span>{ev.mensagem}</span>
              </div>
            ))
          )}
        </div>

        {/* Rodapé */}
        <div className="border-t border-slate-200 pt-2 flex justify-end">
          <button onClick={aoFechar}
            className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded">
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}

