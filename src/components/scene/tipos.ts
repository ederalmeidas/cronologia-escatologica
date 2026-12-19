import type { Estado } from './estados';
/** Valores que a cena está mostrando agora, a caminho do Estado alvo. */
export type Atual = Omit<Estado, 'lateral'> & { lateral: number; evento: number | null };
