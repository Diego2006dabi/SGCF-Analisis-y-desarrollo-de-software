"use strict";

const stages = [
  ["registrada", "Solicitud creada"],
  ["documentacion", "Documentación"],
  ["evaluacion", "Evaluación"],
  ["pendiente_decision", "Pendiente de decisión"],
  ["aprobada", "Aprobada"],
  ["rechazada", "Rechazada"],
  ["desembolsada", "Desembolsada"]
];

function timeline(status) {
  const current = stages.findIndex(([key]) => key === String(status).toLowerCase());
  return `<div class="info-list">${stages.map(([key, label], index) => {
    const complete = current >= index && current !== -1;
    const rejected = String(status).toLowerCase() === "rechazada" && key === "rechazada";
    return `<div class="info-row"><span>${complete ? "✓" : "○"} ${label}</span><strong class="badge ${rejected ? "badge--danger" : complete ? "badge--success" : "badge--info"}">${complete ? "ALCANZADO" : "PENDIENTE"}</strong></div>`;
  }).join("")}</div>`;
}

document.addEventListener("DOMContentLoaded", async () => {
  const id = sessionStorage.getItem("sgcf-client-request-id");
  if (!id) return (window.location.href = "./solicitudes.html");
  const { money, date, badgeClass, statusLabel } = window.sgcfFormat;
  try {
    const data = (await window.sgcfApi(`/client/requests/${id}`)).data;
    const s = data.solicitud;
    document.getElementById("clientRequestNumber").textContent = s.numero_solicitud;
    document.getElementById("clientRequestMeta").innerHTML = `${s.producto_nombre} · <span class="badge ${badgeClass(s.estado_solicitud)}">${statusLabel(s.estado_solicitud)}</span>`;
    document.getElementById("clientRequestData").innerHTML = window.sgcfUI.infoRows([
      ["Monto solicitado", money(s.monto_solicitado)], ["Plazo", `${s.plazo_solicitado_meses} meses`],
      ["Finalidad", s.finalidad_credito], ["Observaciones", s.observaciones || "Sin observaciones"], ["Fecha", date(s.fecha_solicitud)],
      ["Riesgo", s.nivel_riesgo || "Pendiente"], ["Decisión", s.decision || "Pendiente"],
      ["Contrato", s.numero_contrato || "Pendiente"]
    ]);
    document.getElementById("clientTimeline").innerHTML = timeline(s.estado_solicitud);
  } catch (error) {
    console.error(error);
  }
});
