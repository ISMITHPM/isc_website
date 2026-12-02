/* Game object with all variables. */
var game = {
    first: true,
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
var audio = new Audio('./assets/sounds/click.wav');
var gameover = false;
showgameover(false);

// win arrary 123, 456,789,...
var winarray = [
    [0, 0, 0],
    [1, 2, 3],
    [4, 5, 6],
    [7, 8, 9],
    [1, 4, 7],
    [2, 5, 8],
    [3, 6, 9],
    [1, 5, 9],
    [7, 5, 3]
];
    gridid = [0, "c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9"]; // 9 cell content
    matrix = [0, "", "", "", "", "", "", "", "", ""]; // 9 cell content
    smatrix = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0]; // 9 cell score
    winarrayscores = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0]; // score all 8 winarray lines.
    checkgrid();
// ------------------------------------------------ //
/* GAME FUNCTIONS */
// ------------------------------------------------ //


function setFig(id) {
    if (id === 'x') {
        game.user = '<div class="piece xpiece"></div>';
        game.computer = '<div class="piece opiece"></div>';
    } else if (id === 'o') {
        game.user = '<div class="piece opiece"></div>';
        game.computer = '<div class="piece xpiece"></div>';
    }
    whofirst();
}

function CompFirstMove() {
//  TODO:make random corner instead of c5 every time...
    setCurrPl('computer');
    icon("c5");
    setCurrPl('user'); // so now its user turn
}

// Add icon to certain field
function icon(id) {
    audio.play();
    smatrix[0] = game.moves;
    
    //  identify the cell clicked by id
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

    // dont do this if already game over!
    if (!gameover) {
        if (game.currentPlayer == 'computer') {
            comp();
        }
    }
    game.moves++;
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
            comp3();  // not bad, but can improve
            break;
        default:
            comp2(); // easy
    }
}

function comp3() {
    // How computer thinks?
    // needs a more elegant way to build score matrix
    // and id the position
    checkgrid();
    targetline = 99; // which row is the best move in?
    target = 99; // and which cell is it?

    // score each cell 9 ignore array0
    for (var i = 1; i < 10; i++) {
        if (matrix[i] == game.computer) {
            smatrix[i] = 1;
        } else if (matrix[i] == game.user) {
            smatrix[i] = -1;
        } else {
            smatrix[i] = 0;
        }
    }

    // score all 8 possible winlines
    for (var i = 1; i < 9; i++) {
        var thisset = winarray[i];
        winarrayscores[i] = smatrix[thisset[0]] + smatrix[thisset[1]] + smatrix[thisset[2]];
    }

    // find win or block move (max\min)   use ... to convert array to number 
    var scores = winarrayscores;
    var imax = scores.indexOf(Math.max(...scores));
    var imin = scores.indexOf(Math.min(...scores));
    var max = Math.max(...scores);
    var min = Math.min(...scores);

    var minplus = min * -1;

    if (minplus > max) {
        targetline = imin;
    } else if (max > 1) {
        targetline = imax;
    } else if (min < -1) {
        targetline = imin;
    }

    // still no trarget found?
    if (targetline == 99) {
        comp2(); // lucky guess

    } else {
        // which cell in targetline? 1,2,3
        var targets = winarray[targetline]; // 3 cells find the empy one!
        for (var x = 0; x < 3; x++) {
              if (matrix[targets[x]] == "") {
                target = targets[x];
                //   break; dont do this. want if there r 2 we want the last one
            }
        }
        switch (true) {  // do this better
            case target == 1:
                icon('c1');
                break;
            case target == 2:
                icon('c2');
                break;
            case target == 3:
                icon('c3');
                break;
            case target == 4:
                icon('c4');
                break;
            case target == 5:
                icon('c5');
                break;
            case target == 6:
                icon('c6');
                break;
            case target == 7:
                icon('c7');
                break;
            case target == 8:
                icon('c8');
                break;
            case target == 9:
                icon('c9');
                break;
            default:
                comp2();
        }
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
                break;} 
    }
    // check for a draw
     draw();
};

function comp1() {
    // NOVICE: iD10t - level0 How computer thinks?
    // gridid = [0, "c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9"]; // 9 cell content
    checkgrid();
    var moves = [0, "c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9"];
        for (var i = 1; i < moves.length + 1; i++) {
            var x = gridid.indexOf(moves[i]);
            if (matrix[x] == '') {
                icon(gridid[x]); 
                break;} 
    }
    // check for a draw
     draw();
};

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
    matrix = [0, c1, c2, c3, c4, c5, c6, c7, c8, c9] // 9 cell content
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

// Check game status - win/draw or still going?
function gameStatus() {
    // looks for a winner or draw immediatly after a click
//    if (game.currentPlayer == 'user') {
//        curPlayer = game.user;
//    } else if (game.currentPlayer == 'computer') {
//        curPlayer = game.computer;//
//    }
    // a bit easier to read and debug (skip)
    checkgrid();
    // check the smatrix for a win rath then the hardcoded cell combos
    switch (true) {
        case c1 != '' && c1 === c2 && c2 === c3:
            showwinner('#c1', '#c2', '#c3');
            break;
        case c4 != '' && c4 ===  c5 && c5 === c6:
            showwinner('#c4', '#c5', '#c6');
            break;
        case c7 != '' && c7 === c8 && c8 === c9:
            showwinner('#c7', '#c8', '#c9');
            break;
        case c1 != '' && c1 === c4 && c4 === c7:
            showwinner('#c1', '#c4', '#c7');
            break;
        case c2 != '' && c2 ===  c5 && c5 === c8:
            showwinner('#c2', '#c5', '#c8');
            break;
        case c3 != '' && c3 === c6 && c6 === c9:
            showwinner('#c3', '#c6', '#c9');
            break;
        case c1 != '' && c1 === c5 && c5 === c9:
            showwinner('#c1', '#c5', '#c9');
            break;
        case c3 != '' && c3 === c5 && c5 === c7:
            showwinner('#c3', '#c5', '#c7');
            break;
        default:
            draw(); // no win? check for draw
    }
};

// Is it a draw??
function draw() {
    if (game.moves >= 9) {
        drawscore += 1;
        document.getElementById('gameovertext').innerHTML = '* Draw *';
        showgameover(true);
        setTimeout(reset, 1000);
    }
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
    setTimeout(reset, 1500);
}

/* RESET THE GAME */
function reset() {
    $('.game-field').html('');
    game.moves = 1;
    $('.game-field').attr('onClick', 'icon(this.id)');
    $('.win').removeClass('win');
    showgameover(false);
    checkgrid();
    setTimeout(whofirst, 1000);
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
    var rl1 = document.getElementById('rl1').checked;  // easy
    var rl2 = document.getElementById('rl2').checked;  // medium
    var rl3 = document.getElementById('rl3').checked;  // hard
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

function whofirst() {
     var rf1 = document.getElementById('rf1').checked;
     var rf2 = document.getElementById('rf2').checked;
     switch (true) {
     case rf1 == true:
     //   setCurrPl('user');
            break;
     case rf2 == true:
     //   setCurrPl('computer');
        CompFirstMove();
        break;
     default:
    }
}
