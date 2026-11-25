export function ModalSobre({ aberto, aoFechar }) {
  if (!aberto) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
      <div className="w-full max-w-lg bg-white border border-slate-300 rounded-lg shadow-md p-5 space-y-4">

        {/* Cabeçalho */}
        <div className="flex items-center justify-between border-b border-slate-200 pb-2">
          <h2 className="text-base font-bold text-slate-900">Sobre a Atividade Avaliativa (N3)</h2>
          <button onClick={aoFechar} className="text-slate-500 hover:text-slate-800 text-sm font-bold">✕</button>
        </div>

        {/* Conteúdo */}
        <div className="space-y-3 text-xs text-slate-700 leading-relaxed">
          <div className="bg-slate-50 p-3 rounded border border-slate-200">
            <div><strong>Curso:</strong> Engenharia de Software</div>
            <div><strong>Disciplina:</strong> ESW440 - Desenvolvimento de Software para Concorrência</div>
            <div><strong>Professor:</strong> Gabriel Garcia Pavan</div>
            <div><strong>Alunos (Dupla):</strong> Yago Lemes da Cruz e Guilherme Vieira Nicodemos</div>
            <div><strong>Instituição:</strong> Universidade de Rio Verde (UniRV)</div>
          </div>

          <div>
            <h3 className="font-bold text-slate-900 mb-1">O Problema do Jantar dos Filósofos:</h3>
            <p>
              Cinco filósofos sentam-se à mesa para comer espaguete. Cada um precisa de dois garfos
              ao mesmo tempo para comer. Entre cada par de filósofos há apenas um garfo (total de 5 garfos).
            </p>
          </div>

          <div>
            <h3 className="font-bold text-slate-900 mb-1">Deadlock (Impasse):</h3>
            <p>
              Se todos os 5 filósofos ficarem com fome e pegarem o garfo esquerdo ao mesmo tempo,
              todos ficarão esperando o garfo direito ser liberado. Como ninguém solta o garfo que já tem,
              o sistema trava (Deadlock).
            </p>
          </div>

          <div>
            <h3 className="font-bold text-slate-900 mb-1">A Solução com Semáforo / Mutex:</h3>
            <p>
              Em Java, utiliza-se um semáforo de controle inicializado com 4 (N-1). Isso limita a no máximo
              4 filósofos tentando comer ao mesmo tempo. Como há 5 garfos disponíveis para no máximo 4 pessoas,
              pelo menos um filósofo sempre conseguirá comer, eliminando o risco de Deadlock.
            </p>
          </div>
        </div>

        {/* Rodapé */}
        <div className="border-t border-slate-200 pt-3 flex justify-end">
          <button onClick={aoFechar}
            className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded">
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}

