document.getElementById("appointmentForm").addEventListener("submit", function(event) {
      event.preventDefault(); // stop page reload

      // Show success message
      document.getElementById("successMessage").style.display = "block";

      // Reset form
      document.getElementById("appointmentForm").reset();
    });