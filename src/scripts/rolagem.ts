import Lenis from 'lenis';

export type EstadoCena = { cena: string; evento: number | null };

declare global {
  interface Window { __cena?: EstadoCena }
  interface WindowEventMap { cena: CustomEvent<EstadoCena> }
}

/** Liga a rolagem da página à cena 3D e à navegação das camadas. */
export function iniciarRolagem() {
  const reduzir = matchMedia('(prefers-reduced-motion: reduce)');
  const telas = Array.from(document.querySelectorAll<HTMLElement>('main > section[data-cena]'));
  const itensCamada = Array.from(document.querySelectorAll<HTMLElement>('.camadas li'));
  const progresso = document.querySelector<HTMLElement>('[data-progresso]');

  // Rolagem suave só no desktop e só para quem não pediu menos movimento.
  let lenis: Lenis | null = null;
  const ligarLenis = () => {
    const deveLigar = !reduzir.matches && matchMedia('(pointer: fine)').matches;
    if (deveLigar && !lenis) {
      lenis = new Lenis({ lerp: 0.09 });
      const loop = (t: number) => { lenis?.raf(t); if (lenis) requestAnimationFrame(loop); };
      requestAnimationFrame(loop);
    } else if (!deveLigar && lenis) {
      lenis.destroy();
      lenis = null;
    }
  };
  ligarLenis();
  reduzir.addEventListener('change', ligarLenis);

  let atual: HTMLElement | null = null;
  const ativar = (tela: HTMLElement) => {
    if (tela === atual) return;
    atual = tela;
    const camadas = (tela.dataset.camadas ?? 'terra').split(',');
    itensCamada.forEach((li) => { li.dataset.ativa = String(camadas.includes(li.dataset.camada ?? '')); });
    if (progresso) progresso.textContent = tela.dataset.rotulo ?? '';
    const estado: EstadoCena = {
      cena: tela.dataset.cena ?? 'terra',
      evento: tela.dataset.evento ? Number(tela.dataset.evento) : null,
    };
    window.__cena = estado;
    window.dispatchEvent(new CustomEvent('cena', { detail: estado }));
  };

  // A tela que cruza o meio da janela é a ativa.
  const observarMeio = new IntersectionObserver(
    (entradas) => entradas.forEach((e) => e.isIntersecting && ativar(e.target as HTMLElement)),
    { rootMargin: '-48% 0px -48% 0px' },
  );
  telas.forEach((t) => observarMeio.observe(t));
  if (telas[0]) ativar(telas[0]);

  // Os painéis aparecem ao entrar na tela.
  const observarRevelar = new IntersectionObserver(
    (entradas) => entradas.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('visivel');
        observarRevelar.unobserve(e.target);
      }
    }),
    { threshold: 0.15 },
  );
  document.querySelectorAll('.revelar').forEach((el) => observarRevelar.observe(el));
}
