/* Game object with all variables. */
var game = {
    c1: true,
    user: '',
    computer: '',
    currentPlayer: '',
    moves: 1,
    level: 2,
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


// ------------------------------------------------ //
/* c1 GAME FUNCTIONS */
// ------------------------------------------------ //
// Show modal at the begining!
function start() {
    $('#myModal').modal('show');
}

function setFig(id) {
    if (id === 'x') {
        game.user = '<div class="xpiece"></div>';
        game.computer = '<div class="opiece"></div>';
    } else if (id === 'o') {
        game.user = '<div class="opiece"></div>';
        game.computer = '<div class="xpiece"></div>';
    }
    c1Move(); // computer
    //    setCurrPl('user'); // so now its user turn
}

/* GAME MECHANICS */
//c1 Move by Computer - 
// TODO:make random corner instead of c5 every time...
function c1Move() {
    $('#c5').html(game.computer);
    $('#c5').removeAttr('onClick');
    setCurrPl('user'); // so now its user turn
}

// Add icon to certain field
function icon(id) {
    audio.play();
    game.moves++;

    if (game.currentPlayer == 'user') {
        $('#' + id).html(game.user);
        $('#' + id).removeAttr('onClick');
        gameStatus();
        setCurrPl('computer');
    } else {
        $('#' + id).html(game.computer);
        $('#' + id).removeAttr('onClick');
        gameStatus();
        setCurrPl('user');
    }
    // dont do this if already game over!
    if (!gameover) {
        if (game.currentPlayer == 'computer') {
            comp();
        }
    }
}

// INTERMEDIATE How computer thinks?
function comp() {
    computerlevel();
    var gl = game.level;
    switch (true) {
        case gl == 1:
            comp1();
            break;
        case gl == 2:
            comp2();
            break;
        case gl == 3:
            comp3();
            break;
        case gl == 4:
            comp4();
            break;
        default:
            comp2();
    }

    //    comp2();
    // use comp1 comp2 or comp3
    //    if (game.level=1) {comp1();} // id10t
    //    if (game.level=2) {comp2();} // inter
    //    if (game.level=3) {comp3();}  // champ
    //    if (game.level=4) {comp3();}  // guru
}

function comp4() {
    //  How computer thinks?
    comp2(); // for now - wip
}

function comp3() {
    // How computer thinks?
    // comp2(); // for now - wip
    // min-max but only one lookup
    // winarrary 123,456,789,159,753,147,258,369
    // user=-10, computer=+10
    // push winarrayscores 1...8
    // best win move = highest: max score
    // best block move = lowest: min score

    // a bit easier to read and debug
    // make these global :-) 
    // needs a more elegant way to build score matrix
    // and id the position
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
    smatrix = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0] // 9 cell score
    winarrayscores = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0]; // score all 8 winarray lines.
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
        switch (true) {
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
    // INTERMEDIATE How computer thinks?
    // target corners
    // a bit easier to read and debug
    c1 = $('#c1').html();
    c2 = $('#c2').html();
    c3 = $('#c3').html();
    c4 = $('#c4').html();
    c5 = $('#c5').html();
    c6 = $('#c6').html();
    c7 = $('#c7').html();
    c8 = $('#c8').html();
    c9 = $('#c9').html();

    switch (true) {
        // middle square
        case c5 == '':
            icon('c5');
            break;
            // corners are good
        case c1 == '':
            icon('c1');
            break;
        case c7 == '':
            icon('c7');
            break;
        case c9 == '':
            icon('c9');
            break;
        case c3 == '':
            icon('c3');
            break;
            // try the rest
        case c2 == '':
            icon('c2');
            break;
        case c4 == '':
            icon('c4');
            break;
        case c6 == '':
            icon('c6');
            break;
        case c8 == '':
            icon('c8');
            break;
        default:
            draw(); // no win? check for draw
    }
};

