window.IGCinema = window.IGCinema || {};

// Widens horizontal video posts only. Nothing outside those <article> elements is touched.
window.IGCinema.LayoutManager = (() => {
  const { CLASSES, THRESHOLDS } = window.IGCinema.Config;

  // Box ratio (height / width) of each horizontal post, keyed by its permalink.
  // Instagram rebuilds posts while scrolling; a remembered post comes back already wide,
  // so it does not change height under the reader.
  const ratios = new Map();

  function postKey(article) {
    const link =
      article.querySelector('a[href*="/p/"]') || article.querySelector('a[href*="/reel/"]');
    return link?.getAttribute('href').match(/\/(?:p|reel)\/[^/]+/)?.[0] || article;
  }

  function isCarousel(article) {
    return Boolean(article.querySelector('ul li video, ul li img'));
  }

  // Returns the box ratio of a horizontal video post, or undefined for any other post.
  function classify(article) {
    if (isCarousel(article)) return undefined;

    const key = postKey(article);
    const video = article.querySelector('video');
    if (video?.videoWidth && video.videoHeight) {
      if (video.videoWidth / video.videoHeight < THRESHOLDS.MIN_HORIZONTAL_RATIO) {
        ratios.delete(key);
      } else if (!ratios.has(key) && video.clientWidth && video.clientHeight) {
        ratios.set(key, video.clientHeight / video.clientWidth);
      }
    }
    return ratios.get(key);
  }

  function widen(article, ratio) {
    // Before the video loads, the poster image stands in for it.
    const media =
      article.querySelector('video') ||
      [...article.querySelectorAll('img')].find((img) => img.clientWidth > 200);
    let el = media?.parentElement;
    while (el && el !== article) {
      el.classList.add(CLASSES.MEDIA_WRAPPER);
      el = el.parentElement;
    }

    // Fit both directions so the whole video is visible on screen.
    const viewportWidth = document.documentElement.clientWidth;
    const width = Math.floor(Math.min(
      viewportWidth - THRESHOLDS.SIDE_GUTTER * 2,
      (window.innerHeight - THRESHOLDS.VERTICAL_GUTTER) / ratio
    ));

    article.setAttribute(CLASSES.WIDE, '');
    article.style.setProperty('--ig-cinema-width', `${width}px`);

    // Center on the viewport, whatever column Instagram placed the post in.
    const currentShift = parseFloat(article.style.getPropertyValue('--ig-cinema-shift')) || 0;
    const nativeLeft = article.getBoundingClientRect().left - currentShift;
    const shift = Math.round((viewportWidth - width) / 2 - nativeLeft);
    article.style.setProperty('--ig-cinema-shift', `${shift}px`);
  }

  function restore(article) {
    if (!article.hasAttribute(CLASSES.WIDE)) return;
    article.removeAttribute(CLASSES.WIDE);
    article.style.removeProperty('--ig-cinema-width');
    article.style.removeProperty('--ig-cinema-shift');
    article
      .querySelectorAll(`.${CLASSES.MEDIA_WRAPPER}`)
      .forEach((el) => el.classList.remove(CLASSES.MEDIA_WRAPPER));
  }

  // Toggling resizes posts above the reader, so hold the post being viewed in place.
  // Not used while scrolling: moving the page then would fight the reader.
  function keepScrollPosition(change) {
    // The post that starts in the upper half of the screen, else the one filling the middle.
    const middle = window.innerHeight / 2;
    const articles = [...document.querySelectorAll('article')];
    const anchor =
      articles.find((article) => {
        const { top } = article.getBoundingClientRect();
        return top > -80 && top < middle;
      }) || articles.find((article) => article.getBoundingClientRect().bottom > middle);
    const before = anchor?.getBoundingClientRect().top;
    const atTop = window.scrollY === 0;

    change();

    if (!anchor || atTop) return;
    const delta = anchor.getBoundingClientRect().top - before;
    if (Math.abs(delta) > 1) window.scrollBy({ top: delta, behavior: 'instant' });
  }

  function apply(isActive) {
    document.querySelectorAll('article').forEach((article) => {
      const ratio = isActive ? classify(article) : undefined;
      if (ratio) {
        widen(article, ratio);
      } else {
        restore(article);
      }
    });
  }

  function toggleTo(isActive) {
    keepScrollPosition(() => apply(isActive));
  }

  return { apply, toggleTo };
})();
