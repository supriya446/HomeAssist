// assets/js/login.js
/*document.addEventListener("DOMContentLoaded", () => {
  // Elements
  const userTab = document.getElementById("userTab");
  const workerTab = document.getElementById("workerTab");
  const formTitle = document.getElementById("formTitle");
  const registerText = document.getElementById("registerText");
  const loginForm = document.getElementById("loginForm");
  const errorMsg = document.getElementById("error-msg");

  // loginType tracks which tab is active
  let loginType = "user";

  function setActiveTab(type) {
    loginType = type;
    if (type === "user") {
      userTab.classList.add("active");
      userTab.setAttribute("aria-selected", "true");
      workerTab.classList.remove("active");
      workerTab.setAttribute("aria-selected", "false");
      formTitle.textContent = "Login as User";
      registerText.innerHTML = `Don't have an account? <a id="registerLink" href="user-register.html">Register as User</a>`;
    } else {
      workerTab.classList.add("active");
      workerTab.setAttribute("aria-selected", "true");
      userTab.classList.remove("active");
      userTab.setAttribute("aria-selected", "false");
      formTitle.textContent = "Login as Worker";
      registerText.innerHTML = `Don't have an account? <a id="registerLink" href="worker-register.html">Register as Worker</a>`;
    }
  }

  // initialize default
  setActiveTab("user");

  // Tab click handlers (type="button" ensures click won't submit any form)
  userTab.addEventListener("click", (e) => {
    e.preventDefault();
    setActiveTab("user");
  });
  workerTab.addEventListener("click", (e) => {
    e.preventDefault();
    setActiveTab("worker");
  });

  // keyboard accessibility
  userTab.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setActiveTab("user"); } });
  workerTab.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setActiveTab("worker"); } });

  // Form submit
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    errorMsg.textContent = "";

    const email = loginForm.email.value.trim();
    const password = loginForm.password.value;

    const emailPattern = /^[^ ]+@[^ ]+\.[a-z]{2,}$/i;
    if (!email || !emailPattern.test(email)) {
      errorMsg.textContent = "Please enter a valid email.";
      return;
    }
    if (!password || password.length < 6) {
      errorMsg.textContent = "Password must be at least 6 characters.";
      return;
    }

    
    const url = "http://localhost:5000/api/auth/login";

    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });

      // parse JSON safely
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        errorMsg.textContent = data.message || "Login failed. Check credentials.";
        return;
      }

      const token = data.token;
      const returnedEmail = data.email || (data.worker && data.worker.email) || email;
      if (!token) {
        errorMsg.textContent = "No token returned from server.";
        return;
      }

      // Save auth info
      localStorage.setItem("token", token);
      localStorage.setItem("role", loginType);
      localStorage.setItem("email", returnedEmail);

      // Redirect to appropriate page
      if (loginType === "worker") window.location.href = "worker-dashboard.html";
      else window.location.href = "index.html";
    } catch (err) {
      console.error("Login error:", err);
      errorMsg.textContent = "Server error. Try again later.";
    }
  });
});
*/




document.addEventListener("DOMContentLoaded", () => {
  // Elements
  const userTab = document.getElementById("userTab");
  const workerTab = document.getElementById("workerTab");
  const formTitle = document.getElementById("formTitle");
  const registerText = document.getElementById("registerText");
  const loginForm = document.getElementById("loginForm");
  const errorMsg = document.getElementById("error-msg");

  // loginType tracks which tab is active
  let loginType = "user";

  function setActiveTab(type) {
    loginType = type;
    if (type === "user") {
      userTab.classList.add("active");
      userTab.setAttribute("aria-selected", "true");
      workerTab.classList.remove("active");
      workerTab.setAttribute("aria-selected", "false");
      formTitle.textContent = "Login as User";
      registerText.innerHTML = `Don't have an account? <a id="registerLink" href="user-register.html">Register as User</a>`;
    } else {
      workerTab.classList.add("active");
      workerTab.setAttribute("aria-selected", "true");
      userTab.classList.remove("active");
      userTab.setAttribute("aria-selected", "false");
      formTitle.textContent = "Login as Worker";
      registerText.innerHTML = `Don't have an account? <a id="registerLink" href="worker-register.html">Register as Worker</a>`;
    }
  }

  // initialize default
  setActiveTab("user");

  // Tab click handlers (type="button" ensures click won't submit any form)
  userTab.addEventListener("click", (e) => {
    e.preventDefault();
    setActiveTab("user");
  });
  workerTab.addEventListener("click", (e) => {
    e.preventDefault();
    setActiveTab("worker");
  });

  // keyboard accessibility
  userTab.addEventListener("keydown", (e) => { 
    if (e.key === "Enter" || e.key === " ") { 
      e.preventDefault(); 
      setActiveTab("user"); 
    } 
  });
  workerTab.addEventListener("keydown", (e) => { 
    if (e.key === "Enter" || e.key === " ") { 
      e.preventDefault(); 
      setActiveTab("worker"); 
    } 
  });

  // Form submit
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    errorMsg.textContent = "";

    const email = loginForm.email.value.trim();
    const password = loginForm.password.value;

    const emailPattern = /^[^ ]+@[^ ]+\.[a-z]{2,}$/i;
    if (!email || !emailPattern.test(email)) {
      errorMsg.textContent = "Please enter a valid email.";
      return;
    }
    if (!password || password.length < 6) {
      errorMsg.textContent = "Password must be at least 6 characters.";
      return;
    }

    const url = "http://localhost:5000/api/auth/login";

    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          email, 
          password,
          type: loginType // Send login type to backend
        })
      });

      // parse JSON safely
      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.success) {
        errorMsg.textContent = data.message || "Login failed. Check credentials.";
        return;
      }

      const token = data.token;
      if (!token) {
        errorMsg.textContent = "No token returned from server.";
        return;
      }

      // Save auth info
      localStorage.setItem("token", token);
      localStorage.setItem("role", data.role || loginType);
      localStorage.setItem("email", data.user?.email || email);
      localStorage.setItem("userData", JSON.stringify(data.user || {}));

      // Show success message
      errorMsg.style.color = "green";
      errorMsg.textContent = "Login successful! Redirecting...";

      // Redirect to appropriate page
      setTimeout(() => {
        if (data.role === "worker" || loginType === "worker") {
          window.location.href = "worker-dashboard.html";
        } else {
          window.location.href = "index.html";
        }
      }, 1000);

    } catch (err) {
      console.error("Login error:", err);
      errorMsg.textContent = "Server error. Try again later.";
    }
  });

  // Check if user is already logged in
  function checkLoginStatus() {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");
    
    if (token && role) {
      // If already logged in as worker, redirect to worker dashboard
      if (role === "worker" && !window.location.href.includes("worker-dashboard")) {
        window.location.href = "worker-dashboard.html";
      }
      // If already logged in as user and on login page, redirect to home
      else if (role === "user" && window.location.href.includes("login.html")) {
        window.location.href = "index.html";
      }
    }
  }

  // Check login status on page load
  checkLoginStatus();
});

