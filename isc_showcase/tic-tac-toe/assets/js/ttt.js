// This js loaded after the page //

window.onscroll = function () {
    scrollFunction()
};

var audio = new Audio('./assets/sounds/click.wav');


// ------------------------------------------------------- //
// standard funcs //
function showdisplays(id1) {
    if (id1 !== undefined) {
        document.getElementById(id1).style.display = "block";
    }
}

function closedisplays(id1, id2) {
    if (id1 !== undefined) {
        document.getElementById(id1).style.display = "none";
    }
    if (id2 !== undefined) {
        document.getElementById(id2).style.display = "none";
    }
}
    function opendisplays(id1) {
        if (id1 !== undefined) {
            document.getElementById(id1).style.display = "block";
        }
    }

    function toggledisplay(id) {
        var lclid = id;
        var disp = document.getElementById(lclid).style.display;
        if (disp == "block" | disp == "") {
            disp = "none";
        } else {
            disp = "block";
        }
        document.getElementById(lclid).style.display = disp;
    }

    function closebyid(id) {
        id = id;
        // close the oracle chose panel
        document.getElementById(id).style.display = "none";
    }

    // When the user clicks on the button, scroll to the top of the document
    function topFunction() {
        document.body.scrollTop = 0;
        document.documentElement.scrollTop = 0;
    }
    // back to top button //
    function scrollFunction() {
        if (document.body.scrollTop > 50 || document.documentElement.scrollTop > 50) {
            document.getElementById("btn_btt").style.display = "block";
        } else {
            document.getElementById("btn_btt").style.display = "none";
        }
    }

// ------------------------------------------------------- //
    /* ----  get/set global item (or set default) ---- */
    function getitem(item, defaultvalue) {
        // get the item frm localstorage
        var value = defaultvalue;
        try {
            value = JSON.parse(localStorage.getItem(item));
        } catch (error) {
            // store the default value for next time
            value = defaultvalue;
            storeitem(item, defaultvalue);
        }
        if (value == null) {
            value = defaultvalue;
            storeitem(item, defaultvalue);
        }
        return value;
    }

    function storeitem(item, value) {
        // save an item to local storgage
        localStorage.setItem(item, JSON.stringify(value))
    }