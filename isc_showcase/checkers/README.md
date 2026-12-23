# Checkers

This directory is the shared source for the website and Android app.
The website serves `index.html` directly. The Android project's
`capacitor.config.json` points its `webDir` here.

Edit this directory for both platforms. The Android project's old `www`
directory is no longer the source for Capacitor builds. Run
`npx cap sync android` from the Android project before building Android
to copy the latest shared files into the native project. Update `webDir`
if the projects move.

The game logic is in `js/myapp.js`, menu behavior in `js/myapp-menu.js`,
and styles in `css/`. The splash and exit behavior adapt to the native
shell. A future Chrome extension can package these files with its manifest.

The previous website scripts and styles are preserved in
`Backup/checkers-legacy-web` at the repository root.
