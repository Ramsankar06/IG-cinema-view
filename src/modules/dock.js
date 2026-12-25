window.IGCinema = window.IGCinema || {};

// Instagram's floating "Messages" button sits over the corner of a wide video, where the
// mute button is. It is hidden only while the two overlap.
window.IGCinema.Dock = (() => {
  const { CLASSES } = window.IGCinema.Config;
  let dock = null;
  let queued = false;

  // Found by position and size, not by label, so it works in any language.
  function findDock() {
    const stack = document.elementsFromPoint(window.innerWidth - 100, window.innerHeight - 45);
    for (let el of stack) {
      for (; el && el !== document.body; el = el.parentElement) {
        if (el.classList.contains('ig-cinema-toast')) break;
        if (getComputedStyle(el).position !== 'fixed') continue;
        const { width, height } = el.getBoundingClientRect();
        if (width > 0 && width < 420 && height > 0 && height < 120) return el;
        break;
      }
    }
    return null;
  }

  function overlaps(a, b) {
    return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
  }

  function update() {
    if (document.fullscreenElement) return;
    const videos = document.querySelectorAll(`article[${CLASSES.WIDE}] video`);
    if (!dock?.isConnected) dock = videos.length ? findDock() : null;
    if (!dock) return;

    const rect = dock.getBoundingClientRect();
    const covering = [...videos].some((video) => overlaps(video.getBoundingClientRect(), rect));
    dock.classList.toggle(CLASSES.DOCK_HIDDEN, covering);
  }

  // At most once per frame while scrolling.
  function schedule() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      update();
    });
  }

  return { update, schedule };
})();
