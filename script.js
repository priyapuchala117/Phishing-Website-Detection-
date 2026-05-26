/* =========================================================
   AUTHENTICATION CHECK
========================================================= */
function checkAuth() {
  const isLoggedIn = localStorage.getItem("isLoggedIn");
  const path = window.location.pathname.toLowerCase();

  // List of pages that require login
  const protectedPages = ["dashboard.html"];

  // Check if current page is in the protected list
  const isProtected = protectedPages.some(page => path.includes(page));

  if (isProtected && !isLoggedIn) {
    window.location.href = "login.html";
  }
}

/* =========================================================
   RUN AUTH CHECK ON PAGE LOAD
========================================================= */
checkAuth();


/* =========================================================
   PHISHING WEBSITE CHECK FUNCTION
========================================================= */
function checkPhishing() {
  const urlInput = document.getElementById("url").value;
  const resultText = document.getElementById("result-message");

  if (urlInput.trim() === "") {
    resultText.style.display = "block";
    resultText.className = "result-text phishing";
    resultText.innerText = "❌ Please enter a URL";
    document.getElementById("result-container").style.display = "none";
    return;
  }

  // Show Loading Effect
  document.getElementById("result-message").style.display = "block";
  document.getElementById("result-container").style.display = "none";
  resultText.className = "result-text loading";
  resultText.innerText = "🔍 Checking website...";

  // Simulate delay for "Real Tool" feel (1.5 seconds)
  setTimeout(() => {
    const lowerUrl = urlInput.toLowerCase().trim();

    // Basic Format Validation
    if (!lowerUrl.startsWith("http://") && !lowerUrl.startsWith("https://")) {
      resultText.style.display = "block";
      resultText.className = "result-text unsafe";
      resultText.innerText = "❌ Invalid format. URL must start with http:// or https://";
      document.getElementById("result-container").style.display = "none";
      return;
    }

    // --- METRICS CALCULATION ---
    let score = 10; // Base Safe Score (Lower is better)
    let status = "Safe";
    let statusColor = "#22c55e"; // Green

    // 1. Protocol
    const protocol = lowerUrl.startsWith("https") ? "HTTPS" : "HTTP";
    if (protocol === "HTTP") score += 30; // Suspicious

    // 2. Length
    const isTooLong = lowerUrl.length > 75;
    const lengthStatus = isTooLong ? "Long (>75 chars)" : "Normal";
    if (isTooLong) score += 20;

    // 3. IP Check
    const ipPattern = /^http[s]?:\/\/(\d{1,3}\.){3}\d{1,3}/;
    const isIpAddress = ipPattern.test(lowerUrl);
    const ipText = isIpAddress ? lowerUrl.split('//')[1].split('/')[0] : "142.250." + Math.floor(Math.random() * 255) + "." + Math.floor(Math.random() * 255);
    if (isIpAddress) score += 50; // Critical

    // 4. Keywords
    const phishingPatterns = ["login", "verify", "free", "win", "secure", "update", "bank", "account", "password", "confirm"];
    let matchedPattern = "Not Found";
    for (const pattern of phishingPatterns) {
      if (lowerUrl.includes(pattern)) {
        matchedPattern = pattern;
        score += 40; // High Risk
        break;
      }
    }

    // 5. Trusted Domains (NEW MATCH LOGIC)
    const trustedTLDs = [".edu", ".gov", ".mil", ".ac.in", ".org.in"];
    let isTrusted = false;
    for (const tld of trustedTLDs) {
      if (lowerUrl.includes(tld)) {
        isTrusted = true;
        score -= 25; // Boost trust significantly
        break;
      }
    }

    // 6. Domain Age (Simulated)
    // If trusted, assume old. If unsafe, suggest "New".
    const ages = ["12 years", "8 months", "3 years", "5 days (New!)", "10 years"];
    let age = ages[Math.floor(Math.random() * ages.length)];

    if (isTrusted) {
      age = "15+ years"; // Trusted sites are usually old
    } else if (score > 50) {
      age = "5 days (New!)";
    }

    // --- FINAL DECISION ---
    if (score >= 80) {
      status = "Unsafe";
      statusColor = "#ef4444"; // Red
    } else if (score >= 40) {
      status = "Suspicious";
      statusColor = "#f59e0b"; // Orange
    } else {
      status = "Safe";
      statusColor = "#22c55e"; // Green
    }

    // --- UI UPDATE ---
    document.getElementById("result-message").style.display = "none"; // Hide loading text
    document.getElementById("result-container").style.display = "flex"; // Show Card

    document.getElementById("res-status").innerText = status;
    document.getElementById("res-status").style.color = statusColor;

    document.getElementById("res-protocol").innerText = protocol;
    document.getElementById("res-protocol").style.color = (protocol === "HTTPS") ? "#22c55e" : "#f59e0b";

    document.getElementById("res-age").innerText = age;

    document.getElementById("res-keywords").innerText = matchedPattern;
    document.getElementById("res-keywords").style.color = (matchedPattern !== "Not Found") ? "#ef4444" : "#e2e8f0";

    document.getElementById("res-length").innerText = lengthStatus;
    document.getElementById("res-ip").innerText = ipText;

    document.getElementById("res-score").innerText = status + " (" + score + "%)";
    document.getElementById("res-score").style.color = statusColor;

    // Track History
    const isLoggedIn = localStorage.getItem("isLoggedIn");
    if (isLoggedIn) {
      const currentUser = localStorage.getItem("currentUser") || "Unknown User";
      const history = JSON.parse(localStorage.getItem("loginHistory") || "[]");
      history.push({
        email: currentUser,
        url: urlInput,
        status: status,
        statusClass: status.toLowerCase(),
        time: new Date().toLocaleString()
      });
      localStorage.setItem("loginHistory", JSON.stringify(history));
    }
  }, 1500); // 1.5 Seconds Delay
}


