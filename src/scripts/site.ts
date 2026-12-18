/*
 * Remplace le JavaScript de Webflow (jQuery + IX2) pour les comportements
 * réellement visibles sur le site : menu mobile, menu déroulant, carrousel,
 * déplacement du titre au défilement, animations Lottie et formulaires.
 * Les états visuels sont dans src/styles/site.css.
 */

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isDesktopNav = () => window.matchMedia('(min-width: 992px)').matches;

/* Menu mobile ----------------------------------------------------------- */
function initNav() {
  const nav = document.querySelector<HTMLElement>('.w-nav');
  const button = nav?.querySelector<HTMLElement>('.w-nav-button');
  const menu = nav?.querySelector<HTMLElement>('.w-nav-menu');
  if (!nav || !button || !menu) return;

  button.setAttribute('role', 'button');
  button.setAttribute('tabindex', '0');
  button.setAttribute('aria-label', 'Menu');
  button.setAttribute('aria-controls', 'menu-principal');
  button.setAttribute('aria-expanded', 'false');
  menu.id = 'menu-principal';

  const setOpen = (open: boolean) => {
    button.classList.toggle('w--open', open);
    button.setAttribute('aria-expanded', String(open));
    if (open) menu.setAttribute('data-nav-menu-open', '');
    else menu.removeAttribute('data-nav-menu-open');
  };
  const toggle = () => setOpen(!button.classList.contains('w--open'));

  button.addEventListener('click', toggle);
  button.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggle();
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setOpen(false);
  });
  document.addEventListener('click', (e) => {
    if (!nav.contains(e.target as Node)) setOpen(false);
  });
  window.addEventListener('resize', () => {
    if (isDesktopNav()) setOpen(false);
  });
}

/* Menu déroulant « Nos services » ---------------------------------------- */
function initDropdowns() {
  document.querySelectorAll<HTMLElement>('.w-dropdown').forEach((dropdown) => {
    const toggleEl = dropdown.querySelector<HTMLElement>('.w-dropdown-toggle');
    const list = dropdown.querySelector<HTMLElement>('.w-dropdown-list');
    if (!toggleEl || !list) return;
    const hoverDelay = Number(dropdown.dataset.delay ?? 300);
    let closeTimer: number | undefined;

    toggleEl.setAttribute('role', 'button');
    toggleEl.setAttribute('tabindex', '0');
    toggleEl.setAttribute('aria-haspopup', 'menu');
    toggleEl.setAttribute('aria-expanded', 'false');

    const setOpen = (open: boolean) => {
      window.clearTimeout(closeTimer);
      dropdown.classList.toggle('is-open', open);
      dropdown.style.zIndex = open ? '901' : '';
      toggleEl.classList.toggle('w--open', open);
      list.classList.toggle('w--open', open);
      toggleEl.setAttribute('aria-expanded', String(open));
    };

    toggleEl.addEventListener('click', () => setOpen(!list.classList.contains('w--open')));
    toggleEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setOpen(!list.classList.contains('w--open'));
      }
    });

    if (dropdown.dataset.hover === 'true') {
      dropdown.addEventListener('mouseenter', () => isDesktopNav() && setOpen(true));
      dropdown.addEventListener('mouseleave', () => {
        if (!isDesktopNav()) return;
        closeTimer = window.setTimeout(() => setOpen(false), hoverDelay);
      });
    }
    dropdown.addEventListener('focusout', (e) => {
      if (!dropdown.contains(e.relatedTarget as Node)) setOpen(false);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') setOpen(false);
    });
    document.addEventListener('click', (e) => {
      if (!dropdown.contains(e.target as Node)) setOpen(false);
    });
  });
}

