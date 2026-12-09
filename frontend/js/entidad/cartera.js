"use strict";

document.addEventListener("DOMContentLoaded", async () => {
  const { money, date, badgeClass, statusLabel } = window.sgcfFormat;
  const rows = (await window.sgcfApi("/admin/portfolio")).data;
  document.getElementById("portfolioTable").innerHTML = rows.length
    ? rows.map((r) => `<tr><td><strong>${r.numero_contrato}</strong></td><td>${r.nombres} ${r.apellidos}</td><td>${r.producto_nombre}</td><td>${money(r.monto_contrato)}</td><td>${money(r.saldo_pendiente)}</td><td>${r.cuotas_pendientes}</td><td>${date(r.fecha_vencimiento)}</td><td><span class="badge ${badgeClass(r.estado_contrato)}">${statusLabel(r.estado_contrato)}</span></td></tr>`).join("")
    : `<tr><td colspan="8">No hay cartera formalizada.</td></tr>`;
});
