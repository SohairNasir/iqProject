import { db } from "../firebaseConfig.js";
import { doc, getDoc, setDoc } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

// DOM Elements
const displayName = document.querySelector("#display-name");
const displayStatus = document.querySelector("#display-status");
const displayCode = document.querySelector("#display-code");
const displayLoc = document.querySelector("#display-loc");

const reportForm = document.querySelector("#report-form");
const issueTitleInp = document.querySelector("#issue-title");
const issueDescInp = document.querySelector("#issue-desc");
const reporterNameInp = document.querySelector("#reporter-name");

const titleError = document.querySelector("#title-error");
const descError = document.querySelector("#desc-error");

const urlParams = new URLSearchParams(window.location.search);
const currentAssetId = urlParams.get('assetCode');

if (!currentAssetId) {
    if (displayName) {
        displayName.innerText = "⚠️ Invalid QR Scan";
        displayName.style.color = 'var(--danger)';
    }
    console.error("URL mein 'assetCode' parameter nahi mila. Execution stopped.");
} else {
    getAssetData();
}

async function getAssetData() {
    try {
        const docRef = doc(db, "assets", currentAssetId);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
            const assetData = docSnap.data();
            
            if (displayName) displayName.innerText = assetData.name || "Unnamed Asset";
            if (displayCode) displayCode.innerText = assetData.code || currentAssetId;
            if (displayLoc) displayLoc.innerText = assetData.location || "Not Specified";
            
            if (displayStatus) {
                const status = assetData.status || "Operational";
                displayStatus.innerText = status;
                
                displayStatus.className = "status-badge"; // reset
                if (status.toLowerCase() === 'operational') displayStatus.classList.add('operational');
                if (status.toLowerCase() === 'maintenance') displayStatus.classList.add('maintenance');
                if (status.toLowerCase() === 'broken') displayStatus.classList.add('broken');
            }
        } else {
            if (displayName) displayName.innerText = "Asset Not Found";
            alert("Yeh asset database mein register nahi hai!");
        }
    } catch (error) {
        console.error("Error fetching asset details: ", error);
    }
}

function setInvalidStyle(inputEl, errorEl, message) {
    inputEl.style.borderColor = 'var(--danger)';
    inputEl.style.backgroundColor = '#fef2f2'; 
    if (errorEl) errorEl.innerText = message;
}

function clearErrors() {
    // Resetting to theme defaults safely
    issueTitleInp.style.borderColor = 'var(--border-color)';
    issueTitleInp.style.backgroundColor = '#f8fafc';
    issueDescInp.style.borderColor = 'var(--border-color)';
    issueDescInp.style.backgroundColor = '#f8fafc';
    
    if (titleError) titleError.innerText = '';
    if (descError) descError.innerText = '';
}

// 3. Form Submission Logic
const handleReportSubmit = async (e) => {
    e.preventDefault();
    clearErrors();

    // Verification check incase url parameters were blank
    if (!currentAssetId) {
        alert("Cannot submit report: Invalid or missing Asset Code.");
        return;
    }

    const titleVal = issueTitleInp.value.trim();
    const descVal = issueDescInp.value.trim();
    const reporterVal = reporterNameInp.value.trim() || "Anonymous Reporter";

    let hasError = false;

    // Strict validation check
    if (titleVal === '') {
        setInvalidStyle(issueTitleInp, titleError, 'Please enter a summary of the issue.');
        hasError = true;
    }
    if (descVal === '') {
        setInvalidStyle(issueDescInp, descError, 'Please write a detailed description.');
        hasError = true;
    }

    if (hasError) return;

    // Submit state: Disable button temporarily to prevent duplicate clicks
    const submitBtn = document.querySelector("#submit-report-btn");
    if (submitBtn) submitBtn.disabled = true;

    const issueId = `REQ-${Date.now()}`;
    const issueData = {
        issueId: issueId,
        assetCode: currentAssetId, 
        title: titleVal,
        description: descVal,
        reporter: reporterVal,
        status: "Pending",
        createdAt: new Date().toISOString()
    };

    try {
        await setDoc(doc(db, "issues", issueId), issueData);
        alert(`🎉 Success! Issue registered with ID: ${issueId}`);
        reportForm.reset();
    } catch (error) {
        console.error("Firestore submission error: ", error);
        alert("Failed to submit report due to a server error. Please try again.");
    } finally {
        if (submitBtn) submitBtn.disabled = false;
    }
};

// Event Listener
if (reportForm) {
    reportForm.addEventListener('submit', handleReportSubmit);
}