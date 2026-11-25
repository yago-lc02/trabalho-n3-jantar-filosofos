const VELOCIDADES = [0.25, 0.5, 0.75, 1];

export function Controles({
  rodando, modo, velocidade, qtdFilosofos,
  aoIniciarPausar, aoAvancar, aoReiniciar, aoAbrirHistorico,
  aoMudarVelocidade, aoMudarModo, aoForcarDeadlock, aoMudarQtd,
}) {
  return (
    <div className="bg-white border border-slate-300 rounded-lg p-3 shadow-sm space-y-2">

      {/* Linha de configuração */}
      <div className="flex flex-wrap items-end gap-3">

        {/* Modo */}
        <div className="flex-1 min-w-[180px]">
          <label className="text-xs font-bold text-slate-700 block mb-1">Modo de Execução:</label>
          <select
            value={modo}
            onChange={(e) => aoMudarModo(e.target.value)}
            className="w-full bg-slate-50 border border-slate-300 rounded-md px-2 py-1.5 text-xs font-semibold text-slate-800 focus:outline-none focus:border-blue-600 cursor-pointer"
          >
            <option value="SEM_SOLUCAO">1. Sem Solução (Causa Deadlock)</option>
            <option value="COM_SEMAFORO">2. Com Solução (Semáforo — Evita Deadlock)</option>
          </select>
        </div>

        {/* Quantidade de filósofos */}
        <div>
          <label className="text-xs font-bold text-slate-700 block mb-1">Filósofos:</label>
          <input
            type="number" min={3} max={9} value={qtdFilosofos} disabled={rodando}
            onChange={(e) => { const v = parseInt(e.target.value, 10); if (!isNaN(v)) aoMudarQtd(v); }}
            className="w-16 bg-slate-50 border border-slate-300 rounded-md px-2 py-1.5 text-xs font-semibold text-slate-800 text-center focus:outline-none focus:border-blue-600 disabled:opacity-50"
          />
        </div>

        {/* Velocidade */}
        <div>
          <label className="text-xs font-bold text-slate-700 block mb-1">Velocidade:</label>
          <div className="inline-flex rounded-md border border-slate-300 bg-slate-50 p-0.5">
            {VELOCIDADES.map((v) => (
              <button key={v} type="button" onClick={() => aoMudarVelocidade(v)}
                className={`px-2 py-1 text-xs font-semibold rounded transition-colors ${
                  velocidade === v ? 'bg-blue-600 text-white' : 'text-slate-700 hover:bg-slate-200'
                }`}>
                {v === 1 ? '1x' : `${v.toFixed(2)}x`}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Botões de ação */}
      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200">
        <button onClick={aoIniciarPausar}
          className={`px-4 py-1.5 rounded-md font-semibold text-xs text-white ${
            rodando ? 'bg-yellow-500 hover:bg-yellow-600' : 'bg-blue-600 hover:bg-blue-700'
          }`}>
          {rodando ? 'Pausar' : 'Iniciar'}
        </button>

        <button onClick={aoAvancar} disabled={rodando}
          className="px-3 py-1.5 rounded-md font-semibold text-xs text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 disabled:opacity-40">
          Passo a Passo
        </button>

        <button onClick={aoReiniciar}
          className="px-3 py-1.5 rounded-md font-semibold text-xs text-slate-700 bg-white border border-slate-300 hover:bg-slate-50">
          Recomeçar
        </button>

        <button onClick={aoAbrirHistorico}
          className="px-3 py-1.5 rounded-md font-semibold text-xs text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-300">
          Histórico
        </button>

        <button onClick={aoForcarDeadlock}
          className="px-3 py-1.5 rounded-md font-semibold text-xs text-white bg-red-600 hover:bg-red-700 sm:ml-auto">
          Forçar Deadlock
        </button>
      </div>
    </div>
  );
}

