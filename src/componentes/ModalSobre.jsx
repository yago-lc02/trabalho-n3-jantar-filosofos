export function ModalSobre({ aberto, aoFechar }) {
  if (!aberto) return null;

  return (
    <div className="modal" onClick={aoFechar}>
      <div className="modal__caixa modal__caixa--largo" onClick={(e) => e.stopPropagation()}>
        <header className="modal__topo">
          <h2>Sobre o Trabalho</h2>
          <button type="button" onClick={aoFechar} className="modal__x" aria-label="Fechar">✕</button>
        </header>

        <div className="sobre">
          <dl className="sobre__ficha">
            <div><dt>Atividade</dt><dd>Avaliativa N3</dd></div>
            <div><dt>Disciplina</dt><dd>ESW440 · Desenvolvimento de Software para Concorrência</dd></div>
            <div><dt>Professor</dt><dd>Gabriel Garcia Pavan</dd></div>
            <div><dt>Dupla</dt><dd>Yago Lemes da Cruz e Guilherme Vieira Nicodemos</dd></div>
            <div><dt>Instituição</dt><dd>Universidade de Rio Verde (UniRV)</dd></div>
          </dl>

          <div className="sobre__grade">
            <article>
              <h3>O problema</h3>
              <p>N filósofos numa mesa redonda e N garfos, um entre cada par. Para comer, cada um precisa dos <b>dois</b> garfos vizinhos. Cada filósofo é uma thread; cada garfo, um recurso compartilhado.</p>
            </article>
            <article>
              <h3>1 · Deadlock</h3>
              <p>Todos pegam o garfo esquerdo ao mesmo tempo e esperam o direito, que está com o vizinho. Forma-se uma <b>espera circular</b> e ninguém mais progride.</p>
            </article>
            <article>
              <h3>2 · Livelock</h3>
              <p>Para evitar o deadlock, quem não consegue o segundo garfo devolve o primeiro e tenta de novo. Se todos fazem isso no mesmo ritmo, ficam <b>ativos sem progresso</b>. O backoff aleatório resolve.</p>
            </article>
            <article>
              <h3>3 · Semáforo (N-1)</h3>
              <p>Um <code>Semaphore(N-1)</code> limita quantos disputam garfos. Com no máximo N-1 disputando N garfos, sempre sobra um: a espera circular é impossível.</p>
            </article>
          </div>

          <p className="muted sobre__nota">
            Como funciona o simulador: o arquivo <code>motor.js</code> interpreta, linha a linha, o programa Java
            de cada modo. Cada filósofo tem seu próprio contador de programa, e a cada passo do relógio cada thread
            executa uma linha. O painel “Código em execução” mostra onde cada thread está.
          </p>
        </div>

        <footer className="modal__rodape">
          <button type="button" onClick={aoFechar} className="btn btn--primario">Fechar</button>
        </footer>
      </div>
    </div>
  );
}
