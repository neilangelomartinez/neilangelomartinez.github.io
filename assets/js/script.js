'use strict';

/* =====================================================================
   NEIL MARTINEZ — portfolio interactions
   Nothing OS ethos: motion is minimal and mechanical ("click, not swoosh").
   ===================================================================== */

const REDUCED_MOTION_QUERY = window.matchMedia('(prefers-reduced-motion: reduce)');
const prefersReducedMotion = () => REDUCED_MOTION_QUERY.matches;

/* ---------- Theme toggle (persisted + accessible state) ---------- */
(function theme() {
  const root = document.documentElement;
  const KEY = 'nm-theme';
  const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');

  let saved = null;
  try { saved = localStorage.getItem(KEY); } catch {}

  const syncButtons = (current) => {
    const isDark = current === 'dark';
    const label = isDark ? 'Switch to light theme' : 'Switch to dark theme';
    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(isDark));
      btn.setAttribute('aria-label', label);
      btn.setAttribute('title', label);
      btn.querySelectorAll('svg').forEach((svg) => {
        svg.setAttribute('aria-hidden', 'true');
        svg.setAttribute('focusable', 'false');
      });
    });
  };

  const applyTheme = (mode) => {
    const valid = mode === 'dark' ? 'dark' : 'light';
    root.setAttribute('data-theme', valid);
    syncButtons(valid);
  };

  applyTheme(saved || (darkQuery.matches ? 'dark' : 'light'));

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-theme-toggle]');
    if (!btn) return;
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    saved = next;
    applyTheme(next);
    try { localStorage.setItem(KEY, next); } catch {}
  });

  if (typeof darkQuery.addEventListener === 'function') {
    darkQuery.addEventListener('change', (e) => {
      if (!saved) applyTheme(e.matches ? 'dark' : 'light');
    });
  }
})();

/* ---------- Sticky nav state ---------- */
(function stickyNav() {
  const nav = document.querySelector('.nav');
  if (!nav) return;
  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 24);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
})();

/* ---------- Mobile nav (accessible expanded/controls + outside/resize close) ---------- */
(function mobileNav() {
  const nav = document.querySelector('.nav');
  const burger = document.querySelector('[data-burger]');
  const links = document.querySelector('.nav__links');
  if (!burger || !links) return;

  if (!links.id) links.id = 'primary-nav';
  if (!burger.hasAttribute('aria-controls')) {
    burger.setAttribute('aria-controls', links.id);
  }
  burger.querySelectorAll('svg').forEach((svg) => {
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
  });

  function toggle(open) {
    links.classList.toggle('open', open);
    if (nav) nav.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
  }

  toggle(false);

  burger.addEventListener('click', () => toggle(!links.classList.contains('open')));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && links.classList.contains('open')) {
      toggle(false);
      burger.focus();
    }
  });

  document.addEventListener('click', (e) => {
    if (!links.classList.contains('open')) return;
    if (nav && !nav.contains(e.target)) toggle(false);
  });

  links.addEventListener('click', (e) => {
    if (e.target.closest('a')) toggle(false);
  });

  const desktopQuery = window.matchMedia('(min-width: 721px)');
  if (typeof desktopQuery.addEventListener === 'function') {
    desktopQuery.addEventListener('change', (e) => {
      if (e.matches && links.classList.contains('open')) toggle(false);
    });
  }
})();

/* ---------- Reveal on scroll ---------- */
(function reveal() {
  const els = document.querySelectorAll('.reveal');
  if (!els.length) return;
  if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('in'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14, rootMargin: '0px 0px -8% 0px' });
  els.forEach((el) => io.observe(el));
})();

/* ---------- Count-up for KPI / stat numbers ----------
   Supports both real initial KPI values in HTML and legacy 0 placeholders.
   Respects prefers-reduced-motion and never resets real values to 0. */
