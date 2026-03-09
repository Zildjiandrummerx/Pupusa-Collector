/* ======================================================
   DOM ELEMENT REFERENCES
   Cache important elements once to avoid repeated queries
   ====================================================== */

// All quantity sliders for pupusa flavors
const sliders = document.querySelectorAll(".slider");

// Total price display element
const orderTotal = document.getElementById("orderTotal");

// Name selection dropdown
const nameSelect = document.getElementById("nameSelect");

// Error message element
const errorMsg = document.getElementById("nameError");

// The order form
const form = document.querySelector(".order-form");


/* ======================================================
   PAISA MODE
   If "El Paisa" is selected, convert Pupusas → Arepas
   ====================================================== */

const paisaWarning = document.getElementById("paisa-warning");

const restaurantTitle = document.getElementById("restaurantTitle");
const pupusaColumn = document.getElementById("pupusaColumn");
const summaryTitle = document.getElementById("summaryTitle");

function togglePaisaMode(enabled){

    if(enabled){

        paisaWarning.style.display = "block";

        restaurantTitle.innerText = "Areperia El Therian";
        pupusaColumn.innerText = "Arepas";
        summaryTitle.innerText = "Total Arepas Ordered";

    }
    else{

        paisaWarning.style.display = "none";

        restaurantTitle.innerText = "Pupuseria El Therian";
        pupusaColumn.innerText = "Pupusas";
        summaryTitle.innerText = "Total Pupusas Ordered";

    }

}

/* ======================================================
   UPDATE ORDER TOTALS
   Recalculates subtotals and the overall order total
   whenever a slider value changes.
   ====================================================== */

function updateTotals() {

    let total = 0;

    sliders.forEach(slider => {

        // Get the row that contains this slider
        const row = slider.parentElement;

        // Current quantity selected
        const qty = parseInt(slider.value);

        // Price stored in HTML data attribute
        const price = parseFloat(slider.dataset.price);

        // Calculate subtotal
        const subtotal = qty * price;

        // Update quantity display
        row.querySelector(".qty").innerText = qty;

        // Update subtotal display
        row.querySelector(".subtotal").innerText =
            "$" + subtotal.toFixed(2);

        // Add subtotal to total order
        total += subtotal;


        /* ----------------------------------------------
           LARGE ORDER VISUAL INDICATOR
           Highlight rows with 5+ pupusas to help catch
           large or accidental orders.
        ---------------------------------------------- */

        row.classList.toggle("large-order", qty >= 5);

    });

    // Update total order display
    orderTotal.innerText = "$" + total.toFixed(2);

}


/* ======================================================
   SLIDER EVENT LISTENERS
   Trigger total recalculation when sliders move
   ====================================================== */

sliders.forEach(slider => {

    slider.addEventListener("input", updateTotals);

});

/* ======================================================
   NAME CHANGE DETECTION
   ====================================================== */

nameSelect.addEventListener("change", function(){

    if(nameSelect.value === "El Paisa"){

        togglePaisaMode(true);

    } else {

        togglePaisaMode(false);

    }

});

/* ======================================================
   FORM VALIDATION
   Prevent form submission if the user hasn't selected
   their name.
   ====================================================== */

form.addEventListener("submit", function (e) {

    if (nameSelect.value === "") {

        // Stop submission
        e.preventDefault();

        // Display error message
        errorMsg.innerText =
            "Please select your name before submitting.";

        return;

    }

});


/* ======================================================
   INITIALIZE PAGE STATE
   Ensures totals are correct when the page loads
   ====================================================== */

updateTotals();