export function Topo({ aoAbrirSobre }) {
  return (
    <header className="w-full bg-white border-b border-slate-300">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xl">🍝</span>
          <h1 className="text-sm font-bold text-slate-900">O Jantar dos Filósofos</h1>
        </div>
        <button
          onClick={aoAbrirSobre}
          className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded"
        >
          Sobre o Trabalho
        </button>
      </div>
    </header>
  );
}