/* Carrousel (fondu, lecture automatique, flèches, points) ---------------- */
function initSliders() {
  document.querySelectorAll<HTMLElement>('.w-slider').forEach((slider) => {
    const mask = slider.querySelector<HTMLElement>('.w-slider-mask');
    const slides = Array.from(mask?.querySelectorAll<HTMLElement>(':scope > .w-slide') ?? []);
    if (!mask || slides.length < 2) return;
    const prev = slider.querySelector<HTMLElement>('.w-slider-arrow-left');
    const next = slider.querySelector<HTMLElement>('.w-slider-arrow-right');
    const navEl = slider.querySelector<HTMLElement>('.w-slider-nav');
    const delay = Number(slider.dataset.delay ?? 3000);
    const autoplay = slider.dataset.autoplay === 'true' && !reducedMotion;
    let index = 0;
    let timer: number | undefined;
    let paused = false;

    mask.id ||= 'carrousel-accueil';
    slider.setAttribute('role', 'region');
    slider.setAttribute('aria-roledescription', 'carrousel');
    slider.setAttribute('aria-label', 'Nos catégories de voitures en vente');

    // Toutes les diapositives superposées au même endroit, en fondu.
    slides.forEach((slide, i) => {
      slide.style.transform = `translateX(${-100 * i}%)`;
      slide.setAttribute('role', 'group');
      slide.setAttribute('aria-roledescription', 'diapositive');
      slide.setAttribute('aria-label', `${i + 1} sur ${slides.length}`);
    });

    const dots = slides.map((_, i) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'w-slider-dot';
      dot.setAttribute('aria-label', `Afficher la diapositive ${i + 1}`);
      if (navEl?.classList.contains('w-num')) dot.textContent = String(i + 1);
      dot.addEventListener('click', () => go(i, true));
      navEl?.appendChild(dot);
      return dot;
    });

    const show = (i: number) => {
      index = (i + slides.length) % slides.length;
      slides.forEach((slide, n) => {
        const active = n === index;
        slide.classList.toggle('is-active', active);
        slide.setAttribute('aria-hidden', String(!active));
        slide.inert = !active;
      });
      dots.forEach((dot, n) => {
        dot.classList.toggle('w-active', n === index);
        dot.setAttribute('aria-current', n === index ? 'true' : 'false');
      });
    };
    const schedule = () => {
      window.clearTimeout(timer);
      if (autoplay && !paused) timer = window.setTimeout(() => go(index + 1), delay);
    };
    function go(i: number, user = false) {
      show(i);
      if (user) paused = false;
      schedule();
    }

    for (const [el, step, label] of [[prev, -1, 'Diapositive précédente'], [next, 1, 'Diapositive suivante']] as const) {
      if (!el) continue;
      el.setAttribute('role', 'button');
      el.setAttribute('tabindex', '0');
      el.setAttribute('aria-label', label);
      el.setAttribute('aria-controls', mask.id);
      el.addEventListener('click', () => go(index + step, true));
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          go(index + step, true);
        }
      });
    }

    // Balayage tactile.
    let startX = 0;
    slider.addEventListener('touchstart', (e) => (startX = e.touches[0].clientX), { passive: true });
    slider.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1), true);
    });

    // Pause au survol et au focus, comme Webflow.
    const pause = (p: boolean) => {
      paused = p;
      if (p) window.clearTimeout(timer);
      else schedule();
    };
    slider.addEventListener('mouseenter', () => pause(true));
    slider.addEventListener('mouseleave', () => pause(false));
    slider.addEventListener('focusin', () => pause(true));
    slider.addEventListener('focusout', () => pause(false));

    slider.setAttribute('data-ready', '');
    show(0);
    schedule();
  });
}

/* Titre d'en-tête qui descend au défilement (pages services) -------------- */
function initScrollMovement() {
  if (reducedMotion) return;
  const items = Array.from(document.querySelectorAll<HTMLElement>('.top-content'));
  if (!items.length) return;
  let ticking = false;
  const update = () => {
    ticking = false;
    for (const el of items) {
      const section = el.parentElement ?? el;
      const range = section.offsetTop + section.offsetHeight;
      const progress = Math.min(Math.max(window.scrollY / range, 0), 1);
      // Images clés Webflow : 0 % à 5 % de progression, 50 % à 50 %.
      const t = Math.min(Math.max((progress - 0.05) / 0.45, 0), 1);
      el.style.transform = `translate3d(0, ${t * 50}%, 0)`;
    }
  };
  window.addEventListener('scroll', () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  }, { passive: true });
  update();
}

/* Animations Lottie (chargées seulement si la page en contient) ----------- */
async function initLottie() {
  const els = Array.from(document.querySelectorAll<HTMLElement>('[data-animation-type="lottie"][data-src]'));
  if (!els.length) return;
  const { default: lottie } = await import('lottie-web/build/player/lottie_light');
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const el = entry.target as HTMLElement;
      observer.unobserve(el);
      const anim = lottie.loadAnimation({
        container: el,
        renderer: 'svg',
        loop: el.dataset.loop === '1',
        autoplay: el.dataset.autoplay === '1' && !reducedMotion,
        path: el.dataset.src,
      });
      if (reducedMotion) anim.addEventListener('DOMLoaded', () => anim.goToAndStop(0, true));
    }
  }, { rootMargin: '200px' });
  els.forEach((el) => observer.observe(el));
}

/* Formulaires ------------------------------------------------------------ */
function initForms() {
  const endpoint = import.meta.env.PUBLIC_FORM_ENDPOINT as string | undefined;
  document.querySelectorAll<HTMLElement>('.w-form').forEach((wrapper) => {
    const form = wrapper.querySelector('form');
    const submit = form?.querySelector<HTMLInputElement>('input[type="submit"]');
    if (!form) return;
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      wrapper.classList.remove('is-done', 'is-failed');
      if (!endpoint) {
        console.error('PUBLIC_FORM_ENDPOINT non configuré : le formulaire ne peut pas être envoyé.');
        wrapper.classList.add('is-failed');
        return;
      }
      const label = submit?.value;
      if (submit) {
        submit.disabled = true;
        submit.value = submit.dataset.wait ?? label ?? '';
      }
      try {
        const data = Object.fromEntries(new FormData(form).entries());
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ formulaire: form.dataset.name ?? form.name, page: location.pathname, ...data }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        wrapper.classList.add('is-done');
        form.reset();
      } catch (err) {
        console.error('Envoi du formulaire impossible :', err);
        wrapper.classList.add('is-failed');
      } finally {
        if (submit) {
          submit.disabled = false;
          submit.value = label ?? '';
        }
      }
    });
  });
}

initNav();
initDropdowns();
initSliders();
initScrollMovement();
initForms();
initLottie().catch((err) => console.error('Animation Lottie :', err));
