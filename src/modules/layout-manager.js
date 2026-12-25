window.IGCinema = window.IGCinema || {};

// Widens horizontal posts (videos, photos, carousels) only. Nothing outside those <article> elements is touched.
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

  // Instagram also uses <img> for avatars, which are far smaller than a post's media.
  function postImage(article) {
    return [...article.querySelectorAll('img')].find((img) => img.clientWidth > 200);
  }

  // Returns the box ratio of a horizontal post, or undefined for any other post.
  function classify(article) {
    const key = postKey(article);
    const carousel = isCarousel(article);
    const video = article.querySelector(carousel ? 'ul li video' : 'video');

    if (video && !carousel) {
      // A lone video is judged by its own shape, once it is known.
      if (video.videoWidth && video.videoHeight) {
        if (video.videoWidth / video.videoHeight < THRESHOLDS.MIN_HORIZONTAL_RATIO) {
          ratios.delete(key);
        } else if (!ratios.has(key)) {
          remember(key, video);
        }
      }
    } else if (!ratios.has(key)) {
      // Photos and carousels are judged by the box Instagram shows them in.
      const media = carousel ? article.querySelector('ul li img, ul li video') : postImage(article);
      if (media && media.clientHeight / media.clientWidth <= 1 / THRESHOLDS.MIN_HORIZONTAL_RATIO) {
        remember(key, media);
      }
    }
    return ratios.get(key);
  }

  function remember(key, media) {
    if (media.clientWidth > 200 && media.clientHeight) {
      ratios.set(key, media.clientHeight / media.clientWidth);
    }
  }

  function tagUpTo(element, stop, className) {
    for (let el = element; el && el !== stop; el = el.parentElement) {
      el.classList.add(className);
    }
  }

  function tagMedia(article) {
    if (!isCarousel(article)) {
      // Before a video loads, its poster image stands in for it.
      const media = article.querySelector('video') || postImage(article);
      if (media) tagUpTo(media.parentElement, article, CLASSES.MEDIA_WRAPPER);
      return;
    }

    article.querySelectorAll('ul li img, ul li video').forEach((media) => {
      tagUpTo(media.parentElement, media.closest('li'), CLASSES.SLIDE);
    });
    // The list and its closest parents are 1px wide by design; start at the visible frame.
    let frame = article.querySelector('ul');
    while (frame && frame !== article && frame.clientWidth < 200) frame = frame.parentElement;
    tagUpTo(frame, article, CLASSES.MEDIA_WRAPPER);
  }

  function widen(article, ratio) {
    tagMedia(article);

    // Fit both directions so the whole post is visible on screen.
    const viewportWidth = document.documentElement.clientWidth;
    const width = Math.floor(Math.min(
      viewportWidth - THRESHOLDS.SIDE_GUTTER * 2,
      (window.innerHeight - THRESHOLDS.VERTICAL_GUTTER) / ratio
    ));

    article.setAttribute(CLASSES.WIDE, '');
    article.style.setProperty('--ig-cinema-width', `${width}px`);

    // Ask for a photo file that matches the new size, so it is not just stretched.
    article.querySelectorAll('img[srcset]').forEach((img) => {
      if (img.clientWidth > 200 && img.sizes !== `${width}px`) img.sizes = `${width}px`;
    });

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
    [CLASSES.MEDIA_WRAPPER, CLASSES.SLIDE].forEach((className) => {
      article.querySelectorAll(`.${className}`).forEach((el) => el.classList.remove(className));
    });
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

  return { apply, toggleTo, tagMedia };
})();
