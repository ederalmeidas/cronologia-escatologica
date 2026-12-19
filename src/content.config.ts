import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * Cada evento da cronologia é um arquivo Markdown em src/content/eventos.
 * Para editar textos, flags ou referências, edite só esses arquivos.
 */
const eventos = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/eventos' }),
  schema: z.object({
    numero: z.number().int().min(1).max(11),
    titulo: z.string(),
    capitulo: z.number().int().min(1).max(7),
    /** Onde o evento acontece: céu, terra, abismo ou fora das camadas (Grande Trono Branco). */
    camada: z.enum(['ceu', 'terra', 'abismo', 'fora']),
    /** Estado visual da cena 3D enquanto o evento está na tela. */
    cena: z.enum(['terra', 'arrebatamento', 'sete-anos', 'volta', 'milenio', 'rebeliao', 'trono', 'eterno']),
    local: z.string().optional(),
    flags: z.array(z.string()),
    resumo: z.string(),
    pontos: z.array(z.string()),
    referencias: z.array(z.string()),
    fontes: z.array(z.string()),
    paralelo: z.string().optional(),
    nota: z.string().optional(),
  }),
});

export const collections = { eventos };
