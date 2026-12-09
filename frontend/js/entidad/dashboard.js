"use strict";

document.addEventListener("DOMContentLoaded", async () => {
  const { money, date, badgeClass, statusLabel } = window.sgcfFormat;
  const { operationRow, empty } = window.sgcfUI;

  try {
    const result = await window.sgcfApi("/admin/dashboard");
    const { metrics, operations, recentRequests } = result.data;

    document.getElementById("metricClients").textContent = metrics.clients;
    document.getElementById("metricRequests").textContent = metrics.requests;
    document.getElementById("metricPortfolio").textContent = money(metrics.portfolio);
    document.getElementById("metricAlerts").textContent = metrics.alerts;

    document.getElementById("recentOperations").innerHTML = operations.length
      ? operations.map(operationRow).join("")
      : empty("No hay operaciones registradas.");

    document.getElementById("recentRequests").innerHTML = recentRequests.length
      ? `<div class="table-wrap"><table><thead><tr><th>Solicitud</th><th>Cliente</th><th>Producto</th><th>Monto</th><th>Estado</th><th>Fecha</th></tr></thead><tbody>${recentRequests
          .map((item) => `<tr><td><strong>${item.numero_solicitud}</strong></td><td>${item.nombres} ${item.apellidos}</td><td>${item.producto_nombre}</td><td>${money(item.monto_solicitado)}</td><td><span class="badge ${badgeClass(item.estado_solicitud)}">${statusLabel(item.estado_solicitud)}</span></td><td>${date(item.fecha_solicitud)}</td></tr>`)
          .join("")}</tbody></table></div>`
      : empty("No hay solicitudes recientes.");
  } catch (error) {
    console.error(error);
  }
});
