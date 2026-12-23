/* Sudoku | Ian Smith Consulting
   One script, no dependencies. Replaces site.js, standard.js, sitetitles.js and jQuery. */
(function () {
  'use strict';

  /* ---------- Constants ---------- */

  const LEVELS = { easy: 50, normal: 40, hard: 30 }; // squares given at the start
  const LEVEL_LABEL = { easy: 'Easy', normal: 'Normal', hard: 'Hard' };
  const STORE_KEY = 'isc-sudoku-v1';       // options
  const GAME_KEY = 'isc-sudoku-game-v1';   // game in progress
  const DIGIT = /^[1-9]$/;
  const HINT = 'Pick a number, then tap a square. Or select a square and type 1-9.';
  const UNDO_LIMIT = 200; // keeps the saved game small

  const $ = (id) => document.getElementById(id);

  /* ---------- Board geometry ---------- */

  const rowOf = (i) => Math.floor(i / 9);
  const colOf = (i) => i % 9;
  const boxOf = (i) => Math.floor(rowOf(i) / 3) * 3 + Math.floor(colOf(i) / 3);

  // The 27 groups of nine squares (rows, columns, boxes) must each hold 1-9 once.
  const UNITS = [];
  for (let n = 0; n < 9; n++) {
    const nine = (fn) => Array.from({ length: 9 }, (_, k) => fn(k));
    UNITS.push(
      nine((k) => n * 9 + k),
      nine((k) => k * 9 + n),
      nine((k) => (Math.floor(n / 3) * 3 + Math.floor(k / 3)) * 9 + (n % 3) * 3 + (k % 3))
    );
  }

  /* ---------- Puzzle generator ---------- */

  const POPCOUNT = Array.from({ length: 512 }, (_, m) => {
    let n = 0;
    for (; m; m &= m - 1) { n++; }
    return n;
  });

  function shuffle(list) {
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  }

  // Counts the solutions of `grid` (0 = empty) up to `limit`.
  // Always branches on the square with the fewest candidates, which keeps it fast.
  function solve(grid, limit, randomise) {
    const rows = new Array(9).fill(0);
    const cols = new Array(9).fill(0);
    const boxes = new Array(9).fill(0);
    for (let i = 0; i < 81; i++) {
      if (grid[i]) {
        const bit = 1 << (grid[i] - 1);
        rows[rowOf(i)] |= bit;
        cols[colOf(i)] |= bit;
        boxes[boxOf(i)] |= bit;
      }
    }

    let count = 0;
    let solution = null;

    function search() {
      let best = -1;
      let bestMask = 0;
      let bestCount = 10;
      for (let i = 0; i < 81; i++) {
        if (grid[i]) { continue; }
        const mask = ~(rows[rowOf(i)] | cols[colOf(i)] | boxes[boxOf(i)]) & 511;
        const n = POPCOUNT[mask];
        if (n < bestCount) {
          best = i; bestMask = mask; bestCount = n;
          if (n <= 1) { break; }
        }
      }
      if (best === -1) {              // no empty squares: a complete solution
        count++;
        if (!solution) { solution = grid.slice(); }
        return;
      }
      if (bestCount === 0) { return; } // dead end

      const digits = [];
      for (let d = 0; d < 9; d++) {
        if (bestMask & (1 << d)) { digits.push(d + 1); }
      }
      if (randomise) { shuffle(digits); }

      const r = rowOf(best), c = colOf(best), b = boxOf(best);
      for (const d of digits) {
        const bit = 1 << (d - 1);
        grid[best] = d;
        rows[r] |= bit; cols[c] |= bit; boxes[b] |= bit;
        search();
        grid[best] = 0;
        rows[r] &= ~bit; cols[c] &= ~bit; boxes[b] &= ~bit;
        if (count >= limit) { return; }
      }
    }

    search();
    return { count, solution };
  }

  // A puzzle with exactly one solution. Squares are removed from a full grid one at a time,
  // and a removal is only kept if the puzzle still has a single solution.
  function generate(givens) {
    const puzzle = solve(new Array(81).fill(0), 1, true).solution;
    let left = 81;
    for (const i of shuffle(Array.from({ length: 81 }, (_, k) => k))) {
      if (left <= givens) { break; }
      const keep = puzzle[i];
      puzzle[i] = 0;
      if (solve(puzzle.slice(), 2, false).count === 1) { left--; } else { puzzle[i] = keep; }
    }
    return puzzle;
  }

  // Squares that share a digit with another square in the same row, column or box.
  function findConflicts(values) {
    const bad = new Set();
    for (const unit of UNITS) {
      const seen = {};
      for (const i of unit) {
        if (values[i]) { (seen[values[i]] ||= []).push(i); }
      }
      for (const digit in seen) {
        if (seen[digit].length > 1) { seen[digit].forEach((i) => bad.add(i)); }
      }
    }
    return bad;
  }

  /* ---------- State ---------- */

  const state = {
    started: false,    // false until a game is started or restored
    level: 'normal',
    values: new Array(81).fill(0),
    given: new Array(81).fill(false),
    history: [],       // [{ i, prev }] moves that can be undone
    redo: [],          // [{ i, next }] moves that were undone and can be redone
    active: 0,         // square that keyboard input applies to
    pick: '',          // '' | '1'..'9' | 'clear'
    solved: false
  };

  const settings = { level: 'normal', conflicts: true, same: false, counts: false, sound: true, volume: 100, theme: 'standard' };

  function loadSettings() {
    try {
      const data = JSON.parse(localStorage.getItem(STORE_KEY));
      if (!data) { return; }
      if (['standard', 'neon', 'dark', 'retro'].includes(data.theme)) { settings.theme = data.theme; }
      if (LEVELS[data.level]) { settings.level = data.level; }
      if (typeof data.volume === 'number') { settings.volume = Math.max(0, Math.min(100, data.volume)); }
      ['conflicts', 'same', 'counts', 'sound'].forEach((key) => {
        if (typeof data[key] === 'boolean') { settings[key] = data[key]; }
      });
    } catch (e) { /* storage unavailable or corrupt: use defaults */ }
  }

  function saveSettings() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(settings)); } catch (e) { /* ignore */ }
  }

  /* ---------- Saved game ---------- */

  // Saves the game in progress. Nothing is kept once it is solved (or before one is started).
  function saveGame() {
    try {
      if (!state.started || state.solved) {
        localStorage.removeItem(GAME_KEY);
        return;
      }
      localStorage.setItem(GAME_KEY, JSON.stringify({
        level: state.level,
        values: state.values,
        given: state.given,
        history: state.history.slice(-UNDO_LIMIT),
        redo: state.redo.slice(-UNDO_LIMIT),
        active: state.active
      }));
    } catch (e) { /* storage unavailable or full: the game just won't be remembered */ }
  }

  // Restores a saved game. Returns false (and changes nothing) if there isn't a valid one.
  function loadGame() {
    try {
      const d = JSON.parse(localStorage.getItem(GAME_KEY));
      if (!d || !LEVELS[d.level]) { return false; }

      const eighty1 = (list, test) => Array.isArray(list) && list.length === 81 && list.every(test);
      const isDigit0 = (v) => Number.isInteger(v) && v >= 0 && v <= 9;
      if (!eighty1(d.values, isDigit0)) { return false; }
      if (!eighty1(d.given, (g) => typeof g === 'boolean')) { return false; }
      if (!d.given.some(Boolean) || !d.given.every((g, i) => !g || d.values[i] !== 0)) { return false; }
      if (!Array.isArray(d.history) || !d.history.every((m) =>
        m && Number.isInteger(m.i) && m.i >= 0 && m.i < 81 && isDigit0(m.prev) && !d.given[m.i])) { return false; }
      if (d.redo === undefined) { d.redo = []; }
      if (!Array.isArray(d.redo) || !d.redo.every((m) =>
        m && Number.isInteger(m.i) && m.i >= 0 && m.i < 81 && isDigit0(m.next) && !d.given[m.i])) { return false; }
      if (d.values.every(Boolean) && findConflicts(d.values).size === 0) { return false; } // already finished

      state.started = true;
      state.level = d.level;
      state.values = d.values;
      state.given = d.given;
      state.history = d.history;
      state.redo = d.redo;
      state.active = Number.isInteger(d.active) && d.active >= 0 && d.active < 81 ? d.active : Math.max(0, d.values.indexOf(0));
      state.pick = '';
      state.solved = false;
      return true;
    } catch (e) {
      return false;
    }
  }

  /* ---------- Sound ---------- */

  const sounds = { move: new Audio('./assets/sounds/move.mp3'), win: new Audio('./assets/sounds/win.mp3') };
  Object.values(sounds).forEach((a) => { a.preload = 'auto'; });

  function play(name) {
    if (!settings.sound) { return; }
    try {
      const audio = sounds[name];
      audio.volume = settings.volume / 100;
      audio.currentTime = 0;
      const p = audio.play();
      if (p && p.catch) { p.catch(() => { /* autoplay blocked */ }); }
    } catch (e) { /* ignore */ }
  }

  /* ---------- Build the board ---------- */

  const boardEl = $('board');
  const statusEl = $('status');
  const cells = [];

  for (let r = 0; r < 9; r++) {
    const row = document.createElement('div');
    row.className = 'row';
    row.setAttribute('role', 'row');
    for (let c = 0; c < 9; c++) {
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = 'cell';
      cell.setAttribute('role', 'gridcell');
      cell.dataset.i = String(r * 9 + c);
      if (c % 3 === 2 && c < 8) { cell.classList.add('box-r'); }
      if (r % 3 === 2 && r < 8) { cell.classList.add('box-b'); }
      if ((Math.floor(r / 3) + Math.floor(c / 3)) % 2 === 1) { cell.classList.add('alt'); }
      row.appendChild(cell);
      cells.push(cell);
    }
    boardEl.appendChild(row);
  }

  const pickButtons = Array.prototype.slice.call(document.querySelectorAll('[data-pick]'));
  const digitButtons = pickButtons.filter((b) => DIGIT.test(b.dataset.pick));
  const clearButton = pickButtons.find((b) => b.dataset.pick === 'clear');

  /* ---------- Rendering ---------- */

  function countOf(digit) {
    let n = 0;
    for (let i = 0; i < 81; i++) { if (state.values[i] === digit) { n++; } }
    return n;
  }

  // Digit whose squares are highlighted by "Show same".
  function highlightDigit() {
    if (!settings.same) { return 0; }
    if (DIGIT.test(state.pick)) { return Number(state.pick); }
    return state.pick === '' ? state.values[state.active] : 0;
  }

  function setStatus(text, solved) {
    statusEl.textContent = text;
    statusEl.classList.toggle('is-solved', Boolean(solved));
  }

  function render() {
    const conflicts = settings.conflicts ? findConflicts(state.values) : new Set();
    const same = highlightDigit();

    cells.forEach((cell, i) => {
      const v = state.values[i];
      const isGiven = state.given[i];
      const isBad = conflicts.has(i);
      cell.textContent = v || '';
      cell.classList.toggle('user', Boolean(v) && !isGiven);
      cell.classList.toggle('conflict', isBad);
      cell.classList.toggle('same', same !== 0 && v === same);
      cell.classList.toggle('active', i === state.active);
      cell.tabIndex = i === state.active ? 0 : -1;
      cell.setAttribute('aria-label',
        'Row ' + (rowOf(i) + 1) + ', column ' + (colOf(i) + 1) + ', ' + (v || 'empty') +
        (isGiven ? ', given' : '') + (isBad ? ', conflict' : ''));
    });

    digitButtons.forEach((btn) => {
      const digit = Number(btn.dataset.pick);
      const n = countOf(digit);
      btn.querySelector('.count').textContent = n;
      btn.classList.toggle('done', n >= 9);
      btn.setAttribute('aria-pressed', String(state.pick === btn.dataset.pick));
      btn.setAttribute('aria-label', n >= 9 ? digit + ', all placed' :
        settings.counts ? digit + ', ' + n + ' placed' : String(digit));
    });
    clearButton.setAttribute('aria-pressed', String(state.pick === 'clear'));

    $('selector').classList.toggle('show-counts', settings.counts);
    const hasEntries = state.values.some((v, i) => v && !state.given[i]);
    $('undo').disabled = state.history.length === 0 || state.solved;
    $('redo').disabled = state.redo.length === 0 || state.solved;
    $('restart').disabled = !state.started || !hasEntries;

    const left = state.values.filter((v) => !v).length;
    $('levellabel').textContent = !state.started ? 'No game in progress' :
      'Level: ' + LEVEL_LABEL[state.level] + ' \u00b7 ' +
      (state.solved ? 'complete' : left + (left === 1 ? ' square left' : ' squares left'));
  }

  /* ---------- Game actions ---------- */

  // Re-checks for a finished puzzle, then redraws.
  function refresh() {
    const wasSolved = state.solved;
    state.solved = state.started && state.values.every(Boolean) && findConflicts(state.values).size === 0;

    // Once all nine of a number are placed, stop placing it.
    if (DIGIT.test(state.pick) && countOf(Number(state.pick)) >= 9) { state.pick = ''; }

    render();
    saveGame();

    if (state.solved && !wasSolved) {
      play('win');
      boardEl.classList.add('solved');
      setStatus('Solved! Well done.', true);
      if (typeof window.setGameMenuOpen === 'function') { window.setGameMenuOpen(true); }
    }
  }

  // Sets square i to v (0 clears it). Returns true if anything changed.
  function place(i, v) {
    if (!state.started || state.solved || state.given[i] || state.values[i] === v) { return false; }
    state.history.push({ i, prev: state.values[i] });
    state.redo = []; // a new move ends the "redo" branch
    state.values[i] = v;
    play('move');
    return true;
  }

  // Undo steps back one move at a time.
  function undo() {
    if (!state.started || state.solved || state.history.length === 0) { return; }
    const move = state.history.pop();
    state.redo.push({ i: move.i, next: state.values[move.i] });
    state.values[move.i] = move.prev;
    state.active = move.i;
    play('move');
    refresh();
  }

  // Redo re-applies the most recently undone move.
  function redo() {
    if (!state.started || state.solved || state.redo.length === 0) { return; }
    const move = state.redo.pop();
    state.history.push({ i: move.i, prev: state.values[move.i] });
    state.values[move.i] = move.next;
    state.active = move.i;
    play('move');
    refresh();
  }

  // Restart removes every move and restarts the same puzzle (same level, same options).
  function restartGame() {
    if (!state.started || !state.values.some((v, i) => v && !state.given[i])) { return; }
    if (!state.solved && !window.confirm('Restart this puzzle and erase your moves?')) { return; }
    state.values = state.values.map((v, i) => (state.given[i] ? v : 0));
    state.history = [];
    state.redo = [];
    state.pick = '';
    state.solved = false;
    state.active = Math.max(0, state.values.indexOf(0));
    boardEl.classList.remove('solved');
    const left = state.values.filter((v) => !v).length;
    setStatus('Puzzle restarted: ' + left + ' squares to fill.');
    refresh();
  }

  function newGame() {
    const level = settings.level;
    const puzzle = generate(LEVELS[level]);
    state.started = true;
    state.level = level;
    state.values = puzzle.slice();
    state.given = puzzle.map(Boolean);
    state.history = [];
    state.redo = [];
    state.pick = '';
    state.solved = false;
    state.active = Math.max(0, puzzle.indexOf(0));
    boardEl.classList.remove('solved');

    const left = puzzle.filter((v) => !v).length;
    setStatus('New ' + LEVEL_LABEL[level] + ' puzzle: ' + left + ' squares to fill. ' + HINT);
    refresh();
  }

  // Starting over throws away a game that has moves in it, so check first.
  function startRequested() {
    const inProgress = state.started && !state.solved && state.history.length > 0;
    if (inProgress && !window.confirm('Start a new game? Your current game will be lost.')) { return; }
    newGame();
  }

  function applyPick(i) {
    const pick = state.pick;
    if (pick === 'clear') {
      place(i, 0);
    } else if (DIGIT.test(pick)) {
      const digit = Number(pick);
      place(i, state.values[i] === digit ? 0 : digit); // tapping the same number again clears it
    }
  }

  /* ---------- Events ---------- */

  boardEl.addEventListener('click', (e) => {
    const cell = e.target.closest('.cell');
    if (!cell) { return; }
    const i = Number(cell.dataset.i);
    state.active = i;
    if (!state.given[i]) { applyPick(i); }
    refresh();
  });

  boardEl.addEventListener('keydown', (e) => {
    const cell = e.target.closest('.cell');
    if (!cell || e.ctrlKey || e.metaKey || e.altKey) { return; }
    const i = Number(cell.dataset.i);
    const r = rowOf(i), c = colOf(i);
    let next = null;

    switch (e.key) {
      case 'ArrowUp': next = r > 0 ? i - 9 : i; break;
      case 'ArrowDown': next = r < 8 ? i + 9 : i; break;
      case 'ArrowLeft': next = c > 0 ? i - 1 : i; break;
      case 'ArrowRight': next = c < 8 ? i + 1 : i; break;
      case 'Home': next = r * 9; break;
      case 'End': next = r * 9 + 8; break;
      case 'Backspace': case 'Delete': case '0':
        e.preventDefault();
        state.active = i;
        place(i, 0);
        refresh();
        return;
      default:
        if (DIGIT.test(e.key)) {
          e.preventDefault();
          state.active = i;
          place(i, Number(e.key));
          refresh();
        }
        return;
    }

    e.preventDefault();
    state.active = next;
    render();
    cells[next].focus();
  });

  // Number picker and Erase: choose again to switch off.
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-pick]');
    if (!btn) { return; }
    state.pick = state.pick === btn.dataset.pick ? '' : btn.dataset.pick;
    render();
  });

  // Buttons with data-action (menu items close the menu themselves via game-menu.js).
  const aboutDialog = $('about');
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) { return; }
    if (btn.dataset.action === 'newGame') { startRequested(); }
    if (btn.dataset.action === 'undo') { undo(); }
    if (btn.dataset.action === 'redo') { redo(); }
    if (btn.dataset.action === 'restart') { restartGame(); }
    if (btn.dataset.action === 'about') { aboutDialog.showModal(); }
  });

  // Click on the dimmed backdrop closes the About dialog.
  aboutDialog.addEventListener('click', (e) => {
    if (e.target === aboutDialog) { aboutDialog.close(); }
  });

  // Ctrl/Cmd+Z undoes; Ctrl/Cmd+Y or Ctrl/Cmd+Shift+Z redoes.
  document.addEventListener('keydown', (e) => {
    if (!(e.ctrlKey || e.metaKey) || aboutDialog.open) { return; }
    const key = e.key.toLowerCase();
    if (key === 'z' && !e.shiftKey) { e.preventDefault(); undo(); }
    else if (key === 'y' || (key === 'z' && e.shiftKey)) { e.preventDefault(); redo(); }
  });

  /* ---------- Menu settings ---------- */

  const optionBoxes = { conflicts: $('opt-conflicts'), same: $('opt-same'), counts: $('opt-counts') };
  const soundToggle = $('opt-sound');
  const volumeSlider = $('sound-volume');

  function syncSoundMenu() {
    soundToggle.value = settings.sound ? '1' : '0';
    soundToggle.setAttribute('aria-checked', String(settings.sound));
    $('sound-label').textContent = settings.sound ? 'On' : 'Off';
    volumeSlider.value = settings.volume;
    volumeSlider.disabled = !settings.sound;
    $('volume-label').textContent = settings.volume + '%';
    volumeSlider.setAttribute('aria-valuetext', settings.volume + '%');
  }

  function syncMenu() {
    document.querySelector('input[name="level"][value="' + settings.level + '"]').checked = true;
    Object.keys(optionBoxes).forEach((key) => { optionBoxes[key].checked = settings[key]; });
    syncSoundMenu();
    document.documentElement.setAttribute('data-theme', settings.theme);
    document.querySelector('input[name="theme"][value="' + settings.theme + '"]').checked = true;
  }

  document.querySelectorAll('input[name="theme"]').forEach((radio) => {
    radio.addEventListener('change', () => {
      settings.theme = radio.value;
      document.documentElement.setAttribute('data-theme', settings.theme);
      saveSettings();
    });
  });

  document.querySelectorAll('input[name="level"]').forEach((radio) => {
    radio.addEventListener('change', () => {
      settings.level = radio.value;
      saveSettings();
    });
  });

  Object.keys(optionBoxes).forEach((key) => {
    optionBoxes[key].addEventListener('change', () => {
      settings[key] = optionBoxes[key].checked;
      saveSettings();
      render();
    });
  });

  soundToggle.addEventListener('click', () => {
    settings.sound = !settings.sound;
    syncSoundMenu();
    saveSettings();
  });
  volumeSlider.addEventListener('input', () => {
    settings.volume = Number(volumeSlider.value);
    syncSoundMenu();
    saveSettings();
  });

  /* ---------- Start ---------- */

  loadSettings();
  syncMenu();

  if (loadGame()) {
    // A game was in progress: carry straight on.
    setStatus('Welcome back. Your game was saved.');
    refresh();
  } else {
    // Nothing to resume: open the menu so a level can be chosen and the game started.
    setStatus('Choose your options, then select New game.');
    refresh();
    window.addEventListener('sudokuSplashFinished', () => {
      if (typeof window.setGameMenuOpen === 'function') { window.setGameMenuOpen(true); }
    }, { once: true });
  }
})();

