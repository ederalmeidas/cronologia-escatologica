import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sparkles, Stars } from '@react-three/drei';
import * as THREE from 'three';
import { fluxoVert, fluxoFrag } from './shaders';
import type { Atual } from './tipos';

export const Y_CEU = 3.4;
export const Y_ABISMO = -3.4;

/** Textura de brilho radial desenhada uma vez num canvas. */
function useBrilho() {
  return useMemo(() => {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const g = c.getContext('2d')!;
    const r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    r.addColorStop(0, 'rgba(255,255,255,1)');
    r.addColorStop(0.18, 'rgba(255,255,255,0.45)');
    r.addColorStop(0.5, 'rgba(255,255,255,0.08)');
    r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, 256, 256);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
}

type Props = { atual: React.RefObject<Atual>; completo: boolean; parado: boolean };

export function Camadas3D({ atual, completo, parado }: Props) {
  const brilho = useBrilho();
  const ceu = useRef<THREE.SpriteMaterial>(null);
  const ceu2 = useRef<THREE.SpriteMaterial>(null);
  const abismo = useRef<THREE.SpriteMaterial>(null);
  const trono = useRef<THREE.SpriteMaterial>(null);
  const grupoCeu = useRef<THREE.Group>(null);
  const grupoAbismo = useRef<THREE.Group>(null);

  useFrame(() => {
    const a = atual.current;
    if (!a) return;
    if (ceu.current) ceu.current.opacity = a.ceu * 0.35;
    if (ceu2.current) ceu2.current.opacity = a.ceu * 0.45;
    if (abismo.current) abismo.current.opacity = a.abismo * 0.85;
    if (trono.current) trono.current.opacity = a.trono;
    if (grupoCeu.current) grupoCeu.current.visible = a.ceu > 0.02;
    if (grupoAbismo.current) grupoAbismo.current.visible = a.abismo > 0.02;
  });

  const qtd = completo ? 1 : 0.4;

  return (
    <>
      <Stars radius={60} depth={40} count={Math.round(5000 * qtd)} factor={3} saturation={0} fade speed={parado ? 0 : 0.3} />

      {/* +1 Céu: luz dourada acima da Terra */}
      <group ref={grupoCeu} position={[0, Y_CEU, -1]}>
        <sprite scale={[12, 8, 1]}>
          <spriteMaterial ref={ceu} map={brilho} color="#ffe3a0" transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </sprite>
        <sprite scale={[30, 6, 1]}>
          <spriteMaterial ref={ceu2} map={brilho} color="#f0d58a" transparent depthWrite={false} blending={THREE.AdditiveBlending} />
        </sprite>
        <Sparkles count={Math.round(120 * qtd)} scale={[8, 3, 3]} size={3} speed={parado ? 0 : 0.25} color="#ffe7b0" opacity={0.8} />
      </group>

      {/* −1 Abismo: brasa avermelhada abaixo */}
      <group ref={grupoAbismo} position={[0, Y_ABISMO, -1]}>
        <sprite scale={[16, 6, 1]}>
          <spriteMaterial ref={abismo} map={brilho} color="#ff6a3a" transparent depthWrite={false} blending={THREE.AdditiveBlending} />
        </sprite>
        <Sparkles count={Math.round(160 * qtd)} scale={[10, 3, 3]} size={2.5} speed={parado ? 0 : 0.5} color="#ff8a55" opacity={0.9} />
      </group>

      {/* Grande Trono Branco: luz branca no lugar onde estavam céu e terra */}
      <sprite position={[0, 0.2, 1.5]} scale={[7, 7, 1]}>
        <spriteMaterial ref={trono} map={brilho} color="#ffffff" transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </sprite>

      {/* Arrebatamento (sobe) e volta gloriosa (desce) */}
      <Fluxo atual={atual} chave="subir" direcao={1} cor="#fff4d6" qtd={Math.round(700 * qtd)} parado={parado} />
      <Fluxo atual={atual} chave="descer" direcao={-1} cor="#ffe2a0" qtd={Math.round(500 * qtd)} parado={parado} />
    </>
  );
}

type FluxoProps = {
  atual: React.RefObject<Atual>;
  chave: 'subir' | 'descer';
  direcao: 1 | -1;
  cor: string;
  qtd: number;
  parado: boolean;
};

function Fluxo({ atual, chave, direcao, cor, qtd, parado }: FluxoProps) {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(qtd * 3);
    const fase = new Float32Array(qtd);
    const vel = new Float32Array(qtd);
    for (let i = 0; i < qtd; i++) {
      if (direcao === 1) {
        // Saem da superfície da Terra, na metade de cima.
        const v = new THREE.Vector3().randomDirection();
        v.y = Math.abs(v.y) * 0.8 + 0.2;
        v.normalize().multiplyScalar(1.02);
        pos.set([v.x, v.y, v.z], i * 3);
      } else {
        // Descem do céu num feixe sobre a Terra.
        const r = Math.sqrt(Math.random()) * 0.9;
        const t = Math.random() * Math.PI * 2;
        pos.set([Math.cos(t) * r, 3.2, Math.sin(t) * r * 0.6], i * 3);
      }
      fase[i] = Math.random();
      vel[i] = 0.06 + Math.random() * 0.08;
    }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('aFase', new THREE.BufferAttribute(fase, 1));
    g.setAttribute('aVel', new THREE.BufferAttribute(vel, 1));
    return g;
  }, [qtd, direcao]);

  const uniforms = useMemo(
    () => ({
      uTempo: { value: 0 },
      uDirecao: { value: direcao },
      uAltura: { value: direcao === 1 ? 3.0 : 2.4 },
      uTamanho: { value: 26 },
      uCor: { value: new THREE.Color(cor) },
      uOpacidade: { value: 0 },
    }),
    [cor, direcao],
  );
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: fluxoVert,
        fragmentShader: fluxoFrag,
        uniforms,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [uniforms],
  );
  const pontos = useRef<THREE.Points>(null);

  useFrame((estado) => {
    const a = atual.current;
    if (!a || !pontos.current) return;
    const v = a[chave];
    uniforms.uOpacidade.value = v;
    uniforms.uTempo.value = parado ? 0.5 : estado.clock.elapsedTime;
    pontos.current.visible = v > 0.01;
  });

  return (
    <points ref={pontos} geometry={geo} material={material} frustumCulled={false} />
  );
}
