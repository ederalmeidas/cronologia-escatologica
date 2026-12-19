# Cronologia Escatológica

Site que conta, passo a passo, os acontecimentos futuros segundo a Bíblia na visão das Assembleias de Deus (pentecostal, arminiana, pré-tribulacionista e pré-milenista). São 11 eventos organizados em 7 capítulos, com uma cena 3D (céu, Terra e abismo) que acompanha a rolagem.

## Rodar no seu computador

```bash
npm install
npm run dev      # abre em http://localhost:4321
npm run build    # gera o site estático em dist/
```

## Onde editar

| O quê | Arquivo |
| --- | --- |
| Texto, flags, referências e fontes de cada evento | `src/content/eventos/*.md` (um arquivo por evento) |
| Títulos dos 7 capítulos | `src/data/capitulos.ts` |
| Bibliografia | `src/data/fontes.ts` |
| Abertura, "dois momentos", tabela dos julgamentos | `src/pages/index.astro` |
| O que a cena 3D faz em cada momento | `src/components/scene/estados.ts` |
| Cores e tipografia | `src/styles/global.css` |

## Versão leve e versão completa

O mesmo endereço serve as duas. Ao abrir, `src/components/scene/Cena.tsx` escolhe:

- **completo** (desktop): texturas 4k, nuvens, reflexo no mar, brilho (bloom), granulado e vinheta;
- **leve** (celular, tablet ou máquina fraca): texturas 2k, sem nuvens nem pós-processamento, menos partículas;
- **estático** (sem WebGL): só o fundo em CSS.

Quem ativa "reduzir movimento" no sistema recebe a cena parada e sem rolagem suave.

## Pendências de conteúdo

- Conferir no texto da Declaração de Fé (CPAD, 2017) se cada evento está no capítulo certo (XXII ou XXIII). Hoje a ligação segue apenas os títulos dos capítulos.
- Comentários de pregadores e teólogos só entram com obra, aula ou página identificada.
- As referências abrem a ARC no BibleGateway, porque ARA e ARC têm direitos da SBB.
- Trilha sonora ainda não escolhida. O botão "Ativar som" já existe em `index.astro`, escondido.

## Créditos das imagens

Texturas da Terra derivadas de NASA Visible Earth (Blue Marble e Black Marble, domínio público), na versão distribuída pelos exemplos de [three-globe](https://github.com/vasturiano/three-globe) e [globe.gl](https://github.com/vasturiano/globe.gl).
