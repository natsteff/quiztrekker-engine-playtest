const THEME_KEY = 'quiztrekker-us-states-playtest.theme';

function validTheme(value) {
  return value === 'light' || value === 'dark';
}

export function startTheme(root, select, storage) {
  const defaultTheme = root.dataset.defaultTheme === 'dark' ? 'dark' : 'light';

  function apply(theme) {
    root.dataset.theme = theme;
    select.value = theme;
  }

  let preference;
  try {
    preference = storage?.getItem(THEME_KEY);
  } catch {
    // Apply the pack default when browser storage is unavailable.
  }
  apply(validTheme(preference) ? preference : defaultTheme);

  select.addEventListener('change', () => {
    if (!validTheme(select.value)) return;
    apply(select.value);
    try {
      storage?.setItem(THEME_KEY, select.value);
    } catch {
      // Keep the chosen theme for the current visit.
    }
  });
}
