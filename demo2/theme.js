const themeKey = 'medcard-independent-1223-theme';
const root = document.documentElement;

try {
  if (localStorage.getItem(themeKey) === 'dark') root.dataset.theme = 'dark';
} catch {
  // The theme can still be changed when storage is unavailable.
}

document.addEventListener('DOMContentLoaded', () => {
  const picker = document.querySelector('.theme-picker');
  const browserColor = document.querySelector('meta[name="theme-color"]');

  function updateBrowserColor() {
    const color = getComputedStyle(root).getPropertyValue('--background-surface-inset').trim();
    browserColor.content = color;
  }

  const selected = root.dataset.theme === 'dark' ? 'dark' : 'light';
  picker.querySelector(`input[value="${selected}"]`).checked = true;
  updateBrowserColor();

  picker.addEventListener('change', (event) => {
    const theme = event.target.value;
    root.dataset.theme = theme;
    updateBrowserColor();

    try {
      localStorage.setItem(themeKey, theme);
    } catch {
      // The selected theme still applies to this page.
    }
  });
});
