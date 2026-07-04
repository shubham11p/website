/* =====================================================================
   INVENTORS HALL OF FAME — MAIN SCRIPT
   All features are wrapped in small, independent functions and only
   wired up if their target elements exist on the current page. This
   means script.js can be safely included on every page (home, about,
   inventors, contact, individual inventor pages) without errors.
   ===================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initMobileNav();
  initHeroSlideshow();
  initScrollReveal();
  initBackToTop();
  initInventorSearchAndFilter();
  initContactForm();
  initActiveNavLink();
  initSmoothScroll();
});

/* ---------------------------------------------------------------------
   1. MOBILE HAMBURGER MENU
   --------------------------------------------------------------------- */
function initMobileNav() {
  const hamburger = document.querySelector('.hamburger');
  const navLinks = document.querySelector('.nav-links');
  if (!hamburger || !navLinks) return;

  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navLinks.classList.toggle('open');
  });

  // Close the mobile menu whenever a nav link is tapped
  navLinks.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('active');
      navLinks.classList.remove('open');
    });
  });
}

/* ---------------------------------------------------------------------
   2. HERO BACKGROUND SLIDESHOW (homepage only)
   --------------------------------------------------------------------- */
function initHeroSlideshow() {
  const slides = document.querySelectorAll('.hero-slide');
  const dots = document.querySelectorAll('.hero-dots button');
  if (slides.length === 0) return;

  let current = 0;
  const intervalMs = 5000;
  let timer = setInterval(nextSlide, intervalMs);

  function showSlide(index) {
    slides.forEach((slide, i) => slide.classList.toggle('active', i === index));
    dots.forEach((dot, i) => dot.classList.toggle('active', i === index));
    current = index;
  }

  function nextSlide() {
    showSlide((current + 1) % slides.length);
  }

  // Allow manual navigation via the dot indicators
  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => {
      clearInterval(timer);
      showSlide(i);
      timer = setInterval(nextSlide, intervalMs);
    });
  });
}

/* ---------------------------------------------------------------------
   3. FADE-IN ON SCROLL (cards, timeline items, generic .reveal elements)
   --------------------------------------------------------------------- */
function initScrollReveal() {
  const targets = document.querySelectorAll(
    '.reveal, .inventor-card, .timeline-item'
  );
  if (targets.length === 0) return;

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  targets.forEach((target) => observer.observe(target));
}

/* ---------------------------------------------------------------------
   4. BACK-TO-TOP BUTTON
   --------------------------------------------------------------------- */
function initBackToTop() {
  const btn = document.querySelector('.back-to-top');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    btn.classList.toggle('show', window.scrollY > 480);
  });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ---------------------------------------------------------------------
   5. INVENTORS DIRECTORY — SEARCH BY NAME + FILTER BY CATEGORY
   --------------------------------------------------------------------- */
function initInventorSearchAndFilter() {
  const searchInput = document.querySelector('#inventor-search');
  const filterBtns = document.querySelectorAll('.filter-btn');
  const cards = document.querySelectorAll('[data-name][data-category]');
  const noResults = document.querySelector('.no-results');

  if (cards.length === 0) return;

  let activeCategory = 'all';

  function applyFilters() {
    const query = (searchInput ? searchInput.value : '').trim().toLowerCase();
    let visibleCount = 0;

    cards.forEach((card) => {
      const name = card.getAttribute('data-name').toLowerCase();
      const category = card.getAttribute('data-category');
      const matchesSearch = name.includes(query);
      const matchesCategory = activeCategory === 'all' || category === activeCategory;
      const isVisible = matchesSearch && matchesCategory;

      card.classList.toggle('hidden', !isVisible);
      if (isVisible) visibleCount += 1;
    });

    if (noResults) {
      noResults.classList.toggle('show', visibleCount === 0);
    }
  }

  if (searchInput) {
    searchInput.addEventListener('input', applyFilters);
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      activeCategory = btn.getAttribute('data-filter');
      applyFilters();
    });
  });
}

/* ---------------------------------------------------------------------
   6. CONTACT FORM VALIDATION
   --------------------------------------------------------------------- */
function initContactForm() {
  const form = document.querySelector('#contact-form');
  if (!form) return;

  const statusBox = document.querySelector('.form-status');

  const fields = {
    name: form.querySelector('#name'),
    email: form.querySelector('#email'),
    subject: form.querySelector('#subject'),
    message: form.querySelector('#message'),
  };

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function setError(field, message) {
    const group = field.closest('.form-group');
    group.classList.add('has-error');
    group.querySelector('.error-msg').textContent = message;
  }

  function clearError(field) {
    const group = field.closest('.form-group');
    group.classList.remove('has-error');
  }

  function showStatus(type, message) {
    statusBox.textContent = message;
    statusBox.classList.remove('success', 'error-status');
    statusBox.classList.add('show', type === 'success' ? 'success' : 'error-status');
  }

  function hideStatus() {
    statusBox.classList.remove('show', 'success', 'error-status');
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    hideStatus();
    let isValid = true;

    // Name: required
    if (fields.name.value.trim() === '') {
      setError(fields.name, 'Please enter your name.');
      isValid = false;
    } else {
      clearError(fields.name);
    }

    // Email: required + format check
    if (fields.email.value.trim() === '') {
      setError(fields.email, 'Please enter your email address.');
      isValid = false;
    } else if (!emailPattern.test(fields.email.value.trim())) {
      setError(fields.email, 'Please enter a valid email address.');
      isValid = false;
    } else {
      clearError(fields.email);
    }

    // Subject: required
    if (fields.subject.value.trim() === '') {
      setError(fields.subject, 'Please enter a subject.');
      isValid = false;
    } else {
      clearError(fields.subject);
    }

    // Message: required
    if (fields.message.value.trim() === '') {
      setError(fields.message, 'Please write a message before sending.');
      isValid = false;
    } else {
      clearError(fields.message);
    }

    if (!isValid) {
      showStatus('error-status', 'Please fix the highlighted fields and try again.');
      return;
    }

    // Simulate a successful submission (no backend in this project)
    showStatus('success', "Message sent! We'll get back to you soon.");
    form.reset();
  });
}

/* ---------------------------------------------------------------------
   7. ACTIVE NAVIGATION HIGHLIGHTING
   Compares each nav link's href against the current page filename.
   --------------------------------------------------------------------- */
function initActiveNavLink() {
  const links = document.querySelectorAll('.nav-links a');
  if (links.length === 0) return;

  let currentPage = window.location.pathname.split('/').pop();
  if (currentPage === '') currentPage = 'index.html';

  links.forEach((link) => {
    const linkPage = link.getAttribute('href').split('/').pop();
    if (linkPage === currentPage) {
      link.classList.add('active');
    }
  });
}

/* ---------------------------------------------------------------------
   8. SMOOTH SCROLL FOR IN-PAGE ANCHOR LINKS (e.g. "#inventors")
   --------------------------------------------------------------------- */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('href');
      if (targetId.length <= 1) return; // ignore bare "#"
      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}
