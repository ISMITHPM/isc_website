/* Tic-Tac-Toe | Ian Smith Consulting
   Single script (replaces ttt.js, tttgame.js and jQuery). */
(function () {
  'use strict';

  var LINES = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
  ];
  var STORE_KEY = 'isc-ttt-v2';
  var COMPUTER_DELAY = 450; // ms, so the computer's move is visible

  function $(id) { return document.getElementById(id); }

  var cells = Array.prototype.slice.call(document.querySelectorAll('.game-field'));
  var boardEl = $('board');
  var statusEl = $('status');
  var dialog = $('start');
  var backdrop = $('backdrop');
  var closeBtn = $('close-start');
  var actionsEl = $('game-actions');
  var pieceButtons = Array.prototype.slice.call(document.querySelectorAll('.box'));

  var state = {
    board: ['', '', '', '', '', '', '', '', ''],
    human: 'X',
    computer: 'O',
    turn: '',          // 'human' | 'computer'
    active: false,     // a game is in progress
    started: false,    // at least one game has been started
    level: 'Hard',
    computerFirst: true
  };

  var saved = { scores: { won: 0, lost: 0, drawn: 0 }, sound: true };
  var computerTimer = null;
  var lastFocus = null;

  /* ---------- Storage (safe if blocked) ---------- */

  function loadSaved() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (!raw) { return; }
      var data = JSON.parse(raw);
      if (data && data.scores) {
        saved.scores.won = +data.scores.won || 0;
        saved.scores.lost = +data.scores.lost || 0;
        saved.scores.drawn = +data.scores.drawn || 0;
      }
      if (data && typeof data.sound === 'boolean') { saved.sound = data.sound; }
    } catch (e) { /* ignore */ }
  }

  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(saved)); } catch (e) { /* ignore */ }
  }

  /* ---------- Sound ---------- */

  var audio = new Audio('./assets/click.wav');
  audio.preload = 'auto';

  function playClick() {
    if (!saved.sound) { return; }
    try {
      audio.currentTime = 0;
      var p = audio.play();
      if (p && p.catch) { p.catch(function () { /* autoplay blocked */ }); }
    } catch (e) { /* ignore */ }
  }

  /* ---------- Rules ---------- */

  function winningLine(board) {
    for (var i = 0; i < LINES.length; i++) {
      var l = LINES[i];
      if (board[l[0]] && board[l[0]] === board[l[1]] && board[l[0]] === board[l[2]]) {
        return l;
      }
    }
    return null;
  }

  function isFull(board) {
    for (var i = 0; i < 9; i++) { if (!board[i]) { return false; } }
    return true;
  }

  function emptyCells(board) {
    var out = [];
    for (var i = 0; i < 9; i++) { if (!board[i]) { out.push(i); } }
    return out;
  }

  /* ---------- Computer players ---------- */

  function randomItem(list) { return list[Math.floor(Math.random() * list.length)]; }

  // The empty cell that completes a line for `mark`, or -1.
  function completingMove(board, mark) {
    for (var i = 0; i < LINES.length; i++) {
      var l = LINES[i], count = 0, empty = -1;
      for (var j = 0; j < 3; j++) {
        if (board[l[j]] === mark) { count++; } else if (!board[l[j]]) { empty = l[j]; }
      }
      if (count === 2 && empty !== -1) { return empty; }
    }
    return -1;
  }

  function easyMove(board) {
    return randomItem(emptyCells(board));
  }

  function mediumMove(board) {
    var m = completingMove(board, state.computer);   // win if possible
    if (m === -1) { m = completingMove(board, state.human); } // otherwise block
    if (m === -1 && !board[4]) { m = 4; }
    return m !== -1 ? m : randomItem(emptyCells(board));
  }

  function minimax(board, computerTurn, depth, alpha, beta) {
    var line = winningLine(board);
    if (line) { return board[line[0]] === state.computer ? 10 - depth : depth - 10; }
    if (isFull(board)) { return 0; }

    var mark = computerTurn ? state.computer : state.human;
    var best = computerTurn ? -Infinity : Infinity;
    for (var i = 0; i < 9; i++) {
      if (board[i]) { continue; }
      board[i] = mark;
      var score = minimax(board, !computerTurn, depth + 1, alpha, beta);
      board[i] = '';
      if (computerTurn) {
        best = Math.max(best, score);
        alpha = Math.max(alpha, best);
      } else {
        best = Math.min(best, score);
        beta = Math.min(beta, best);
      }
      if (beta <= alpha) { break; }
    }
    return best;
  }

  function hardMove(board) {
    if (emptyCells(board).length === 9) { return 4; }
    var work = board.slice();
    var bestScore = -Infinity, bestMoves = [];
    for (var i = 0; i < 9; i++) {
      if (work[i]) { continue; }
      work[i] = state.computer;
      var score = minimax(work, false, 1, -Infinity, Infinity);
      work[i] = '';
      if (score > bestScore) { bestScore = score; bestMoves = [i]; }
      else if (score === bestScore) { bestMoves.push(i); }
    }
    return randomItem(bestMoves); // equally good moves: vary the play
  }

  function chooseMove() {
    if (state.level === 'Easy') { return easyMove(state.board); }
    if (state.level === 'Medium') { return mediumMove(state.board); }
    return hardMove(state.board);
  }

  /* ---------- Rendering ---------- */

  function setStatus(text, over) {
    statusEl.textContent = text;
    statusEl.classList.toggle('is-over', !!over);
  }

  function renderCell(i) {
    var cell = cells[i], mark = state.board[i];
    cell.textContent = '';
    if (mark) {
      var piece = document.createElement('span');
      piece.className = 'piece ' + (mark === 'X' ? 'xpiece' : 'opiece');
      piece.setAttribute('aria-hidden', 'true');
      cell.appendChild(piece);
    }
    cell.setAttribute('aria-label',
      'Row ' + (Math.floor(i / 3) + 1) + ', column ' + (i % 3 + 1) + ', ' + (mark || 'empty'));
  }

  // aria-disabled (not disabled) so keyboard focus is never lost.
  function updateInteractivity() {
    var canPlay = state.active && state.turn === 'human';
    boardEl.classList.toggle('active', canPlay);
    for (var i = 0; i < 9; i++) {
      cells[i].setAttribute('aria-disabled', canPlay && !state.board[i] ? 'false' : 'true');
    }
  }

  function renderScores() {
    $('computerscore').textContent = saved.scores.lost;
    $('playerscore').textContent = saved.scores.won;
    $('drawscore').textContent = saved.scores.drawn;
    $('level').textContent = state.level;
  }

  function renderSound() {
    var btn = $('sound-toggle');
    btn.textContent = 'Sound: ' + (saved.sound ? 'on' : 'off');
    btn.setAttribute('aria-pressed', saved.sound ? 'true' : 'false');
  }

  /* ---------- Game flow ---------- */

  function placeMark(i, mark) {
    state.board[i] = mark;
    renderCell(i);
    playClick();

    var line = winningLine(state.board);
    if (line) {
      endGame(mark === state.human ? 'human' : 'computer', line);
    } else if (isFull(state.board)) {
      endGame('draw');
    } else {
      state.turn = mark === state.human ? 'computer' : 'human';
      if (state.turn === 'computer') {
        setStatus('Computer is thinking…');
        scheduleComputer();
      } else {
        setStatus('Your turn');
      }
      updateInteractivity();
    }
  }

  function scheduleComputer() {
    clearTimeout(computerTimer);
    computerTimer = setTimeout(function () {
      computerTimer = null;
      if (state.active && state.turn === 'computer') {
        placeMark(chooseMove(), state.computer);
      }
    }, COMPUTER_DELAY);
  }

  function onCellClick(i) {
    if (!state.active || state.turn !== 'human' || state.board[i]) { return; }
    placeMark(i, state.human);
  }

  function endGame(result, line) {
    state.active = false;
    state.turn = '';
    clearTimeout(computerTimer);
    computerTimer = null;

    if (line) { line.forEach(function (i) { cells[i].classList.add('win'); }); }

    if (result === 'human') {
      saved.scores.won++;
      setStatus('You win!', true);
    } else if (result === 'computer') {
      saved.scores.lost++;
      setStatus('Computer wins', true);
    } else {
      saved.scores.drawn++;
      setStatus('It’s a draw', true);
    }
    save();
    renderScores();
    updateInteractivity();

    // Alternate who starts the next game.
    state.computerFirst = !state.computerFirst;
    document.querySelector('input[name="rdofirst"][value="' +
      (state.computerFirst ? 'computer' : 'player') + '"]').checked = true;

    actionsEl.hidden = false;
    $('play-again').focus();
  }

  function startGame() {
    clearTimeout(computerTimer);
    computerTimer = null;

    state.level = document.querySelector('input[name="rdolevel"]:checked').value;
    state.computerFirst =
      document.querySelector('input[name="rdofirst"]:checked').value === 'computer';
    state.board = ['', '', '', '', '', '', '', '', ''];
    state.active = true;
    state.started = true;
    state.turn = state.computerFirst ? 'computer' : 'human';

    cells.forEach(function (cell, i) {
      cell.classList.remove('win');
      renderCell(i);
    });
    actionsEl.hidden = true;
    renderScores();
    updateInteractivity();
    closeDialog(false);

    if (state.turn === 'computer') {
      setStatus('Computer is thinking…');
      scheduleComputer();
    } else {
      setStatus('Your turn');
    }
    cells[0].focus({ preventScroll: true });
  }

  /* ---------- Dialog ---------- */

  var inertTargets = ['top_bar', 'mainsection'];

  function setInert(on) {
    inertTargets.forEach(function (id) {
      var el = $(id);
      if (el) { if (on) { el.setAttribute('inert', ''); } else { el.removeAttribute('inert'); } }
    });
    var footer = document.querySelector('.site-footer');
    if (footer) { if (on) { footer.setAttribute('inert', ''); } else { footer.removeAttribute('inert'); } }
  }

  function openDialog() {
    lastFocus = document.activeElement;
    dialog.hidden = false;
    backdrop.hidden = false;
    closeBtn.hidden = !state.started;
    setInert(true);
    var radio = document.querySelector('input[name="rdolevel"]:checked');
    if (radio) { radio.focus({ preventScroll: true }); }
  }

  function closeDialog(restoreFocus) {
    dialog.hidden = true;
    backdrop.hidden = true;
    setInert(false);
    if (restoreFocus && lastFocus && lastFocus.focus) { lastFocus.focus(); }
  }

  function setPiece(mark) {
    state.human = mark;
    state.computer = mark === 'X' ? 'O' : 'X';
    pieceButtons.forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-mark') === mark ? 'true' : 'false');
    });
  }

  /* ---------- Wiring ---------- */

  cells.forEach(function (cell, i) {
    cell.addEventListener('click', function () { onCellClick(i); });
  });

  pieceButtons.forEach(function (b) {
    b.addEventListener('click', function () { setPiece(b.getAttribute('data-mark')); });
  });

  $('new-game-form').addEventListener('submit', function (e) {
    e.preventDefault();
    startGame();
  });

  closeBtn.addEventListener('click', function () { closeDialog(true); });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !dialog.hidden && state.started) { closeDialog(true); }
  });

  $('play-again').addEventListener('click', startGame);
  $('change-settings').addEventListener('click', openDialog);

  $('menu-new-game').addEventListener('click', function () {
    if (typeof setGameMenuOpen === 'function') { setGameMenuOpen(false); }
    openDialog();
  });

  $('sound-toggle').addEventListener('click', function () {
    saved.sound = !saved.sound;
    save();
    renderSound();
  });

  $('reset-scores').addEventListener('click', function () {
    if (window.confirm('Reset all scores to zero?')) {
      saved.scores = { won: 0, lost: 0, drawn: 0 };
      save();
      renderScores();
    }
  });

  /* ---------- Init ---------- */

  loadSaved();
  setPiece('X');
  state.level = document.querySelector('input[name="rdolevel"]:checked').value;
  renderScores();
  renderSound();
  updateInteractivity();
  openDialog();
})();
