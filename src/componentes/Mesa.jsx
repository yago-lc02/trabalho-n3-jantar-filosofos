export function Mesa({ filosofos, garfos, selecionado, aoSelecionar }) {
  const centro    = 300;
  const raioFil   = 215;
  const raioGarfo = 120;
  const n         = filosofos.length;

  /** Calcula x, y de um item no círculo */
  const pos = (i, total, raio, offset = -Math.PI / 2) => {
    const ang = (i * 2 * Math.PI) / total + offset;
    return { x: centro + raio * Math.cos(ang), y: centro + raio * Math.sin(ang) };
  };

  /** Retorna classe CSS e rótulo do estado */
  const badge = (estado) => {
    if (estado === 'COM_FOME') return { cls: 'bg-yellow-200 text-yellow-900 border-yellow-300', txt: 'Com Fome' };
    if (estado === 'COMENDO')  return { cls: 'bg-green-200 text-green-900 border-green-300',   txt: 'Comendo'  };
    if (estado === 'DEADLOCK') return { cls: 'bg-red-600 text-white border-red-700',            txt: 'Deadlock' };
    return { cls: 'bg-slate-100 text-slate-700 border-slate-200', txt: 'Pensando' };
  };

  /** Posição como % (0-100) */
  const pct = (v) => `${(v / 600) * 100}%`;

  return (
    <div className="relative w-full max-w-[520px] aspect-square mx-auto flex items-center justify-center select-none">

      {/* Linhas garfo → filósofo */}
      <svg viewBox="0 0 600 600" className="absolute inset-0 w-full h-full pointer-events-none z-10">
        {garfos.map((g) => {
          if (g.dono === null) return null;
          const pg  = pos(g.id, n, raioGarfo, -Math.PI / 2 + Math.PI / n);
          const fil = filosofos[g.dono];
          const pf  = pos(fil.id, n, raioFil);
          const cor = fil.estado === 'DEADLOCK' ? '#dc2626' : '#2563eb';
          return (
            <line key={g.id}
              x1={pg.x} y1={pg.y} x2={pf.x} y2={pf.y}
              stroke={cor} strokeWidth="2"
              strokeDasharray={fil.estado === 'DEADLOCK' ? '4,4' : 'none'}
            />
          );
        })}
      </svg>

      {/* Mesa redonda central */}
      <div className="absolute w-[300px] h-[300px] rounded-full bg-slate-100 border-2 border-slate-300 flex items-center justify-center">
        <div className="w-20 h-20 rounded-full bg-white border border-slate-300 flex flex-col items-center justify-center text-center p-1">
          <span className="text-2xl">🍝</span>
          <span className="text-[10px] font-bold text-slate-700 mt-0.5">Mesa</span>
          <span className="text-[9px] text-slate-500">{n} Garfos</span>
        </div>
      </div>

      {/* Garfos */}
      {garfos.map((g) => {
        const { x, y } = pos(g.id, n, raioGarfo, -Math.PI / 2 + Math.PI / n);
        const dono = g.dono !== null ? filosofos[g.dono] : null;
        const cls  = dono
          ? dono.estado === 'DEADLOCK'
            ? 'bg-red-600 text-white border-red-700'
            : 'bg-blue-600 text-white border-blue-700'
          : 'bg-white text-slate-700 border-slate-300';

        return (
          <div key={g.id} className="absolute z-20"
            style={{ left: pct(x), top: pct(y), transform: 'translate(-50%,-50%)' }}>
            <div className={`px-1.5 py-0.5 rounded text-[10px] font-semibold border ${cls}`}>
              Garfo {g.id}{dono && <span className="ml-1">({dono.letra})</span>}
            </div>
          </div>
        );
      })}

      {/* Filósofos */}
      {filosofos.map((f) => {
        const { x, y }    = pos(f.id, n, raioFil);
        const { cls, txt } = badge(f.estado);

        return (
          <div key={f.id}
            className="absolute z-30 cursor-pointer flex flex-col items-center"
            style={{ left: pct(x), top: pct(y), transform: 'translate(-50%,-50%)' }}
            onClick={() => aoSelecionar(f.id)}>

            {/* Cabeça circular */}
            <div className={`w-14 h-14 rounded-full border-2 ${f.fundo} ${f.borda} ${f.texto}
              flex flex-col items-center justify-center shadow-sm transition-transform hover:scale-105
              ${selecionado === f.id ? 'ring-2 ring-blue-600 ring-offset-1' : ''}
              ${f.estado === 'DEADLOCK' ? 'border-red-500' : ''}`}>
              <span className="text-base font-black leading-none">{f.letra}</span>
              <span className="text-[8px] font-semibold opacity-70 leading-tight">{f.nome}</span>
            </div>

            {/* Badge de estado + refeições */}
            <div className="mt-0.5 flex flex-col items-center gap-0.5">
              <span className={`px-1 py-px rounded text-[9px] font-medium border ${cls}`}>{txt}</span>
              <span className="text-[9px] text-slate-600 font-medium">🍝 {f.refeicoes}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

