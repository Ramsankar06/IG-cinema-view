window.IGCinema = window.IGCinema || {};

window.IGCinema.Config = Object.freeze({
  STORAGE_KEYS: {
    ENABLED: 'cinemaModeEnabled',
  },
  CLASSES: {
    ACTIVE: 'ig-cinema-active',
    DOCK_HIDDEN: 'ig-cinema-dock-hidden',
    SLIDE: 'ig-cinema-slide',
    MEDIA_WRAPPER: 'ig-cinema-media-wrapper',
    WIDE: 'data-ig-cinema-wide',
  },
  THRESHOLDS: {
    MIN_HORIZONTAL_RATIO: 1.15,
    // Only the first post starts this close to the top, just under the stories row.
    // It is widened only up to the suggestions sidebar.
    FIRST_POST_TOP: 500,
    SIDEBAR_GAP: 32,
    SIDE_GUTTER: 90,
    VERTICAL_GUTTER: 80,
  },
});
