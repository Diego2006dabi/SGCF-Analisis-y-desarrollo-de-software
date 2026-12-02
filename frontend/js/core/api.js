"use strict";

async function sgcfApi(path, options = {}) {
  const baseUrl =
    window.SGCF_CONFIG?.API_BASE_URL ||
    `${window.location.origin}/api`;

  const response = await fetch(`${baseUrl}${path}`, {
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
  } catch (error) {
    payload = {
      success: false,
      message: "El servidor devolvió una respuesta no válida."
    };
  }

  if (!response.ok) {
    const error = new Error(
      payload?.message || "Error al procesar la solicitud."
    );

    error.status = response.status;
    error.data = payload;
    throw error;
  }

  return payload;
}

window.sgcfApi = sgcfApi;
