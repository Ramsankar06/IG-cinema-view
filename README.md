# Pomegranate

Pomegranate is a Manifest V3 Google Chrome extension that widens horizontal videos and photos on the Instagram home feed.

---

## Features

- **Horizontal posts only**: Landscape videos, photos, and carousels are widened to fit the window. Vertical and square posts and stories keep Instagram's own layout.
- **Suggestions stay visible**: The first post is widened only up to the "Suggested for you" sidebar.
- **Home feed only**: Reels, Explore, Stories, and profiles are untouched.
- **Messages button**: Instagram's floating Messages button is hidden while it would cover a wide post.
- **Font**: Montserrat, bundled under the SIL Open Font License (`fonts/OFL.txt`).
- **Full screen**: Press `F` to show the horizontal video or carousel on screen in full screen. In a carousel, use the arrow keys to change slides and Space to pause. Press `F` or `Esc` to leave.
- **Stable scrolling**: The post being viewed stays in place when posts are resized.
- **Keyboard shortcut**: `Option + C` (macOS) or `Alt + C` (Windows and Linux).

Video resolution is chosen by Instagram's player; the extension does not change it.

---

## Architecture and File Structure

```
extension/
├── manifest.json                 Manifest V3 configuration
├── background/
│   └── service-worker.js         Background state and shortcut command handler
├── popup/
│   ├── popup.html                Extension popup interface
│   ├── popup.css                 Popup styles
│   └── popup.js                  Popup toggle and settings controller
├── styles/
│   ├── cinema-core.css           Tokens and toast notification overlay styles
│   └── cinema-media.css          Sizing rules for horizontal video posts
├── src/
│   ├── config.js                 Constants, selectors, and class names
│   ├── content-main.js           Main content script orchestrator
│   └── modules/
│       ├── layout-manager.js     Horizontal video detection, sizing, and scroll position
│       ├── fullscreen.js         F key full screen
│       ├── dock.js               Hides the Messages button while it covers a video
│       ├── state-manager.js      State persistence, route checks, and class synchronization
│       └── toast.js              Heads-up display notifications
└── icons/
    ├── icon16.png                16x16 icon
    ├── icon48.png                48x48 icon
    └── icon128.png               128x128 icon
```

---

## Installation

1. Clone or download this repository:
   ```bash
   git clone https://github.com/Ramsankar06/IG-cinema-view.git
   ```
2. Open Google Chrome and navigate to `chrome://extensions/`.
3. Enable **Developer mode** using the toggle in the upper-right corner.
4. Click **Load unpacked** in the top-left menu.
5. Select the `extension/` directory (or repository root containing `manifest.json`).
6. Navigate to `https://www.instagram.com/` to use the extension.

---

## Usage

- **Turn Pomegranate on or off**: Press `Option + C` (macOS) or `Alt + C` (Windows / Linux), or toggle via the extension popup in the Chrome toolbar.
- **Navigation**: Use the left sidebar to navigate. When switching to Reels or Explore, Cinema Mode automatically yields control to native Instagram.

---

## Keyboard Shortcuts

| Platform | Shortcut | Action |
| :--- | :--- | :--- |
| macOS | `Option + C` (`⌥ + C`) | Turn Pomegranate on or off ON / OFF |
| Windows / Linux | `Alt + C` | Turn Pomegranate on or off ON / OFF |

---

## Technical Specifications

- **Manifest Version**: 3
- **Permissions**: `storage`
- **Host Permissions**: `https://www.instagram.com/*`
- **Dependencies**: None (Zero-dependency vanilla JavaScript and CSS)
