/**
 * ARA e ARC têm direitos da Sociedade Bíblica do Brasil, então o site
 * não reproduz o texto: cada referência abre a passagem na ARC do BibleGateway.
 */
export const linkBiblia = (ref: string, versao = 'ARC') =>
  `https://www.biblegateway.com/passage/?search=${encodeURIComponent(ref)}&version=${versao}`;
