/**
 * resume-script.js
 *
 * Features:
 *  1. TAB SWITCHING  — nav clicks show one section at a time
 *  2. EXPORT PDF     — temporarily reveals ALL tabs, captures live layout,
 *                      then restores the previously active tab
 *  3. THEME SWITCHER — icon button cycles 6 colour themes, persisted in localStorage
 *  4. DARK / LIGHT   — mode toggle, persisted in localStorage
 *  5. BACK TO TOP    — appears after scrolling 300 px
 */

(function () {
  'use strict';

  /* ── Constants ────────────────────────────────────── */
  const ROOT = document.documentElement;
  const THEMES = ['navy', 'forest', 'crimson', 'slate', 'amber', 'violet'];
  const TAB_IDS = ['experience', 'projects', 'skills'];
  const LS_THEME = 'resume_theme';
  const LS_MODE = 'resume_mode';
  const LS_TAB = 'resume_tab';

  /* ── Theme lock on the GitHub Pages copy ───────────
     At https://ibrijeshsoni.github.io/resume/ the colour is always
     Slate and the Theme button is hidden. Dark/light mode still works.
     Other addresses (brijeshsoni.com, local preview) are unaffected. */
  const THEME_LOCKED =
    location.hostname === 'ibrijeshsoni.github.io' &&
    /^\/resume(\/|$)/.test(location.pathname);
  if (THEME_LOCKED) ROOT.setAttribute('data-theme-locked', '');

  /* ── Track active tab ─────────────────────────────── */
  let activeTab = localStorage.getItem(LS_TAB) || 'experience';

  /* ── Apply theme & mode before first paint ─────────── */
  const savedTheme = THEME_LOCKED ? 'slate' : (localStorage.getItem(LS_THEME) || 'navy');
  const savedMode = localStorage.getItem(LS_MODE) ||
    (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

  applyTheme(savedTheme);
  applyMode(savedMode);

  /* ── DOM ready ──────────────────────────────────────── */
  document.addEventListener('DOMContentLoaded', function () {

    syncThemeButton(savedTheme);
    syncModeButton(savedMode);

    /* ── 1. TAB SWITCHING ───────────────────────────── */
    const navLinks = document.querySelectorAll('.page-nav a[data-tab]');

    /* Initialise tabs — show saved/default, hide others */
    activateTab(activeTab, false); // false = no animation on load

    navLinks.forEach(function (link) {
      link.addEventListener('click', function (e) {
        e.preventDefault(); // prevent anchor scroll jump
        const tab = link.getAttribute('data-tab');
        if (tab === activeTab) return; // already active
        activateTab(tab, true);
        localStorage.setItem(LS_TAB, tab);
      });
    });

    /* ── 2. THEME BUTTON (each click = next theme) ──── */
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

    /* ── 3. MODE TOGGLE ─────────────────────────────── */
    const modeBtn = document.getElementById('mode-toggle');
    if (modeBtn) {
      modeBtn.addEventListener('click', function () {
        const next = ROOT.getAttribute('data-mode') === 'dark' ? 'light' : 'dark';
        applyMode(next);
        syncModeButton(next);
        localStorage.setItem(LS_MODE, next);
      });
    }

    /* ── 4. EXPORT BUTTON ───────────────────────────── */
    const exportBtn = document.getElementById('btn-export');
    if (exportBtn) exportBtn.addEventListener('click', exportPDF);

    /* ── 5. BACK TO TOP ─────────────────────────────── */
    const scrollEl = document.querySelector('.side_Right') || window;
    const topBtn = document.getElementById('back-to-top');

    scrollEl.addEventListener('scroll', function () {
      if (!topBtn) return;
      const top = scrollEl === window ? window.scrollY : scrollEl.scrollTop;
      topBtn.classList.toggle('visible', top > 300);
    }, { passive: true });

    if (topBtn) {
      topBtn.addEventListener('click', function () {
        (scrollEl === window ? window : scrollEl)
          .scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  });

  /* ============================================================
     TAB LOGIC
  ============================================================ */

  /**
   * activateTab(tabId, animate)
   * Shows the panel matching tabId, hides all others,
   * and marks the matching nav link as active.
   */
  function activateTab(tabId, animate) {
    if (!TAB_IDS.includes(tabId)) tabId = 'experience';
    activeTab = tabId;

    TAB_IDS.forEach(function (id) {
      const panel = document.getElementById(id);
      if (!panel) return;

      if (id === tabId) {
        panel.classList.remove('tab-hidden');
        if (animate) {
          /* Re-trigger animation by toggling the class */
          panel.classList.remove('tab-visible');
          void panel.offsetWidth; // force reflow
          panel.classList.add('tab-visible');
        } else {
          panel.classList.add('tab-visible');
        }
      } else {
        panel.classList.remove('tab-visible');
        panel.classList.add('tab-hidden');
      }
    });

    /* Update nav link active states */
    document.querySelectorAll('.page-nav a[data-tab]').forEach(function (link) {
      link.classList.toggle('nav-active', link.getAttribute('data-tab') === tabId);
    });
  }

  /* ============================================================
     EXPORT PDF  (the "Export to PDF" button)
     Opens the browser's print dialog ("Save as PDF") for the page
     itself, with every tab shown. The print CSS (@page margin: 0)
     keeps the browser's header/footer (title, date, URL/IP) off
     the pages.
     The prepared PDF file is downloaded by the separate
     "Download PDF" link (#btn-download) in index.html.
  ============================================================ */
  window.exportPDF = function () {
    const originalTitle = document.title;
    const tabToRestore = activeTab;

    function restore() {
      window.removeEventListener('afterprint', restore);
      document.body.classList.remove('pdf-export-mode');
      document.title = originalTitle;
      activateTab(tabToRestore, false);
    }

    document.body.classList.add('pdf-export-mode'); // shows every tab
    document.title = 'Brijesh_Soni_Resume';         // suggested file name
    window.addEventListener('afterprint', restore);
    window.print();
  };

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


  // Disable Right Click
  document.addEventListener('contextmenu', (e) => e.preventDefault());

})();
