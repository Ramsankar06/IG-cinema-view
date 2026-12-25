window.IGCinema = window.IGCinema || {};

// F key: browser full screen for the horizontal video currently on screen.
window.IGCinema.Fullscreen = (() => {
  const { CLASSES } = window.IGCinema.Config;
  let current = null;

  function visibleHeight(el) {
    const { top, bottom } = el.getBoundingClientRect();
    return Math.min(bottom, window.innerHeight) - Math.max(top, 0);
  }

  function findVideo() {
    return [...document.querySelectorAll(`article[${CLASSES.WIDE}] video`)]
      .filter((video) => visibleHeight(video) > 100)
      .sort((a, b) => visibleHeight(b) - visibleHeight(a))[0];
  }

  // Returns false when there is no horizontal video to show.
  function toggle() {
    if (document.fullscreenElement) {
      document.exitFullscreen();
      return true;
    }

    const video = findVideo();
    if (!video) return false;

    current = { video, controls: video.controls, scrollY: window.scrollY };
    video.controls = true;
    video.requestFullscreen().catch(restore);
    return true;
  }

  function restore() {
    if (!current) return;
    const { video, controls, scrollY } = current;
    current = null;
    video.controls = controls;
    window.scrollTo({ top: scrollY, behavior: 'instant' });
  }

  document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement) restore();
  });

  return { toggle };
})();