(function countUp() {
  const nums = Array.from(document.querySelectorAll('[data-to]'));
  if (!nums.length) return;

  const format = (val, decimals) =>
    decimals > 0 ? val.toFixed(decimals) : Math.round(val).toLocaleString('en-US');

  const finalize = (el) => {
    const to = parseFloat(el.dataset.to);
    if (Number.isNaN(to)) return;
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    el.dataset.counted = '1';
    el.textContent = format(to, decimals);
  };

  if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
    nums.forEach(finalize);
    return;
  }

  const run = (el) => {
    if (el.dataset.counted) return;
    const to = parseFloat(el.dataset.to);
    if (Number.isNaN(to)) return;
    el.dataset.counted = '1';
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    const finalText = format(to, decimals);

    if (prefersReducedMotion()) {
      el.textContent = finalText;
      return;
    }

    const rawInitial = parseFloat((el.textContent || '').replace(/[^0-9.-]/g, ''));
    const hasRealInitial = !Number.isNaN(rawInitial) && Math.abs(rawInitial - to) < 1e-6 && to !== 0;
    const from = hasRealInitial ? to * 0.75 : 0;
    const dur = hasRealInitial ? 650 : 1100;
    const start = performance.now();

    const tick = (now) => {
      if (prefersReducedMotion()) {
        el.textContent = finalText;
        return;
      }
      const p = Math.min((now - start) / dur, 1);
      // easeOutExpo: decisive, then settles
      const eased = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
      el.textContent = format(from + (to - from) * eased, decimals);
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = finalText;
    };
    requestAnimationFrame(tick);
  };

  const inView = (el) => {
    const r = el.getBoundingClientRect();
    const vh = window.innerHeight || document.documentElement.clientHeight;
    return r.top < vh * 0.95 && r.bottom > 0;
  };
  nums.forEach((el) => { if (inView(el)) run(el); });

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        run(entry.target);
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  nums.forEach((el) => { if (!el.dataset.counted) io.observe(el); });
})();

/* ---------- Active nav link (order-independent across section reorders) ---------- */
(function activeNav() {
  const links = Array.from(document.querySelectorAll('.nav__links a'));
  if (!links.length || !('IntersectionObserver' in window)) return;

  const map = new Map();
  links.forEach((a) => {
    const id = a.getAttribute('href');
    if (id && id.charAt(0) === '#' && id.length > 1) {
      const sec = document.querySelector(id);
      if (sec) map.set(sec, a);
    }
  });
  if (!map.size) return;

  const visible = new Set();

  const setActive = (activeLink) => {
    links.forEach((l) => {
      const isCurrent = l === activeLink;
      l.classList.toggle('active', isCurrent);
      if (isCurrent) l.setAttribute('aria-current', 'location');
      else l.removeAttribute('aria-current');
    });
  };

  const pickBest = () => {
    if (window.scrollY < 80) {
      setActive(null);
      return;
    }
    if (!visible.size) return;
    const focusLine = window.innerHeight * 0.35;
    let bestSec = null;
    let bestDist = Infinity;
    visible.forEach((sec) => {
      const r = sec.getBoundingClientRect();
      const mid = r.top + r.height / 2;
      const dist = Math.abs(mid - focusLine);
      if (dist < bestDist) {
        bestDist = dist;
        bestSec = sec;
      }
    });
    if (bestSec) setActive(map.get(bestSec) || null);
  };

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) visible.add(entry.target);
      else visible.delete(entry.target);
    });
    pickBest();
  }, { rootMargin: '-30% 0px -50% 0px', threshold: 0 });

  map.forEach((_, sec) => io.observe(sec));
  window.addEventListener('scroll', () => {
    if (window.scrollY < 80) setActive(null);
  }, { passive: true });
})();

/* ---------- Sticky mobile CTA: hidden until past hero and over contact ---------- */
(function mobileCta() {
  const bar = document.querySelector('[data-mobile-cta]');
  const hero = document.querySelector('.hero');
  const contact = document.querySelector('#contact');
  if (!bar) return;

  let heroInView = Boolean(hero);
  let contactInView = false;

  const sync = () => {
    const hidden = heroInView || contactInView;
    bar.classList.toggle('hidden', hidden);
    bar.setAttribute('aria-hidden', String(hidden));
    if ('inert' in bar) bar.inert = hidden;
  };

  const measureInitial = () => {
    const vh = window.innerHeight || document.documentElement.clientHeight;
    if (hero) {
      const hr = hero.getBoundingClientRect();
      heroInView = hr.bottom > 64 && hr.top < vh;
    }
    if (contact) {
      const cr = contact.getBoundingClientRect();
      contactInView = cr.top < vh && cr.bottom > 0;
    }
    sync();
  };

  measureInitial();

  if (!('IntersectionObserver' in window)) {
    window.addEventListener('scroll', measureInitial, { passive: true });
    return;
  }

  if (hero) {
    const heroIO = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        heroInView = e.isIntersecting;
        sync();
      });
    }, { threshold: 0.05 });
    heroIO.observe(hero);
  }

  if (contact) {
    const contactIO = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        contactInView = e.isIntersecting;
        sync();
      });
    }, { threshold: 0.1 });
    contactIO.observe(contact);
  }
})();

