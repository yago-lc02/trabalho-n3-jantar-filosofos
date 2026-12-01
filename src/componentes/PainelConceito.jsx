// Explica o conceito do modo atual e acompanha, AO VIVO, as 4 condições de Coffman:
// o deadlock só acontece quando as quatro valem ao mesmo tempo.

const TEXTO = {
  SEM_SOLUCAO: {
    titulo: 'Deadlock',
    resumo: 'Cada thread segura um recurso e espera outro que está com outra thread, em círculo. Ninguém solta, então todas param para sempre.',
    analogia: 'Cinco carros num cruzamento, cada um esperando o da direita passar.',
  },
  LIVELOCK: {
    titulo: 'Livelock',
    resumo: 'As threads NÃO estão bloqueadas: pegam e soltam garfos o tempo todo. Mas, por repetirem os mesmos passos juntas, ninguém consegue comer. Há atividade, mas não há progresso.',
    analogia: 'Duas pessoas num corredor desviando sempre para o mesmo lado.',
  },
  COM_SEMAFORO: {
    titulo: 'Semáforo',
    resumo: 'Um contador de permissões. acquire() pega uma (ou bloqueia se for 0) e release() devolve. Com N-1 permissões, no máximo N-1 filósofos disputam N garfos, então sempre sobra um garfo.',
    analogia: 'Um garçom que deixa só 4 pessoas sentarem numa mesa de 5 lugares.',
  },
};

function condicoes(estado) {
  const { modo, filosofos, alerta } = estado;
  const posseEspera = filosofos.some((f) => f.garfos.length > 0 && f.aguardando?.tipo === 'garfo');
  const circular = alerta === 'DEADLOCK';

  return [
    {
      nome: 'Exclusão mútua',
      ativa: true,
      porque: 'Um garfo só pode estar com um filósofo por vez.',
    },
    {
      nome: 'Posse e espera',
      ativa: posseEspera,
      porque: modo === 'LIVELOCK'
        ? 'Quebrada: quem não consegue o 2º garfo devolve o 1º (tryAcquire + release).'
        : posseEspera ? 'Agora: alguém segura um garfo e espera outro.' : 'Agora ninguém segura um garfo enquanto espera.',
    },
    {
      nome: 'Sem preempção',
      ativa: modo !== 'LIVELOCK',
      porque: modo === 'LIVELOCK'
        ? 'O próprio filósofo libera o garfo voluntariamente.'
        : 'Ninguém pode tomar o garfo da mão de outro.',
    },
    {
      nome: 'Espera circular',
      ativa: circular,
      porque: modo === 'COM_SEMAFORO'
        ? 'Impossível: com N-1 permissões o círculo nunca fecha.'
        : circular ? 'Formou um ciclo: cada um espera o vizinho.' : 'Ainda não há ciclo de espera.',
    },
  ];
}

export function PainelConceito({ estado }) {
  const t = TEXTO[estado.modo];
  const conds = condicoes(estado);
  const ativas = conds.filter((c) => c.ativa).length;

  return (
    <section className="card">
      <header className="card__head">
        <div>
          <h2 className="card__title">Conceito: {t.titulo}</h2>
          <p className="card__sub">{t.analogia}</p>
        </div>
      </header>
      <p className="conceito__txt">{t.resumo}</p>

      <div className="coffman">
        <div className="coffman__topo">
          <span>Condições de Coffman (ao vivo)</span>
          <span className={`coffman__placar ${ativas === 4 ? 'coffman__placar--4' : ''}`}>{ativas}/4</span>
        </div>
        {conds.map((c) => (
          <div key={c.nome} className={`cond ${c.ativa ? 'cond--ativa' : ''}`}>
            <span className="cond__marca">{c.ativa ? '●' : '○'}</span>
            <div>
              <div className="cond__nome">{c.nome}</div>
              <div className="cond__porque">{c.porque}</div>
            </div>
          </div>
        ))}
        <p className="coffman__rodape">O deadlock só acontece quando as <b>4</b> condições valem ao mesmo tempo. Basta quebrar uma para evitá-lo.</p>
      </div>

      <div className="comparacao">
        <div>
          <b>Deadlock</b>
          <span>Threads paradas (bloqueadas). Nada se mexe.</span>
        </div>
        <div>
          <b>Livelock</b>
          <span>Threads se mexendo sem parar, mas sem progresso.</span>
        </div>
        <div>
          <b>Starvation</b>
          <span>O sistema anda, mas uma thread nunca é atendida.</span>
        </div>
      </div>
    </section>
  );
}
