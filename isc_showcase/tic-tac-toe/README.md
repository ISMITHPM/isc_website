# Tic Tac Toe

This directory is the shared source for the website and the Android app.
The website serves `index.html` directly. The Android project's
`capacitor.config.json` points its `webDir` here.

Edit the files in this directory for both platforms. The Android project's
old `www` directory is no longer the source for Capacitor builds. Run
`npx cap sync android` from the Android project before building Android
so Capacitor copies the latest shared files into the native project.
If the projects move, update `webDir` to the new relative path.

The game rules and interface are in `js/myapp.js`, the menu behavior is
in `js/myapp-menu.js`, and the shared styles are in `css/`.
The splash and exit behavior adapt to the native shell. A future Chrome
extension can package these same files with its extension manifest.

The previous website game scripts and styles are preserved in
`Backup/tic-tac-toe-legacy-web` at the repository root.
