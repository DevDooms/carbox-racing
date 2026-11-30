// Seção alta (420vh) com o conteúdo grudado na tela: o progresso do scroll vira o
// tempo do vídeo. Cada vídeo ocupa uma fatia igual do scroll.
(function () {
  'use strict';
  const section = document.querySelector('[data-scroll-video]');
  if (!section) return;

  const SMOOTHING = 0.18; // quanto o vídeo "persegue" o scroll a cada quadro (0–1)
  const videos = [...section.querySelectorAll('video')];
  const steps = [...section.querySelectorAll('.sv-step')];
  const bar = section.querySelector('.sv-rpm .bar i');
  const shown = videos.map(() => 0);
  let active = -1;
  let headerHeight = 0;

  // iOS/Safari só desenha quadros depois de um play(); destrava na primeira interação.
  function unlock() {
    videos.forEach((v) =>
      v
        .play()
        .then(() => v.pause())
        .catch(() => {}),
    );
    window.removeEventListener('touchstart', unlock);
    window.removeEventListener('scroll', unlock);
  }
  window.addEventListener('touchstart', unlock, { passive: true });
  window.addEventListener('scroll', unlock, { passive: true });

  // O topo é fixo: o conteúdo gruda logo abaixo dele.
  function measure() {
    const header = document.querySelector('.header');
    headerHeight = header ? header.offsetHeight : 0;
    section.style.setProperty('--hh', `${headerHeight}px`);
  }
  measure();
  window.addEventListener('resize', measure);
  window.addEventListener('load', measure);

  function tick() {
    const rect = section.getBoundingClientRect();
    const scrollable = rect.height - (window.innerHeight - headerHeight);
    const progress = Math.min(1, Math.max(0, (headerHeight - rect.top) / scrollable));
    const seg = Math.min(videos.length - 1, Math.floor(progress * videos.length));
    const local = Math.min(1, progress * videos.length - seg);

    if (seg !== active) {
      active = seg;
      videos.forEach((v, i) => v.classList.toggle('is-active', i === seg));
      steps.forEach((s, i) => s.classList.toggle('is-active', i === seg));
    }
    if (bar) bar.style.clipPath = `inset(0 ${(1 - local) * 100}% 0 0)`;

    const video = videos[seg];
    if (video.duration) {
      shown[seg] += (local * (video.duration - 0.05) - shown[seg]) * SMOOTHING;
      if (!video.seeking && Math.abs(video.currentTime - shown[seg]) > 0.02) video.currentTime = shown[seg];
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
