/* ============================================
   APEX MOTORS — script.js
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {

  // ── CUSTOM CURSOR ──────────────────────────────
  const cursor         = document.getElementById('cursor');
  const cursorFollower = document.getElementById('cursorFollower');

  let mouseX = 0, mouseY = 0;
  let followerX = 0, followerY = 0;

  document.addEventListener('mousemove', e => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    cursor.style.left = mouseX + 'px';
    cursor.style.top  = mouseY + 'px';
  });

  function animateFollower() {
    followerX += (mouseX - followerX) * 0.1;
    followerY += (mouseY - followerY) * 0.1;
    cursorFollower.style.left = followerX + 'px';
    cursorFollower.style.top  = followerY + 'px';
    requestAnimationFrame(animateFollower);
  }
  animateFollower();

  // Hover states for interactive elements
  const hoverTargets = document.querySelectorAll(
    'a, button, .car-card, .slide-dot, .filter-btn, .strip-item, .spec-row'
  );
  hoverTargets.forEach(el => {
    el.addEventListener('mouseenter', () => {
      cursor.classList.add('hovered');
      cursorFollower.classList.add('hovered');
    });
    el.addEventListener('mouseleave', () => {
      cursor.classList.remove('hovered');
      cursorFollower.classList.remove('hovered');
    });
  });


  // ── NAVBAR ────────────────────────────────────
  const navbar = document.getElementById('navbar');

  const stops = [...navbar.querySelectorAll('.nav-links a')].map(link => ({
    link, section: document.querySelector(link.hash)
  }));
  let activeStop;
  let scheduled = false;
  function updateDrive() {
    scheduled = false;
    const distance = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    const progress = Math.min(1, Math.max(0, scrollY / distance));
    const current = stops.filter(stop => stop.section.getBoundingClientRect().top <= innerHeight * .35).pop();
    navbar.style.setProperty('--journey', progress);
    navbar.classList.toggle('scrolled', scrollY > 60);
    if (current !== activeStop) {
      activeStop?.link.removeAttribute('aria-current');
      current?.link.setAttribute('aria-current', 'location');
      activeStop = current;
    }
  }
  function scheduleDrive() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(updateDrive);
  }
  window.addEventListener('scroll', scheduleDrive, { passive: true });
  window.addEventListener('resize', scheduleDrive);
  new ResizeObserver(scheduleDrive).observe(document.body);
  updateDrive();


  // ── MOBILE MENU ───────────────────────────────
  const hamburger  = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');
  const mobLinks   = document.querySelectorAll('.mob-link');

  hamburger.addEventListener('click', () => {
    const open = hamburger.classList.toggle('open');
    mobileMenu.classList.toggle('open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  });

  mobLinks.forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('open');
      mobileMenu.classList.remove('open');
      document.body.style.overflow = '';
    });
  });


  // ── HERO CAROUSEL ─────────────────────────────
  const heroImages = document.querySelectorAll('.hero-img');
  const slideDots  = document.querySelectorAll('.slide-dot');
  const heroTag    = document.getElementById('heroTag');
  const heroTitle  = document.getElementById('heroTitle');
  const heroSub    = document.getElementById('heroSub');

  const slides = [
    {
      tag:   'CONCEPT / ELECTRIC',
      title: '<span class="hero-line">TERZO</span><span class="hero-line">MILLENNIO</span>',
      sub:   'The future of Lamborghini — a vision beyond combustion'
    },
    {
      tag:   '2025 / HYBRID SUPERCAR',
      title: '<span class="hero-line">296</span><span class="hero-line">SPECIALE</span>',
      sub:   'Ferrari\'s most focused track-inspired hybrid — 880 hp of Italian passion'
    },
    {
      tag:   'LIMITED / GRAND TOURER',
      title: '<span class="hero-line">BRABUS</span><span class="hero-line">900</span>',
      sub:   'The most powerful grand tourer ever built — 900 hp of relentless authority'
    }
  ];

  let currentSlide = 0;
  let carouselTimer;

  function goToSlide(index) {
    // Images
    heroImages[currentSlide].classList.remove('active');
    slideDots[currentSlide].classList.remove('active');

    currentSlide = index;

    heroImages[currentSlide].classList.add('active');
    slideDots[currentSlide].classList.add('active');

    // Animate content out
    heroTag.style.opacity   = '0';
    heroTitle.style.opacity = '0';
    heroSub.style.opacity   = '0';

    setTimeout(() => {
      heroTag.textContent   = slides[currentSlide].tag;
      heroTitle.innerHTML   = slides[currentSlide].title;
      heroSub.textContent   = slides[currentSlide].sub;

      heroTag.style.transition   = 'opacity .6s ease';
      heroTitle.style.transition = 'opacity .6s ease';
      heroSub.style.transition   = 'opacity .6s ease';

      heroTag.style.opacity   = '1';
      heroTitle.style.opacity = '1';
      heroSub.style.opacity   = '1';
    }, 300);
  }

  function nextSlide() {
    goToSlide((currentSlide + 1) % slides.length);
  }

  function startCarousel() {
    carouselTimer = setInterval(nextSlide, 5000);
  }

  slideDots.forEach(dot => {
    dot.addEventListener('click', () => {
      const idx = parseInt(dot.dataset.slide);
      clearInterval(carouselTimer);
      goToSlide(idx);
      startCarousel();
    });
  });

  startCarousel();


  // ── FLEET FILTER ──────────────────────────────
  const filterBtns = document.querySelectorAll('.filter-btn');
  const carCards   = document.querySelectorAll('.car-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.dataset.filter;

      carCards.forEach(card => {
        const match = filter === 'all' || card.dataset.category === filter;
        if (match) {
          card.classList.remove('hidden');
          // re-trigger animation
          card.classList.remove('visible');
          void card.offsetWidth; // reflow
          card.classList.add('visible');
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });


  // ── SCROLL REVEAL (AOS-lite) ───────────────────
  function revealOnScroll() {
    const threshold = window.innerHeight * 0.88;

    // General [data-aos] elements
    document.querySelectorAll('[data-aos]').forEach(el => {
      if (el.getBoundingClientRect().top < threshold) {
        el.classList.add('visible');
      }
    });

    // Car cards (staggered)
    document.querySelectorAll('.car-card:not(.hidden)').forEach((card, i) => {
      if (card.getBoundingClientRect().top < threshold) {
        setTimeout(() => card.classList.add('visible'), i * 80);
      }
    });

    // Spec rows (staggered)
    document.querySelectorAll('.spec-row').forEach((row, i) => {
      if (row.getBoundingClientRect().top < threshold) {
        setTimeout(() => row.classList.add('visible'), i * 60);
      }
    });
  }

  window.addEventListener('scroll', revealOnScroll, { passive: true });
  revealOnScroll(); // run on load


  // ── COUNTER ANIMATION ─────────────────────────
  const statsSection = document.querySelector('.hero-stats');
  let counted = false;

  function countUp(el, target, duration, suffix = '') {
    const start = performance.now();
    const isFloat = target % 1 !== 0;

    function update(now) {
      const progress = Math.min((now - start) / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      const value = ease * target;
      el.textContent = (isFloat ? value.toFixed(1) : Math.round(value)) + suffix;
      if (progress < 1) requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
  }

  const statObserver = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting && !counted) {
      counted = true;
      // These are display numbers; they animate but are visual only
      const nums = document.querySelectorAll('.hstat-n');
      // We just do a short flash effect on load so numbers are always correct
    }
  }, { threshold: 0.5 });

  if (statsSection) statObserver.observe(statsSection);


  // ── FORM SUBMISSION ───────────────────────────
  const contactForm  = document.getElementById('contactForm');
  const formSuccess  = document.getElementById('formSuccess');

  if (contactForm) {
    contactForm.addEventListener('submit', e => {
      e.preventDefault();

      const btn = contactForm.querySelector('.form-submit');
      btn.textContent = 'Sending...';
      btn.style.opacity = '0.7';

      // Simulate async submission
      setTimeout(() => {
        contactForm.reset();
        btn.textContent = 'Send Enquiry';
        btn.style.opacity = '1';
        formSuccess.classList.add('show');

        setTimeout(() => formSuccess.classList.remove('show'), 5000);
      }, 1200);
    });
  }


  // ── SMOOTH ANCHOR SCROLL ──────────────────────
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      const target = document.querySelector(anchor.hash || '#hero');
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });


  // ── PARALLAX on hero ──────────────────────────
  window.addEventListener('scroll', () => {
    const scrolled = window.scrollY;
    const heroBg = document.querySelector('.hero-bg');
    if (heroBg && scrolled < window.innerHeight) {
      heroBg.style.transform = `translateY(${scrolled * 0.3}px)`;
    }
  }, { passive: true });


  // ── MARQUEE PAUSE ON HOVER ────────────────────
  const marqueeTrack = document.querySelector('.marquee-track');
  if (marqueeTrack) {
    marqueeTrack.addEventListener('mouseenter', () => {
      marqueeTrack.style.animationPlayState = 'paused';
    });
    marqueeTrack.addEventListener('mouseleave', () => {
      marqueeTrack.style.animationPlayState = 'running';
    });
  }


  // ── CARD TILT EFFECT ──────────────────────────
  document.querySelectorAll('.car-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const cx = rect.width / 2;
      const cy = rect.height / 2;
      const tiltX = ((y - cy) / cy) * 4;
      const tiltY = ((cx - x) / cx) * 4;
      card.style.transform = `perspective(800px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateY(-4px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });


  // ── FEATURED IMAGE HOVER SWAP ─────────────────
  const featuredImg = document.querySelector('.featured-img-wrap img');
  const featuredSmall = document.querySelector('.featured-img-small img');

  if (featuredImg && featuredSmall) {
    featuredSmall.addEventListener('click', () => {
      const tmp = featuredImg.src;
      featuredImg.src = featuredSmall.src;
      featuredSmall.src = tmp;
    });
    featuredSmall.style.cursor = 'pointer';
  }


  // ── KEYBOARD NAVIGATION for carousel ─────────
  document.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') {
      clearInterval(carouselTimer);
      nextSlide();
      startCarousel();
    } else if (e.key === 'ArrowLeft') {
      clearInterval(carouselTimer);
      goToSlide((currentSlide - 1 + slides.length) % slides.length);
      startCarousel();
    }
  });


  // ── PERFORMANCE: hide cursor on mobile ────────
  if ('ontouchstart' in window) {
    cursor.style.display = 'none';
    cursorFollower.style.display = 'none';
    document.body.style.cursor = 'auto';
    document.querySelectorAll('button, a').forEach(el => {
      el.style.cursor = 'pointer';
    });
  }

});
