// ----------------------------------------------------- //
//--     update titles and version numbers            -- //
//--     Ian Smith Consulting                            -- //
// ----------------------------------------------------- //
navtitle = 'Sudoku';
sitetitle = 'Sudoku';

// buttons //
var buttons = '<button type="button" class="btn primary" data-action="newGame">New</button>';
//    buttons += '<button type="button" class="btn primary" data-action="solve">Solve</button>';
//    buttons += '<button type="button" class="btn primary" data-action="validate">Validate</button>';


// ----------------------------------------------------------   //
// major titles                                                 //
document.getElementById("navtitle").innerHTML = navtitle;
document.getElementById("sitetitle").innerHTML = sitetitle;

// menu                                                        //
document.getElementById("controls").innerHTML = buttons;

//   -----------------------------------------------------   //