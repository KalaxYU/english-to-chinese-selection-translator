# English to Chinese Selection Translator

A small Chrome extension that translates selected English text into Chinese directly on the webpage.

## What It Does

- Select English text on any webpage.
- A small popup appears near the selected text.
- The popup shows the Chinese translation.
- No build step is required.

The extension uses the public MyMemory translation endpoint by default, so it does not require an API key.

## Install in Chrome

1. Download or clone this repository.
2. Open Chrome and go to `chrome://extensions/`.
3. Turn on **Developer mode**.
4. Click **Load unpacked**.
5. Select this project folder.

## Use

Open an English webpage, select a word or sentence, and wait for the translation popup.

Press `Esc` or click elsewhere to hide the popup.

## Notes

- Very long selections are ignored to keep the extension fast.
- Text that already contains Chinese is ignored.
- Some browser pages, Chrome Web Store pages, and protected pages do not allow content scripts.

## Files

- `manifest.json`: Chrome extension metadata and permissions
- `content.js`: selection handling and translation logic
- `styles.css`: popup styling
- `icons/`: extension icons