/* ---------- Scroll progress bar ---------- */
(function scrollBar() {
  const bar = document.querySelector('[data-scrollbar]');
  if (!bar) return;
  let ticking = false;
  const update = () => {
    const doc = document.documentElement;
    const max = doc.scrollHeight - doc.clientHeight;
    const pct = max > 0 ? (doc.scrollTop / max) * 100 : 0;
    bar.style.width = pct + '%';
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(update); ticking = true; }
  }, { passive: true });
  update();
})();

/* ---------- Stagger index for grid children ---------- */
(function staggerIndex() {
  document.querySelectorAll('.stagger').forEach((box) => {
    Array.prototype.forEach.call(box.children, (el, i) => {
      el.style.setProperty('--i', String(i));
    });
  });
})();

/* ---------- Footer year ---------- */
(function year() {
  const y = document.querySelector('[data-year]');
  if (y) y.textContent = new Date().getFullYear();
})();

/* ---------- Ad showcase carousel (button dots, keyboard, touch counter) ---------- */
(function adShowcase() {
  const track = document.querySelector('[data-adshow]');
  const dotsWrap = document.querySelector('[data-adshow-dots]');
  if (!track || !dotsWrap) return;

  const container = track.closest('.adshow') || track.parentElement;
  const slides = Array.from(track.querySelectorAll('.adshow__slide'));
  if (!slides.length) return;

  track.setAttribute('aria-roledescription', 'carousel');
  slides.forEach((slide, i) => {
    slide.setAttribute('role', 'group');
    slide.setAttribute('aria-roledescription', 'slide');
    slide.setAttribute('aria-label', `${i + 1} of ${slides.length}`);
  });

  dotsWrap.innerHTML = '';
  const dots = slides.map((slide, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'adshow__dot';
    const cap = slide.querySelector('figcaption');
    const title = cap ? cap.textContent.trim() : '';
    btn.setAttribute(
      'aria-label',
      title ? `Go to slide ${i + 1} of ${slides.length}: ${title}` : `Go to slide ${i + 1} of ${slides.length}`
    );
    if (i === 0) {
      btn.classList.add('is-active');
      btn.setAttribute('aria-current', 'true');
    }
    btn.addEventListener('click', () => go(i));
    dotsWrap.appendChild(btn);
    return btn;
  });

  const nav = container ? container.querySelector('.adshow__nav') : null;
  let counter = container ? container.querySelector('.adshow__counter') : null;
  if (!counter && nav && nav.parentNode) {
    counter = document.createElement('p');
    counter.className = 'adshow__counter';
    counter.setAttribute('aria-live', 'polite');
    counter.setAttribute('aria-atomic', 'true');
    nav.parentNode.insertBefore(counter, nav.nextSibling);
  }

  const prev = document.querySelector('[data-adshow-prev]');
  const next = document.querySelector('[data-adshow-next]');
  let current = 0;

  const syncUI = () => {
    dots.forEach((d, di) => {
      const active = di === current;
      d.classList.toggle('is-active', active);
      if (active) d.setAttribute('aria-current', 'true');
      else d.removeAttribute('aria-current');
    });
    if (prev) prev.disabled = current === 0;
    if (next) next.disabled = current === slides.length - 1;
    if (counter) counter.textContent = `${current + 1} / ${slides.length}`;
  };

  const go = (i, focusDot) => {
    const clamped = Math.max(0, Math.min(slides.length - 1, i));
    const target = slides[clamped];
    if (!target) return;
    current = clamped;
    syncUI();
    track.scrollTo({
      left: target.offsetLeft - track.offsetLeft,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
    if (focusDot && dots[clamped]) dots[clamped].focus();
  };

  if (prev) prev.addEventListener('click', () => go(current - 1));
  if (next) next.addEventListener('click', () => go(current + 1));

  const onKeydown = (e) => {
    const inDots = dotsWrap.contains(document.activeElement);
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      go(current - 1, inDots);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      go(current + 1, inDots);
    } else if (e.key === 'Home') {
      e.preventDefault();
      go(0, inDots);
    } else if (e.key === 'End') {
      e.preventDefault();
      go(slides.length - 1, inDots);
    }
  };

  track.addEventListener('keydown', onKeydown);
  dotsWrap.addEventListener('keydown', onKeydown);

  syncUI();

  if (!('IntersectionObserver' in window)) return;

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const idx = slides.indexOf(entry.target);
      if (idx !== -1 && idx !== current) {
        current = idx;
        syncUI();
      }
    });
  }, { root: track, threshold: 0.6 });
  slides.forEach((s) => io.observe(s));
})();

