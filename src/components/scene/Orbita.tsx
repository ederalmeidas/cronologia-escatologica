import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';
import type { Atual } from './tipos';

const RAIO = 1.55;
/**
 * Os 11 eventos ficam num arco da frente da órbita, da esquerda para a direita, em 9 posições:
 * 03, 04 e 05 são simultâneos e dividem a mesma posição. 03 e 04 (no céu) ficam um pouco acima
 * do anel, lado a lado; 05 (na Terra) fica no anel. Nunca devem parecer uma sequência.
 */
const POSICAO = [0, 1, 2, 2, 2, 3, 4, 5, 6, 7, 8];
const SIMULTANEOS = [2, 3, 4];
const DESLOCAR: Record<number, [number, number]> = { 2: [-0.07, 0.16], 3: [0.07, 0.16] };
const ponto = (ang: number) => new THREE.Vector3(Math.cos(ang) * RAIO, 0, Math.sin(ang) * RAIO);
const posicaoDo = (i: number) => {
  const p = ponto(THREE.MathUtils.degToRad(168 - POSICAO[i] * 19.5));
  const d = DESLOCAR[i];
  if (d) { p.x += d[0]; p.y += d[1]; }
  return p;
};

type Props = { atual: React.RefObject<Atual> };

export function Orbita({ atual }: Props) {
  const grupo = useRef<THREE.Group>(null);
  const bolas = useRef<(THREE.Mesh | null)[]>([]);
  const halo = useRef<THREE.Mesh>(null);

  const anel = useMemo(
    () => Array.from({ length: 129 }, (_, i) => ponto((i / 128) * Math.PI * 2)),
    [],
  );
  const posicoes = useMemo(() => POSICAO.map((_, i) => posicaoDo(i)), []);

  useFrame((estado, dt) => {
    const a = atual.current;
    if (!a || !grupo.current) return;
    grupo.current.visible = a.orbita > 0.02;
    const ativo = (a.evento ?? 0) - 1;
    const noGrupo = SIMULTANEOS.includes(ativo);
    bolas.current.forEach((m, i) => {
      if (!m) return;
      const mat = m.material as THREE.MeshBasicMaterial;
      // Nos eventos simultâneos, os três acendem e crescem juntos.
      const destacado = i === ativo || (noGrupo && SIMULTANEOS.includes(i));
      const alvo = destacado ? 2.2 : 1;
      m.scale.setScalar(THREE.MathUtils.damp(m.scale.x, alvo, 6, dt));
      mat.color.set(i <= ativo || destacado ? '#ffffff' : '#3a4558');
      mat.opacity = a.orbita;
    });
    if (halo.current) {
      halo.current.visible = ativo >= 0;
      if (ativo >= 0) halo.current.position.lerp(posicoes[ativo], 1 - Math.exp(-dt * 6));
      halo.current.lookAt(estado.camera.position);
      (halo.current.material as THREE.MeshBasicMaterial).opacity = 0.5 * a.orbita;
    }
  });

  return (
    <group ref={grupo} rotation={[0.32, 0, -0.22]}>
      <Line points={anel} color="#c6d8f2" lineWidth={1} transparent opacity={0.35} />
      {posicoes.map((p, i) => (
        <mesh key={i} position={p} ref={(m) => { bolas.current[i] = m; }}>
          <sphereGeometry args={[0.022, 16, 16]} />
          <meshBasicMaterial color="#3a4558" transparent toneMapped={false} />
        </mesh>
      ))}
      <mesh ref={halo} position={posicoes[0]}>
        <ringGeometry args={[0.07, 0.078, 48]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.5} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}