function comp1() {
    // NOVICE: iD10t - How computer thinks?
    // Find c1 avaiable cell.
    var c1 = $('#c1').html();
    var c2 = $('#c2').html();
    var c3 = $('#c3').html();
    var c4 = $('#c4').html();
    var c5 = $('#c5').html();
    var c6 = $('#c6').html();
    var c7 = $('#c7').html();
    var c8 = $('#c8').html();
    var c9 = $('#c9').html();

    switch (true) {
        case c1 == '':
            icon('c1');
            break;
        case c2 == '':
            icon('c2');
            break;
        case c3 == '':
            icon('c3');
            break;
        case c4 == '':
            icon('c4');
            break;
        case c5 == '':
            icon('c5');
            break;
        case c6 == '':
            icon('c6');
            break;
        case c7 == '':
            icon('c7');
            break;
        case c8 == '':
            icon('c8');
            break;
        case c9 == '':
            icon('c9');
            break;
        default:
            draw(); // no win? check for draw
    }
};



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
    //   var curPlayer;
    // looks for a winner immediatly after a click
    if (game.currentPlayer == 'user') {
        var curPlayer = game.user;
    } else if (game.currentPlayer == 'computer') {
        curPlayer = game.computer;
    }
    // a bit easier to read and debug
    var c1 = $('#c1').html();
    var c2 = $('#c2').html();
    var c3 = $('#c3').html();
    var c4 = $('#c4').html();
    var c5 = $('#c5').html();
    var c6 = $('#c6').html();
    var c7 = $('#c7').html();
    var c8 = $('#c8').html();
    var c9 = $('#c9').html();

    switch (true) {
        case c1 === curPlayer && c2 === curPlayer &&
        c3 === curPlayer:
            showwinner('#c1', '#c2', '#c3');
            break;
        case c4 === curPlayer && c5 === curPlayer &&
        c6 === curPlayer:
            showwinner('#c4', '#c5', '#c6');
            break;
        case c7 === curPlayer && c8 === curPlayer &&
        c9 === curPlayer:
            showwinner('#c7', '#c8', '#c9');
            break;
        case c1 === curPlayer && c4 === curPlayer &&
        c7 === curPlayer:
            showwinner('#c1', '#c4', '#c7');
            break;
        case c2 === curPlayer && c5 === curPlayer &&
        c8 === curPlayer:
            showwinner('#c2', '#c5', '#c8');
            break;
        case c3 === curPlayer && c6 === curPlayer &&
        c9 === curPlayer:
            showwinner('#c3', '#c6', '#c9');
            break;
        case c1 === curPlayer && c5 === curPlayer &&
        c9 === curPlayer:
            showwinner('#c1', '#c5', '#c9');
            break;
        case c3 === curPlayer && c5 === curPlayer &&
        c7 === curPlayer:
            showwinner('#c3', '#c5', '#c7');
            break;
        default:
            draw(); // no win? check for draw
    }
};

// Is it a draw??
function draw() {
    if (game.moves === 9) {
        drawscore += 1;
        document.getElementById('gameovertext').innerHTML = '* Draw *';
        showgameover(true);
        setTimeout(reset, 800);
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
    setTimeout(reset, 800);
}

/* RESET THE GAME */
function reset() {
    $('.game-field').html('');
    game.moves = 1;
    $('.game-field').attr('onClick', 'icon(this.id)');
    $('.win').removeClass('win');
    showgameover(false);
    // game.c1 =  false;
    // currentPlayer = 'computer';
    // game.moves = 1;
    setCurrPl('computer');
    setTimeout(c1Move, 100);
}

function showgameover(go) {
    var go;
    gameover = go;
    if (gameover) {
        document.getElementById('gameover').style.display = "block";
    } else {
        document.getElementById('gameover').style.display = "none";
    }
    // update score display
    document.getElementById('computerscore').innerHTML = computerscore;
    document.getElementById('playerscore').innerHTML = playerscore;
    document.getElementById('drawscore').innerHTML = drawscore;
    // aqnd level
    computerlevel();
}

function computerlevel() {
    var r1 = document.getElementById('r1').checked;
    var r2 = document.getElementById('r2').checked;
    var r3 = document.getElementById('r3').checked;
    var r4 = document.getElementById('r4').checked;

    switch (true) {
        case r1 == true:
            game.level = 1;
            break;
        case r2 == true:
            game.level = 2;
            break;
        case r3 == true:
            game.level = 3;
            break;
        case r4 == true:
            game.level = 4;
            break;
        default:
            game.level = 1;
    }
    // alert("Level:" + game.level );
    document.getElementById('level').innerHTML = game.level;
}

// setTimeout(start, 1000);