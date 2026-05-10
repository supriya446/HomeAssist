document.getElementById("registerForm").addEventListener("submit", async function (e) {
  e.preventDefault(); // stop form submission

  const firstName = this.firstName.value.trim();
  const lastName = this.lastName.value.trim();
  const email = this.email.value.trim();
  const contact = this.contact.value.trim();
  const address = this.address.value.trim();
  const gender = this.gender.value;
  const password = this.password.value;
  const confirmPassword = this.confirmPassword.value;

  const errorMsg = document.getElementById("error-msg");
  errorMsg.textContent = ""; // clear previous messages

  // Basic Validations
  if (!firstName || !lastName || !email || !contact || !address || !gender || !password || !confirmPassword) {
    errorMsg.textContent = "⚠️ Please fill in all required fields.";
    return;
  }

  const emailPattern = /^[^ ]+@[^ ]+\.[a-z]{2,3}$/;
  if (!email.match(emailPattern)) {
    errorMsg.textContent = "⚠️ Enter a valid email address.";
    return;
  }

  if (!/^\d{10}$/.test(contact)) {
    errorMsg.textContent = "⚠️ Contact number must be 10 digits.";
    return;
  }

  if (password.length < 6) {
    errorMsg.textContent = "⚠️ Password must be at least 6 characters long.";
    return;
  }

  if (password !== confirmPassword) {
    errorMsg.textContent = "⚠️ Passwords do not match.";
    return;
  }

  // ✅ If all validation passes, send data to backend
  try {
    const res = await fetch("http://localhost:5000/api/users/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        firstName,
        lastName,
        email,
        contact,
        address,
        gender,
        password
      })
    });

    const data = await res.json();

    if (res.ok) {
      alert("✅ Registration Successful! Please login.");
      window.location.href = "login.html"; // redirect to login page
    } else {
      errorMsg.textContent = data.message || "⚠️ Registration failed!";
    }
  } catch (err) {
    console.error("Error:", err);
    errorMsg.textContent = "⚠️ Server error, please try again later.";
  }
});
