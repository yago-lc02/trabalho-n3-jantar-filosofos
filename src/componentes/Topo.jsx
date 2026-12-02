import { PROGRAMAS, ORDEM_MODOS } from '../programas';

export function Topo({ modo, aoMudarModo, aoAbrirHistorico, qtdEventos }) {
  return (
    <header className="topo">
      <h1 className="topo__titulo">O Jantar dos Filósofos</h1>

      <nav className="modos" aria-label="Modo de execução">
        {ORDEM_MODOS.map((m, i) => (
          <button key={m} type="button" onClick={() => aoMudarModo(m)}
            className={`modo ${modo === m ? 'modo--ativo' : ''} modo--${m.toLowerCase()}`}>
            <span className="modo__num">{i + 1}</span>
            <span className="modo__txt">
              <b>{PROGRAMAS[m].titulo}</b>
              <small>{PROGRAMAS[m].subtitulo}</small>
            </span>
          </button>
        ))}
      </nav>

      <button type="button" onClick={aoAbrirHistorico} className="btn topo__historico">
        Histórico <span className="contador">{qtdEventos}</span>
      </button>
    </header>
  );
}
