/**
 * Como a cena 3D fica em cada momento da história.
 * Unidades: o raio da Terra é 1. O céu fica acima (y +3.4) e o abismo abaixo (y −3.4).
 */
export type Estado = {
  /** Altura e distância da câmera. */
  camY: number;
  camZ: number;
  /** Desloca a Terra para a esquerda no desktop, abrindo espaço para o texto. */
  lateral: boolean;
  /** Visibilidade da Terra (0 some, como em Ap 20:11). */
  terra: number;
  /** Cor que tinge a Terra e quanto. */
  tinta: [number, number, number];
  tintaQtd: number;
  ceu: number;
  abismo: number;
  /** Partículas subindo (arrebatamento) ou descendo (volta gloriosa). */
  subir: number;
  descer: number;
  trono: number;
  orbita: number;
  /** Gira a Terra até deixar Jerusalém de frente. */
  focoJerusalem: boolean;
};

const base: Estado = {
  camY: 0, camZ: 5.4, lateral: true, terra: 1, tinta: [1, 1, 1], tintaQtd: 0,
  ceu: 0.25, abismo: 0.12, subir: 0, descer: 0, trono: 0, orbita: 1, focoJerusalem: false,
};

export const estados: Record<string, Estado> = {
  abertura: { ...base, camY: 1.9, camZ: 6.4, lateral: false, orbita: 0.6 },
  terra: { ...base },
  arrebatamento: { ...base, camY: 1.3, camZ: 5.2, ceu: 0.9, subir: 1 },
  'sete-anos': { ...base, camY: 1.8, camZ: 5.8, lateral: false, ceu: 1, abismo: 0.3, tinta: [1, 0.35, 0.2], tintaQtd: 0.35 },
  volta: { ...base, camY: 0.7, camZ: 4.9, ceu: 0.8, abismo: 0.6, descer: 1, focoJerusalem: true },
  milenio: { ...base, ceu: 0.4, abismo: 0.45, tinta: [1, 0.85, 0.5], tintaQtd: 0.3, focoJerusalem: true },
  rebeliao: { ...base, camY: -0.5, abismo: 0.85, tinta: [1, 0.3, 0.15], tintaQtd: 0.4 },
  // Fora das camadas (Ap 20:11): só o brilho do trono; o abismo aparece fraco, como destino (lago de fogo).
  trono: { ...base, camY: -0.3, camZ: 5.2, lateral: false, terra: 0, ceu: 0, abismo: 0.3, trono: 1, orbita: 0 },
  eterno: { ...base, camZ: 5, ceu: 1, abismo: 0, tinta: [1, 0.92, 0.7], tintaQtd: 0.18, orbita: 0.4 },
};

export const estadoDe = (cena: string) => estados[cena] ?? estados.terra;
