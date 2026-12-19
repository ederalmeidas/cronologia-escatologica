import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { terraVert, terraFrag, atmosferaFrag } from './shaders';
import type { Atual } from './tipos';

export const SOL = new THREE.Vector3(1, 0.3, 0.3).normalize();

/** Ponto na esfera (raio 1) para latitude e longitude, no mapeamento da SphereGeometry. */
export function pontoNaEsfera(lat: number, lon: number, r = 1) {
  const fi = THREE.MathUtils.degToRad(lon + 180);
  const teta = THREE.MathUtils.degToRad(90 - lat);
  return new THREE.Vector3(-r * Math.sin(teta) * Math.cos(fi), r * Math.cos(teta), r * Math.sin(teta) * Math.sin(fi));
}

const JERUSALEM = pontoNaEsfera(31.78, 35.22);
/** Rotação em y que deixa Jerusalém de frente para a câmera (+z), um pouco voltada para a luz. */
const ROT_JERUSALEM = Math.atan2(-JERUSALEM.x, JERUSALEM.z) + 0.35;

const vazia = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1);
vazia.needsUpdate = true;

type Props = { atual: React.RefObject<Atual>; completo: boolean; parado: boolean };

export function Terra({ atual, completo, parado }: Props) {
  // Nuvens desligadas: public/textures/clouds-2k.jpg está danificado (quase todo branco, sem o
  // canal de transparência original) e cobria o globo inteiro, deixando a Terra com cara de gelo.
  // Para religar, troque o arquivo por um mapa de nuvens válido (nuvem clara, céu limpo escuro)
  // e volte NUVENS para true.
  const NUVENS = false;
  const arquivos = completo
    ? ['/textures/earth-day-4k.jpg', '/textures/earth-night-4k.jpg', '/textures/water-1k.png', ...(NUVENS ? ['/textures/clouds-2k.jpg'] : [])]
    : ['/textures/earth-day-2k.jpg', '/textures/earth-night-2k.jpg'];
  const tex = useTexture(arquivos);

  const [dia, noite, agua, nuvens] = tex;
  useMemo(() => {
    dia.colorSpace = THREE.SRGBColorSpace;
    noite.colorSpace = THREE.SRGBColorSpace;
    tex.forEach((t) => { t.anisotropy = 8; });
  }, [tex, dia, noite]);

  const uniforms = useMemo(
    () => ({
      uDia: { value: dia },
      uNoite: { value: noite },
      uNuvens: { value: nuvens ?? vazia },
      uAgua: { value: agua ?? vazia },
      uTemNuvens: { value: nuvens ? 1 : 0 },
      uTemAgua: { value: agua ? 1 : 0 },
      uSol: { value: SOL },
      uTempo: { value: 0 },
      uOpacidade: { value: 1 },
      uTinta: { value: new THREE.Color(1, 1, 1) },
      uTintaQtd: { value: 0 },
    }),
    [dia, noite, nuvens, agua],
  );
  const uniformsAtm = useMemo(
    () => ({ uSol: { value: SOL }, uOpacidade: { value: 1 }, uLimbo: { value: Math.cos(Math.asin(1 / 1.09)) } }),
    [],
  );

  // R3F copia o objeto `uniforms` passado como prop; criar o material aqui mantém a referência viva.
  const matTerra = useMemo(
    () => new THREE.ShaderMaterial({ vertexShader: terraVert, fragmentShader: terraFrag, uniforms, transparent: true }),
    [uniforms],
  );
  const matAtm = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: terraVert,
        fragmentShader: atmosferaFrag,
        uniforms: uniformsAtm,
        side: THREE.BackSide,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [uniformsAtm],
  );

  const giro = useRef<THREE.Group>(null);
  const rotulo = useRef<HTMLDivElement>(null);
  const ponto = useMemo(() => new THREE.Vector3(), []);

  useFrame((estado, dt) => {
    const a = atual.current;
    if (!a || !giro.current) return;
    uniforms.uTempo.value = parado ? 0 : estado.clock.elapsedTime;
    uniforms.uOpacidade.value = a.terra;
    uniforms.uTintaQtd.value = a.tintaQtd;
    uniforms.uTinta.value.setRGB(a.tinta[0], a.tinta[1], a.tinta[2]);
    uniformsAtm.uOpacidade.value = a.terra;

    // Giro lento; nos eventos em Jerusalém a Terra para com a cidade de frente.
    const g = giro.current;
    // Sem a Terra na tela, ela também não pode esconder o que está atrás.
    g.parent!.visible = a.terra > 0.02;
    if (a.focoJerusalem) {
      const alvo = ROT_JERUSALEM + Math.round((g.rotation.y - ROT_JERUSALEM) / (Math.PI * 2)) * Math.PI * 2;
      g.rotation.y = parado ? alvo : THREE.MathUtils.damp(g.rotation.y, alvo, 1.6, dt);
    } else if (!parado) {
      g.rotation.y += dt * 0.025;
    }

    // Rótulo de Jerusalém só quando ela está de frente e o evento pede.
    if (rotulo.current) {
      ponto.copy(JERUSALEM).applyAxisAngle(THREE.Object3D.DEFAULT_UP, g.rotation.y);
      const deFrente = ponto.z > 0.55;
      rotulo.current.style.opacity = a.focoJerusalem && deFrente && a.terra > 0.5 ? '1' : '0';
      rotulo.current.classList.toggle('esquerda', a.lateral > 0.5);
    }
  });

  return (
    <group>
      <group ref={giro}>
        <mesh>
          <sphereGeometry args={[1, completo ? 128 : 64, completo ? 96 : 48]} />
          <primitive object={matTerra} attach="material" />
        </mesh>
        <group position={JERUSALEM.clone().multiplyScalar(1.005)}>
          <mesh>
            <sphereGeometry args={[0.012, 12, 12]} />
            <meshBasicMaterial color="#ffffff" toneMapped={false} />
          </mesh>
          <Html center zIndexRange={[1, 0]} style={{ pointerEvents: 'none' }}>
            <div ref={rotulo} className="rotulo-local mono">Jerusalém</div>
          </Html>
        </group>
      </group>
      <mesh scale={1.09}>
        <sphereGeometry args={[1, 64, 48]} />
        <primitive object={matAtm} attach="material" />
      </mesh>
    </group>
  );
}
