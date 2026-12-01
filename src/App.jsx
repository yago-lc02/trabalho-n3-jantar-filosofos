import { useEffect, useRef, useState } from 'react';
import { Motor } from './motor';
import { ESTADOS } from './tipos';
import { Topo } from './componentes/Topo';
import { Cena3D } from './componentes/Cena3D';
import { BannerAlerta } from './componentes/BannerAlerta';
import { CartoesFilosofos } from './componentes/CartoesFilosofos';
import { BarraControles } from './componentes/BarraControles';
import { PainelCodigo } from './componentes/PainelCodigo';
import { PainelRecursos } from './componentes/PainelRecursos';
import { PainelPasso } from './componentes/PainelPasso';
import { PainelConceito } from './componentes/PainelConceito';
import { ModalSobre } from './componentes/ModalSobre';
import { ModalHistorico } from './componentes/ModalHistorico';

export default function App() {
  const motorRef = useRef(null);
  const [estado, setEstado] = useState(null);
  const [selId, setSelId] = useState(0);
  const [sobre, setSobre] = useState(false);
  const [hist, setHist] = useState(false);

  useEffect(() => {
    const motor = new Motor(setEstado);
    motorRef.current = motor;
    setEstado(motor.obterEstado());
    return () => motor.pausar();
  }, []);

  // Atalhos de teclado: espaço (iniciar/pausar), → (passo a passo), R (recomeçar)
  useEffect(() => {
    const aoTeclar = (e) => {
      const motor = motorRef.current;
      if (!motor || e.target.closest('input, textarea') || sobre || hist) return;
      if (e.code === 'Space') { e.preventDefault(); motor.estado.rodando ? motor.pausar() : motor.iniciar(); }
      else if (e.code === 'ArrowRight' && !motor.estado.rodando) { e.preventDefault(); motor.avancar(); }
      else if (e.key === 'r' || e.key === 'R') motor.reiniciar();
    };
    window.addEventListener('keydown', aoTeclar);
    return () => window.removeEventListener('keydown', aoTeclar);
  }, [sobre, hist]);

  if (!estado) return <div className="carregando">Carregando…</div>;

  const motor = motorRef.current;
  const sel = Math.min(selId, estado.filosofos.length - 1);

  const ativarSolucao = (modo) => motor.definirModoEIniciar(modo);

  return (
    <div className="app">
      <Topo
        modo={estado.modo}
        aoMudarModo={(m) => motor.definirModo(m)}
        aoAbrirSobre={() => setSobre(true)}
        aoAbrirHistorico={() => setHist(true)}
        qtdEventos={estado.eventos.length}
      />

      <main className="principal">
        <div className="coluna-cena">
          <section className="cena">
            <Cena3D estado={estado} selecionado={sel} aoSelecionar={setSelId} />

            <div className="cena__topo">
              <BannerAlerta
                estado={estado}
                aoAtivarSolucao={ativarSolucao}
                aoReiniciar={() => motor.reiniciar()}
                aoBackoff={(v) => motor.definirBackoff(v)}
              />
            </div>

            <div className="cena__status">
              <span className={`ponto ${estado.rodando ? 'ponto--vivo' : ''}`} />
              {estado.rodando ? 'Em execução' : 'Pausado'} · passo {estado.passo}
            </div>

            <ul className="legenda">
              {Object.entries(ESTADOS).map(([k, v]) => (
                <li key={k}><span style={{ background: v.cor }} />{v.rotulo}</li>
              ))}
              <li><span className="legenda__tracejado" />espera por</li>
            </ul>

            <p className="cena__dica">Arraste para girar · role para aproximar · clique num filósofo para segui-lo no código</p>
          </section>

          <CartoesFilosofos estado={estado} selecionado={sel} aoSelecionar={setSelId} />

          <BarraControles
            estado={estado}
            velocidade={estado.velocidade}
            aoIniciarPausar={() => (estado.rodando ? motor.pausar() : motor.iniciar())}
            aoAvancar={() => motor.avancar()}
            aoReiniciar={() => motor.reiniciar()}
            aoForcar={() => motor.forcarSincronia()}
            aoVelocidade={(v) => { motor.definirVelocidade(v); setEstado(motor.obterEstado()); }}
            aoQtd={(n) => motor.definirQtdFilosofos(n)}
            aoBackoff={(v) => motor.definirBackoff(v)}
          />
        </div>

        <aside className="coluna-paineis">
          <PainelCodigo estado={estado} selecionado={sel} aoSelecionar={setSelId} />
          <PainelPasso estado={estado} aoSelecionar={setSelId} />
          <PainelRecursos estado={estado} />
          <PainelConceito estado={estado} />
        </aside>
      </main>

      <ModalSobre aberto={sobre} aoFechar={() => setSobre(false)} />
      <ModalHistorico aberto={hist} aoFechar={() => setHist(false)} eventos={estado.eventos} />
    </div>
  );
}
