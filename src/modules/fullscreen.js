window.IGCinema = window.IGCinema || {};

// F key: browser full screen for the horizontal video or carousel currently on screen.
window.IGCinema.Fullscreen = (() => {
  const { CLASSES } = window.IGCinema.Config;
  const STAGE = 'ig-cinema-stage';
  let current = null;

  function visibleHeight(el) {
    const { top, bottom } = el.getBoundingClientRect();
    return Math.min(bottom, window.innerHeight) - Math.max(top, 0);
  }

  // The wide post filling most of the screen that has something to play or page through.
  function findPost() {
    return [...document.querySelectorAll(`article[${CLASSES.WIDE}]`)]
      .filter((post) => post.querySelector('video, ul li img'))
      .filter((post) => visibleHeight(post) > 100)
      .sort((a, b) => visibleHeight(b) - visibleHeight(a))[0];
  }

  // A carousel keeps neighbouring slides loaded, so the whole carousel goes full screen
  // and Instagram carries on playing whichever slide is showing.
  function carouselStage(post) {
    const media = post.querySelector('ul li img, ul li video');
    let frame = post.querySelector('ul');
    while (frame.parentElement !== post && frame.clientWidth < 200) frame = frame.parentElement;
    while (
      frame.parentElement !== post &&
      Math.abs(frame.parentElement.clientHeight - media.clientHeight) <= 6
    ) {
      frame = frame.parentElement;
    }
    return { element: frame, ratio: media.clientHeight / media.clientWidth };
  }

  // Instagram pauses carousel videos while full screen, so keep the showing slide playing.
  function keepPlaying() {
    if (!current?.ratio || !document.fullscreenElement) return;
    const middle = window.innerWidth / 2;
    current.element.querySelectorAll('video').forEach((video) => {
      const { left, right } = video.getBoundingClientRect();
      const showing = left < middle && right > middle;
      if (showing && !current.paused) {
        if (video.paused) video.play().catch(() => {});
      } else if (!video.paused) {
        video.pause();
      }
    });
  }

  // Space pauses and resumes a full screen carousel. Returns false if not in one.
  function togglePause() {
    if (!current?.ratio || !document.fullscreenElement) return false;
    current.paused = !current.paused;
    keepPlaying();
    return true;
  }

  // Returns false when there is nothing to show.
  function toggle() {
    if (document.fullscreenElement) {
      document.exitFullscreen();
      return true;
    }

    const post = findPost();
    if (!post) return false;

    current = { post, scrollY: window.scrollY };
    if (post.querySelector('ul li img, ul li video')) {
      const { element, ratio } = carouselStage(post);
      element.classList.add(STAGE);
      Object.assign(current, { element, ratio, width: post.style.getPropertyValue('--ig-cinema-width') });
    } else {
      const video = post.querySelector('video');
      Object.assign(current, { element: video, controls: video.controls });
      video.controls = true;
    }
    if (current.ratio) current.timer = setInterval(keepPlaying, 250);
    current.element.requestFullscreen().catch(restore);
    return true;
  }

  // Arrow keys page through a full screen carousel. Returns false if not in one.
  function step(direction) {
    if (!current?.ratio || !document.fullscreenElement) return false;
    const label = direction > 0 ? 'Next' : 'Go back';
    current.element.querySelector(`button[aria-label="${label}"]`)?.click();
    return true;
  }

  // Instagram mounts carousel slides as they are reached, and each needs sizing.
  function refresh() {
    if (current?.ratio) window.IGCinema.LayoutManager.tagMedia(current.post);
  }

  // Slides take their width from the post, so size it to the screen while full screen.
  function fit() {
    if (!current?.ratio || !document.fullscreenElement) return;
    const width = Math.floor(Math.min(window.innerWidth, window.innerHeight / current.ratio));
    current.post.style.setProperty('--ig-cinema-width', `${width}px`);
  }

  function restore() {
    if (!current) return;
    const { post, element, controls, width, ratio, scrollY, timer } = current;
    clearInterval(timer);
    current = null;
    if (ratio) {
      element.classList.remove(STAGE);
      post.style.setProperty('--ig-cinema-width', width);
    } else {
      element.controls = controls;
    }
    window.scrollTo({ top: scrollY, behavior: 'instant' });
  }

  document.addEventListener('fullscreenchange', () => {
    if (document.fullscreenElement) fit();
    else restore();
  });
  window.addEventListener('resize', fit);

  return { toggle, step, refresh, togglePause };
})();
