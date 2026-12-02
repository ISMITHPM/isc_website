// ----------------------------------------------------- //
//-- listen for scroll event for back to top button ---- //
    window.onscroll = function () {
        scrollFunction()
    };

// When the user clicks on the button, scroll to the top of the document
function topFunction() {
    document.body.scrollTop = 0;
    document.documentElement.scrollTop = 0;
}
// back to top button //
function scrollFunction() {
    if (document.body.scrollTop > 300 || document.documentElement.scrollTop > 300) {
        document.getElementById("btn_btt").style.display = "block";
    } else {
        document.getElementById("btn_btt").style.display = "none";
    }
}