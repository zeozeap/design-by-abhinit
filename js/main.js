/**
 * Design With Abhinit — Optimized Interactions
 */

(function () {
  'use strict';

  /* Cache selectors */
  const qs  = (s, c = document) => c.querySelector(s);
  const qsa = (s, c = document) => Array.from(c.querySelectorAll(s));

  /* ---- Hero Reveal ---- */
  function initHeroReveal() {
    qsa('.reveal-word').forEach(w => {
      setTimeout(() => w.classList.add('revealed'), 300 + (+w.dataset.delay) * 150);
    });
    qsa('.reveal-item').forEach(el => {
      setTimeout(() => el.classList.add('revealed'), 500 + (+el.dataset.delay) * 120);
    });
  }

  /* ---- Navbar ---- */
  function initNavbar() {
    const navbar = qs('#navbar');
    const toggle = qs('#navToggle');
    if (!navbar) return;

    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          navbar.classList.toggle('scrolled', window.scrollY > 50);
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    toggle?.addEventListener('click', () => navbar.classList.toggle('menu-open'));
    qsa('.nav-links a').forEach(a => a.addEventListener('click', () => navbar.classList.remove('menu-open')));
  }

  /* ---- Scroll Reveal ---- */
  function initScrollReveal() {
    const selectors = [
      '.section-header', '.about-card', '.service-item', '.contact-wrapper',
      '.glass-card', '.play-card', '.carousel-item'
    ];
    const targets = qsa(selectors.join(','));
    targets.forEach(el => el.classList.add('fade-up'));

    function reveal(el) {
      if (!el || el.classList.contains('visible')) return;
      el.classList.add('visible');
    }

    function checkAll() {
      const vh = window.innerHeight;
      const triggerLine = vh * 0.85;
      targets.forEach(el => {
        const rect = el.getBoundingClientRect();
        if (rect.top < triggerLine && rect.bottom > 0) {
          reveal(el);
        }
      });
    }

    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          reveal(e.target);
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.0, rootMargin: '0px 0px -80px 0px' });

    targets.forEach((el, i) => {
      el.style.transitionDelay = `${i % 8 * 0.08}s`;
      io.observe(el);
    });

    let ticking = false;
    window.addEventListener('scroll', () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          checkAll();
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        checkAll();
      });
    });
  }

  /* ---- Card Deck ---- */
  function initCardDeck() {
    const deck = qs('#cardDeck');
    if (!deck) return;

    const cards = qsa('.play-card', deck);
    const spreads = [
      { x: -120, r: -6 },
      { x: -60,  r: -3 },
      { x: 0,    r: 0 },
      { x: 60,   r: 3 },
      { x: 120,  r: 6 },
      { x: 180,  r: 9 }
    ];

    let active = 2;
    let mobile = window.innerWidth < 900;

    /* Initial stack via CSS custom properties for smoothness */
    function stack(focus, animate) {
      if (mobile) return;
      cards.forEach((card, i) => {
        const s = spreads[i];
        const f = spreads[focus];
        const dist = Math.abs(i - focus);
        const lift = i === focus ? -24 : 6 + dist * 3;
        const scale = i === focus ? 1.04 : 0.97 - dist * 0.015;
        const op = dist > 3 ? '0.65' : '1';

        card.style.zIndex = i === focus ? 20 : 10 - dist;
        card.style.opacity = op;
        card.style.transform = `rotate(${s.r - f.r}deg) translateX(${s.x - f.x}px) translateY(${lift}px) scale(${scale})`;
      });
    }

    function zipTo(idx) {
      active = idx;
      stack(idx, true);
    }

    function flip(index) {
      cards.forEach((c, i) => {
        if (i === index) {
          c.classList.toggle('is-focused');
          if (mobile) {
            c.querySelector('.play-card-inner').style.transform = c.classList.contains('is-focused')
              ? 'rotateY(180deg)' : '';
          }
        } else {
          c.classList.remove('is-focused');
          if (mobile) {
            c.querySelector('.play-card-inner').style.transform = '';
          }
        }
      });
    }

    cards.forEach((card, i) => {
      card.addEventListener('mouseenter', () => { if (!mobile) zipTo(i); });
      card.addEventListener('click', () => flip(i));
      card.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(i); }
      });
    });

    deck.addEventListener('mouseleave', () => { if (!mobile) stack(active); });

    /* Entrance */
    new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) deck.classList.add('in-view'); });
    }, { threshold: 0.2 }).observe(deck);

    /* Resize */
    const mql = window.matchMedia('(max-width: 900px)');
    const onMQ = e => { mobile = e.matches; if (!mobile) stack(active); };
    mql.addEventListener('change', onMQ);

    stack(active);
  }

  /* ---- Carousel ---- */
  function initCarousel() {
    const track = qs('#carouselTrack');
    const prev = qs('#carouselPrev');
    const next = qs('#carouselNext');
    if (!track) return;

    const items = qsa('.carousel-item', track);
    const gap = 16;
    const itemW = () => items[0].offsetWidth + gap;
    let idx = 0;
    let dragging = false;
    let startX = 0;
    let tx = 0;
    let raf;
    const wrapper = track.parentElement;

    function posX(e) { return e.touches ? e.touches[0].clientX : e.pageX; }

    function setPos(animate) {
      tx = -idx * itemW();
      track.style.transition = animate ? 'transform 0.4s var(--ease-out)' : 'none';
      track.style.transform = `translate3d(${tx}px,0,0)`;
    }

    function onStart(e) {
      dragging = true;
      startX = posX(e);
      track.style.transition = 'none';
      raf = requestAnimationFrame(() => { track.style.transform = `translate3d(${tx}px,0,0)`; });
    }

    function onMove(e) {
      if (!dragging) return;
      tx = -idx * itemW() + (posX(e) - startX);
      track.style.transform = `translate3d(${tx}px,0,0)`;
    }

    function onEnd() {
      dragging = false;
      cancelAnimationFrame(raf);
      const moved = tx + idx * itemW();
      if (moved < -itemW() * 0.18 && idx < items.length - 1) idx++;
      else if (moved > itemW() * 0.18 && idx > 0) idx--;
      idx = Math.max(0, Math.min(items.length - 1, idx));
      setPos(true);
    }

    prev?.addEventListener('click', () => { idx = Math.max(0, idx - 1); setPos(true); });
    next?.addEventListener('click', () => {
      const max = Math.max(0, items.length - Math.floor(wrapper.offsetWidth / itemW()));
      idx = Math.min(max, idx + 1);
      setPos(true);
    });

    track.addEventListener('mousedown', onStart);
    track.addEventListener('touchstart', onStart, { passive: true });
    track.addEventListener('mousemove', onMove);
    track.addEventListener('touchmove', onMove, { passive: true });
    track.addEventListener('mouseup', onEnd);
    track.addEventListener('mouseleave', () => { if (dragging) onEnd(); });
    track.addEventListener('touchend', onEnd);

    let resizeR;
    window.addEventListener('resize', () => {
      cancelAnimationFrame(resizeR);
      resizeR = requestAnimationFrame(() => setPos(false));
    });

    setPos(false);
  }

  /* ---- Image Swap ---- */
  function initCardSwap() {
    qsa('.play-card-swap').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        const card = btn.closest('.play-card');
        const img = qs('.play-card-front img', card);
        if (!img) return;

        const pool = JSON.parse(img.dataset.images || '[]');
        if (!pool.length) return;

        const cur = img.src.split('/').pop();
        const ci = pool.findIndex(p => p.split('/').pop() === cur);
        const ni = (ci + 1) % pool.length;

        img.style.transition = 'opacity 0.15s ease';
        img.style.opacity = '0';
        setTimeout(() => {
          img.src = pool[ni];
          img.onload = img.onerror = () => { img.style.transition = 'opacity 0.3s ease'; img.style.opacity = '1'; };
          if (img.complete) { img.style.transition = 'opacity 0.3s ease'; img.style.opacity = '1'; }
        }, 150);
      });
    });
  }

  /* ---- Smooth Anchors ---- */
  function initSmoothAnchors() {
    qsa('a[href^="#"]').forEach(a => {
      a.addEventListener('click', e => {
        const id = a.getAttribute('href');
        if (id === '#') return;
        const el = qs(id);
        if (!el) return;
        e.preventDefault();
        window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 80, behavior: 'smooth' });
      });
    });
  }

  /* ---- Init ---- */
  document.addEventListener('DOMContentLoaded', () => {
    initHeroReveal();
    initNavbar();
    initScrollReveal();
    initCardDeck();
    initCardSwap();
    initCarousel();
    initSmoothAnchors();
  });
})();
