"use strict";

async function loadAlerts() {
  const { money, dateTime } = window.sgcfFormat;
  const rows = (await window.sgcfApi("/admin/security-alerts")).data;
  document.getElementById("securityAlerts").innerHTML = rows.length
    ? rows.map((r) => `<article class="card section-card" style="margin-bottom:16px"><div class="section-head"><div><span class="badge badge--danger">RIESGO ${r.nivel_riesgo}</span><h2 style="margin-top:10px">${r.nombres} ${r.apellidos}</h2><p>${dateTime(r.fecha_movimiento)} · ${r.referencia}</p></div><strong style="font-size:1.55rem">${money(r.monto)}</strong></div><div class="info-list"><div class="info-row"><span>Cuenta origen</span><strong>•••• ${String(r.numero_cuenta).slice(-4)}</strong></div><div class="info-row"><span>Cuenta destino</span><strong>${r.numero_cuenta_destino ? `•••• ${String(r.numero_cuenta_destino).slice(-4)}` : "—"}</strong></div><div class="info-row"><span>Motivo de alerta</span><strong>Monto alto respecto al comportamiento/saldo</strong></div></div><div style="display:flex;gap:10px;margin-top:18px"><button class="btn btn--success" data-security="APROBAR" data-id="${r.id_movimiento}">Aprobar operación</button><button class="btn btn--danger" data-security="RECHAZAR" data-id="${r.id_movimiento}">Rechazar</button></div></article>`).join("")
    : window.sgcfUI.empty("No hay operaciones pendientes de validación.");

  document.querySelectorAll("[data-security]").forEach((button) => button.addEventListener("click", async () => {
    try {
      await window.sgcfApi(`/admin/security-alerts/${button.dataset.id}`, {
        method: "PATCH",
        body: JSON.stringify({ accion: button.dataset.security })
      });
      await loadAlerts();
    } catch (error) { alert(error.message); }
  }));
}

document.addEventListener("DOMContentLoaded", loadAlerts);
