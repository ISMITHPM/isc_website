# Game platform handoff

## Goal

Tic Tac Toe, Sudoku and Checkers should behave and look the same across
the website, Android (Capacitor) and future Chrome extensions. Keep each
game's engine, UI, styles and assets shared wherever possible. Keep
platform-specific navigation, splash and exit behavior small.

## Source locations

The current shared source lives in this website repository.

| Game | Shared source | Android project |
| --- | --- | --- |
| Tic Tac Toe | `isc_showcase/tic-tac-toe` | `C:/Development/android-apps/TicTacToe` |
| Sudoku | `isc_showcase/sudoku` | `C:/Development/android-apps/Sudoku` |
| Checkers | `isc_showcase/checkers` | `C:/Development/android-apps/Checkers` |

Each game has `index.html`, `js/myapp.js` (game logic and UI),
`js/myapp-menu.js`, `css/myapp.css`, `css/myapp-header.css` and
`assets/`. Checkers and Sudoku also have `js/startup.js`.
The website serves these files directly. The Android projects'
`capacitor.config.json` files point `webDir` at the corresponding
website directory. Edit the shared source, then run `npx cap sync android`
from the Android project before building. The old Android `www` folders
are no longer the source of truth. The relative paths require the current
directory arrangement.

Previous website scripts and styles are preserved in
`Backup/<game>-legacy-web`. Game directories still contain some legacy
images and sounds used by website listings.

## Current state

- Web implementations were based on the Android game files, including
  menus, options, themes, sound and game rules.
- Web layouts fit square boards into the viewport while reserving space
  for controls. Checkers' web header and menu follow the board width.
  Native layouts retain their own sizing.
- Sudoku Neon status text was made lighter and copied into Android assets.
- Checkers startup now initializes `boardCanvas` in external JavaScript.
  Sudoku and Checkers splash completion no longer waits for the window
  load event. Browser gameplay remains unverified because the local
  preview connection timed out.
- Chrome extension integration has not been implemented for this shared
  source. Existing projects under `C:/Development/chrome-extensions`
  are separate historical work.

## Next session

1. Verify actual web gameplay and responsive layouts for all three games,
   especially Checkers startup and Sudoku New game.
2. Sync the current shared files into each Android project and build when
   ready. Generated Android assets can lag behind the shared source.
3. Add Chrome extension manifests and minimal platform adapters that
   package the same game files. Avoid maintaining separate game copies.
4. Consider consolidating the repeated menu/header styles and behavior
   across games once platform parity is stable.

The project instructions prohibit adding or running tests unless requested.
Record any manual verification and remaining limitations in the handoff.
