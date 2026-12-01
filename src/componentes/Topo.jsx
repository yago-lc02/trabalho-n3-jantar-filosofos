import { PROGRAMAS, ORDEM_MODOS } from '../programas';

export function Topo({ modo, aoMudarModo, aoAbrirSobre, aoAbrirHistorico, qtdEventos }) {
  return (
    <header className="topo">
      <div className="topo__marca">
        <span className="topo__logo" aria-hidden>
          <span /><span /><span />
        </span>
        <div>
          <h1>O Jantar dos Filósofos</h1>
          <p>Simulador de concorrência · ESW440</p>
        </div>
      </div>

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

      <div className="topo__acoes">
        <button type="button" onClick={aoAbrirHistorico} className="btn">
          Histórico <span className="contador">{qtdEventos}</span>
        </button>
        <button type="button" onClick={aoAbrirSobre} className="btn">Sobre o Trabalho</button>
      </div>
    </header>
  );
}
