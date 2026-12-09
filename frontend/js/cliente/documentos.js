"use strict";

document.addEventListener("DOMContentLoaded", async () => {
  const { badgeClass, statusLabel, date } = window.sgcfFormat;
  const rows = (await window.sgcfApi("/client/documents")).data;
  document.getElementById("clientDocuments").innerHTML = rows.length
    ? `<div class="client-grid">${rows.map((d) => `<article class="card section-card"><span class="page-eyebrow">${d.categoria}</span><h2>${d.nombre}</h2><p>${d.descripcion || "Documento SGCF"}</p><div class="info-row"><span>Estado</span><strong class="badge ${badgeClass(d.estado_validacion)}">${statusLabel(d.estado_validacion)}</strong></div><div class="info-row"><span>Registro</span><strong>${date(d.fecha_creacion)}</strong></div></article>`).join("")}</div>`
    : window.sgcfUI.empty("No tienes documentos registrados.");
});
