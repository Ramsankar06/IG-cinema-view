document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.getElementById('cinemaToggle');
  const statusText = document.getElementById('statusText');
  const STORAGE_KEY = 'cinemaModeEnabled';

  function updateUI(isEnabled) {
    toggle.checked = isEnabled;
    if (isEnabled) {
      statusText.textContent = 'On';
    } else {
      statusText.textContent = 'Off';
    }
  }

  if (chrome?.storage?.local) {
    chrome.storage.local.get({ [STORAGE_KEY]: true }, (result) => {
      const isEnabled = result[STORAGE_KEY] ?? true;
      updateUI(isEnabled);
    });

    chrome.storage.onChanged.addListener((changes, area) => {
      if (area === 'local' && changes[STORAGE_KEY] !== undefined) {
        const isEnabled = Boolean(changes[STORAGE_KEY].newValue);
        if (isEnabled !== toggle.checked) document.body.classList.add('animate');
        updateUI(isEnabled);
      }
    });
  }

  toggle.addEventListener('change', (e) => {
    const isEnabled = e.target.checked;
    document.body.classList.add('animate');
    updateUI(isEnabled);

    if (chrome?.storage?.local) {
      chrome.storage.local.set({ [STORAGE_KEY]: isEnabled });
    }
  });
});