/* ---------- Campaign report modal (keyboard + visible scroll hints) ---------- */
(function reportViewer() {
  const viewer = document.querySelector('#report');
  if (!viewer) return;

  const titleEl = viewer.querySelector('strong');
  const fullLink = viewer.querySelector('a');
  const closeBtn = viewer.querySelector('button');
  const reportImage = viewer.querySelector('.report-image');
  const image = viewer.querySelector('img');
  if (!reportImage || !image) return;

  let hint = viewer.querySelector('.report-hint');
  if (!hint) {
    hint = document.createElement('p');
    hint.className = 'report-hint';
    hint.innerHTML = '<span>Scroll sideways or use arrow keys to view all columns</span><span class="report-hint__dir" aria-hidden="true">Scroll right →</span>';
    reportImage.parentNode.insertBefore(hint, reportImage);
  }
  const dirEl = hint.querySelector('.report-hint__dir');

  let opener = null;

  const updateScrollHints = () => {
    const maxScroll = reportImage.scrollWidth - reportImage.clientWidth;
    const scrollable = maxScroll > 4;
    const left = reportImage.scrollLeft;
    const hasLeft = scrollable && left > 4;
    const hasRight = scrollable && left < maxScroll - 4;

    viewer.classList.toggle('is-scrollable', scrollable);
    viewer.classList.toggle('has-scroll-left', hasLeft);
    viewer.classList.toggle('has-scroll-right', hasRight);

    if (dirEl) {
      if (hasLeft && hasRight) dirEl.textContent = '← Scroll →';
      else if (hasRight) dirEl.textContent = 'Scroll right →';
      else if (hasLeft) dirEl.textContent = '← Scroll left';
      else dirEl.textContent = '';
    }
  };

  document.querySelectorAll('.browser__img').forEach((link) => {
    if (!link.hasAttribute('aria-haspopup')) {
      link.setAttribute('aria-haspopup', 'dialog');
    }
    link.addEventListener('click', (event) => {
      if (!viewer.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;

      const caseEl = link.closest('.case');
      const heading = caseEl ? caseEl.querySelector('h3') : null;
      const thumb = link.querySelector('img');
      if (titleEl) titleEl.textContent = heading ? heading.textContent : 'Campaign report';
      if (fullLink) fullLink.href = link.href;
      image.src = link.href;
      image.alt = thumb ? thumb.alt : 'Campaign report screenshot';

      viewer.showModal();
      reportImage.scrollTo(0, 0);
      requestAnimationFrame(updateScrollHints);
      if (closeBtn) closeBtn.focus();
    });
  });

  image.addEventListener('load', updateScrollHints);
  reportImage.addEventListener('scroll', updateScrollHints, { passive: true });
  window.addEventListener('resize', () => {
    if (viewer.open) updateScrollHints();
  }, { passive: true });

  reportImage.addEventListener('keydown', (e) => {
    const step = 120;
    if (e.key === 'Home') {
      e.preventDefault();
      reportImage.scrollTo({ left: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    } else if (e.key === 'End') {
      e.preventDefault();
      reportImage.scrollTo({ left: reportImage.scrollWidth, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      reportImage.scrollBy({ left: step, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      reportImage.scrollBy({ left: -step, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    }
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', () => viewer.close());
  }

  viewer.addEventListener('click', (e) => {
    if (e.target === viewer) viewer.close();
  });

  viewer.addEventListener('close', () => {
    if (opener && typeof opener.focus === 'function') {
      opener.focus();
    }
    opener = null;
  });
})();
