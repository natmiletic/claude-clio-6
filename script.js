/* =======================================================
   CLIO WEBSITES — Desert Mono (Preset F)
   script.js — All interactions, animations, and logic
   ======================================================= */

document.addEventListener('DOMContentLoaded', () => {

  // === NAVBAR LOGIC ===
  initNavbar();

  // === MOBILE MENU ===
  initMobileMenu();

  // === FEATURE CARDS (lazy via IntersectionObserver) ===
  initPulseMonitor();
  initPipeline();

  // === GSAP GUARD CHECK ===
  // Waits for deferred scripts to execute, then initializes
  // All animated elements have visible CSS defaults — GSAP only overrides FROM states
  waitForGSAP();

});


/* =====================================================
   NAVBAR
   ===================================================== */
function initNavbar() {
  const navbar    = document.getElementById('navbar');
  const navInner  = navbar.querySelector('.navbar-inner');
  const logo      = navbar.querySelector('.navbar-logo');
  const navLinks  = navbar.querySelectorAll('.nav-link');
  const hero      = document.getElementById('hero');

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        const scrolled = !entry.isIntersecting;
        navInner.classList.toggle('scrolled', scrolled);
        logo.classList.toggle('scrolled', scrolled);
        navbar.classList.toggle('scrolled', scrolled);
        navLinks.forEach(link => link.classList.toggle('scrolled', scrolled));
      });
    },
    { threshold: 0.08 }
  );

  observer.observe(hero);
}


/* =====================================================
   MOBILE MENU
   ===================================================== */
function initMobileMenu() {
  const hamburger  = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobile-menu');
  const closeBtn   = document.getElementById('close-menu');
  const closeLinks = mobileMenu.querySelectorAll('[data-close-menu]');

  function openMenu() {
    mobileMenu.classList.add('open');
    hamburger.classList.add('is-open');
    hamburger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    mobileMenu.classList.remove('open');
    hamburger.classList.remove('is-open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  hamburger.addEventListener('click', openMenu);
  closeBtn.addEventListener('click', closeMenu);
  closeLinks.forEach(link => link.addEventListener('click', closeMenu));

  // Close on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileMenu.classList.contains('open')) {
      closeMenu();
    }
  });
}


/* =====================================================
   GSAP INIT — waits for deferred scripts
   ===================================================== */
function waitForGSAP() {
  // GSAP scripts are deferred. Poll briefly for availability.
  let attempts = 0;
  const maxAttempts = 40; // 4 seconds max

  function check() {
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
      gsap.registerPlugin(ScrollTrigger);
      initGSAPAnimations();
    } else if (attempts < maxAttempts) {
      attempts++;
      setTimeout(check, 100);
    }
    // If GSAP never loads, the page remains fully readable
    // thanks to CSS visible defaults on all animated elements.
  }

  check();
}


/* =====================================================
   GSAP ANIMATIONS
   ===================================================== */
function initGSAPAnimations() {

  // ---------------------------------------------------
  // HERO — staggered fade-up
  // ---------------------------------------------------
  const heroEls = document.querySelectorAll('[data-hero-animate]');
  gsap.set(heroEls, { opacity: 0, y: 44 });
  gsap.to(heroEls, {
    opacity: 1,
    y: 0,
    duration: 1.1,
    stagger: 0.13,
    ease: 'power3.out',
    delay: 0.25,
  });


  // ---------------------------------------------------
  // FEATURES — cards fade-up on scroll
  // ---------------------------------------------------
  const featureCards = document.querySelectorAll('.feature-card');
  gsap.from(featureCards, {
    opacity: 0,
    y: 54,
    duration: 0.9,
    stagger: 0.15,
    ease: 'power3.out',
    scrollTrigger: {
      trigger: '#features',
      start: 'top 72%',
    },
  });


  // ---------------------------------------------------
  // METRIC TICKER — count up on scroll (Card 1)
  // ---------------------------------------------------
  const metricNumbers = document.querySelectorAll('.metric-number');
  metricNumbers.forEach(el => {
    const target = parseInt(el.getAttribute('data-target'), 10);
    const suffix = el.getAttribute('data-suffix') || '';
    const obj = { value: 0 };

    ScrollTrigger.create({
      trigger: '#card-metrics',
      start: 'top 72%',
      once: true,
      onEnter: () => {
        gsap.to(obj, {
          value: target,
          duration: 2.2,
          ease: 'power2.out',
          snap: { value: 1 },
          onUpdate: () => {
            el.textContent = Math.round(obj.value) + suffix;
          },
          onComplete: () => {
            el.classList.add('metric-glow');
          },
        });
      },
    });
  });


  // ---------------------------------------------------
  // PHILOSOPHY — parallax + word-by-word reveal
  // ---------------------------------------------------
  const philBg = document.querySelector('.philosophy-bg');

  if (philBg) {
    ScrollTrigger.matchMedia({
      '(min-width: 768px)': function () {
        gsap.to(philBg, {
          y: 70,
          ease: 'none',
          scrollTrigger: {
            trigger: '#philosophy',
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        });
      },
    });
  }

  // Word-split: line 1
  const line1 = document.querySelector('.philosophy-line-1');
  if (line1) {
    const originalHtml = line1.textContent;
    const words = originalHtml.split(/(\s+)/);
    line1.innerHTML = words.map(part =>
      part.trim()
        ? `<span class="word" style="display:inline-block;">${part}</span>`
        : part
    ).join('');

    const wordSpans = line1.querySelectorAll('.word');
    gsap.set(wordSpans, { opacity: 0, y: 18 });
    gsap.to(wordSpans, {
      opacity: 1,
      y: 0,
      duration: 0.55,
      stagger: 0.04,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: '#philosophy',
        start: 'top 68%',
      },
    });
  }

  // Line 2 — animate as block (contains em tag)
  const line2 = document.querySelector('.philosophy-line-2');
  if (line2) {
    gsap.set(line2, { opacity: 0, y: 36 });
    gsap.to(line2, {
      opacity: 1,
      y: 0,
      duration: 1.0,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: '#philosophy',
        start: 'top 55%',
      },
    });
  }


  // ---------------------------------------------------
  // PROTOCOL — Sticky stacking (desktop only)
  // ---------------------------------------------------
  const isMobile = window.innerWidth < 1024;

  if (!isMobile) {
    const cards = document.querySelectorAll('.protocol-card');

    cards.forEach((card, i) => {
      // Pin each card (except we let the last one flow)
      if (i < cards.length - 1) {
        ScrollTrigger.create({
          trigger: card,
          start: 'top top',
          pin: true,
          pinSpacing: false,
        });
      }

      // Scale + blur the card beneath as the next one scrolls over
      if (i < cards.length - 1) {
        gsap.to(card, {
          scale: 0.92,
          filter: 'blur(6px)',
          opacity: 0.45,
          ease: 'none',
          scrollTrigger: {
            trigger: cards[i + 1],
            start: 'top 85%',
            end: 'top top',
            scrub: 0.6,
          },
        });
      }
    });
  }


  // ---------------------------------------------------
  // PRICING — cards fade-up
  // ---------------------------------------------------
  const pricingCards = document.querySelectorAll('.pricing-card');
  gsap.from(pricingCards, {
    opacity: 0,
    y: 44,
    duration: 0.8,
    stagger: 0.13,
    ease: 'power3.out',
    scrollTrigger: {
      trigger: '#pricing',
      start: 'top 72%',
    },
  });
}


