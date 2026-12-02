import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html, OrbitControls, QuadraticBezierLine } from '@react-three/drei';
import * as THREE from 'three';
import { ESTADOS } from '../tipos';

// ─── Geometria da mesa ────────────────────────────────────────────────────

const MESA_Y = 0.95;            // altura do tampo
const PELE = '#f4ede4';
const METAL = '#c3cad4';

function layout(n) {
  const raioFil = n > 6 ? 2.95 : 2.75;
  return {
    raioFil,
    raioMesa: raioFil - 0.85,
    raioPrato: raioFil - 1.35,
    raioGarfo: raioFil - 1.25,
    // Filósofos no sentido horário visto de cima, começando no fundo da mesa:
    // assim o garfo "esquerdo" (garfo i) fica, de fato, à esquerda de cada um.
    angFil: (i) => -Math.PI / 2 - (i * 2 * Math.PI) / n,
    angGarfo: (i) => -Math.PI / 2 - (i * 2 * Math.PI) / n + Math.PI / n,
  };
}

const noCirculo = (raio, ang, y = 0) => new THREE.Vector3(raio * Math.cos(ang), y, raio * Math.sin(ang));

const damp = (atual, alvo, lambda, dt) => THREE.MathUtils.damp(atual, alvo, lambda, dt);

// ─── Garfo ────────────────────────────────────────────────────────────────

function Garfo({ garfo, filosofos, L, emDeadlock }) {
  const ref = useRef();
  const dono = garfo.dono !== null ? filosofos[garfo.dono] : null;

  const { pos, quat } = useMemo(() => {
    if (!dono) {
      const ang = L.angGarfo(garfo.id);
      const p = noCirculo(L.raioGarfo, ang, MESA_Y + 0.012);
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.atan2(Math.cos(ang), Math.sin(ang)), 0));
      return { pos: p, quat: q };
    }
    // Na mão do dono: esquerda ou direita, conforme o garfo
    const ang = L.angFil(dono.id);
    const centro = noCirculo(L.raioFil, ang);
    const frente = centro.clone().multiplyScalar(-1).normalize();
    const esquerda = new THREE.Vector3(frente.z, 0, -frente.x);
    const lado = garfo.id === dono.garfoEsq ? 1 : -1;
    const p = centro.clone()
      .add(frente.clone().multiplyScalar(0.62))
      .add(esquerda.multiplyScalar(0.36 * lado));
    p.y = 1.32;
    const rotY = Math.atan2(frente.x, frente.z);
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-1.25, rotY, 0.25 * lado, 'YXZ'));
    return { pos: p, quat: q };
  }, [dono?.id, garfo.id, L]);

  useFrame((_, dt) => {
    if (!ref.current) return;
    ref.current.position.lerp(pos, 1 - Math.exp(-10 * dt));
    ref.current.quaternion.slerp(quat, 1 - Math.exp(-10 * dt));
  });

  const cor = dono ? (emDeadlock ? ESTADOS.DEADLOCK.cor : dono.cor) : METAL;

  return (
    <group ref={ref} position={pos} quaternion={quat} scale={1.15}>
      <mesh castShadow position={[0, 0, -0.06]}>
        <boxGeometry args={[0.035, 0.016, 0.26]} />
        <meshStandardMaterial color={cor} metalness={dono ? 0.1 : 0.6} roughness={0.35} />
      </mesh>
      <mesh castShadow position={[0, 0, 0.09]}>
        <boxGeometry args={[0.075, 0.016, 0.035]} />
        <meshStandardMaterial color={cor} metalness={dono ? 0.1 : 0.6} roughness={0.35} />
      </mesh>
      {[-0.028, 0, 0.028].map((x) => (
        <mesh key={x} castShadow position={[x, 0, 0.16]}>
          <boxGeometry args={[0.013, 0.016, 0.11]} />
          <meshStandardMaterial color={cor} metalness={dono ? 0.1 : 0.6} roughness={0.35} />
        </mesh>
      ))}
      <Html center position={[0, 0.06, -0.24]} zIndexRange={[10, 0]} style={{ pointerEvents: 'none' }}>
        <div className="garfo-tag" style={{ borderColor: dono ? cor : '#d6d3d1', color: dono ? '#1c1917' : '#78716c' }}>
          G{garfo.id}
        </div>
      </Html>
    </group>
  );
}

// ─── Boneco (filósofo) ────────────────────────────────────────────────────

