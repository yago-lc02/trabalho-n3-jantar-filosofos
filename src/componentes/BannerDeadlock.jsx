export function BannerDeadlock({ qtdFilosofos, aoAtivarSolucao, aoReiniciar }) {
  return (
    <div className="rounded-lg border-2 border-red-500 bg-red-50 px-4 py-2.5">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold text-red-900">⚠️ Deadlock Detectado!</h2>
          <p className="text-xs text-red-800 mt-0.5">
            Todos os {qtdFilosofos} filósofos pegaram o garfo esquerdo simultaneamente e aguardam o direito. O sistema travou.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button onClick={aoReiniciar}
            className="px-3 py-1 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded hover:bg-slate-50">
            Recomeçar
          </button>
          <button onClick={() => aoAtivarSolucao('COM_SEMAFORO')}
            className="px-3 py-1 text-xs font-semibold text-white bg-blue-600 rounded hover:bg-blue-700">
            Ativar Solução (Semáforo)
          </button>
        </div>
      </div>
    </div>
  );
}

