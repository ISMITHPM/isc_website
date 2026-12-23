/* Tic-Tac-Toe | Ian Smith Consulting
   Single script for the game. */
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
  var aboutDialog = $('about');
  var actionsEl = $('game-actions');
  var pieceButtons = Array.prototype.slice.call(document.querySelectorAll('.box'));
  var boardFocusIndex = 0;
  var selectedPiece = 'X';

  var state = {
    board: ['', '', '', '', '', '', '', '', ''],
    human: 'X',
    computer: 'O',
    turn: '',          // 'human' | 'computer'
    mode: '1',
    active: false,     // a game is in progress
    started: false,    // at least one game has been started
    level: 'Hard',
    computerFirst: true,
    player1Starts: true
  };

  var saved = {
    scores: { won: 0, lost: 0, drawn: 0 },
    twoPlayerScores: { player1: 0, player2: 0, drawn: 0 },
    sound: true,
    volume: 1,
    options: { level: 'Hard', computerFirst: true, piece: 'X', theme: 'standard', mode: '1' }
  };
  var computerTimer = null;
  var demo = {
    enabled: false, running: false, timer: null, games: 0,
    scores: [0, 0], draws: 0, first: 0, level: 'Hard'
  };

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
      if (data && data.twoPlayerScores) {
        saved.twoPlayerScores.player1 = +data.twoPlayerScores.player1 || 0;
        saved.twoPlayerScores.player2 = +data.twoPlayerScores.player2 || 0;
        saved.twoPlayerScores.drawn = +data.twoPlayerScores.drawn || 0;
      }
      if (data && typeof data.sound === 'boolean') { saved.sound = data.sound; }
      if (data && typeof data.volume === 'number' && Number.isFinite(data.volume)) {
        saved.volume = Math.max(0, Math.min(1, data.volume));
      }
      if (data && data.options) {
        if (data.options.mode === '1' || data.options.mode === '2') saved.options.mode = data.options.mode;
        if (['Easy', 'Medium', 'Hard'].indexOf(data.options.level) !== -1) {
          saved.options.level = data.options.level;
        }
        if (typeof data.options.computerFirst === 'boolean') {
          saved.options.computerFirst = data.options.computerFirst;
        }
        if (data.options.piece === 'X' || data.options.piece === 'O') {
          saved.options.piece = data.options.piece;
        }
        if (['standard', 'neon', 'retro', 'dark'].indexOf(data.options.theme) !== -1) {
          saved.options.theme = data.options.theme;
        }
      }
    } catch (e) { /* ignore */ }
  }

  function save() {
    try {
      var level = document.querySelector('input[name="rdolevel"]:checked');
      var first = document.querySelector('input[name="rdofirst"]:checked');
      saved.options.level = level ? level.value : state.level;
      saved.options.computerFirst = first ? first.value === 'computer' : state.computerFirst;
      saved.options.piece = selectedPiece;
      var mode = document.querySelector('input[name="rdomode"]:checked');
      saved.options.mode = mode ? mode.value : saved.options.mode;
      var themeChoice = document.querySelector('input[name="theme"]:checked');
      saved.options.theme = themeChoice ? themeChoice.value : 'standard';
      localStorage.setItem(STORE_KEY, JSON.stringify(saved));
    } catch (e) { /* ignore */ }
  }

  /* ---------- Sound ---------- */

  var audio = new Audio('./assets/sounds/click.wav');
  audio.preload = 'auto';
  var winAudio = new Audio('./assets/sounds/win.mp3');
  winAudio.preload = 'auto';
  var winSoundPlayed = false;

  function playClick() {
    if (!saved.sound) { return; }
    try {
      audio.currentTime = 0;
      var p = audio.play();
      if (p && p.catch) { p.catch(function () { /* autoplay blocked */ }); }
    } catch (e) { /* ignore */ }
  }

  function playWin() {
    if (winSoundPlayed) { return; }
    winSoundPlayed = true;
    if (!saved.sound) { return; }
    try {
      winAudio.currentTime = 0;
      var p = winAudio.play();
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

  function minimax(board, computerTurn, depth, alpha, beta, computer, human) {
    var line = winningLine(board);
    if (line) { return board[line[0]] === computer ? 10 - depth : depth - 10; }
    if (isFull(board)) { return 0; }

    var mark = computerTurn ? computer : human;
    var best = computerTurn ? -Infinity : Infinity;
    for (var i = 0; i < 9; i++) {
      if (board[i]) { continue; }
      board[i] = mark;
      var score = minimax(board, !computerTurn, depth + 1, alpha, beta, computer, human);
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

  function hardMove(board, computer, human) {
    var work = board.slice();
    var bestScore = -Infinity, bestMoves = [];
    for (var i = 0; i < 9; i++) {
      if (work[i]) { continue; }
      work[i] = computer;
      var score = minimax(work, false, 1, -Infinity, Infinity, computer, human);
      work[i] = '';
      if (score > bestScore) { bestScore = score; bestMoves = [i]; }
      else if (score === bestScore) { bestMoves.push(i); }
    }
    return randomItem(bestMoves); // equally good moves: vary the play
  }

  function chooseMove() {
    if (state.level === 'Easy') { return easyMove(state.board); }
    if (state.level === 'Medium') { return mediumMove(state.board); }
    return hardMove(state.board, state.computer, state.human);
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
    var canPlay = state.active && !demo.enabled && state.turn !== 'computer';
    boardEl.classList.toggle('active', canPlay);
    for (var i = 0; i < 9; i++) {
      cells[i].setAttribute('aria-disabled', canPlay && !state.board[i] ? 'false' : 'true');
      cells[i].tabIndex = i === boardFocusIndex ? 0 : -1;
    }
  }

  function moveBoardFocus(i, key) {
    var row = Math.floor(i / 3), col = i % 3;
    if (key === 'ArrowUp' && row > 0) { i -= 3; }
    else if (key === 'ArrowDown' && row < 2) { i += 3; }
    else if (key === 'ArrowLeft' && col > 0) { i--; }
    else if (key === 'ArrowRight' && col < 2) { i++; }
    else { return; }
    boardFocusIndex = i;
    updateInteractivity();
    cells[i].focus();
  }

  function renderScores() {
    $('computerscore').textContent = saved.scores.lost;
    $('playerscore').textContent = saved.scores.won;
    $('drawscore').textContent = saved.scores.drawn;
    $('level').textContent = state.level;
    $('player1score').textContent = saved.twoPlayerScores.player1;
    $('player2score').textContent = saved.twoPlayerScores.player2;
    $('multidrawscore').textContent = saved.twoPlayerScores.drawn;
    var multi = saved.options.mode === '2';
    document.querySelectorAll('.single-score').forEach(function (el) { el.hidden = multi; });
    document.querySelectorAll('.multi-score').forEach(function (el) { el.hidden = !multi; });
    $('single-player-options').hidden = multi;
    $('game-options-legend').textContent = multi ? 'Scores' : 'Game options';
    $('mode-label').textContent = multi ? '2-Player' : '1-Player';
    $('level-display').hidden = multi;
    $('reset-scores').textContent = multi ? 'Reset 2-player scores' : 'Reset 1-player scores';
    if (demo.enabled) {
      $('mode-label').textContent = 'Demo';
      $('level-display').hidden = false;
      $('level').textContent = demo.level;
    }
  }

  function renderSound() {
    var btn = $('sound-toggle');
    btn.querySelector('.slider-value').textContent = saved.sound ? 'On' : 'Off';
    btn.setAttribute('aria-checked', saved.sound ? 'true' : 'false');
    $('sound-volume').disabled = !saved.sound;
    $('sound-volume').value = Math.round(saved.volume * 100);
    $('volume-value').textContent = Math.round(saved.volume * 100) + '%';
    audio.volume = saved.volume;
    winAudio.volume = saved.volume;
  }

  /* ---------- Game flow ---------- */

  function placeMark(i, mark) {
    state.board[i] = mark;
    renderCell(i);
    playClick();

    var line = winningLine(state.board);
    if (line) {
      endGame(state.mode === '2' ? (mark === 'X' ? 'player1' : 'player2') : (mark === state.human ? 'human' : 'computer'), line);
    } else if (isFull(state.board)) {
      endGame('draw');
    } else {
      state.turn = state.mode === '2' ? (mark === 'X' ? 'player2' : 'player1') : (mark === state.human ? 'computer' : 'human');
      if (state.turn === 'computer') {
        setStatus('Computer (' + state.computer + ') is thinking…');
        scheduleComputer();
      } else {
        setStatus(state.mode === '2' ? (state.turn === 'player1' ? 'Player 1 (X) to move' : 'Player 2 (O) to move') : 'Your turn (' + state.human + ')');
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
    if (demo.enabled || !state.active || state.turn === 'computer' || state.board[i]) { return; }
    placeMark(i, state.mode === '2' ? (state.turn === 'player1' ? 'X' : 'O') : state.human);
  }

  function endGame(result, line) {
    state.active = false;
    state.turn = '';
    clearTimeout(computerTimer);
    computerTimer = null;

    if (line) { playWin(); }

    if (line) {
      line.forEach(function (i) { cells[i].classList.add('win'); });
      var lineIndex = LINES.findIndex(function (candidate) {
        return candidate.every(function (cellIndex) { return line.indexOf(cellIndex) !== -1; });
      });
      var winningColor = getComputedStyle(document.documentElement).getPropertyValue(
        '--ttt-win-line'
      ).trim();
      boardEl.classList.add('win-line-' + lineIndex);
      boardEl.style.setProperty('--win-line-color', winningColor);
    }
    boardEl.classList.toggle('draw', result === 'draw');

    if (result === 'human') {
      saved.scores.won++;
      setStatus('You win as ' + state.human + '!', true);
    } else if (result === 'computer') {
      saved.scores.lost++;
      setStatus('Computer wins as ' + state.computer, true);
    } else if (result === 'draw' && state.mode !== '2') {
      saved.scores.drawn++;
      setStatus('It’s a draw', true);
    }
    if (state.mode === '2') {
      if (result === 'player1') saved.twoPlayerScores.player1++;
      else if (result === 'player2') saved.twoPlayerScores.player2++;
      else saved.twoPlayerScores.drawn++;
      setStatus(result === 'player1' ? 'Player 1 (X) wins!' : result === 'player2' ? 'Player 2 (O) wins!' : 'It’s a draw', true);
    }
    save();
    renderScores();
    updateInteractivity();

    // Alternate the starting player in 2-player games.
    if (state.mode === '2') state.player1Starts = !state.player1Starts;
    state.computerFirst = !state.computerFirst;
    document.querySelector('input[name="rdofirst"][value="' +
      (state.computerFirst ? 'computer' : 'player') + '"]').checked = true;
    document.querySelector('input[name="rdofirst"]:checked').dispatchEvent(new Event('change', { bubbles: true }));

    actionsEl.hidden = false;
    $('play-again').focus();
  }

  function demoMove(mark) {
    var other = mark === 'X' ? 'O' : 'X';
    var board = state.board;
    if (demo.level === 'Easy') return easyMove(board);
    if (demo.level === 'Medium') {
      var move = completingMove(board, mark);
      if (move === -1) move = completingMove(board, other);
      if (move === -1 && !board[4]) move = 4;
      return move === -1 ? easyMove(board) : move;
    }
    return hardMove(board, mark, other);
  }

  function renderDemo() {
    $('demo-panel').hidden = !demo.enabled;
    $('demo-score-1').textContent = demo.scores[0];
    $('demo-score-2').textContent = demo.scores[1];
    $('demo-draws').textContent = demo.draws;
    $('demo-stop').disabled = !demo.running;
    $('demo-resume').disabled = demo.running;
  }

  function scheduleDemo(callback, delay) {
    clearTimeout(demo.timer);
    if (!demo.running) return;
    demo.timer = setTimeout(function () {
      demo.timer = null;
      if (demo.enabled && demo.running) callback();
    }, delay);
  }

  function demoDelay() {
    return Math.max(55, Math.round(650 * Math.pow(0.82, demo.games)));
  }

  function resetBoard() {
    state.board = ['', '', '', '', '', '', '', '', ''];
    cells.forEach(function (cell, i) {
      cell.classList.remove('win');
      renderCell(i);
    });
    boardEl.classList.remove('draw');
    boardEl.className = boardEl.className.replace(/\bwin-line-\d+\b/g, '').trim();
    boardEl.style.removeProperty('--win-line-color');
  }

  function nextDemoGame() {
    resetBoard();
    state.active = true;
    // Alternate which computer owns X. Optimal moves are chosen randomly on ties.
    demo.first = demo.games % 2;
    state.turn = 'X';
    // The board starts empty; the first move is randomized when play begins.
    winSoundPlayed = false;
    updateInteractivity();
    setStatus('Demo game ' + (demo.games + 1) + ' - ' + demo.level);
    scheduleDemo(demoStep, demoDelay());
  }

  function demoStep() {
    var mark = state.turn;
    var i = emptyCells(state.board).length === 9 ? easyMove(state.board) : demoMove(mark);
    state.board[i] = mark;
    renderCell(i);
    playClick();
    var line = winningLine(state.board);
    if (line || isFull(state.board)) {
      state.active = false;
      var winner = mark === 'X' ? demo.first : 1 - demo.first;
      if (line) {
        demo.scores[winner]++;
        playWin();
        line.forEach(function (cell) { cells[cell].classList.add('win'); });
        var index = LINES.findIndex(function (candidate) {
          return candidate.every(function (cell) { return line.indexOf(cell) !== -1; });
        });
        boardEl.classList.add('win-line-' + index);
        boardEl.style.setProperty('--win-line-color', getComputedStyle(document.documentElement).getPropertyValue('--ttt-win-line').trim());
      } else {
        demo.draws++;
        boardEl.classList.add('draw');
      }
      demo.games++;
      renderDemo();
      setStatus(line ? 'Computer-' + (winner + 1) + ' wins!' : 'Demo draw', true);
      scheduleDemo(nextDemoGame, Math.max(180, demoDelay() * 2));
      return;
    }
    state.turn = mark === 'X' ? 'O' : 'X';
    scheduleDemo(demoStep, demoDelay());
  }

  function startDemo() {
    clearTimeout(computerTimer);
    clearTimeout(demo.timer);
    computerTimer = null;
    demo.enabled = true;
    demo.running = true;
    demo.games = 0;
    demo.scores = [0, 0];
    demo.draws = 0;
    state.mode = 'demo';
    state.level = demo.level;
    state.started = true;
    actionsEl.hidden = true;
    if (typeof window.setGameMenuOpen === 'function') window.setGameMenuOpen(false, { focus: false });
    renderDemo();
    renderScores();
    nextDemoGame();
  }

  function stopDemo() {
    if (!demo.enabled) return;
    demo.running = false;
    clearTimeout(demo.timer);
    demo.timer = null;
    renderDemo();
    setStatus('Demo stopped');
    $('demo-resume').focus();
  }

  function resumeDemo() {
    if (!demo.enabled || demo.running) return;
    demo.running = true;
    renderDemo();
    $('demo-stop').focus();
    setStatus('Demo game ' + (state.active ? demo.games + 1 : demo.games) + ' - ' + demo.level);
    scheduleDemo(state.active ? demoStep : nextDemoGame, demoDelay());
  }

  function endDemo() {
    if (!demo.enabled) return;
    clearTimeout(demo.timer);
    demo.timer = null;
    demo.enabled = false;
    demo.running = false;
    state.active = false;
    state.turn = '';
    state.mode = saved.options.mode;
    state.level = saved.options.level;
    resetBoard();
    renderDemo();
    renderScores();
    updateInteractivity();
    actionsEl.hidden = false;
    setStatus('Choose your game options, then select New game.');
    $('play-again').focus();
  }

  function startGame() {
    clearTimeout(demo.timer);
    demo.timer = null;
    demo.enabled = false;
    demo.running = false;
    renderDemo();
    clearTimeout(computerTimer);
    computerTimer = null;
    winSoundPlayed = false;
    if (typeof window.setGameMenuOpen === 'function') { window.setGameMenuOpen(false, { focus: false }); }

    state.human = selectedPiece;
    state.computer = selectedPiece === 'X' ? 'O' : 'X';
    state.mode = document.querySelector('input[name="rdomode"]:checked').value;
    saved.options.mode = state.mode;
    state.level = state.mode === '2' ? saved.options.level : document.querySelector('input[name="rdolevel"]:checked').value;
    state.computerFirst =
      document.querySelector('input[name="rdofirst"]:checked').value === 'computer';
    state.board = ['', '', '', '', '', '', '', '', ''];
    state.active = true;
    state.started = true;
    state.turn = state.mode === '2' ? (state.player1Starts ? 'player1' : 'player2') : (state.computerFirst ? 'computer' : 'human');

    cells.forEach(function (cell, i) {
      cell.classList.remove('win');
      renderCell(i);
    });
    boardEl.classList.remove('draw');
    boardEl.className = boardEl.className.replace(/\bwin-line-\d+\b/g, '').trim();
    boardEl.style.removeProperty('--win-line-color');
    renderScores();
    updateInteractivity();

    if (state.turn === 'computer') {
      setStatus('Computer (' + state.computer + ') is thinking…');
      scheduleComputer();
    } else {
      setStatus(state.mode === '2' ? (state.turn === 'player1' ? 'Player 1 (X) to move' : 'Player 2 (O) to move') : 'Your turn (' + state.human + ')');
    }
  }

  function setPiece(mark) {
    selectedPiece = mark;
    pieceButtons.forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-mark') === mark ? 'true' : 'false');
    });
    save();
  }

  /* ---------- Wiring ---------- */

  cells.forEach(function (cell, i) {
    cell.addEventListener('click', function () { onCellClick(i); });
    cell.addEventListener('focus', function () {
      boardFocusIndex = i;
      updateInteractivity();
    });
    cell.addEventListener('keydown', function (event) {
      if (event.key.indexOf('Arrow') === 0) {
        event.preventDefault();
        moveBoardFocus(i, event.key);
      }
    });
  });

  pieceButtons.forEach(function (b) {
    b.addEventListener('click', function () { setPiece(b.getAttribute('data-mark')); });
  });

  // Keep native radio values for saving and game logic, with a compact switch for binary choices.
  ['rdomode', 'rdofirst'].forEach(function (name) {
    var inputs = Array.prototype.slice.call(document.querySelectorAll('input[name="' + name + '"]'));
    var fieldset = inputs[0].closest('fieldset');
    var legend = fieldset.querySelector('legend').textContent;
    var slider = document.createElement('button');
    slider.type = 'button';
    slider.className = 'option-slider';
    slider.setAttribute('role', 'switch');
    slider.setAttribute('aria-label', legend);
    slider.innerHTML = '<span class="slider-track" aria-hidden="true"></span><span class="slider-value"></span>';
    function refresh() {
      var selected = inputs.find(function (input) { return input.checked; });
      slider.setAttribute('aria-checked', String(selected === inputs[1]));
      slider.querySelector('.slider-value').textContent = selected.closest('label').textContent.trim();
    }
    inputs.forEach(function (input) {
      input.closest('label').hidden = true;
      input.addEventListener('change', refresh);
    });
    fieldset.appendChild(slider);
    slider.addEventListener('click', function () {
      var next = inputs[0].checked ? inputs[1] : inputs[0];
      next.checked = true;
      next.dispatchEvent(new Event('change', { bubbles: true }));
    });
    refresh();
    // Saved selections are applied during initialization below.
    window.addEventListener('ticSettingsLoaded', refresh, { once: true });
  });

  Array.prototype.forEach.call(document.querySelectorAll('input[name="rdolevel"], input[name="rdofirst"]'), function (input) {
    input.addEventListener('change', save);
  });
  Array.prototype.forEach.call(document.querySelectorAll('input[name="rdomode"]'), function (input) {
    input.addEventListener('change', function () { saved.options.mode = input.value; renderScores(); save(); });
  });




  Array.prototype.forEach.call(document.querySelectorAll('input[name="theme"]'), function (input) {
    input.addEventListener('change', function () {
      document.documentElement.setAttribute('data-theme', input.value);
      save();
    });
  });

  $('play-again').addEventListener('click', startGame);
  $('menu-new-game').addEventListener('click', startGame);
  $('menu-demo').addEventListener('click', function () { $('demo-options').showModal(); });
  $('demo-cancel').addEventListener('click', function () { $('demo-options').close(); });
  $('demo-options-form').addEventListener('submit', function (event) {
    event.preventDefault();
    demo.level = $('demo-level').value;
    $('demo-options').close();
    startDemo();
  });
  $('demo-stop').addEventListener('click', stopDemo);
  $('demo-resume').addEventListener('click', resumeDemo);
  $('demo-end').addEventListener('click', endDemo);
  $('menu-about').addEventListener('click', function () { aboutDialog.showModal(); });
  aboutDialog.querySelector('.close').addEventListener('click', function () {
    aboutDialog.close();
  });
  aboutDialog.addEventListener('click', function (e) { if (e.target === aboutDialog) { aboutDialog.close(); } });



  $('sound-toggle').addEventListener('click', function () {
    saved.sound = !saved.sound;
    save();
    renderSound();
  });

  $('sound-volume').addEventListener('input', function () {
    saved.volume = Number(this.value) / 100;
    renderSound();
    save();
  });

  $('reset-scores').addEventListener('click', function () {
    if (window.confirm('Reset ' + (saved.options.mode === '2' ? '2-player' : '1-player') + ' scores to zero?')) {
      if (saved.options.mode === '2') saved.twoPlayerScores = { player1: 0, player2: 0, drawn: 0 };
      else saved.scores = { won: 0, lost: 0, drawn: 0 };
      save();
      renderScores();
    }
  });

  /* ---------- Init ---------- */

  loadSaved();
  document.documentElement.setAttribute('data-theme', saved.options.theme || 'standard');
  document.querySelector('input[name="theme"][value="' + (saved.options.theme || 'standard') + '"]').checked = true;
  document.querySelector('input[name="rdolevel"][value="' + saved.options.level + '"]').checked = true;
  document.querySelector('input[name="rdomode"][value="' + saved.options.mode + '"]').checked = true;
  document.querySelector('input[name="rdofirst"][value="' + (saved.options.computerFirst ? 'computer' : 'player') + '"]').checked = true;
  window.dispatchEvent(new Event('ticSettingsLoaded'));
  setPiece(saved.options.piece);
  state.level = saved.options.level;
  state.computerFirst = saved.options.computerFirst;
  renderScores();
  renderSound();
  updateInteractivity();
  setStatus('Choose your game options, then select New game.');
  window.addEventListener('ticSplashFinished', function () {
    if (typeof window.setGameMenuOpen === 'function') { window.setGameMenuOpen(true); }
  }, { once: true });
})();