function Boneco({ f, L, selecionado, aoSelecionar, linhaAtual }) {
  const grupo = useRef();
  const cabeca = useRef();
  const olhos = useRef();
  const bracoE = useRef();
  const bracoD = useRef();
  const anel = useRef();
  const balao = useRef();
  const ficha = useRef();
  const corpoMat = useRef();

  const ang = L.angFil(f.id);
  const pos = noCirculo(L.raioFil, ang);
  const rotY = Math.atan2(-pos.x, -pos.z);
  const est = ESTADOS[f.estado];

  const temEsq = f.garfos.includes(f.garfoEsq);
  const temDir = f.garfos.includes(f.garfoDir);

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime + f.id;
    if (cabeca.current) {
      const aceno = f.estado === 'COMENDO' ? Math.sin(t * 7) * 0.12 : 0;
      const caida = f.estado === 'DEADLOCK' ? 0.35 : f.estado === 'ESPERANDO' ? 0.12 : 0;
      cabeca.current.rotation.x = damp(cabeca.current.rotation.x, aceno + caida, 8, dt);
      cabeca.current.position.y = 1.56 + (f.estado === 'COMENDO' ? Math.abs(Math.sin(t * 7)) * 0.02 : 0);
    }
    if (olhos.current) {
      const fechado = f.estado === 'PENSANDO' ? 0.2 : 1;
      olhos.current.scale.y = damp(olhos.current.scale.y, fechado, 10, dt);
    }
    const alcance = (tem) => (tem ? -1.25 : f.estado === 'COM_FOME' || f.estado === 'LIVELOCK' ? -0.55 : -0.12);
    if (bracoE.current) bracoE.current.rotation.x = damp(bracoE.current.rotation.x, alcance(temEsq), 9, dt);
    if (bracoD.current) bracoD.current.rotation.x = damp(bracoD.current.rotation.x, alcance(temDir), 9, dt);
    if (grupo.current) {
      const tremor = f.estado === 'ESPERANDO' ? Math.sin(t * 30) * 0.008 : 0;
      grupo.current.position.x = pos.x + tremor;
    }
    if (anel.current) {
      const pulsa = f.estado === 'DEADLOCK' || f.estado === 'ESPERANDO' || f.estado === 'LIVELOCK';
      const s = pulsa ? 1 + Math.sin(t * 5) * 0.06 : 1;
      anel.current.scale.set(s, s, s);
    }
    if (balao.current) {
      balao.current.position.y = Math.sin(t * 2) * 0.04;
    }
    if (ficha.current) {
      ficha.current.rotation.y += dt * 2.5;
    }
    if (corpoMat.current) {
      corpoMat.current.emissiveIntensity = damp(corpoMat.current.emissiveIntensity, f.estado === 'DEADLOCK' ? 0.55 : 0, 6, dt);
    }
  });

  return (
    <group
      ref={grupo}
      position={pos}
      rotation={[0, rotY, 0]}
      onClick={(e) => { e.stopPropagation(); aoSelecionar(f.id); }}
      onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
      onPointerOut={() => { document.body.style.cursor = 'default'; }}
    >
      {/* Anel de estado no chão */}
      <mesh ref={anel} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
        <ringGeometry args={[0.46, 0.58, 48]} />
        <meshBasicMaterial color={est.cor} transparent opacity={0.9} />
      </mesh>
      {selecionado && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.011, 0]}>
          <ringGeometry args={[0.62, 0.66, 48]} />
          <meshBasicMaterial color="#1c1917" />
        </mesh>
      )}

      {/* Banquinho */}
      <mesh castShadow receiveShadow position={[0, 0.55, -0.05]}>
        <cylinderGeometry args={[0.32, 0.32, 0.07, 32]} />
        <meshStandardMaterial color="#e7e5e4" roughness={0.8} />
      </mesh>
      <mesh castShadow position={[0, 0.27, -0.05]}>
        <cylinderGeometry args={[0.045, 0.06, 0.52, 12]} />
        <meshStandardMaterial color="#d6d3d1" roughness={0.8} />
      </mesh>

      {/* Corpo */}
      <mesh castShadow position={[0, 1.0, 0]}>
        <capsuleGeometry args={[0.26, 0.4, 8, 20]} />
        <meshStandardMaterial ref={corpoMat} color={f.cor} roughness={0.55} emissive={ESTADOS.DEADLOCK.cor} emissiveIntensity={0} />
      </mesh>

      {/* Braços (pivô no ombro). Esquerda = +x no referencial do boneco */}
      <group ref={bracoE} position={[0.31, 1.22, 0]}>
        <mesh castShadow position={[0, -0.18, 0]}>
          <capsuleGeometry args={[0.065, 0.26, 6, 12]} />
          <meshStandardMaterial color={f.cor} roughness={0.55} />
        </mesh>
        <mesh castShadow position={[0, -0.36, 0]}>
          <sphereGeometry args={[0.07, 16, 12]} />
          <meshStandardMaterial color={PELE} roughness={0.7} />
        </mesh>
      </group>
      <group ref={bracoD} position={[-0.31, 1.22, 0]}>
        <mesh castShadow position={[0, -0.18, 0]}>
          <capsuleGeometry args={[0.065, 0.26, 6, 12]} />
          <meshStandardMaterial color={f.cor} roughness={0.55} />
        </mesh>
        <mesh castShadow position={[0, -0.36, 0]}>
          <sphereGeometry args={[0.07, 16, 12]} />
          <meshStandardMaterial color={PELE} roughness={0.7} />
        </mesh>
      </group>

      {/* Cabeça */}
      <group ref={cabeca} position={[0, 1.56, 0]}>
        <mesh castShadow>
          <sphereGeometry args={[0.23, 32, 24]} />
          <meshStandardMaterial color={PELE} roughness={0.7} />
        </mesh>
        <group ref={olhos} position={[0, 0.03, 0.2]}>
          <mesh position={[0.075, 0, 0]}>
            <sphereGeometry args={[0.027, 12, 10]} />
            <meshBasicMaterial color="#1c1917" />
          </mesh>
          <mesh position={[-0.075, 0, 0]}>
            <sphereGeometry args={[0.027, 12, 10]} />
            <meshBasicMaterial color="#1c1917" />
          </mesh>
        </group>
      </group>

      {/* Balão de pensamento */}
      {f.estado === 'PENSANDO' && (
        <group ref={balao}>
          {[[0.22, 1.9, 0.04], [0.3, 2.03, 0.055], [0.42, 2.2, 0.085]].map(([x, y, r]) => (
            <mesh key={y} position={[x, y, 0]}>
              <sphereGeometry args={[r, 16, 12]} />
              <meshStandardMaterial color="#ffffff" roughness={0.4} />
            </mesh>
          ))}
        </group>
      )}

      {/* Permissão do semáforo (ficha dourada sobre a cabeça) */}
      {f.temToken && (
        <mesh ref={ficha} position={[0, 2.02, 0]} rotation={[Math.PI / 2.6, 0, 0]}>
          <cylinderGeometry args={[0.1, 0.1, 0.03, 32]} />
          <meshStandardMaterial color="#f5b301" metalness={0.5} roughness={0.3} emissive="#f59e0b" emissiveIntensity={0.25} />
        </mesh>
      )}

      {/* Etiqueta */}
      <Html center position={[0, f.temToken ? 2.4 : 2.25, 0]} zIndexRange={[20, 0]}>
        <button
          type="button"
          onClick={() => aoSelecionar(f.id)}
          className={`fil-tag ${selecionado ? 'fil-tag--sel' : ''}`}
          style={{ '--cor': f.cor, '--estado': est.cor }}
        >
          <span className="fil-tag__letra">{f.letra}</span>
          <span className="fil-tag__estado">{est.rotulo}</span>
          <span className="fil-tag__linha">L{linhaAtual}</span>
        </button>
      </Html>
    </group>
  );
}