/* =========================================================
   LOGIN FUNCTION
========================================================= */
function login() {
  const emailInput = document.getElementById("email");
  const passwordInput = document.getElementById("password");
  const errorMsg = document.getElementById("error-msg");

  const email = emailInput.value.trim();
  const password = passwordInput.value;

  // Helper to show error
  const showError = (msg) => {
    if (errorMsg) {
      errorMsg.style.display = "block";
      errorMsg.innerText = "⚠️ " + msg;
    } else {
      alert(msg); // Fallback
    }
  };

  if (email === "" || password === "") {
    showError("Please fill in fields");
    return;
  }

  const storedPassword = localStorage.getItem('user_pass_' + email);

  if (!storedPassword) {
    showError("User not found! Please Register first.");
    return;
  }

  if (storedPassword !== password) {
    showError("Invalid Credentials! Please try again.");
    return;
  }

  localStorage.setItem("currentUser", email);
  localStorage.setItem("isLoggedIn", "true");
  window.location.href = "dashboard.html";
}


/* =========================================================
   LOGOUT FUNCTION
========================================================= */
function logout() {
  localStorage.removeItem("isLoggedIn");
  window.location.href = "index.html";
}


/* =========================================================
   OPEN HISTORY MODAL
========================================================= */
function openHistory(event) {
  if (event) event.preventDefault();
  document.getElementById("history-modal").style.display = "flex"; // Use flex for centering
  renderHistory();
}


/* =========================================================
   CLOSE HISTORY MODAL
========================================================= */
function closeHistory() {
  document.getElementById("history-modal").style.display = "none";
}


/* =========================================================
   DELETE SINGLE HISTORY ITEM
========================================================= */
function deleteHistoryItem(originalIndex) {
  const currentUser = localStorage.getItem("currentUser");
  if (!currentUser) return;

  const enteredPassword = prompt("Enter the password :");

  if (enteredPassword === "1504") {
    const history = JSON.parse(localStorage.getItem("loginHistory") || "[]");
    if (originalIndex >= 0 && originalIndex < history.length) {
      history.splice(originalIndex, 1);
      localStorage.setItem("loginHistory", JSON.stringify(history));
      renderHistory();
      alert("Item deleted successfully.");
    }
  } else {
    alert("Wrong Password!");
  }
}


