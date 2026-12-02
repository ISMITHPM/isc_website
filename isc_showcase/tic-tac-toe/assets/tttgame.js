/* Game object with all variables. */

var game = {

    computerfirst: true,

    user: '',

    computer: '',

    currentPlayer: '',

    moves: 1,

    level: "Hard",

};



// store/fetch these from local storage

var computerscore = 0;

var playerscore = 0;

var drawscore = 0;

var winner = '';

var curPlayer = '';

var audio = new Audio('./assets/click.wav');

var gameover = false;
var gameEndTimer = null;
var selectedPiece = '';

showgameover(false);
var winarray = [
    [0, 0, 0],
    [4, 6, 5],
    [2, 8, 5],
    [1, 9, 5],
    [7, 3, 5],
    [1, 2, 3],
    [7, 8, 9],
    [3, 6, 9],
    [1, 4, 7]
];

gridid = [0, "c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9"];
matrix = [0, "", "", "", "", "", "", "", "", ""];
smatrix = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
winarrayscores = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
checkgrid();

function setFig(id) {
    if (id === 'x') {
        game.user = '<div class="piece xpiece"></div>';
        game.computer = '<div class="piece opiece"></div>';
    } else if (id === 'o') {
        game.user = '<div class="piece opiece"></div>';
        game.computer = '<div class="piece xpiece"></div>';
    } else {
        return;
    }

    selectedPiece = id;
    $('.box').removeClass('selected').attr('aria-pressed', 'false');
    $('#' + id).addClass('selected').attr('aria-pressed', 'true');
    document.getElementById('start-new-game').disabled = false;
}

function startNewGame() {
    if (selectedPiece === '') {
        return;
    }

    if (gameEndTimer !== null) {
        clearTimeout(gameEndTimer);
        gameEndTimer = null;
    }

    reset();
    closedisplays('start');
    setGameMenuOpen(false);
    setwhofirst();
}

function CompFirstMove() {
    setCurrPl('computer');
    icon("c5");
    setCurrPl('user');
}

function icon(id) {
    audio.play();
    smatrix[0] = game.moves;
    x = gridid.indexOf(id);

    if (game.currentPlayer == 'user') {
        $('#' + id).html(game.user);
        $('#' + id).removeAttr('onClick');
        matrix[x] = game.user;
        smatrix[x] = -1;
        gameStatus();
        setCurrPl('computer');
    } else {
        $('#' + id).html(game.computer);
        $('#' + id).removeAttr('onClick');
        matrix[x] = game.computer;
        smatrix[x] = 1;
        gameStatus();
        setCurrPl('user');
    }

    checkgrid();

    if (!gameover && game.currentPlayer == 'computer') {
        comp();
    }

    game.moves++;
}

function findHardMove(board) {
    var searchBoard = board.slice();
    var bestMove = null;
    var bestScore = -Infinity;

    for (var cellIndex = 1; cellIndex <= 9; cellIndex++) {
        if (searchBoard[cellIndex] !== "") {
            continue;
        }

        searchBoard[cellIndex] = game.computer;
        var score = minimax(searchBoard, false, 1);
        searchBoard[cellIndex] = "";

        if (score > bestScore) {
            bestScore = score;
            bestMove = cellIndex;
        }
    }

    return bestMove;
}

function minimax(board, computerTurn, depth) {
    var winner = findWinner(board);

    if (winner === game.computer) {
        return 10 - depth;
    }

    if (winner === game.user) {
        return depth - 10;
    }

    var hasEmptyCell = false;
    for (var cellIndex = 1; cellIndex <= 9; cellIndex++) {
        if (board[cellIndex] === "") {
            hasEmptyCell = true;
            break;
        }
    }

    if (!hasEmptyCell) {
        return 0;
    }

    var bestScore = computerTurn ? -Infinity : Infinity;
    var currentMark = computerTurn ? game.computer : game.user;

    for (var nextCell = 1; nextCell <= 9; nextCell++) {
        if (board[nextCell] !== "") {
            continue;
        }

        board[nextCell] = currentMark;
        var score = minimax(board, !computerTurn, depth + 1);
        board[nextCell] = "";

        if (computerTurn) {
            bestScore = Math.max(bestScore, score);
        } else {
            bestScore = Math.min(bestScore, score);
        }
    }

    return bestScore;
}

function findWinner(board) {
    for (var lineIndex = 1; lineIndex < winarray.length; lineIndex++) {
        var line = winarray[lineIndex];
        var mark = board[line[0]];

        if (mark !== "" && mark === board[line[1]] && mark === board[line[2]]) {
            return mark;
        }
    }

    return "";
}

function comp() {

    computerlevel();

    var gl = game.level;

    switch (true) {

        case gl == "Easy":

            comp1();

            break;

        case gl == "Medium":

            comp2();

            break;

        case gl == "Hard":

            comp3(); // not bad, but can improve

            break;

        default:

            comp2(); // easy

    }

}



function comp3() {
    checkgrid();
    var bestMove = findHardMove(matrix);

    if (bestMove !== null) {
        icon(gridid[bestMove]);
    }
}



