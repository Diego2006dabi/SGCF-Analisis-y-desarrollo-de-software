"use strict";

async function sgcfApi(path, options = {}) {
  const response = await fetch(`/api${path}`, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {})
    },
    ...options
  });

  let payload = null;
  try {
    payload = await response.json();
  } catch (_error) {
    payload = { success: false, message: "Respuesta inválida del servidor." };
  }

  if (!response.ok) {
    const error = new Error(payload.message || "No fue posible completar la operación.");
    error.status = response.status;
    error.code = payload.code;

    if (response.status === 401) {
      sessionStorage.removeItem("sgcf-session-user");
      const isLogin = window.location.pathname.includes("/auth/login.html");
      if (!isLogin) window.location.href = "/frontend/pages/auth/login.html";
    }

    throw error;
  }

  return payload;
}

window.sgcfApi = sgcfApi;
