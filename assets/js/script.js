/**
 * Portfólio Fisioterapia — Letícia Soares
 * Controle de carrossel, cards expansíveis, animações de scroll e navegação
 */

document.addEventListener('DOMContentLoaded', () => {
  initHeaderScroll();
  initMobileNav();
  initCarousel();
  initExpandableCards();
  initScrollAnimations();
  initScrollSpy();
  initImageFallbacks();
});

/* ==========================================================================
   1. SOMBRA E ESTADO DO CABEÇALHO AO ROLAR
   ========================================================================== */
function initHeaderScroll() {
  const header = document.querySelector('.header');
  if (!header) return;

  const handleScroll = () => {
    if (window.scrollY > 20) {
      header.classList.add('is-scrolled');
    } else {
      header.classList.remove('is-scrolled');
    }
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();
}

/* ==========================================================================
   2. MENU MOBILE (ABRIR / FECHAR / ACESSIBILIDADE)
   ========================================================================== */
function initMobileNav() {
  const navToggle = document.getElementById('nav-toggle');
  const navMenu = document.getElementById('nav-menu');
  if (!navToggle || !navMenu) return;

  const toggleIcon = navToggle.querySelector('i');
  const navLinks = navMenu.querySelectorAll('.nav__link');

  const closeMenu = () => {
    navMenu.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Abrir menu');
    if (toggleIcon) {
      toggleIcon.classList.replace('ph-x', 'ph-list');
    }
  };

  const openMenu = () => {
    navMenu.classList.add('is-open');
    navToggle.setAttribute('aria-expanded', 'true');
    navToggle.setAttribute('aria-label', 'Fechar menu');
    if (toggleIcon) {
      toggleIcon.classList.replace('ph-list', 'ph-x');
    }
  };

  navToggle.addEventListener('click', () => {
    const isOpen = navMenu.classList.contains('is-open');
    if (isOpen) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  navLinks.forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  document.addEventListener('click', (event) => {
    const clickedInsideNav = navMenu.contains(event.target);
    const clickedToggle = navToggle.contains(event.target);

    if (!clickedInsideNav && !clickedToggle && navMenu.classList.contains('is-open')) {
      closeMenu();
    }
  });
}

/* ==========================================================================
   3. CARROSSEL DE FORMAÇÃO, CURSOS E PROJETOS
   ========================================================================== */
function initCarousel() {
  const track = document.getElementById('academic-carousel');
  const prevBtn = document.getElementById('carousel-prev');
  const nextBtn = document.getElementById('carousel-next');

  if (!track || !prevBtn || !nextBtn) return;

  const getScrollStep = () => {
    const firstCard = track.querySelector('.academic-card');
    if (!firstCard) return 350;
    const gap = parseInt(window.getComputedStyle(track).gap, 10) || 24;
    return firstCard.offsetWidth + gap;
  };

  prevBtn.addEventListener('click', () => {
    track.scrollBy({
      left: -getScrollStep(),
      behavior: 'smooth',
    });
  });

  nextBtn.addEventListener('click', () => {
    track.scrollBy({
      left: getScrollStep(),
      behavior: 'smooth',
    });
  });
}

/* ==========================================================================
   4. CARDS EXPANSÍVEIS (CARROSSEL & VOLUNTARIADO EM ZIGUE-ZAGUE)
   ========================================================================== */
function initExpandableCards() {
  const expandableCards = document.querySelectorAll('[data-expandable]');
  if (!expandableCards.length) return;

  const setCardState = (card, expand) => {
    card.classList.toggle('is-expanded', expand);
    card.setAttribute('aria-expanded', String(expand));

    const triggerText = card.querySelector('.card-trigger__text');
    if (triggerText) {
      triggerText.textContent = expand ? 'Recolher detalhes' : 'Ver mais detalhes';
    }
  };

  const toggleCard = (card) => {
    const isCurrentlyExpanded = card.classList.contains('is-expanded');
    const parentGroup = card.parentElement;

    // Fecha outros cards abertos dentro da mesma seção (carrossel ou timeline)
    if (parentGroup) {
      const siblingCards = parentGroup.querySelectorAll('[data-expandable].is-expanded');
      siblingCards.forEach((sibling) => {
        if (sibling !== card) {
          setCardState(sibling, false);
        }
      });
    }

    const willExpand = !isCurrentlyExpanded;
    setCardState(card, willExpand);

    // Se for um card do carrossel sendo aberto, ajusta a rolagem para deixá-lo visível
    if (willExpand && card.classList.contains('academic-card')) {
      setTimeout(() => {
        card.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
          inline: 'center',
        });
      }, 220);
    }
  };

  expandableCards.forEach((card) => {
    card.addEventListener('click', (event) => {
      // Evita conflito caso exista algum link interno no futuro
      if (event.target.closest('a, button')) return;
      toggleCard(card);
    });

    card.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        toggleCard(card);
      }
    });
  });
}

/* ==========================================================================
   5. ANIMAÇÕES DE ENTRADA NO SCROLL (INTERSECTION OBSERVER)
   ========================================================================== */
function initScrollAnimations() {
  const animatedElements = document.querySelectorAll('[data-animate]');
  if (!animatedElements.length) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) {
    animatedElements.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observerOptions = {
    root: null,
    rootMargin: '0px 0px -10% 0px',
    threshold: 0.15,
  };

  const animationObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  animatedElements.forEach((el) => animationObserver.observe(el));
}

/* ==========================================================================
   6. SCROLL SPY (DESTACA O LINK ATIVO NO MENU CONFORME A SEÇÃO)
   ========================================================================== */
function initScrollSpy() {
  const sections = document.querySelectorAll('main section[id], footer[id]');
  const navLinks = document.querySelectorAll('.nav__link:not(.nav__link--cta)');
  if (!sections.length || !navLinks.length) return;

  const spyOptions = {
    root: null,
    rootMargin: '-35% 0px -55% 0px',
    threshold: 0,
  };

  const spyObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const currentId = entry.target.getAttribute('id');
        navLinks.forEach((link) => {
          link.classList.toggle(
            'is-active',
            link.getAttribute('href') === `#${currentId}`
          );
        });
      }
    });
  }, spyOptions);

  sections.forEach((section) => spyObserver.observe(section));
}

/* ==========================================================================
   7. FALLBACK VISUAL PARA IMAGENS EM TESTE (PALETA PASTEL)
   ========================================================================== */
function initImageFallbacks() {
  const images = document.querySelectorAll('img');

  images.forEach((img) => {
    const applyPlaceholder = () => {
      if (img.dataset.fallbackApplied) return;
      img.dataset.fallbackApplied = 'true';

      const label = img.getAttribute('alt') || 'Letícia Soares';
      const svgPlaceholder = `
        <svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600">
          <defs>
            <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#F4E7FB" />
              <stop offset="50%" stop-color="#E3AADD" />
              <stop offset="100%" stop-color="#C3C7F4" />
            </linearGradient>
          </defs>
          <rect width="600" height="600" fill="url(#grad)" />
          <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle"
                font-family="sans-serif" font-size="22" font-weight="600" fill="#1E2640" opacity="0.75">
            ${label.slice(0, 30)}
          </text>
        </svg>
      `.trim();

      img.src = `data:image/svg+xml;utf8,${encodeURIComponent(svgPlaceholder)}`;
    };

    img.addEventListener('error', applyPlaceholder);

    if (img.complete && img.naturalWidth === 0) {
      applyPlaceholder();
    }
  });
}