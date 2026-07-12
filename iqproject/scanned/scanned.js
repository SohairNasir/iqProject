import { db } from "../firebaseconfig.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

const contentDiv = document.querySelector('#content');

// URL se 'pid' parameter nikalna
const urlParams = new URLSearchParams(window.location.search);
const projectId = urlParams.get('pid');

async function loadProjectDetails() {
    if (!projectId) {
        contentDiv.innerHTML = "<p style='color:red;'>Invalid QR Code: No project ID found.</p>";
        return;
    }

    try {
        const docRef = doc(db, "projects", projectId);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
            const data = docSnap.data();
            contentDiv.innerHTML = `
                <div class="info-row"><strong>Project Name:</strong> ${data.projectName}</div>
                <div class="info-row"><strong>Status:</strong> ${data.status}</div>
                <div class="info-row"><strong>Description:</strong> ${data.description || 'No description'}</div>
                <div class="info-row"><strong>Deadline:</strong> ${data.deadline}</div>
            `;
        } else {
            contentDiv.innerHTML = "<p>Project not found in database.</p>";
        }
    } catch (error) {
        contentDiv.innerHTML = "<p>Error loading data. Try again.</p>";
        console.error(error);
    }
}

loadProjectDetails();