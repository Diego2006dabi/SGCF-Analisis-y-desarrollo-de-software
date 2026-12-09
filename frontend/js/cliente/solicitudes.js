"use strict";

let products = [];

async function loadRequests() {
  const { money, date, badgeClass, statusLabel } = window.sgcfFormat;
  const rows = (await window.sgcfApi("/client/requests")).data;
  document.getElementById("clientRequests").innerHTML = rows.length
    ? rows.map((s) => `<article class="card section-card" style="margin-bottom:16px"><div class="section-head"><div><span class="page-eyebrow">${s.numero_solicitud}</span><h2>${s.producto_nombre}</h2><p>${date(s.fecha_solicitud)} · ${money(s.monto_solicitado)}</p></div><span class="badge ${badgeClass(s.estado_solicitud)}">${statusLabel(s.estado_solicitud)}</span></div><button class="btn btn--light" data-request="${s.id_solicitud_credito}">Ver seguimiento</button></article>`).join("")
    : window.sgcfUI.empty("No tienes solicitudes registradas.");

  document.querySelectorAll("[data-request]").forEach((button) => button.addEventListener("click", () => {
    sessionStorage.setItem("sgcf-client-request-id", button.dataset.request);
    window.location.href = "./solicitud-detalle.html";
  }));
}

function openDialog() {
  document.getElementById("newRequestDialog").classList.add("is-open");
}
function closeDialog() {
  document.getElementById("newRequestDialog").classList.remove("is-open");
}

document.addEventListener("DOMContentLoaded", async () => {
  const catalog = (await window.sgcfApi("/client/products")).data.catalog;
  products = catalog;
  document.getElementById("requestProduct").innerHTML = `<option value="">Selecciona un producto</option>${catalog.map((p) => `<option value="${p.id_producto_credito}">${p.nombre}</option>`).join("")}`;
  await loadRequests();

  document.getElementById("newRequestButton").addEventListener("click", openDialog);
  document.getElementById("closeNewRequest").addEventListener("click", closeDialog);
  document.getElementById("newRequestForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    try {
      const result = await window.sgcfApi("/client/requests", {
        method: "POST",
        body: JSON.stringify({
          id_producto_credito: Number(document.getElementById("requestProduct").value),
          monto_solicitado: Number(document.getElementById("requestAmount").value),
          plazo_solicitado_meses: Number(document.getElementById("requestTerm").value),
          finalidad_credito: document.getElementById("requestPurpose").value
        })
      });
      window.sgcfUI.showFeedback("requestFeedback", "success", `${result.message} ${result.data.numero_solicitud}`);
      event.target.reset();
      await loadRequests();
      setTimeout(closeDialog, 650);
    } catch (error) {
      window.sgcfUI.showFeedback("requestFeedback", "error", error.message);
    }
  });
});
