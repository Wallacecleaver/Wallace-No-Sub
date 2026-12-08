const runtime = globalThis.browser?.runtime ?? globalThis.chrome?.runtime;
const manifest = runtime?.getManifest?.();

if (manifest) {
  const environment = document.querySelector('#environment');
  environment.textContent = 'Extension installée';
  environment.dataset.installed = '';
  document.querySelector('#version').textContent = manifest.version;
  document.querySelector('#manifest-version').textContent = manifest.manifest_version;

  const hostPatterns = new Set([
    ...(manifest.host_permissions ?? []),
    ...(manifest.content_scripts ?? []).flatMap(script => script.matches ?? []),
  ]);
  const accessSummary = document.querySelector('#access-summary');

  if (hostPatterns.size) {
    accessSummary.textContent = 'Sites indiqués dans le manifeste de l’extension.';
    const hostList = document.querySelector('#host-list');
    for (const pattern of hostPatterns) {
      const item = document.createElement('li');
      item.textContent = pattern;
      hostList.append(item);
    }
    hostList.hidden = false;
  } else {
    accessSummary.textContent = 'Aucun accès aux sites web déclaré.';
  }
}

const themeKey = 'wallace-dashboard-theme';
const scheme = matchMedia('(prefers-color-scheme: dark)');
const themeOptions = document.querySelector('#appearance').elements.theme;
const themeNote = document.querySelector('#theme-note');

function renderTheme() {
  const preference = themeOptions.value;
  document.documentElement.dataset.theme = preference === 'system'
    ? (scheme.matches ? 'dark' : 'light')
    : preference;
}

try {
  const savedTheme = localStorage.getItem(themeKey);
  if (savedTheme === 'light' || savedTheme === 'dark') {
    themeOptions.value = savedTheme;
  }
} catch {
  themeNote.textContent = 'La préférence s’applique à cet onglet.';
}

document.querySelector('#appearance').addEventListener('change', () => {
  renderTheme();
  try {
    localStorage.setItem(themeKey, themeOptions.value);
    themeNote.textContent = 'La préférence est enregistrée dans ce navigateur.';
  } catch {
    themeNote.textContent = 'La préférence s’applique à cet onglet.';
  }
});

scheme.addEventListener('change', renderTheme);
renderTheme();
