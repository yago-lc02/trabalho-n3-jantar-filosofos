import { ESTADOS } from '../tipos';
import { PROGRAMAS } from '../programas';

// Realce de sintaxe bem simples (palavras-chave, métodos, números, comentários)
function realcar(texto) {
  const partes = [];
  const re = /(\/\/.*$)|\b(while|true|if|break|new|Semaphore)\b|(\.\w+(?=\())|(\b\w+(?=\())|(\b\d+\b)/g;
  let ultimo = 0;
  let m;
  while ((m = re.exec(texto)) !== null) {
    if (m.index > ultimo) partes.push(<span key={ultimo}>{texto.slice(ultimo, m.index)}</span>);
    const cls = m[1] ? 'tk-com' : m[2] ? 'tk-kw' : m[3] ? 'tk-met' : m[4] ? 'tk-fn' : 'tk-num';
    partes.push(<span key={m.index} className={cls}>{m[0]}</span>);
    ultimo = m.index + m[0].length;
  }
  if (ultimo < texto.length) partes.push(<span key={ultimo}>{texto.slice(ultimo)}</span>);
  return partes;
}

function detalheSituacao(f, estado) {
  const linha = PROGRAMAS[estado.modo].linhas[f.pc];
  if (f.estado === 'DEADLOCK') {
    const g = f.aguardando;
    return `Preso para sempre: espera o Garfo ${g.id}, que está com ${estado.filosofos[g.dono].letra}, que também está esperando.`;
  }
  if (f.aguardando?.tipo === 'garfo') {
    return `Bloqueado: o Garfo ${f.aguardando.id} está com ${estado.filosofos[f.aguardando.dono].letra}.`;
  }
  if (f.aguardando?.tipo === 'semaforo') return 'Bloqueado: o semáforo está em 0. Espera alguém executar garcom.release().';
  if (linha.op === 'pensar' || linha.op === 'comer' || linha.op === 'esperar') {
    return `Ainda faltam ${f.timer} passo(s) nesta linha.`;
  }
  return 'Vai executar esta linha no próximo passo.';
}

export function PainelCodigo({ estado, selecionado, aoSelecionar }) {
  const prog = PROGRAMAS[estado.modo];
  const executadas = new Set(estado.passoAtual.map((p) => p.linha));
  const sel = estado.filosofos[selecionado] ?? estado.filosofos[0];
  const linhaSel = prog.linhas[sel.pc];

  return (
    <section className="card">
      <header className="card__head">
        <h2 className="card__title" title="Cada filósofo é uma thread. A bolinha mostra a linha onde ela está.">Código em execução</h2>
        <span className="arquivo">{prog.arquivo}</span>
      </header>

      <div className="codigo" role="list">
        {prog.linhas.map((l, i) => {
          const aqui = estado.filosofos.filter((f) => f.pc === i);
          const ativa = sel.pc === i;
          return (
            <div
              key={i}
              role="listitem"
              className={`codigo__linha ${l.op ? '' : 'codigo__linha--estrutura'} ${ativa ? 'codigo__linha--ativa' : ''} ${aqui.length ? 'codigo__linha--ocupada' : ''}`}
              style={ativa ? { '--cor': sel.cor } : undefined}
            >
              <span className={`codigo__num ${executadas.has(i) ? 'codigo__num--exec' : ''}`}>{i + 1}</span>
              <code className="codigo__txt">{realcar(l.cod)}</code>
              <span className="codigo__threads">
                {aqui.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    title={`${f.nome}: ${ESTADOS[f.estado].rotulo}`}
                    onClick={() => aoSelecionar(f.id)}
                    className={`thread ${f.id === sel.id ? 'thread--sel' : ''} ${f.aguardando ? 'thread--bloq' : ''}`}
                    style={{ '--cor': f.cor, '--estado': ESTADOS[f.estado].cor }}
                  >
                    {f.letra}
                  </button>
                ))}
              </span>
            </div>
          );
        })}
      </div>

      {estado.modo === 'COM_SEMAFORO' && (
        <div className="sem-linha">
          <span className="mono">garcom = <b>{estado.semaforo.permissoes}</b>/{estado.semaforo.max}</span>
          <span className="sem-linha__fichas">
            {Array.from({ length: estado.semaforo.max }, (_, k) => (
              <span key={k} className={k < estado.semaforo.permissoes ? 'livre' : ''} />
            ))}
          </span>
          <span className="sem-linha__fila">
            {estado.semaforo.fila.length
              ? <>fila: <b>{estado.semaforo.fila.map((id) => estado.filosofos[id].letra).join(', ')}</b></>
              : 'fila vazia'}
          </span>
        </div>
      )}

      <div className="explica" style={{ '--cor': sel.cor }}>
        <div className="explica__topo">
          <span className="thread thread--sel" style={{ '--cor': sel.cor, '--estado': ESTADOS[sel.estado].cor }}>{sel.letra}</span>
          <span className="explica__onde">
            {sel.nome} · linha {sel.pc + 1}
          </span>
          <span className="pill" style={{ '--estado': ESTADOS[sel.estado].cor }}>{ESTADOS[sel.estado].rotulo}</span>
        </div>
        <code className="explica__cod">{linhaSel.cod.trim()}</code>
        <p className="explica__txt">{linhaSel.explica}</p>
        <p className="explica__sit">{detalheSituacao(sel, estado)}</p>
      </div>
    </section>
  );
}
