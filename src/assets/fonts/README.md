# Fonts

Optional: add custom font files here (e.g. `.woff2` or `.ttf`).

To use them:

1. Add the font files to this folder.
2. In `src/styles/globals.css`, add `@font-face` rules pointing to these files.
3. In `tailwind.config.js`, extend `theme.fontFamily` and use the new class in your components.

The app currently uses **Inter** from Google Fonts (see `globals.css`); no local font files are required.
