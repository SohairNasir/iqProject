import { db } from "../firebaseConfig.js";
import { doc, setDoc } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

// DOM Inputs
const assetNameInp = document.querySelector("#asset-name");
const assetCodeInp = document.querySelector("#asset-code");
const assetCatSelect = document.querySelector("#asset-category");
const assetLocInp = document.querySelector("#asset-location");
const assetForm = document.querySelector("#asset-form");

// Dynamic Preview Elements
const qrPlaceholder = document.querySelector("#qr-placeholder");
const qrLabelCard = document.querySelector("#qr-label");
const previewName = document.querySelector("#preview-name");
const previewCode = document.querySelector("#preview-code");
const previewLoc = document.querySelector("#preview-loc");
const qrMockupDiv = document.querySelector(".qr-mockup");

// Live Preview Update Logic (Jab Admin input type kare)
function updateLivePreview() {
    const nameVal = assetNameInp.value.trim() || "Asset Name Preview";
    const codeVal = assetCodeInp.value.trim() || "CODE-PREVIEW";
    const locVal = assetLocInp.value.trim() || "Location Preview";

    previewName.innerText = nameVal;
    previewCode.innerText = `CODE: ${codeVal.toUpperCase()}`;
    previewLoc.innerText = `LOC: ${locVal}`;

    // Elements active state showcase
    if (assetNameInp.value || assetCodeInp.value || assetLocInp.value) {
        if(qrPlaceholder) qrPlaceholder.style.display = "none";
        if(qrLabelCard) qrLabelCard.style.display = "flex";
    }
}

// Attach Input Event Listeners for Real-time typing reflection
[assetNameInp, assetCodeInp, assetLocInp].forEach(input => {
    input.addEventListener("input", updateLivePreview);
});

// Reset Form Styles
function resetStyles() {
    document.querySelectorAll(".error-msg").forEach(el => el.innerText = "");
    document.querySelectorAll(".input-field input, .input-field select").forEach(el => {
        el.style.borderColor = "var(--border-color)";
    });
}

// Form Submission & Database Registry
assetForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    resetStyles();

    const name = assetNameInp.value.trim();
    const code = assetCodeInp.value.trim().toUpperCase();
    const category = assetCatSelect.value;
    const location = assetLocInp.value.trim();

    let hasError = false;

    // Simple robust validation
    if(!name) { document.querySelector("#name-error").innerText = "Name required"; hasError = true; }
    if(!code) { document.querySelector("#code-error").innerText = "Unique code required"; hasError = true; }
    if(!category) { document.querySelector("#cat-error").innerText = "Select category"; hasError = true; }
    if(!location) { document.querySelector("#loc-error").innerText = "Location required"; hasError = true; }

    if(hasError) return;

    // QR API Integration URL (Dynamic QR generation point to public-asset link)
    // Assignment main text link setup dynamic base website ke mutabiq
    const deploymentUrl = window.location.origin; 
    const publicScanUrl = `${deploymentUrl}/public-asset.html?assetCode=${code}`;
    
    // Free high quality QR generation API
    const qrApiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(publicScanUrl)}`;

    const assetData = {
        name,
        code,
        category,
        location,
        status: "Operational",
        qrCodeUrl: qrApiUrl,
        registeredAt: new Date().toISOString()
    };

    try {
        // Save to assets collection with Document ID as the Unique Code
        await setDoc(doc(db, "assets", code), assetData);
        
        // Render official dynamic image inside layout mockup
        qrMockupDiv.innerHTML = `<img src="${qrApiUrl}" alt="Asset QR Code" style="width:100%; max-width:120px; border:1px solid #000; padding:2px;">`;
        
        alert(`🎉 Asset ${code} Registered & QR Generated Successfully!`);
        
    } catch (error) {
        console.error("Firestore Error:", error);
        alert("Failed to register asset.");
    }
});