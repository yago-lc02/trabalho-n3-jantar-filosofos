import { useEffect, useRef, useState } from 'react';
import { Motor } from './motor';
import { Topo } from './componentes/Topo';
import { Mesa } from './componentes/Mesa';
import { Controles } from './componentes/Controles';
import { BannerDeadlock } from './componentes/BannerDeadlock';
import { ModalSobre } from './componentes/ModalSobre';
import { ModalHistorico } from './componentes/ModalHistorico';

export default function App() {
  const motorRef             = useRef(null);
  const [estado, setEstado]  = useState(null);
  const [selId, setSelId]    = useState(0);
  const [vel, setVel]        = useState(1);
  const [sobre, setSobre]    = useState(false);
  const [hist, setHist]      = useState(false);

  // Cria o motor uma única vez
  useEffect(() => {
    const motor = new Motor((novoEstado) => setEstado(novoEstado));
    motorRef.current = motor;
    setEstado(motor.obterEstado());
    return () => motor.pausar();
  }, []);

  if (!estado) {
    return (
      <div className="h-screen bg-slate-50 flex items-center justify-center text-slate-700 text-sm">
        Carregando...
      </div>
    );
  }

  const motor = motorRef.current;

  const alternarExecucao = () => estado.rodando ? motor.pausar() : motor.iniciar();

  const mudarVelocidade = (v) => { setVel(v); motor.definirVelocidade(v); };

  const resolverEIniciar = (modo) => { motor.definirModo(modo); motor.iniciar(); };

  return (
    <div className="h-screen bg-slate-50 text-slate-800 flex flex-col font-sans overflow-hidden">

      {/* Barra Superior */}
      <Topo aoAbrirSobre={() => setSobre(true)} />

      {/* Conteúdo Principal */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-2 flex flex-col gap-2 overflow-hidden">

        {/* Banner de Deadlock */}
        {estado.emDeadlock && (
          <BannerDeadlock
            qtdFilosofos={estado.qtdFilosofos}
            aoAtivarSolucao={resolverEIniciar}
            aoReiniciar={() => motor.reiniciar()}
          />
        )}

        {/* Mesa dos Filósofos */}
        <div className="bg-white border border-slate-300 rounded-lg p-3 shadow-sm flex flex-col flex-1 overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-200 pb-1 mb-1 text-xs font-bold text-slate-700">
            <span>Mesa dos Filósofos</span>
            <span className="text-slate-500 font-normal">
              {estado.rodando ? 'Status: Em Execução' : 'Status: Pausado'}
            </span>
          </div>
          <div className="flex-1 flex items-center justify-center overflow-hidden">
            <Mesa
              filosofos={estado.filosofos}
              garfos={estado.garfos}
              selecionado={selId}
              aoSelecionar={setSelId}
            />
          </div>
        </div>

        {/* Controles */}
        <Controles
          rodando={estado.rodando}
          modo={estado.modo}
          velocidade={vel}
          qtdFilosofos={estado.qtdFilosofos}
          aoIniciarPausar={alternarExecucao}
          aoAvancar={() => motor.avancar()}
          aoReiniciar={() => motor.reiniciar()}
          aoAbrirHistorico={() => setHist(true)}
          aoMudarVelocidade={mudarVelocidade}
          aoMudarModo={(m) => motor.definirModo(m)}
          aoForcarDeadlock={() => motor.forcarDeadlock()}
          aoMudarQtd={(n) => motor.definirQtdFilosofos(n)}
        />
      </main>

      {/* Modais */}
      <ModalSobre aberto={sobre} aoFechar={() => setSobre(false)} />
      <ModalHistorico aberto={hist} aoFechar={() => setHist(false)} eventos={estado.eventos} />
    </div>
  );
}

