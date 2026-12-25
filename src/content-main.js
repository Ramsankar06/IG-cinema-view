(() => {
  'use strict';

  const { StateManager, LayoutManager, Fullscreen, Dock, Toast } = window.IGCinema;

  let lastPathname = location.pathname;

  function scan() {
    if (!StateManager.getActive()) return;
    // The viewport is the whole screen in full screen; resizing posts then would move the feed.
    if (document.fullscreenElement) {
      Fullscreen.refresh();
      return;
    }
    LayoutManager.apply(true);
    Dock.update();
  }

  function handleKeyDown(e) {
    const el = document.activeElement;
    const isTyping =
      el &&
      (el.tagName === 'INPUT' ||
        el.tagName === 'TEXTAREA' ||
        el.isContentEditable ||
        el.getAttribute('role') === 'textbox');

    if (isTyping || e.repeat) return;

    if ((e.code === 'ArrowLeft' || e.code === 'ArrowRight') && Fullscreen.step(e.code === 'ArrowRight' ? 1 : -1)) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }

    if (e.code === 'Space' && Fullscreen.togglePause()) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }

    if (e.code === 'KeyF' && !e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
      if (!StateManager.getActive()) return;
      e.preventDefault();
      e.stopPropagation();
      if (!Fullscreen.toggle()) Toast.show('Nothing to show full screen', false, 'F');
      return;
    }

    if (!e.altKey || e.code !== 'KeyC') return;

    e.preventDefault();
    e.stopPropagation();

    if (!StateManager.isHomeFeed()) {
      Toast.show('Pomegranate works on the home feed only', false);
      return;
    }

    StateManager.toggle().then((isActive) => {
      Toast.show(isActive ? 'Pomegranate on' : 'Pomegranate off', isActive);
    });
  }

  // Instagram navigates with history.pushState in the page's own JS world,
  // which a content script cannot hook, so the path is polled.
  function handleRouteChange() {
    if (location.pathname === lastPathname) return;
    lastPathname = location.pathname;
    StateManager.sync();
  }

  async function bootstrap() {
    StateManager.onChange((isActive) => {
      LayoutManager.toggleTo(isActive);
      Dock.update();
    });
    await StateManager.init();

    window.addEventListener('scroll', Dock.schedule, { passive: true });
    window.addEventListener('keydown', handleKeyDown, true);
    window.addEventListener('resize', scan);
    // Media events do not bubble, so listen in the capture phase.
    document.addEventListener('loadedmetadata', scan, true);
    document.addEventListener('resize', scan, true);
    setInterval(handleRouteChange, 250);

    // Scan straight from the observer, not on a timer. Instagram unloads posts above the reader
    // and reserves their wide height; a rebuilt post must be wide again before anything else
    // happens, or the feed jumps.
    new MutationObserver(scan).observe(document.body, {
      childList: true,
      subtree: true,
    });
  }

  bootstrap();
})();
