/* Game object with all variables. */
var game = {
    first: true,
    user: '',
    computer: '',
    currentPlayer: '',
    moves: 1,
};

// store/fetch these from local storage
var computerscore = 0;
var playerscore = 0;
var drawscore = 0;
var winner = '';
var curPlayer ='';
var audio = new Audio('./assets/sounds/click.wav');
var gameover = false;
showgameover(false);

// ------------------------------------------------ //
/* FIRST GAME FUNCTIONS */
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
    firstMove(); // computer
    setCurrPl('user'); // so now its user turn
}

/* GAME MECHANICS */
//First Move by Computer - 
// TODO:make random corner instead of fifth every time...
function firstMove() {
    $('#fifth').html(game.computer);
    $('#fifth').removeAttr('onClick');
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
    } else if (game.currentPlayer == 'computer') {
        $('#' + id).html(game.computer);
        $('#' + id).removeAttr('onClick');
        gameStatus();
        setCurrPl('user');
    }
    // dont do this if already game over!
    if (!gameover && game.currentPlayer == 'computer') {
                    comp();
        }
}

// INTERMEDIATE How computer thinks?
function comp() {
    // use comp1 comp2 or comp3
    comp2();
}

// INTERMEDIATE How computer thinks?
function comp2() {
    switch (true) {
        // middle square
        case $('#fifth').html() == '':
            icon('fifth');
            break;
            // corners are good
        case $('#first').html() == '':
            icon('first');
            break;
        case $('#seventh').html() == '':
            icon('seventh');
            break;
        case $('nineth').html() == '':
            icon('nineth');
            break;
        case $('#third').html() == '':
            icon('third');
            break;
            // try the rest
        case $('#second').html() == '':
            icon('second');
            break;
        case $('#fourth').html() == '':
            icon('fourth');
            break;
        case $('#sixth').html() == '':
            icon('sixth');
            break;
        case $('#eight').html() == '':
            icon('eight');
            break;
    }
};

// NOVICE: How computer thinks?
function comp1() {

    // a bit easier to read and debug - wip
    var c1 = $('#first').html();
    var c2 = $('#second').html();
    var c3 = $('#third').html();
    var c4 = $('#fourth').html();
    var c5 = $('#fifth').html();
    var c6 = $('#sixth').html();
    var c7 = $('#seventh').html();
    var c8 = $('#eight').html();
    var c9 = $('#nineth').html();

    switch (true) {
        case $('#first').html() != game.user && $('#first').html() != game.computer:
            icon('first');
            break;
        case $('#second').html() !== game.user && $('#second').html() !== game.computer:
            icon('second');
            break;
        case $('#third').html() !== game.user && $('#third').html() !== game.computer:
            icon('third');
            break;
        case $('#fourth').html() !== game.user && $('#fourth').html() !== game.computer:
            icon('fourth');
            break;
        case $('#fifth').html() !== game.user && $('#fifth').html() !== game.computer:
            icon('fifth');
            break;
        case $('#sixth').html() !== game.user && $('#sixth').html() !== game.computer:
            icon('sixth');
            break;
        case $('#seventh').html() !== game.user && $('#seventh').html() !== game.computer:
            icon('seventh');
            break;
        case $('#eight').html() !== game.user && $('#eight').html() !== game.computer:
            icon('eight');
            break;
        case $('nineth').html() !== game.user && $('#nineth').html() !== game.computer:
            icon('nineth');
            break;
    }
};



//Mini functions
function lockAll() {
    $('.game-field').removeAttr('onClick');
}

function setCurrPl(curr) {
    game.currentPlayer = curr;
}

/* GAME OVER */

// Check game status - win/draw or still going?
function gameStatus() {
     curPlayer;
    // looks for a winner immediatly after a click
    if (game.currentPlayer == 'user') {
        curPlayer = game.user;
    } else if (game.currentPlayer == 'computer') {
        curPlayer = game.computer;
    }
// a bit easier to read and debug
    var c1 = $('#first').html();
    var c2 = $('#second').html();
    var c3 = $('#third').html();
    var c4 = $('#fourth').html();
    var c5 = $('#fifth').html();
    var c6 = $('#sixth').html();
    var c7 = $('#seventh').html();
    var c8 = $('#eight').html();
    var c9 = $('#nineth').html();

    switch (true) {
        case c1 === curPlayer && c2 === curPlayer &&
        c3 === curPlayer:
            show('#first', '#second', '#third');
            break;
        case c4 === curPlayer && c5 === curPlayer &&
        c6 === curPlayer:
            show('#fourth', '#fifth', '#sixth');
            break;
        case c7 === curPlayer && c8 === curPlayer &&
        c9 === curPlayer:
            show('#seventh', '#eight', '#nineth');
            break;
        case c1 === curPlayer && c4 === curPlayer &&
        c7 === curPlayer:
            show('#first', '#fourth', '#seventh');
            break;
        case c2 === curPlayer && c5 === curPlayer &&
        c8 === curPlayer:
            show('#second', '#fifth', '#eight');
            break;
        case c3 === curPlayer && c6 === curPlayer &&
        c9 === curPlayer:
            show('#third', '#sixth', '#nineth');
            break;
        case c1 === curPlayer && c5 === curPlayer &&
        c9 === curPlayer:
            show('#first', '#fifth', '#nineth');
            break;
        case c3 === curPlayer && c5 === curPlayer &&
        c7 === curPlayer:
            show('#third', '#fifth', '#seventh');
            break;
        default:
            draw();   // no win? check for draw
    }
};

// Is it a draw??
function draw() {
    if (game.moves === 9) {
        drawscore += 1;
        document.getElementById('gameovertext').innerHTML = ' * * * Draw * * *';
        showgameover(true);
        setTimeout(reset, 800);
    }
}

// Show which row wins!
function show(x, y, z) {
    var x = $(x),
        y = $(y),
        z = $(z);
    winner = game.currentPlayer;
    x.addClass('win');
    y.addClass('win');
    z.addClass('win');
    lockAll();
    if (winner == 'user') {
        playerscore +=1;
        document.getElementById('gameovertext').innerHTML = 'Player Win';
    }
    if (winner == 'computer') {computerscore +=1;
        document.getElementById('gameovertext').innerHTML = 'Computer Win';
    }
    showgameover(true);
    setTimeout(reset, 500);
}

/* RESET THE GAME */
function reset() {
    $('.game-field').html('');
    game.moves = 1;
    $('.game-field').attr('onClick', 'icon(this.id)');
    $('.win').removeClass('win');
    showgameover(false);
    //game.first =  true;
    // currentPlayer = 'computer';
    // game.moves = 1;
    // setCurrPl('computer');
    setTimeout(firstMove, 800);
}

function showgameover(go) {
    var go;
    gameover = go;
    if (gameover) {
        document.getElementById('gameover').style.display = "block";
    }
    if (!gameover) {
        document.getElementById('gameover').style.display = "none";
    }
    updatescores();
}

function updatescores() {
    document.getElementById('computerscore').innerHTML = computerscore;
    document.getElementById('playerscore').innerHTML = playerscore;
    document.getElementById('drawscore').innerHTML = drawscore;
    }

// setTimeout(start, 1000);