/*
document.addEventListener("DOMContentLoaded", () => {
  // Elements
  const userTab = document.getElementById("userTab");
  const workerTab = document.getElementById("workerTab");
  const formTitle = document.getElementById("formTitle");
  const registerText = document.getElementById("registerText");
  const loginForm = document.getElementById("loginForm");
  const errorMsg = document.getElementById("error-msg");

  // loginType tracks which tab is active
  let loginType = "user";

  function setActiveTab(type) {
    loginType = type;
    if (type === "user") {
      userTab.classList.add("active");
      userTab.setAttribute("aria-selected", "true");
      workerTab.classList.remove("active");
      workerTab.setAttribute("aria-selected", "false");
      formTitle.textContent = "Login as User";
      registerText.innerHTML = `Don't have an account? <a id="registerLink" href="user-register.html">Register as User</a>`;
    } else {
      workerTab.classList.add("active");
      workerTab.setAttribute("aria-selected", "true");
      userTab.classList.remove("active");
      userTab.setAttribute("aria-selected", "false");
      formTitle.textContent = "Login as Worker";
      registerText.innerHTML = `Don't have an account? <a id="registerLink" href="worker-register.html">Register as Worker</a>`;
    }
  }

  // initialize default
  setActiveTab("user");

  // Tab click handlers (type="button" ensures click won't submit any form)
  userTab.addEventListener("click", (e) => {
    e.preventDefault();
    setActiveTab("user");
  });
  workerTab.addEventListener("click", (e) => {
    e.preventDefault();
    setActiveTab("worker");
  });

  // keyboard accessibility
  userTab.addEventListener("keydown", (e) => { 
    if (e.key === "Enter" || e.key === " ") { 
      e.preventDefault(); 
      setActiveTab("user"); 
    } 
  });
  workerTab.addEventListener("keydown", (e) => { 
    if (e.key === "Enter" || e.key === " ") { 
      e.preventDefault(); 
      setActiveTab("worker"); 
    } 
  });

  // Form submit
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    errorMsg.textContent = "";

    const email = loginForm.email.value.trim();
    const password = loginForm.password.value;

    const emailPattern = /^[^ ]+@[^ ]+\.[a-z]{2,}$/i;
    if (!email || !emailPattern.test(email)) {
      errorMsg.textContent = "Please enter a valid email.";
      return;
    }
    if (!password || password.length < 6) {
      errorMsg.textContent = "Password must be at least 6 characters.";
      return;
    }

    const url = "http://localhost:5000/api/auth/login";

    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          email, 
          password,
          type: loginType // Send login type to backend
        })
      });

      // parse JSON safely
      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.success) {
        errorMsg.textContent = data.message || "Login failed. Check credentials.";
        return;
      }

      const token = data.token;
      if (!token) {
        errorMsg.textContent = "No token returned from server.";
        return;
      }

      // Save auth info
      localStorage.setItem("token", token);
      localStorage.setItem("role", data.role || loginType);
      localStorage.setItem("email", data.user?.email || email);
      localStorage.setItem("userData", JSON.stringify(data.user || {}));

      // Show success message
      errorMsg.style.color = "green";
      errorMsg.textContent = "Login successful! Redirecting...";

      // Redirect to appropriate page
      setTimeout(() => {
        if (data.role === "worker" || loginType === "worker") {
          window.location.href = "worker-dashboard.html";
        } else {
          window.location.href = "index.html";
        }
      }, 1000);

    } catch (err) {
      console.error("Login error:", err);
      errorMsg.textContent = "Server error. Try again later.";
    }
  });

  // Check if user is already logged in
  function checkLoginStatus() {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");
    
    if (token && role) {
      // If already logged in as worker, redirect to worker dashboard
      if (role === "worker" && !window.location.href.includes("worker-dashboard")) {
        window.location.href = "worker-dashboard.html";
      }
      // If already logged in as user and on login page, redirect to home
      else if (role === "user" && window.location.href.includes("login.html")) {
        window.location.href = "index.html";
      }
    }
  }

  // Check login status on page load
  checkLoginStatus();
});
*/

