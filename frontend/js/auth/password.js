"use strict";

const form = document.getElementById("passwordForm");
const actual = document.getElementById("passwordActual");
const nueva = document.getElementById("passwordNueva");
const confirmacion = document.getElementById("passwordConfirmacion");
const button = document.getElementById("passwordButton");
const message = document.getElementById("passwordMessage");
const backLink = document.getElementById("backLink");

function showMessage(type, text) {
  message.className = `auth-message auth-message--${type}`;
  message.textContent = text;
}

async function ensureSession() {
  try {
    const response = await window.sgcfApi("/auth/me");
    const roles = (response.data?.roles || []).map((role) => String(role.nombre || role).toUpperCase());
    if (!roles.includes("CLIENTE")) {
      backLink.href = "../entidad/dashboard.html";
      backLink.textContent = "← Volver al panel";
    }
  } catch (error) {
    window.location.replace("./login.html");
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!actual.value || !nueva.value || !confirmacion.value) {
    showMessage("error", "Completa todos los campos.");
    return;
  }

  if (nueva.value.length < 10) {
    showMessage("error", "La nueva contraseña debe tener al menos 10 caracteres.");
    return;
  }

  if (nueva.value !== confirmacion.value) {
    showMessage("error", "La confirmación no coincide con la nueva contraseña.");
    return;
  }

  button.disabled = true;
  button.textContent = "Actualizando...";

  try {
    const response = await window.sgcfApi("/auth/password", {
      method: "PATCH",
      body: JSON.stringify({
        passwordActual: actual.value,
        passwordNueva: nueva.value
      })
    });

    form.reset();
    showMessage("success", response.message || "Contraseña actualizada correctamente.");
  } catch (error) {
    showMessage("error", error.message || "No fue posible actualizar la contraseña.");
  } finally {
    button.disabled = false;
    button.textContent = "Actualizar contraseña";
  }
});

ensureSession();
