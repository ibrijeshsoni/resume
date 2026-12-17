/**
 * resume-script.js — vanilla JS, no dependencies.
 *
 *  1. THEME      — brush button cycles 6 accent colours (localStorage resume_theme).
 *                  Locked to Slate, with the button hidden, on
 *                  https://ibrijeshsoni.github.io/resume/
 *  2. MODE       — dark/light toggle (localStorage resume_mode)
 *  3. NAV        — mobile menu, highlight of the section in view, header shadow
 *  4. EXPERIENCE — company tabs (click or arrow keys)
 *  5. REVEAL     — sections fade in as they scroll into view
 *  6. PRINT      — opens every project's details and every tab before printing
 *  7. BACK TO TOP
 */

(function () {
  'use strict';

  const ROOT = document.documentElement;
  const THEMES = ['navy', 'forest', 'crimson', 'slate', 'amber', 'violet'];
  const LS_THEME = 'resume_theme';
  const LS_MODE = 'resume_mode';

  /* Lets CSS hide things that only make sense with JS (tabs, fade-in) */
  ROOT.classList.add('js');

  /* ── Theme lock on the GitHub Pages copy ─────────────
     At https://ibrijeshsoni.github.io/resume/ the colour is always
     Slate and the Theme button is hidden. Dark/light mode still works.
     Other addresses (brijeshsoni.com, local preview) are unaffected. */
  const THEME_LOCKED =
    location.hostname === 'ibrijeshsoni.github.io' &&
    /^\/resume(\/|$)/.test(location.pathname);
  if (THEME_LOCKED) ROOT.setAttribute('data-theme-locked', '');

  /* ── Apply theme & mode before first paint ─────────── */
  const savedTheme = THEME_LOCKED ? 'slate' : (localStorage.getItem(LS_THEME) || 'navy');
  const savedMode = localStorage.getItem(LS_MODE) ||
    (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

  applyTheme(savedTheme);
  applyMode(savedMode);

  document.addEventListener('DOMContentLoaded', function () {
    syncThemeButton(savedTheme);
    syncModeButton(savedMode);

    /* ── 1. THEME BUTTON (each click = next theme) ──── */
    const themeBtn = document.getElementById('theme-toggle');
    if (themeBtn && !THEME_LOCKED) {
      themeBtn.addEventListener('click', function () {
        const current = ROOT.getAttribute('data-theme');
        const next = THEMES[(THEMES.indexOf(current) + 1) % THEMES.length];
        applyTheme(next);
        syncThemeButton(next);
        localStorage.setItem(LS_THEME, next);
      });
    }

    /* ── 2. MODE TOGGLE ─────────────────────────────── */
    const modeBtn = document.getElementById('mode-toggle');
    if (modeBtn) {
      modeBtn.addEventListener('click', function () {
        const next = ROOT.getAttribute('data-mode') === 'dark' ? 'light' : 'dark';
        applyMode(next);
        syncModeButton(next);
        localStorage.setItem(LS_MODE, next);
      });
    }

    /* ── 3. NAVIGATION ──────────────────────────────── */
    const header = document.getElementById('site-header');
    const navToggle = document.getElementById('nav-toggle');
    const navMenu = document.getElementById('nav-menu');

    function closeMenu() {
      if (!navMenu || !navToggle) return;
      navMenu.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
      navToggle.setAttribute('aria-label', 'Open menu');
    }

    if (navToggle && navMenu) {
      navToggle.addEventListener('click', function () {
        const open = navMenu.classList.toggle('open');
        navToggle.setAttribute('aria-expanded', String(open));
        navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      });
      navMenu.querySelectorAll('.nav-links a').forEach(function (a) {
        a.addEventListener('click', closeMenu);
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') closeMenu();
      });
    }

    /* Highlight the nav link of the section currently in view */
    const navLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
    /* The hero has no nav link, so while it is in view no link is highlighted */
    const sections = ['#hero'].concat(navLinks.map(function (a) { return a.getAttribute('href'); }))
      .map(function (sel) { return document.querySelector(sel); })
      .filter(Boolean);

    if ('IntersectionObserver' in window && sections.length) {
      const spy = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          navLinks.forEach(function (a) {
            a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id);
          });
        });
      }, { rootMargin: '-45% 0px -50% 0px' });
      sections.forEach(function (s) { spy.observe(s); });
    }

    /* ── 4. EXPERIENCE TABS ─────────────────────────── */
    const tabs = Array.from(document.querySelectorAll('.exp-tab'));

    function selectTab(tab, focus) {
      tabs.forEach(function (t) {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        const panel = document.getElementById(t.getAttribute('aria-controls'));
        if (panel) panel.hidden = !on;
      });
      if (focus) tab.focus();
    }

    if (tabs.length) {
      selectTab(tabs.find(function (t) { return t.getAttribute('aria-selected') === 'true'; }) || tabs[0], false);
      tabs.forEach(function (tab, i) {
        tab.addEventListener('click', function () { selectTab(tab, false); });
        tab.addEventListener('keydown', function (e) {
          let j = null;
          if (e.key === 'ArrowRight') j = (i + 1) % tabs.length;
          if (e.key === 'ArrowLeft') j = (i - 1 + tabs.length) % tabs.length;
          if (e.key === 'Home') j = 0;
          if (e.key === 'End') j = tabs.length - 1;
          if (j !== null) { e.preventDefault(); selectTab(tabs[j], true); }
        });
      });
    }

    /* ── 5. REVEAL ON SCROLL ────────────────────────── */
    const revealEls = document.querySelectorAll('.section-title, .card, .about-badge, .about-text');
    if ('IntersectionObserver' in window) {
      const reveal = new IntersectionObserver(function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            obs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.08 });
      revealEls.forEach(function (el) { el.classList.add('reveal'); reveal.observe(el); });
    }

    /* ── 6. PRINT: show everything ──────────────────── */
    let openedForPrint = [];
    window.addEventListener('beforeprint', function () {
      openedForPrint = Array.from(document.querySelectorAll('details:not([open])'));
      openedForPrint.forEach(function (d) { d.open = true; });
      document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });
    });
    window.addEventListener('afterprint', function () {
      openedForPrint.forEach(function (d) { d.open = false; });
      openedForPrint = [];
    });

    /* ── 7. HEADER SHADOW + BACK TO TOP ─────────────── */
    const topBtn = document.getElementById('back-to-top');
    function onScroll() {
      const y = window.scrollY;
      if (header) header.classList.toggle('scrolled', y > 10);
      if (topBtn) topBtn.classList.toggle('visible', y > 400);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if (topBtn) {
      topBtn.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  });

  /* ============================================================
     HELPERS
  ============================================================ */

  function applyTheme(theme) {
    if (!THEMES.includes(theme)) theme = 'navy';
    ROOT.setAttribute('data-theme', theme);
  }

  function applyMode(mode) {
    ROOT.setAttribute('data-mode', mode === 'dark' ? 'dark' : 'light');
  }

  function syncThemeButton(theme) {
    const btn = document.getElementById('theme-toggle');
    if (!btn) return;
    const name = theme.charAt(0).toUpperCase() + theme.slice(1);
    const text = 'Theme: ' + name + ' (click to change colour)';
    btn.title = text;
    btn.setAttribute('aria-label', text);
  }

  function syncModeButton(mode) {
    const btn = document.getElementById('mode-toggle');
    if (!btn) return;
    const icon = btn.querySelector('.fa');
    const dark = mode === 'dark';
    if (icon) icon.className = 'fa ' + (dark ? 'fa-sun-o' : 'fa-moon-o');
    const text = dark ? 'Switch to light mode' : 'Switch to dark mode';
    btn.title = text;
    btn.setAttribute('aria-label', text);
  }

  // Disable right click (kept from the previous design)
  document.addEventListener('contextmenu', function (e) { e.preventDefault(); });

})();
