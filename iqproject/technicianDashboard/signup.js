import { auth, db } from "../firebaseConfig.js"; // Corrected casing import path
import { createUserWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { doc, setDoc } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

// DOM Inputs Selectors
const nameInput = document.querySelector('#worker-name');
const phoneInput = document.querySelector('#worker-phone');
const roleSelect = document.querySelector('#worker-role');
const emailinput = document.querySelector('#email');
const pass = document.querySelector('#password');  
const confirmpassinp = document.querySelector('#confirm-pass');

// Controls Selectors
const allinputs = document.querySelectorAll('.all-inputs');
const seePassIcon = document.querySelectorAll('.fa-eye'); 
const submitbtn = document.querySelector('#submit-btn');
const loadingSpinner = document.querySelector('.loader');

// Regular Expressions Validation
const passregex = /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}$/;
const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/; 
const phoneRegex = /^[0-9]{11}$/; 

// Target error div via input parent (.input-field)
function notValidstyle(element, msg) {
    element.style.borderColor = '#ef4444'; // Red Border
    element.style.backgroundColor = '#fef2f2'; // Light Red background hint
    
    // Kyunki input ab `.input-field` ke andar hai, uska parent `.input-field` hai
    const inputFieldWrapper = element.parentElement;
    if (inputFieldWrapper) {
        const errorDiv = inputFieldWrapper.nextElementSibling;
        if (errorDiv && errorDiv.classList.contains('Error-filed')) {
            errorDiv.innerText = msg;
        }
    }
}

function resetInputStyle(element) {
    element.style.borderColor = 'var(--border-color)'; // Default Premium Border
    element.style.backgroundColor = '#f8fafc'; // Default input bg
    
    const inputFieldWrapper = element.parentElement;
    if (inputFieldWrapper) {
        const errorDiv = inputFieldWrapper.nextElementSibling;
        if (errorDiv && errorDiv.classList.contains('Error-filed')) {
            errorDiv.innerText = '';
        }
    }
}

function seePass(input) {
    input.type = input.type === 'text' ? 'password' : 'text';
}

function Spinner(display, isDisabled, text = '') {
    const btnSpan = submitbtn.querySelector('span');
    if (btnSpan) {
        btnSpan.innerText = text;
    } else {
        submitbtn.innerText = text; 
    }
    if (loadingSpinner) loadingSpinner.style.display = display;
    submitbtn.disabled = isDisabled;
}

// Password eye toggle event handlers
if(seePassIcon[0]) seePassIcon[0].addEventListener('click', () => seePass(pass));
if(seePassIcon[1]) seePassIcon[1].addEventListener('click', () => seePass(confirmpassinp));

submitbtn.addEventListener('click', getValues);

function getValues(event) {
    event.preventDefault();
    console.log('Running robust validation...');
    
    let name = nameInput.value.trim();
    let phone = phoneInput.value.trim();
    let role = roleSelect.value;
    let email = emailinput.value.trim();
    let password = pass.value;
    let confirmpass = confirmpassinp.value;
    
    let hasError = false;

    // Fresh errors show karne ke liye reset karein
    allinputs.forEach(element => resetInputStyle(element));

    // 1. Name Check Logic
    if (name === '') {
        notValidstyle(nameInput, 'Fill this field');
        hasError = true;
    } else if (name.length < 3) {
        notValidstyle(nameInput, 'Name must be at least 3 characters');
        hasError = true;
    }

    // 2. Phone Check Logic
    if (phone === '') {
        notValidstyle(phoneInput, 'Fill this field');
        hasError = true;
    } else if (!phoneRegex.test(phone)) {
        notValidstyle(phoneInput, 'Enter a valid 11 digit phone number');
        hasError = true;
    }

    // 3. Role Dropdown Check Logic
    if (role === "") {
        notValidstyle(roleSelect, 'Please select a job profile');
        hasError = true;
    }

    // 4. Email Check Logic
    if (email === '') {
        notValidstyle(emailinput, 'Fill this field');
        hasError = true;
    } else if (!emailRegex.test(email)) {
        notValidstyle(emailinput, 'This email is not valid for signup');
        hasError = true;
    }

    // 5. Password Check Logic
    if (password === '') {
        notValidstyle(pass, 'Fill this field');
        hasError = true;
    } else if (!passregex.test(password)) {
        notValidstyle(pass, 'Password needs 8+ chars (1 Upper, 1 Lower, 1 Digit)');
        hasError = true;
    }

    // 6. Match Check Logic
    if (confirmpass === '') {
        notValidstyle(confirmpassinp, 'Fill this field');
        hasError = true;
    } else if (password !== confirmpass) {
        notValidstyle(confirmpassinp, 'Passwords do not match');
        hasError = true;
    } 

    if (!hasError) {
        setDataAndSignup(email, password, name, phone, role); 
    } else {
        console.log('Validation stopped: Errors found in form');
    }
}

async function setDataAndSignup(email, password, name, phone, role) {
    Spinner('inline-block', true, 'Creating Account...');
    
    try {
        let userCredential = await createUserWithEmailAndPassword(auth, email, password);
        let user = userCredential.user; 

        // Data Firestore pe save ho raha hai
        await setDoc(doc(db, "workers", user.uid), {
            workerUid: user.uid,
            fullName: name,
            mobileNumber: phone,
            jobRole: role, 
            emailAddress: email,
            status: "Active",
            joinedAt: new Date().toISOString() // Fixed to ISOString for clean Firestore handling
        });

        alert("🎯 Worker registered successfully in database!");
        
        // Form aur borders ko clean reset karein
        allinputs.forEach((element) => { 
            element.value = ''; 
            resetInputStyle(element); 
        });
        
        const form = document.querySelector("#signup-form");
        if(form) form.reset();
        
        Spinner('none', false, 'Sign Up');
        
        window.location.href = "./dashboard.html";

    } catch (error) {
        Spinner('none', false, 'Sign Up');
        console.error("Firebase Error Object:", error);
        
        if (error.code === 'auth/invalid-email') {
            notValidstyle(emailinput, 'This email is not valid');
        } else if (error.code === 'auth/email-already-in-use') {
            notValidstyle(emailinput, 'This email is already in use');
        } else {
            alert("Error: " + error.message);
        }
    }
}