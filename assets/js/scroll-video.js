// Vídeos que avançam/voltam conforme o scroll.
// A seção é alta (420vh) e o conteúdo fica "grudado" na tela;
// o progresso do scroll vira o tempo do vídeo.
(function () {
  const section = document.querySelector('[data-scroll-video]');
  if (!section) return;

  const videos = [...section.querySelectorAll('video')];
  const steps = [...section.querySelectorAll('.sv-step')];
  const bar = section.querySelector('.sv-bar i');
  const shown = videos.map(() => 0); // tempo exibido (suavizado)
  let active = -1;

  // iOS/Safari só desenha frames depois de um play(); destrava no primeiro toque/scroll.
  const unlock = () => {
    videos.forEach(v => { const p = v.play(); if (p) p.then(() => v.pause()).catch(() => {}); });
    window.removeEventListener('touchstart', unlock);
    window.removeEventListener('scroll', unlock);
  };
  window.addEventListener('touchstart', unlock, { passive: true });
  window.addEventListener('scroll', unlock, { passive: true });

  // O menu do topo é fixo: o vídeo gruda logo abaixo dele.
  let hh = 0;
  function measureHeader() {
    const header = document.querySelector('.header');
    hh = header ? header.offsetHeight : 0;
    section.style.setProperty('--hh', hh + 'px');
  }
  measureHeader();
  window.addEventListener('resize', measureHeader);
  window.addEventListener('load', measureHeader);

  function progress() {
    const r = section.getBoundingClientRect();
    const total = r.height - (window.innerHeight - hh);
    return Math.min(1, Math.max(0, (hh - r.top) / total));
  }

  function tick() {
    const p = progress();
    const n = videos.length;
    const seg = Math.min(n - 1, Math.floor(p * n));
    const local = Math.min(1, p * n - seg);

    if (seg !== active) {
      active = seg;
      videos.forEach((v, i) => v.classList.toggle('is-active', i === seg));
      steps.forEach((s, i) => s.classList.toggle('is-active', i === seg));
    }
    if (bar) bar.style.width = (p * 100) + '%';

    const v = videos[seg];
    if (v.duration) {
      const target = local * (v.duration - 0.05);
      shown[seg] += (target - shown[seg]) * 0.18; // suaviza
      if (!v.seeking && Math.abs(v.currentTime - shown[seg]) > 0.02) {
        v.currentTime = shown[seg];
      }
    }
    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
})();