// ─── Mesa, pratos e semáforo ──────────────────────────────────────────────

function Mesa({ L, filosofos, modo, semaforo }) {
  const massa = useRef([]);
  useFrame((_, dt) => {
    massa.current.forEach((m) => { if (m) m.rotation.y += dt * 1.5; });
  });

  return (
    <group>
      {/* Tampo e pé */}
      <mesh receiveShadow castShadow position={[0, MESA_Y - 0.06, 0]}>
        <cylinderGeometry args={[L.raioMesa, L.raioMesa, 0.12, 96]} />
        <meshStandardMaterial color="#efe9e1" roughness={0.75} />
      </mesh>
      <mesh castShadow position={[0, MESA_Y / 2 - 0.06, 0]}>
        <cylinderGeometry args={[0.18, 0.32, MESA_Y - 0.1, 24]} />
        <meshStandardMaterial color="#d8d1c7" roughness={0.8} />
      </mesh>

      {/* Tigela central de espaguete */}
      <group position={[0, MESA_Y, 0]}>
        <mesh castShadow rotation={[Math.PI, 0, 0]} position={[0, 0.2, 0]}>
          <sphereGeometry args={[0.34, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#ffffff" roughness={0.35} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.17, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusKnotGeometry args={[0.16, 0.035, 120, 10, 3, 7]} />
          <meshStandardMaterial color="#f4c95d" roughness={0.6} />
        </mesh>
      </group>

      {/* Pratos */}
      {filosofos.map((f) => {
        const p = noCirculo(L.raioPrato, L.angFil(f.id), MESA_Y + 0.015);
        return (
          <group key={f.id} position={p}>
            <mesh receiveShadow>
              <cylinderGeometry args={[0.27, 0.24, 0.03, 40]} />
              <meshStandardMaterial color="#ffffff" roughness={0.3} />
            </mesh>
            {f.estado === 'COMENDO' && (
              <mesh ref={(el) => { massa.current[f.id] = el; }} position={[0, 0.06, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusKnotGeometry args={[0.09, 0.025, 80, 8, 2, 5]} />
                <meshStandardMaterial color="#f4c95d" roughness={0.6} />
              </mesh>
            )}
          </group>
        );
      })}

      {/* Semáforo: pilha de fichas disponíveis */}
      {modo === 'COM_SEMAFORO' && (
        <group position={[0, MESA_Y, 0.72]}>
          {Array.from({ length: semaforo.max }, (_, k) => (
            <mesh key={k} castShadow position={[0, 0.02 + k * 0.038, 0]}>
              <cylinderGeometry args={[0.11, 0.11, 0.032, 32]} />
              <meshStandardMaterial
                color={k < semaforo.permissoes ? '#f5b301' : '#e7e5e4'}
                transparent
                opacity={k < semaforo.permissoes ? 1 : 0.35}
                metalness={0.4}
                roughness={0.35}
              />
            </mesh>
          ))}
          <Html center position={[0, 0.42, 0]} zIndexRange={[10, 0]} style={{ pointerEvents: 'none' }}>
            <div className="sem-tag">
              garcom <b>{semaforo.permissoes}</b>/{semaforo.max}
            </div>
          </Html>
        </group>
      )}
    </group>
  );
}

// ─── Grafo de espera (quem espera quem) ───────────────────────────────────

function LinhaEspera({ de, para, L, emCiclo }) {
  const ref = useRef();
  const a = noCirculo(L.raioFil, L.angFil(de), 1.62);
  const b = noCirculo(L.raioFil, L.angFil(para), 1.62);
  const meio = a.clone().add(b).multiplyScalar(0.5).multiplyScalar(0.72);
  meio.y = 2.15;

  useFrame((_, dt) => {
    if (ref.current?.material) ref.current.material.dashOffset -= dt * 1.2;
  });

  return (
    <QuadraticBezierLine
      ref={ref}
      start={a}
      end={b}
      mid={meio}
      color={emCiclo ? ESTADOS.DEADLOCK.cor : ESTADOS.ESPERANDO.cor}
      lineWidth={emCiclo ? 3.2 : 2}
      dashed
      dashSize={0.14}
      gapSize={0.09}
    />
  );
}

// ─── Cena ─────────────────────────────────────────────────────────────────

export function Cena3D({ estado, selecionado, aoSelecionar }) {
  const { filosofos, garfos, esperas, ciclo, alerta, modo, semaforo } = estado;
  const n = filosofos.length;
  const L = useMemo(() => layout(n), [n]);

  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: [0, 7.4, 8.4], fov: 38 }}
      onPointerMissed={() => {}}
    >
      <color attach="background" args={['#f3f0eb']} />
      <fog attach="fog" args={['#f3f0eb', 13, 28]} />
      <ambientLight intensity={0.55} />
      <hemisphereLight args={['#ffffff', '#e7e2da', 0.6]} />
      <directionalLight
        castShadow
        position={[4, 9, 5]}
        intensity={1.5}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
      />

      {/* Chão */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[60, 64]} />
        <meshStandardMaterial color="#f3f0eb" roughness={1} />
      </mesh>

      <Mesa L={L} filosofos={filosofos} modo={modo} semaforo={semaforo} />

      {garfos.map((g) => (
        <Garfo key={`${n}-${g.id}`} garfo={g} filosofos={filosofos} L={L} emDeadlock={alerta === 'DEADLOCK'} />
      ))}

      {filosofos.map((f) => (
        <Boneco
          key={`${n}-${f.id}`}
          f={f}
          L={L}
          selecionado={selecionado === f.id}
          aoSelecionar={aoSelecionar}
          linhaAtual={f.pc + 1}
        />
      ))}

      {esperas.map(({ de, para }) => (
        <LinhaEspera key={`${de}-${para}`} de={de} para={para} L={L} emCiclo={ciclo.includes(de)} />
      ))}

      <OrbitControls
        target={[0, 0.9, 0]}
        enablePan={false}
        enableDamping
        minDistance={5.5}
        maxDistance={13}
        minPolarAngle={0.35}
        maxPolarAngle={1.2}
      />
    </Canvas>
  );
}
