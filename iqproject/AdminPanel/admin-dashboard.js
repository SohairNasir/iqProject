import { db } from "../firebaseConfig.js";
import { collection, onSnapshot, updateDoc, doc, query } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

// DOM Elements (Admin Panel Selectors)
const issuesContainer = document.querySelector("#issues-container");
const aiText = document.querySelector("#ai-text");

// 📊 Admin Stats Counters
const statTotal = document.querySelector("#stat-total");
const statPending = document.querySelector("#stat-pending");
const statResolved = document.querySelector("#stat-resolved");

// --- 1. Live Realtime Stream Listener for Admin Panel ---
const listenToAdminLedger = () => {
    if (!issuesContainer) return;
    
    // Initial Loader Layout State
    issuesContainer.innerHTML = `
        <div class="main-loader" style="text-align:center; padding:2rem; color:var(--text-muted);">
            <i class="fas fa-spinner fa-spin"></i> 
            <span>Connecting to central management server...</span>
        </div>`;
    
    const issuesCollectionRef = collection(db, "issues");
    
    // Admin pipeline receives ALL issues to monitor campus progress
    onSnapshot(issuesCollectionRef, (querySnapshot) => {
        issuesContainer.innerHTML = ""; // Container clear out
        
        if (querySnapshot.empty) {
            issuesContainer.innerHTML = "<p style='text-align:center; color:var(--text-muted); padding:2rem;'>No complaints registered in system.</p>";
            if (statTotal) statTotal.innerText = "0";
            if (statPending) statPending.innerText = "0";
            if (statResolved) statResolved.innerText = "0";
            if (aiText) aiText.innerHTML = `✅ <b>AI Report:</b> All campus systems operating normally.`;
            return;
        }

        let total = 0;
        let pendingCount = 0;
        let maintenanceCount = 0;
        let resolvedCount = 0;
        
        // AI Tracker Matrix
        const assetCounter = {};
        let criticalAssets = [];

        querySnapshot.forEach((documentObject) => {
            const issueData = documentObject.data();
            const finalIssueId = issueData.issueId || documentObject.id; // Support both configurations safely
            
            total++; 

            // AI Logic: Agar koi asset 2 ya usse zyada baar kharab ho chuka ho
            if (issueData.assetCode) {
                const code = issueData.assetCode.toUpperCase();
                assetCounter[code] = (assetCounter[code] || 0) + 1;
                if (assetCounter[code] >= 2 && !criticalAssets.includes(code)) {
                    criticalAssets.push(code);
                }
            }

            // 🎨 Dynamic Badge UI Classes based on status
            let badgeClass = "status-pending"; 
            const statusStr = issueData.status || "Pending";
            
            if (statusStr === "Maintenance") {
                maintenanceCount++;
                badgeClass = "status-maintenance"; 
            } else if (statusStr === "Resolved") {
                resolvedCount++;
                badgeClass = "status-resolved"; 
            } else {
                pendingCount++; 
            }

            // Generate Card Layout
            const card = document.createElement("div");
            card.className = "issue-card"; 
            
            card.innerHTML = `
                <div>
                    <div class="card-header">
                        <h4>${issueData.title || "Untitled Issue"}</h4>
                        <span class="status-badge ${badgeClass}">${statusStr}</span>
                    </div>
                    <p class="issue-desc">${issueData.description || "No description provided."}</p>
                </div>
                <div class="card-footer-section" style="display:flex; justify-content:space-between; align-items:center; margin-top:1rem; border-top:1px solid var(--border-color); padding-top:0.75rem;">
                    <div class="issue-meta" style="font-size:0.85rem; color:var(--text-muted);">
                        <b>Asset Code:</b> ${issueData.assetCode || "N/A"} <br>
                        <b>Reported By:</b> ${issueData.reporter || "Unknown"}
                    </div>
                    <div class="btn-group" style="display:flex; gap:0.5rem;">
                        <button class="status-btn btn-maintain" data-id="${finalIssueId}" data-status="Maintenance" style="cursor:pointer; padding:0.4rem 0.8rem; border-radius:6px; background:#f59e0b; color:white; border:none; font-weight:600;">
                            <i class="fas fa-tools"></i> Maintain
                        </button>
                        <button class="status-btn btn-fixed" data-id="${finalIssueId}" data-status="Resolved" style="cursor:pointer; padding:0.4rem 0.8rem; border-radius:6px; background:#10b981; color:white; border:none; font-weight:600;">
                            <i class="fas fa-check"></i> Fix
                        </button>
                    </div>
                </div>
            `;
            issuesContainer.appendChild(card);
        });

        // 🎯 Update Admin Analytics Box Counters
        if (statTotal) statTotal.innerText = total;
        if (statPending) statPending.innerText = pendingCount;
        if (statResolved) statResolved.innerText = resolvedCount;

        // Dynamic AI Insights Generator Engine
        if (aiText) {
            if (criticalAssets.length > 0) {
                aiText.innerHTML = `⚠️ <b>AI Report:</b> Asset(s) <b>${criticalAssets.join(", ")}</b> require immediate overhaul due to frequent operational failures.`;
            } else {
                aiText.innerHTML = `✅ <b>AI Report:</b> Campus asset health indexes operating optimally.`;
            }
        }

        // Action Trigger Initializers
        attachAdminActionListeners();

    }, (error) => {
        console.error("Firestore Registry Access Error: ", error);
        if (issuesContainer) {
            issuesContainer.innerHTML = `<p style='color:var(--danger); text-align:center;'>Database Connection Failed. Check internet or config file.</p>`;
        }
    });
};

// --- 2. Admin Action Control Room Functions ---
function attachAdminActionListeners() {
    document.querySelectorAll(".status-btn").forEach(button => {
        // Clear out event stack overrides to avoid multiple alert popping triggers
        const newBtn = button.cloneNode(true);
        button.parentNode.replaceChild(newBtn, button);

        newBtn.addEventListener("click", async (e) => {
            const id = e.currentTarget.getAttribute("data-id");
            const nextStatus = e.currentTarget.getAttribute("data-status");
            
            if (confirm(`Change issue status index ${id} to "${nextStatus}"?`)) {
                try {
                    const docRef = doc(db, "issues", id);
                    
                    const updateData = { status: nextStatus };
                    if (nextStatus === "Resolved") {
                        updateData.resolvedAt = new Date().toISOString();
                    }
                    
                    await updateDoc(docRef, updateData);
                    console.log(`Status Mutation Executed: Flagged ${id} as ${nextStatus}`);
                    // UI auto-refreshed instantly via the active onSnapshot stream!
                } catch (err) {
                    console.error("Database status write operation rejected: ", err);
                    alert("Action failed. Check storage path rules.");
                }
            }
        });
    });
}

// --- 3. Instant Run Terminal ---
listenToAdminLedger();