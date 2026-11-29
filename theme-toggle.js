/**
 * Theme Toggle Module
 * Handles dark/light mode switching with localStorage persistence
 */

const ThemeToggle = (() => {
  const THEME_KEY = 'ead-portal-theme';
  const LIGHT_THEME = 'light';
  const DARK_THEME = 'dark';

  // Get saved theme from localStorage or system preference
  const getSavedTheme = () => {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved) return saved;

    // Check system preference
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return DARK_THEME;
    }
    return LIGHT_THEME;
  };

  // Set theme on document
  const setTheme = (theme) => {
    if (theme === DARK_THEME) {
      document.documentElement.setAttribute('data-theme', DARK_THEME);
      document.documentElement.style.colorScheme = 'dark';
    } else {
      document.documentElement.removeAttribute('data-theme');
      document.documentElement.style.colorScheme = 'light';
    }
    localStorage.setItem(THEME_KEY, theme);
  };

  // Toggle between light and dark
  const toggle = () => {
    const current = document.documentElement.getAttribute('data-theme') || LIGHT_THEME;
    const newTheme = current === DARK_THEME ? LIGHT_THEME : DARK_THEME;
    setTheme(newTheme);
  };

  // Initialize
  const init = () => {
    const savedTheme = getSavedTheme();
    setTheme(savedTheme);

    // Attach click handlers to all theme toggle buttons
    const toggleBtns = document.querySelectorAll('#theme-toggle, #theme-toggle-staff');
    toggleBtns.forEach(btn => {
      btn.addEventListener('click', toggle);
    });

    // Listen for system theme changes
    if (window.matchMedia) {
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
        if (!localStorage.getItem(THEME_KEY)) {
          setTheme(e.matches ? DARK_THEME : LIGHT_THEME);
        }
      });
    }
  };

  return { init, toggle, setTheme };
})();

// Initialize on DOM ready or immediately if already loaded
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', ThemeToggle.init);
} else {
  ThemeToggle.init();
}

