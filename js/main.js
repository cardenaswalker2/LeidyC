document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Contador dinámico animado de días desde el 12 de septiembre de 2026
  const daysCounterEl = document.getElementById('days-counter');
  if (daysCounterEl) {
    const startDate = new Date('2026-09-12T00:00:00');
    const now = new Date();
    const targetDays = Math.max(1, Math.floor((now - startDate) / (1000 * 60 * 60 * 24)));

    if (prefersReducedMotion) {
      daysCounterEl.textContent = targetDays.toLocaleString('es-ES');
    } else {
      daysCounterEl.textContent = '1';
      let hasAnimatedCounter = false;

      const counterObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting && !hasAnimatedCounter) {
              hasAnimatedCounter = true;
              const duration = 1600;
              const startTime = performance.now();

              function animateCount(currentTime) {
                const elapsed = currentTime - startTime;
                const progress = Math.min(elapsed / duration, 1);
                // Ease-out cubic para que desacelere suavemente al llegar al final
                const eased = 1 - Math.pow(1 - progress, 3);
                const currentVal = Math.max(1, Math.round(1 + (targetDays - 1) * eased));
                daysCounterEl.textContent = currentVal.toLocaleString('es-ES');

                if (progress < 1) {
                  requestAnimationFrame(animateCount);
                }
              }

              requestAnimationFrame(animateCount);
              counterObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.35 }
      );

      counterObserver.observe(daysCounterEl);
    }
  }

  /* ========================================================================
     1. PÉTALOS FLOTANTES SUTILES
     ======================================================================== */
  const petalsContainer = document.getElementById('petals-container');
  if (petalsContainer && !prefersReducedMotion) {
    const petalCount = window.innerWidth < 600 ? 8 : 14;
    for (let i = 0; i < petalCount; i++) {
      const petal = document.createElement('div');
      petal.className = 'petal';
      petal.style.left = `${Math.random() * 100}%`;
      petal.style.animationDuration = `${11 + Math.random() * 10}s`;
      petal.style.animationDelay = `${Math.random() * 10}s`;
      const scale = 0.7 + Math.random() * 0.6;
      petal.style.transform = `scale(${scale})`;
      petalsContainer.appendChild(petal);
    }
  }

  /* ========================================================================
     2. APERTURA DEL SOBRE Y TRANSICIÓN CINEMATOGRÁFICA
     ======================================================================== */
  const welcomeScreen = document.getElementById('welcome-screen');
  const envelope = document.getElementById('envelope');
  const openBtn = document.getElementById('open-letter-btn');
  const mainContent = document.getElementById('main-content');
  let isOpened = false;

  function openSurprise() {
    if (isOpened) return;
    isOpened = true;

    envelope.classList.add('is-open');

    // Iniciar música inmediatamente tras la interacción del usuario con fade-in suave
    if (audio && musicToggle) {
      const targetVol = parseFloat(volumeSlider?.value || '0.6');
      audio.volume = 0.05;
      audio.play()
        .then(() => {
          vinylDisc?.classList.add('spinning');
          musicToggle.setAttribute('aria-pressed', 'true');
          if (musicActionText) musicActionText.textContent = 'Reproduciendo...';
          // Fade-in suave de volumen
          let vol = 0.05;
          const fadeInterval = setInterval(() => {
            vol = Math.min(targetVol, vol + 0.05);
            audio.volume = vol;
            if (vol >= targetVol) clearInterval(fadeInterval);
          }, 80);
        })
        .catch(() => {
          if (musicActionText) musicActionText.textContent = 'Tocar para escuchar';
        });
    }

    const transitionDelay = prefersReducedMotion ? 100 : 1250;
    setTimeout(() => {
      welcomeScreen.classList.add('fade-out');

      setTimeout(() => {
        welcomeScreen.classList.add('hidden');
        mainContent.classList.remove('hidden');
        mainContent.setAttribute('aria-hidden', 'false');

        // Forzar reflow para transición suave de opacidad
        void mainContent.offsetWidth;
        mainContent.classList.add('visible');

        initScrollObservers();
        window.scrollTo({ top: 0, behavior: 'instant' });
      }, prefersReducedMotion ? 50 : 850);
    }, transitionDelay);
  }

  openBtn?.addEventListener('click', openSurprise);
  envelope?.addEventListener('click', openSurprise);
  envelope?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openSurprise();
    }
  });

  /* ========================================================================
     3. INTERSECTION OBSERVER (CARTA, SECCIONES, LÍNEA DE TIEMPO)
     ======================================================================== */
  function initScrollObservers() {
    const revealElements = document.querySelectorAll('.reveal-on-scroll, .reveal-text');
    const timelineProgress = document.getElementById('timeline-progress');

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
    );

    revealElements.forEach((el) => observer.observe(el));

    // Animar la línea de tiempo cuando la sección es visible
    const timelineSection = document.getElementById('timeline-section');
    if (timelineSection && timelineProgress) {
      const timelineObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              timelineProgress.style.height = '100%';
              timelineObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.25 }
      );
      timelineObserver.observe(timelineSection);
    }
  }

  /* ========================================================================
     4. REPRODUCTOR MUSICAL MINIMALISTA
     ======================================================================== */
  const audio = document.getElementById('bg-audio');
  const musicToggle = document.getElementById('music-toggle');
  const vinylDisc = document.getElementById('vinyl-disc');
  const musicActionText = document.getElementById('music-action-text');
  const volumeSlider = document.getElementById('volume-slider');

  if (audio && musicToggle) {
    audio.volume = parseFloat(volumeSlider?.value || '0.6');

    musicToggle.addEventListener('click', () => {
      if (audio.paused) {
        audio.play()
          .then(() => {
            vinylDisc.classList.add('spinning');
            musicToggle.setAttribute('aria-pressed', 'true');
            musicActionText.textContent = 'Reproduciendo...';
          })
          .catch(() => {
            musicActionText.textContent = 'No se pudo reproducir';
          });
      } else {
        audio.pause();
        vinylDisc.classList.remove('spinning');
        musicToggle.setAttribute('aria-pressed', 'false');
        musicActionText.textContent = 'En pausa';
      }
    });

    volumeSlider?.addEventListener('input', (e) => {
      audio.volume = parseFloat(e.target.value);
    });
  }

  /* ========================================================================
     5. VISOR DE FOTOGRAFÍAS (LIGHTBOX)
     ======================================================================== */
  const polaroids = Array.from(document.querySelectorAll('.polaroid'));
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxPrev = document.getElementById('lightbox-prev');
  const lightboxNext = document.getElementById('lightbox-next');

  let currentPhotoIndex = 0;

  function showPhoto(index) {
    if (!polaroids.length) return;
    currentPhotoIndex = (index + polaroids.length) % polaroids.length;
    const item = polaroids[currentPhotoIndex];
    const img = item.querySelector('img');
    const caption = item.querySelector('.polaroid-caption');

    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    lightboxCaption.textContent = caption ? caption.textContent : '';
  }

  function openLightbox(index) {
    showPhoto(index);
    lightbox.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.classList.add('hidden');
    document.body.style.overflow = '';
  }

  polaroids.forEach((polaroid, idx) => {
    polaroid.addEventListener('click', () => openLightbox(idx));
  });

  lightboxClose?.addEventListener('click', closeLightbox);
  lightboxPrev?.addEventListener('click', () => showPhoto(currentPhotoIndex - 1));
  lightboxNext?.addEventListener('click', () => showPhoto(currentPhotoIndex + 1));

  lightbox?.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', (e) => {
    if (lightbox?.classList.contains('hidden')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') showPhoto(currentPhotoIndex - 1);
    if (e.key === 'ArrowRight') showPhoto(currentPhotoIndex + 1);
  });
});
