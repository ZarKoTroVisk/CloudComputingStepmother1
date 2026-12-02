const API_BASE = "http://localhost:5000/api";
const feedback = document.getElementById("authFeedback");

function setFeedback(message, isOk = false) {
  if (!feedback) return;
  feedback.textContent = message;
  feedback.classList.toggle("ok", isOk);
}

const loginForm = document.getElementById("loginForm");
if (loginForm) {
  const forgotLink = document.getElementById("forgotLink");
  if (forgotLink) {
    forgotLink.addEventListener("click", (e) => {
      e.preventDefault();
      setFeedback("Demo admin credentials: admin@checkyospecs.io / password123", true);
    });
  }

  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    setFeedback("");
    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;

    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setFeedback(data.error || "Login failed");
        return;
      }
      localStorage.setItem("checkyospecs_user", JSON.stringify({ email: data.email, role: data.role }));
      window.location.href = data.role === "admin" ? "admin.html" : "index.html";
    } catch (err) {
      setFeedback("Cannot reach backend at http://localhost:5000");
    }
  });
}

const registerForm = document.getElementById("registerForm");
if (registerForm) {
  registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    setFeedback("");
    const email = document.getElementById("regEmail").value.trim();
    const password = document.getElementById("regPassword").value;
    const confirm_password = document.getElementById("regConfirm").value;

    if (password.length < 6) {
      setFeedback("Password must be at least 6 characters");
      return;
    }
    if (password !== confirm_password) {
      setFeedback("Passwords do not match");
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, confirm_password }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setFeedback(data.error || "Registration failed");
        return;
      }
      setFeedback("Account created! Redirecting to login...", true);
      setTimeout(() => {
        window.location.href = "login.html";
      }, 800);
    } catch (err) {
      setFeedback("Cannot reach backend at http://localhost:5000");
    }
  });
}
