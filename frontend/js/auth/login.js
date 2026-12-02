"use strict";

const loginForm = document.getElementById("loginForm");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const rememberInput = document.getElementById("remember");
const emailError = document.getElementById("emailError");
const passwordError = document.getElementById("passwordError");
const togglePassword = document.getElementById("togglePassword");
const loginButton = document.getElementById("loginButton");
const loginButtonText = document.getElementById("loginButtonText");
const loginSpinner = document.getElementById("loginSpinner");
const loginMessage = document.getElementById("loginMessage");

function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function showFieldError(input, errorElement, message) {
  input.classList.add("is-invalid");
  errorElement.textContent = message;
  errorElement.classList.add("is-visible");
}

function clearFieldError(input, errorElement) {
  input.classList.remove("is-invalid");
  errorElement.textContent = "";
  errorElement.classList.remove("is-visible");
}

function validateForm() {
  let isValid = true;
  const email = emailInput.value.trim();
  const password = passwordInput.value;

  clearFieldError(emailInput, emailError);
  clearFieldError(passwordInput, passwordError);

  if (!email) {
    showFieldError(emailInput, emailError, "Ingresa tu correo electrónico.");
    isValid = false;
  } else if (!validateEmail(email)) {
    showFieldError(emailInput, emailError, "Ingresa un correo electrónico válido.");
    isValid = false;
  }

  if (!password) {
    showFieldError(passwordInput, passwordError, "Ingresa tu contraseña.");
    isValid = false;
  } else if (password.length < 6) {
    showFieldError(passwordInput, passwordError, "La contraseña debe tener al menos 6 caracteres.");
    isValid = false;
  }

  return isValid;
}

function hideMessage() {
  loginMessage.className = "auth-message hidden";
  loginMessage.textContent = "";
}

function showMessage(type, message) {
  loginMessage.className = `auth-message auth-message--${type}`;
  loginMessage.textContent = message;
}

function setLoading(isLoading) {
  loginButton.disabled = isLoading;
  loginButtonText.textContent = isLoading ? "Verificando..." : "Iniciar sesión";
  loginSpinner.classList.toggle("hidden", !isLoading);
}

function resolveDestination(user) {
  const roles = Array.isArray(user?.roles)
    ? user.roles.map((role) => String(role.nombre || role).toUpperCase())
    : [];

  if (roles.includes("CLIENTE")) {
    return "../cliente/inicio.html";
  }

  return "../entidad/dashboard.html";
}

togglePassword.addEventListener("click", () => {
  const isPassword = passwordInput.type === "password";
  passwordInput.type = isPassword ? "text" : "password";
  togglePassword.textContent = isPassword ? "Ocultar" : "Ver";
  togglePassword.setAttribute(
    "aria-label",
    isPassword ? "Ocultar contraseña" : "Mostrar contraseña"
  );
});

emailInput.addEventListener("input", () => {
  clearFieldError(emailInput, emailError);
  hideMessage();
});

passwordInput.addEventListener("input", () => {
  clearFieldError(passwordInput, passwordError);
  hideMessage();
});

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  hideMessage();

  if (!validateForm()) {
    return;
  }

  setLoading(true);

  try {
    const response = await window.sgcfApi("/auth/login", {
      method: "POST",
      body: JSON.stringify({
        correo: emailInput.value.trim(),
        password: passwordInput.value,
        remember: rememberInput.checked
      })
    });

    sessionStorage.setItem(
      "sgcf-auth-user",
      JSON.stringify(response.data)
    );

    showMessage("success", "Inicio de sesión correcto. Redirigiendo...");

    window.setTimeout(() => {
      window.location.href = resolveDestination(response.data);
    }, 350);
  } catch (error) {
    showMessage(
      "error",
      error.message || "No fue posible iniciar sesión."
    );
  } finally {
    setLoading(false);
  }
});
