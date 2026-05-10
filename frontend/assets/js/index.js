function parseJwt(token) {
  try {
    return JSON.parse(atob(token.split('.')[1]));
  } catch (e) {
    return null;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const loginLink = document.querySelector('#auth-section a[href="login.html"]');
  const profileContainer = document.getElementById("profile-container");
  const profilePic = document.getElementById("profile-pic");
  const dropdown = document.getElementById("dropdown");
  const logoutLink = document.getElementById("logout-link");
  const userEmailSpan = document.getElementById("user-email");

  // Check login state
  const token = localStorage.getItem("token");
  if (token) {
    // hide LOGIN link
    if (loginLink) loginLink.style.display = "none";

    // show profile container
    if (profileContainer) profileContainer.style.display = "inline-flex";

    // display email from token
    const user = parseJwt(token);
    if (user && user.email) {
      userEmailSpan.textContent = user.email;
      userEmailSpan.style.color = "#a34f10"; // optional styling
      userEmailSpan.style.fontWeight = "bold";
    }
  }

  // Toggle dropdown on profile click
  if (profilePic) {
    profilePic.addEventListener("click", () => {
      dropdown.classList.toggle("show");
    });
  }

  // Logout
  if (logoutLink) {
    logoutLink.addEventListener("click", (e) => {
      e.preventDefault();
      localStorage.removeItem("token");
      window.location.href = "index.html";
    });
  }

  // Close dropdown if clicked outside
  window.addEventListener("click", (event) => {
    if (profilePic && !profilePic.contains(event.target)) {
      if (!event.target.closest("#dropdown")) {
        dropdown.classList.remove("show");
      }
    }
  });
});


