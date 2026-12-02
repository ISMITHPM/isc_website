// ----------------------------------------------------- //
//--     update titles and version numbers            -- //
//--     Ian Smith Consulting                            -- //
// ----------------------------------------------------- //
navtitle = 'Sudoku';
sitetitle = 'Sudoku';

// menu                   //
menuheadertext1 = "";
// buttons //
var buttons = '<button type="button" class="btn primary" data-action="newGame">New</button>';
//    buttons += '<button type="button" class="btn primary" data-action="solve">Solve</button>';
//    buttons += '<button type="button" class="btn primary" data-action="validate">Validate</button>';


// about (popup for a single page site) //
aboutbutton = '<a class="btn btn_sml" onclick="showabout();">About</a>';

// links //
menuheadertext2 = "";
    linkmenuopt1 = "Home";
        linkmenuopturl1 = "../../index.html";
    linkmenuopt2 = "Commuting Computing";
        linkmenuopturl2 = "../../commuting-computing.html";
    linkmenuopt3 = "Tic-Tac-Toe";
        linkmenuopturl3 = "../tic-tac-toe/index.html";

// ----------------------------------------------------------   //
// major titles                                                 //
document.getElementById("navtitle").innerHTML = navtitle;
document.getElementById("sitetitle").innerHTML = sitetitle;

// menu                                                        //
document.getElementById("menuheadertext1").innerText = menuheadertext1;
document.getElementById("controls").innerHTML = buttons;

// about
document.getElementById("about").innerHTML = aboutbutton;


 // links                                                      //
 document.getElementById("menuheadertext2").innerText = menuheadertext2;
 document.getElementById("linkmenu1").innerText = linkmenuopt1;
    document.getElementById("linkmenu1").href = linkmenuopturl1;
 document.getElementById("linkmenu2").innerText = linkmenuopt2;
    document.getElementById("linkmenu2").href = linkmenuopturl2;
 document.getElementById("linkmenu3").innerText = linkmenuopt3;
    document.getElementById("linkmenu3").href = linkmenuopturl3;

//   -----------------------------------------------------   //