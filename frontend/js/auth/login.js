"use strict";

function feedback(type, message) {
  const element = document.getElementById("loginFeedback");
  element.className = `feedback feedback--${type} is-visible form-group--full`;
  element.textContent = message;
}

document.addEventListener("DOMContentLoaded", async () => {
  try {
    const current = await window.sgcfSession.getCurrentUser(true);
    if (current.roles.includes("CLIENTE")) {
      window.location.href = "/frontend/pages/cliente/inicio.html";
    } else {
      window.location.href = "/frontend/pages/entidad/dashboard.html";
    }
    return;
  } catch (_error) {
    window.sgcfSession.clearSessionUser();
  }

  document.getElementById("loginForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const button = document.getElementById("loginButton");
    button.disabled = true;
    button.textContent = "Ingresando...";

    try {
      const result = await window.sgcfApi("/auth/login", {
        method: "POST",
        body: JSON.stringify({
          correo: document.getElementById("correo").value,
          password: document.getElementById("password").value
        })
      });

      sessionStorage.setItem("sgcf-session-user", JSON.stringify(result.data));
      window.location.href = result.data.roles.includes("CLIENTE")
        ? "/frontend/pages/cliente/inicio.html"
        : "/frontend/pages/entidad/dashboard.html";
    } catch (error) {
      feedback("error", error.message);
      button.disabled = false;
      button.textContent = "Ingresar a SGCF";
    }
  });
});