/* =========================================================
   RENDER HISTORY
========================================================= */
function renderHistory() {
  const historyList = document.getElementById("history-list");
  if (!historyList) return;

  const currentUser = localStorage.getItem("currentUser");
  const history = JSON.parse(localStorage.getItem("loginHistory") || "[]");
  const userHistory = history.filter(item => item.email === currentUser);

  const clearBtn = document.getElementById("clear-history-btn");
  if (userHistory.length === 0) {
    if (clearBtn) clearBtn.style.display = "none";
    historyList.innerHTML = "<p style='color: #94a3b8; text-align: center; padding: 20px;'>No history found.</p>";
    return;
  }

  if (clearBtn) clearBtn.style.display = "inline-block";

  const historyWithIndex = history.map((item, index) => ({ ...item, originalIndex: index }));
  const myHistory = historyWithIndex.filter(item => item.email === currentUser).reverse();

  historyList.innerHTML = myHistory.map(entry => {
    const statusColor = entry.statusClass === "unsafe" ? "#ef4444" :
      entry.statusClass === "suspicious" ? "#f59e0b" :
        "#22c55e";

    return `
    <li class="history-item">
      <div class="history-info">
        <div class="history-row"><span class="label">Mail:</span> <span class="value">${entry.email}</span></div>
        <div class="history-row"><span class="label">Site:</span> <span class="value" style="color: #38bdf8;">${entry.url || "N/A"}</span></div>
        <div class="history-row"><span class="label">Result:</span> <span class="value" style="color: ${statusColor}; font-weight: bold;">${entry.status || "Unknown"}</span></div>
        <div class="history-row"><span class="label">Time:</span> <span class="value">${entry.time}</span></div>
      </div>
      <button class="delete-btn" onclick="deleteHistoryItem(${entry.originalIndex})">
        <img src="https://cdn-icons-png.flaticon.com/512/1214/1214428.png" alt="Delete" width="16">
      </button>
    </li>
  `}).join("");
}


/* =========================================================
   CLEAR ALL HISTORY
========================================================= */
function clearHistory() {
  const currentUser = localStorage.getItem("currentUser");
  if (!currentUser) return;

  if (confirm("⚠️ Clear All history? This is permanent.")) {
    const enteredPassword = prompt("Enter the password :");

    if (enteredPassword === "1504") {
      const history = JSON.parse(localStorage.getItem("loginHistory") || "[]");
      const newHistory = history.filter(item => item.email !== currentUser);
      localStorage.setItem("loginHistory", JSON.stringify(newHistory));
      renderHistory();
      alert("All history cleared successfully.");
    } else {
      alert("Wrong Password!");
    }
  }
}


/* =========================================================
   REGISTER FUNCTION
========================================================= */
function register() {
  const name = document.getElementById("reg-name").value;
  const email = document.getElementById("reg-email").value;
  const password = document.getElementById("reg-password").value;
  const confirmPassword = document.getElementById("reg-confirm-password").value;

  if (name === "" || email === "" || password === "" || confirmPassword === "") {
    alert("Please fill in all fields.");
    return;
  }

  if (password !== confirmPassword) {
    alert("Passwords do not match!");
    return;
  }

  const button = document.querySelector("button");
  button.innerText = "Creating Account...";

  localStorage.setItem('user_pass_' + email, password);

  setTimeout(() => {
    // localStorage.setItem("currentUser", email); // Don't auto-login
    // localStorage.setItem("isLoggedIn", "true"); // Don't auto-login
    alert("Registration Successful! Please Login to continue.");
    window.location.href = "login.html";
  }, 1000);
}
