document.getElementById("workerRegisterForm").addEventListener("submit", async function (e) {
  e.preventDefault();

  // Get all form values
  const firstName = this.firstName.value.trim();
  const lastName = this.lastName.value.trim();
  const email = this.email.value.trim();
  const contact = this.contact.value.trim();
  const address = this.address.value.trim();
  const gender = this.gender.value;
  const serviceCategory = this.serviceCategory.value;
  const experience = this.experience.value;
  const location = this.location.value.trim();
  const password = this.password.value;
  const confirmPassword = this.confirmPassword.value;
  
  const errorMsg = document.getElementById("error-msg");
  errorMsg.textContent = "";
  errorMsg.style.color = "#cc0000";

  // Validation
  if (!firstName || !lastName || !email || !contact || !address || !gender || 
      !serviceCategory || !experience || !location || !password || !confirmPassword) {
    errorMsg.textContent = "⚠️ Please fill in all required fields.";
    return;
  }

  // Email validation
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(email)) {
    errorMsg.textContent = "⚠️ Enter a valid email address.";
    return;
  }

  // Contact validation
  if (!/^\d{10}$/.test(contact)) {
    errorMsg.textContent = "⚠️ Contact number must be 10 digits.";
    return;
  }

  // Experience validation
  if (experience < 0) {
    errorMsg.textContent = "⚠️ Experience cannot be negative.";
    return;
  }

  // Password validation
  if (password.length < 6) {
    errorMsg.textContent = "⚠️ Password must be at least 6 characters.";
    return;
  }

  if (password !== confirmPassword) {
    errorMsg.textContent = "⚠️ Passwords do not match.";
    return;
  }

  // Create FormData to handle file upload
  const formData = new FormData();
  formData.append("firstName", firstName);
  formData.append("lastName", lastName);
  formData.append("email", email);
  formData.append("contact", contact);
  formData.append("address", address);
  formData.append("gender", gender);
  formData.append("serviceCategory", serviceCategory);
  formData.append("experience", experience);
  formData.append("location", location);
  formData.append("password", password);
  
  const profilePicInput = this.querySelector('input[name="profilePic"]');
  if (profilePicInput.files[0]) {
    formData.append("profilePic", profilePicInput.files[0]);
  }

  try {
    const res = await fetch("http://localhost:5000/api/workers/register", {
      method: "POST",
      body: formData // Don't set Content-Type header for FormData
    });

    const data = await res.json();

    if (data.success) {
      errorMsg.style.color = "green";
      errorMsg.textContent = "✅ Registration Successful! Redirecting to login...";
      
      // Save token if provided
      if (data.token) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("role", "worker");
        localStorage.setItem("userData", JSON.stringify(data.worker));
        
        // Redirect to worker dashboard after 2 seconds
        setTimeout(() => {
          window.location.href = "worker-dashboard.html";
        }, 2000);
      } else {
        // Redirect to login page after 2 seconds
        setTimeout(() => {
          window.location.href = "login.html";
        }, 2000);
      }
    } else {
      errorMsg.textContent = data.message || "⚠️ Registration failed!";
    }
  } catch (err) {
    console.error("Error:", err);
    errorMsg.textContent = "⚠️ Server error, please try again later.";
  }
});


/*document.getElementById("workerRegisterForm").addEventListener("submit", function (e) {
  e.preventDefault();

  const email = this.email.value.trim();
  const contact = this.contact.value.trim();
  const password = this.password.value;
  const confirmPassword = this.confirmPassword.value;
  const experience = this.experience.value;
  const location = this.location.value.trim();
  const errorMsg = document.getElementById("error-msg");
  errorMsg.textContent = "";

  // Email validation
  const emailPattern = /^[^ ]+@[^ ]+\.[a-z]{2,3}$/;
  if (!email.match(emailPattern)) {
    errorMsg.textContent = "⚠️ Enter a valid email address.";
    return;
  }

  // Contact number (10 digits)
  if (!/^\d{10}$/.test(contact)) {
    errorMsg.textContent = "⚠️ Contact number must be 10 digits.";
    return;
  }

  // Experience must be non-negative
  if (experience < 0) {
    errorMsg.textContent = "⚠️ Experience cannot be negative.";
    return;
  }

  // Location required
  if (location.length < 2) {
    errorMsg.textContent = "⚠️ Please enter a valid location.";
    return;
  }

  // Password check
  if (password.length < 6) {
    errorMsg.textContent = "⚠️ Password must be at least 6 characters.";
    return;
  }

  // Password match
  if (password !== confirmPassword) {
    errorMsg.textContent = "⚠️ Passwords do not match.";
    return;
  }

  // Success
  alert("✅ Worker Registration Successful!");
  this.submit();
  window.location.href = "login.html";
});
*/