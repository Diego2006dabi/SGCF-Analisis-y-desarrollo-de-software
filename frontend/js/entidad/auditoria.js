"use strict";

document.addEventListener("DOMContentLoaded", async () => {
  const { dateTime } = window.sgcfFormat;
  const rows = (await window.sgcfApi("/admin/audit")).data;
  document.getElementById("auditTable").innerHTML = rows.length
    ? rows.map((r) => `<tr><td>${dateTime(r.fecha_evento)}</td><td>${r.nombres ? `${r.nombres} ${r.apellidos}` : "Sistema"}<br><small>${r.correo || ""}</small></td><td><strong>${r.accion}</strong></td><td>${r.entidad}</td><td>${r.id_entidad || "—"}</td><td><small>${r.detalle || "—"}</small></td></tr>`).join("")
    : `<tr><td colspan="6">No hay eventos de auditoría.</td></tr>`;
});
