import { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { EffectComposer, Bloom, Noise, Vignette } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import * as THREE from 'three';
import { Terra } from './Terra';
import { Camadas3D } from './Camadas3D';
import { Orbita } from './Orbita';
import { estadoDe, type Estado } from './estados';
import type { Atual } from './tipos';
import type { EstadoCena } from '../../scripts/rolagem';

type Nivel = 'completo' | 'leve' | 'estatico';

/**
 * Escolhe a versão da cena pelo aparelho, no mesmo site:
 * - completo: desktop com placa de vídeo razoável (texturas 4k, nuvens, brilho e granulado);
 * - leve: celular, tablet ou máquina fraca (texturas 2k, sem pós-processamento, menos partículas);
 * - estatico: sem WebGL (só o fundo em CSS).
 */
function detectarNivel(): Nivel {
  const teste = document.createElement('canvas');
  const gl = teste.getContext('webgl2');
  if (!gl) return 'estatico';
  const nav = navigator as Navigator & { deviceMemory?: number };
  const toque = matchMedia('(pointer: coarse)').matches;
  const estreito = innerWidth < 900;
  const fraco = (nav.deviceMemory ?? 8) < 4 || (navigator.hardwareConcurrency ?? 8) < 4;
  return toque || estreito || fraco ? 'leve' : 'completo';
}

function paraAtual(e: Estado, evento: number | null): Atual {
  return { ...e, tinta: [...e.tinta] as Estado['tinta'], lateral: e.lateral ? 1 : 0, evento };
}

const NUMERICOS = ['camY', 'camZ', 'lateral', 'terra', 'tintaQtd', 'ceu', 'abismo', 'subir', 'descer', 'trono', 'orbita'] as const;

function Controlador({ atual, parado }: { atual: React.RefObject<Atual>; parado: boolean }) {
  const alvo = useRef<Atual>(paraAtual(estadoDe(window.__cena?.cena ?? 'abertura'), window.__cena?.evento ?? null));
  const { camera, size } = useThree();

  useEffect(() => {
    const ouvir = (e: CustomEvent<EstadoCena>) => {
      alvo.current = paraAtual(estadoDe(e.detail.cena), e.detail.evento);
    };
    window.addEventListener('cena', ouvir);
    return () => window.removeEventListener('cena', ouvir);
  }, []);

  useFrame((_, dt) => {
    const a = atual.current;
    const t = alvo.current;
    if (!a) return;
    const k = parado ? 1 : 1 - Math.exp(-dt * 1.8);
    for (const c of NUMERICOS) a[c] += (t[c] - a[c]) * k;
    for (let i = 0; i < 3; i++) a.tinta[i] += (t.tinta[i] - a.tinta[i]) * k;
    a.evento = t.evento;
    a.focoJerusalem = t.focoJerusalem;

    // Em tela em pé, afasta a câmera para a Terra caber na largura e sobe a Terra para o texto caber embaixo.
    const aspecto = size.width / size.height;
    const retrato = aspecto < 0.9;
    const afastar = retrato ? Math.min(2.2, 0.9 / aspecto) : 1;
    const x = retrato ? 0 : a.lateral * 0.8;
    const y = a.camY + (retrato ? -1.0 : 0);
    camera.position.set(x, y, a.camZ * afastar);
    camera.lookAt(x, y, 0);
  });

  return null;
}

export default function Cena() {
  const [nivel, setNivel] = useState<Nivel | null>(null);
  const [parado, setParado] = useState(false);
  const atual = useRef<Atual>(paraAtual(estadoDe('abertura'), null));

  useEffect(() => {
    setNivel(detectarNivel());
    const mq = matchMedia('(prefers-reduced-motion: reduce)');
    setParado(mq.matches);
    const mudar = () => setParado(mq.matches);
    mq.addEventListener('change', mudar);
    return () => mq.removeEventListener('change', mudar);
  }, []);

  if (!nivel) return null;
  if (nivel === 'estatico') return <div className="cena-estatica" />;

  const completo = nivel === 'completo';

  return (
    <Canvas
      dpr={completo ? [1, 2] : [1, 1.5]}
      camera={{ fov: 40, position: [0, 0, 6.4], near: 0.1, far: 200 }}
      gl={{ antialias: completo, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.05; }}
      style={{ position: 'absolute', inset: 0 }}
    >
      <color attach="background" args={['#03060b']} />
      <Controlador atual={atual} parado={parado} />
      <Camadas3D atual={atual} completo={completo} parado={parado} />
      <Suspense fallback={null}>
        <Terra atual={atual} completo={completo} parado={parado} />
      </Suspense>
      <Orbita atual={atual} />
      {completo && (
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur intensity={0.7} luminanceThreshold={0.8} luminanceSmoothing={0.15} />
          <Noise opacity={0.05} blendFunction={BlendFunction.OVERLAY} />
          <Vignette offset={0.25} darkness={0.75} />
        </EffectComposer>
      )}
    </Canvas>
  );
}