function comp2() {

    //  easy mode, target corners

    //  gridid = [0, "c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9"]; // 9 cell content

    checkgrid();

    var moves = [0, "c5", "c1", "c7", "c9", "c3", "c2", "c4", "c6", "c8"];

    for (var i = 1; i < moves.length + 1; i++) {

        var x = gridid.indexOf(moves[i]);

        if (matrix[x] == '') {

            icon(gridid[x]);

            break;

        }

    }

    // check for a draw

    draw();

};



function comp1() {
    checkgrid();
    var availableCells = [];

    for (var cellIndex = 1; cellIndex <= 9; cellIndex++) {
        if (matrix[cellIndex] === '') {
            availableCells.push(cellIndex);
        }
    }

    if (availableCells.length === 0) {
        draw();
        return;
    }

    var randomIndex = Math.floor(Math.random() * availableCells.length);
    icon(gridid[availableCells[randomIndex]]);
}



function checkgrid() {

    // these are globals 

    c1 = $('#c1').html();

    c2 = $('#c2').html();

    c3 = $('#c3').html();

    c4 = $('#c4').html();

    c5 = $('#c5').html();

    c6 = $('#c6').html();

    c7 = $('#c7').html();

    c8 = $('#c8').html();

    c9 = $('#c9').html();

    matrix = [game.moves, c1, c2, c3, c4, c5, c6, c7, c8, c9] // 9 cell content

}



//Mini functions

function lockAll() {

    $('.game-field').removeAttr('onClick');

}



function setCurrPl(curr) {

    //  var curr = '';

    game.currentPlayer = curr;

}



/* GAME OVER */



function gameStatus() {

    // Check game status - win/draw or still going?

    // looks for a winner or draw immediatly after a click

    // check the smatrix for a win rather then the hardcoded cell combos



    checkgrid();

    for (var i = 1; i < winarray.length; i++) {

        var at = winarray[i];

        var xt = matrix[at[0]];

        var yt = matrix[at[1]];

        var zt = matrix[at[2]];

        if (xt != '' && xt == yt && yt == zt) {

            var cx = 'c' + at[0];

            var cy = 'c' + at[1];

            var cz = 'c' + at[2];

            showwinner(cx, cy, cz)

            break;

        }

    }

    draw(); // always? 

};



// Is it a draw??

function draw() {

    if (!gameover && game.moves >= 9) {

        drawscore += 1;

        document.getElementById('gameovertext').innerHTML = '* Draw *';

        showgameover(true);

        scheduleMenuAfterGame();

    }

}

function scheduleMenuAfterGame() {
    if (gameEndTimer !== null) {
        return;
    }

    alternateStartingPlayer();
    gameEndTimer = setTimeout(function () {
        gameEndTimer = null;
        reset();
        setGameMenuOpen(false);
        showdisplays('start');
    }, 3000);
}

function alternateStartingPlayer() {
    game.computerfirst = !game.computerfirst;
    document.getElementById('rf2').checked = game.computerfirst;
    document.getElementById('rf1').checked = !game.computerfirst;
}



// Show which row wins!

function showwinner(x, y, z) {

    var x = $(x),

        y = $(y),

        z = $(z);

    winner = game.currentPlayer;

    x.addClass('win');

    y.addClass('win');

    z.addClass('win');

    lockAll();

    if (winner == 'user') {

        playerscore += 1;

        document.getElementById('gameovertext').innerHTML = 'Player Win';

    }

    if (winner == 'computer') {

        computerscore += 1;

        document.getElementById('gameovertext').innerHTML = 'Computer Win';

    }

    showgameover(true);

    scheduleMenuAfterGame();

}



/* RESET THE GAME */

function reset() {

    $('.game-field').html('');

    $('.game-field').attr('onClick', 'icon(this.id)');

    $('.win').removeClass('win');

    showgameover(false);

    game.moves = 1;

}



function showgameover(go) {

    var go;

    gameover = go;

    // update score display

    document.getElementById('computerscore').innerHTML = computerscore;

    document.getElementById('playerscore').innerHTML = playerscore;

    document.getElementById('drawscore').innerHTML = drawscore;

    // aqnd level

    computerlevel();

    if (gameover) {

        document.getElementById('gameover').style.display = "block";

    } else {

        document.getElementById('gameover').style.display = "none";

    }

}



function computerlevel() {

    var rl1 = document.getElementById('rl1').checked; // easy

    var rl2 = document.getElementById('rl2').checked; // medium

    var rl3 = document.getElementById('rl3').checked; // hard

    // var rs1 = document.getElementById('r3').checked;

    // var r2 = document.getElementById('r4').checked;



    switch (true) {

        case rl1 == true:

            game.level = "Easy";

            break;

        case rl2 == true:

            game.level = "Medium";

            break;

        case rl3 == true:

            game.level = "Hard";

            break;

        default:

            game.level = "Medium";

    }

    document.getElementById('level').innerHTML = game.level;

}



function setwhofirst() { // set in setfig

    var rf1 = document.getElementById('rf1').checked;

    var rf2 = document.getElementById('rf2').checked;

    if (rf1) {

        setCurrPl('user');

        game.computerfirst = false;

    } else {

        setCurrPl('computer');

        game.computerfirst = true;

        CompFirstMove();

    }

}



function whofirst() {

    if (game.computerfirst) {

        setCurrPl('computer');

        CompFirstMove();

    } else {

        setCurrPl('user');

    }

}