/* =====================================================
   PULSE MONITOR (Feature Card 2)
   Lazy-init via IntersectionObserver.
   Pauses when card is off-screen.
   ===================================================== */
function initPulseMonitor() {
  const card = document.getElementById('card-pulse');
  if (!card) return;

  const metrics = [
    { speed: '99', seo: '100', load: '0.8s' },
    { speed: '97', seo: '100', load: '0.9s' },
    { speed: '100', seo: '99',  load: '0.7s' },
    { speed: '98', seo: '100', load: '0.8s' },
  ];
  let idx = 0;
  let intervalId = null;

  const speedEl = document.getElementById('pm-speed');
  const seoEl   = document.getElementById('pm-seo');
  const loadEl  = document.getElementById('pm-load');

  function startPulse() {
    if (intervalId) return;
    intervalId = setInterval(() => {
      idx = (idx + 1) % metrics.length;
      const m = metrics[idx];
      if (speedEl) speedEl.textContent = m.speed;
      if (seoEl)   seoEl.textContent   = m.seo;
      if (loadEl)  loadEl.textContent  = m.load;
    }, 2800);
  }

  function stopPulse() {
    clearInterval(intervalId);
    intervalId = null;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) startPulse();
        else stopPulse();
      });
    },
    { threshold: 0.1 }
  );

  observer.observe(card);
}


/* =====================================================
   PROGRESS PIPELINE (Feature Card 3)
   Lazy-init via IntersectionObserver.
   Pauses when card is off-screen.
   ===================================================== */
function initPipeline() {
  const card = document.getElementById('card-pipeline');
  if (!card) return;

  const nodes      = card.querySelectorAll('.pipeline-node');
  const labels     = card.querySelectorAll('.pipeline-label');
  const fillEl     = document.getElementById('pipeline-fill');
  const stagesWrap = document.getElementById('pipeline-stages');
  const totalNodes = nodes.length;

  let currentStep = -1;
  let intervalId  = null;

  function getTrackHeight() {
    if (!stagesWrap) return 100;
    return stagesWrap.offsetHeight - 40; // subtract top/bottom offsets
  }

  function activateStep(i) {
    nodes.forEach((node, idx) => {
      const isActive = idx <= i;
      node.classList.toggle('active', isActive);
      if (labels[idx]) labels[idx].classList.toggle('active', isActive);
    });

    if (fillEl) {
      const trackH = getTrackHeight();
      const fillH = i < 0 ? 0 : (i / (totalNodes - 1)) * trackH;
      fillEl.style.height = Math.round(fillH) + 'px';
    }
  }

  function startPipeline() {
    if (intervalId) return;
    activateStep(0);
    currentStep = 0;

    intervalId = setInterval(() => {
      currentStep++;

      if (currentStep >= totalNodes) {
        // Reset with a brief pause
        activateStep(-1);
        currentStep = -1;

        setTimeout(() => {
          if (intervalId) { // still active (not paused)
            currentStep = 0;
            activateStep(0);
          }
        }, 700);
      } else {
        activateStep(currentStep);
      }
    }, 900);
  }

  function stopPipeline() {
    clearInterval(intervalId);
    intervalId = null;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) startPipeline();
        else stopPipeline();
      });
    },
    { threshold: 0.1 }
  );

  observer.observe(card);
}
