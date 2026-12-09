"use strict";

let requests = [];

function renderRequests() {
  const { money, date, badgeClass, statusLabel } = window.sgcfFormat;
  const term = document.getElementById("requestSearch").value.trim().toLowerCase();
  const filtered = requests.filter((item) =>
    `${item.numero_solicitud} ${item.cliente_nombres} ${item.cliente_apellidos} ${item.producto_nombre} ${item.estado_solicitud}`.toLowerCase().includes(term)
  );

  document.getElementById("requestsCount").textContent = `${filtered.length} solicitudes`;
  document.getElementById("requestsTable").innerHTML = filtered.length
    ? filtered.map((item) => `<tr>
        <td><strong>${item.numero_solicitud}</strong></td>
        <td>${item.cliente_nombres} ${item.cliente_apellidos}</td>
        <td>${item.producto_nombre}</td><td>${money(item.monto_solicitado)}</td>
        <td><span class="badge ${badgeClass(item.estado_solicitud)}">${statusLabel(item.estado_solicitud)}</span></td>
        <td>${item.responsable?.trim() || "Sin asignar"}</td><td>${date(item.fecha_solicitud)}</td>
        <td><button class="btn btn--light" data-request="${item.id_solicitud_credito}">Abrir</button></td>
      </tr>`).join("")
    : `<tr><td colspan="8">No hay solicitudes.</td></tr>`;

  document.querySelectorAll("[data-request]").forEach((button) => {
    button.addEventListener("click", () => {
      sessionStorage.setItem("sgcf-entity-request-id", button.dataset.request);
      window.location.href = "./solicitud-detalle.html";
    });
  });
}

document.addEventListener("DOMContentLoaded", async () => {
  const result = await window.sgcfApi("/workflow/requests");
  requests = result.data || [];
  renderRequests();
  document.getElementById("requestSearch").addEventListener("input", renderRequests);
});
