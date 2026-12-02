// onload scripts
window.onscroll = function () {
    scrollFunction()
};

// back to top scripts
function topFunction() {
    document.body.scrollTop = 0;
    document.documentElement.scrollTop = 0;
}

function scrollFunction() {
// btt button
    var btt_trigger = 300;
    if (document.body.scrollTop > btt_trigger || document.documentElement.scrollTop > btt_trigger) {
        $('#btn_btt').show();
    } else {
        $('#btn_btt').hide();
    }

    // main header bar
    var topb_trigger = 30;
    if (document.body.scrollTop > topb_trigger || document.documentElement.scrollTop > topb_trigger) {
        $('#top_bar').hide();
    } else {
        $('#top_bar').show();
    }

    // footer bar
    // check window.height, 
    var y = 1 // adjust this trigger
    var footb_trigger = topb_trigger; // window.innerHeight * y;
    if (document.body.scrollTop > footb_trigger || document.documentElement.scrollTop > footb_trigger ) {
        $('#foot_bar').hide();
    } else {
        $('#foot_bar').show();
    }
}

// menu scripts
function menutoggle() {
    $('#navoverlay').toggle();
    $('#navmenu').toggle();
    document.getElementById("navhamburger").classList.toggle('change');
}

function menushow() {  // used on landing pages only.
    $('#navoverlay').show();
    $('#navmenu').show();
    document.getElementById("navhamburger").classList.toggle('change');

}

// for single page sites: showabout() is a popup //
function showabout() {
    $('#aboutpopup').toggle();
}

