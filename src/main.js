// importing the third party font-awesome CSS libraries
import "@fortawesome/fontawesome-free/css/fontawesome.css";
import "@fortawesome/fontawesome-free/css/brands.css";
// importing dragula's styling
import "dragula/dist/dragula.min.css";
// importing the sass stylesheet for bundling
import "./../sass/styles.scss";

import {sendJSONData} from "./Toolkit";

// importing dragula library
import dragula from "dragula";

import sanitized from "sanitized";

// globals to reference form elements on page
let btnSubmit;
let txtName;
let txtAddress;
let txtCity;
// url of web API to send JSON data to
const SUBMIT_SCRIPT = "https://www.seanmorrow.ca/_lessons/submitOrder.php";

// ---------------------------------------------- private methods
// disabling btnSubmit button
function enableSubmit(which) {
    if (which) {
        btnSubmit.style.backgroundColor = "#B82308";
    } else {
        btnSubmit.style.backgroundColor = "#C0C0C0";
    }
    btnSubmit.disabled = !which;
}

// ---------------------------------------------- event handlers
function onFieldCheck(e) {
    if ((txtName.value.length > 0) && (txtAddress.value.length > 0) && (txtCity.value.length > 0)) {
        enableSubmit(true);
    } else {
        enableSubmit(false);
    }
}

function onSubmit(e) {
    
    enableSubmit(false);
    
    // construct the JSON based off the form data
    let sendJSON = {
        
        // "name": document.getElementById("txtName").value,
        // "address": document.getElementById("txtAddress").value,
        // "city": document.getElementById("txtCity").value,
        "name": txtName.value,
        "address": txtAddress.value,
        "city": txtCity.value,
        "size": document.querySelector("#s-form input[type='radio']:checked").value,
        "toppings": [],
        "notes": []
        
    };
    
    let selections = document.querySelectorAll("#s-form #selections > div");
    
    for (let topping of selections){
        sendJSON.toppings.push({"topping": topping.innerHTML});
    }
    
    let notes = document.querySelectorAll("#s-form input[type='checkbox']:not([value='Check All']):checked");
    for (let note of notes){
        
        sendJSON.notes.push({"note": note.value});
    }
    
    console.log("BEFORE");
    console.log(sendJSON);
    
    sendJSON = sanitized(sendJSON);
    
    console.log("AFTER");
    console.log(sendJSON);
    // let sendString = JSON.stringify(sendJSON); //strigiy is the opposite of parse
    
    // clear boxes
    txtName.value = "";
    txtAddress.value = "";
    txtCity.value = "";
    let size = document.querySelectorAll("input[name='radSize']");
    for (let i = 0; i < size.length; i++){
        size[i].checked = false;
    }
    let availableToppings = document.getElementById("toppings");
    for (let i = 0; i < selections.length; i ++){
        availableToppings.appendChild(selections[i]);
    }
    let checkies = document.querySelectorAll("input[type='checkbox']");
    for(let i = 0; i < checkies.length; i++){
        checkies[i].checked = false;
    }
    
    sendJSONData(SUBMIT_SCRIPT, sendJSON, onResponse, onError);
}

function onResponse(data){
    console.log(data);
    let lblFeedback = document.querySelector("#s-form .feedback");
    lblFeedback.style.display = "block";
    window.setTimeout(() => lblFeedback.style.display = "none", 5000);
}

function onError(error){
    console.log(`Error: ${error.message}`);
}
// ---------------------------------------------- main method
function main() {
    // setup references to controls on form
    btnSubmit = document.getElementById("btnSubmit");
    txtName = document.getElementById("txtName");
    txtAddress = document.getElementById("txtAddress");
    txtCity = document.getElementById("txtCity");

    // wiring up submit button event listener
    btnSubmit.addEventListener("click", onSubmit);
    // setup submit button rollover
    btnSubmit.addEventListener("mouseover", (e) => {
        if (!e.target.disabled) e.target.style.backgroundColor = "#F87861";
    });
    btnSubmit.addEventListener("mouseout", (e) => {
        if (!e.target.disabled) e.target.style.backgroundColor = "#B82308";
    });

    // setup checked all checkbox
    document.querySelectorAll("[type=checkbox]")[4].addEventListener("change", (e) => {
        let state = e.target.checked;
        document.querySelectorAll("[type=checkbox]").forEach(checkbox => checkbox.checked = state);
    });	
    // targets all checkboxes that are not the last one (value='Check All')
    document.querySelectorAll("input[type=checkbox]:not([value='Check All'])").forEach(checkbox => {
        checkbox.addEventListener("change", (e) => {
            if (e.target.checked == false) {
                document.querySelectorAll("[type=checkbox]")[4].checked = false;
            }
        });
    });    

    // setup dragula for drag and drop of pizza selections
    dragula([document.getElementById("toppings"), document.getElementById("selections")]);
    
    // disable the submit button by default
    enableSubmit(false);
    // detect changes in the three required textfields
    txtName.addEventListener("input",onFieldCheck);
    txtAddress.addEventListener("input",onFieldCheck);
    txtCity.addEventListener("input",onFieldCheck); 
}

main();