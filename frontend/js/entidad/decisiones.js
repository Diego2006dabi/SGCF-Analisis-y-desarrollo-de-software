"use strict";

let selected = null;

function closeDialog() {
  document.getElementById("decisionDialog").classList.remove("is-open");
}

async function load() {
  const { money, badgeClass } = window.sgcfFormat;
  const rows = (await window.sgcfApi("/workflow/decisions/pending")).data;
  document.getElementById("decisionCount").textContent = `${rows.length} caso(s) pendientes`;
  document.getElementById("decisionList").innerHTML = rows.length
    ? rows.map((r) => `<div class="operation-row"><div class="operation-icon operation-icon--out">✓</div><div class="operation-copy"><strong>${r.numero_solicitud} · ${r.cliente_nombres} ${r.cliente_apellidos}</strong><span>${r.producto_nombre} · ${money(r.monto_solicitado)} · Score ${r.puntaje_riesgo}</span></div><div class="operation-amount"><small class="badge ${badgeClass(r.nivel_riesgo)}">Riesgo ${r.nivel_riesgo}</small><br><button class="btn btn--primary" data-decide="${r.id_solicitud_credito}" style="margin-top:8px">Decidir</button></div></div>`).join("")
    : window.sgcfUI.empty("No hay solicitudes pendientes de decisión.");

  document.querySelectorAll("[data-decide]").forEach((button) => {
    button.addEventListener("click", () => {
      selected = rows.find((row) => Number(row.id_solicitud_credito) === Number(button.dataset.decide));
      document.getElementById("decisionTitle").textContent = `${selected.numero_solicitud} · ${selected.cliente_nombres} ${selected.cliente_apellidos}`;
      document.getElementById("decisionAmount").value = Number(selected.monto_solicitado);
      document.getElementById("decisionTerm").value = Number(selected.plazo_solicitado_meses);
      document.getElementById("decisionDialog").classList.add("is-open");
    });
  });
}

document.addEventListener("DOMContentLoaded", async () => {
  await load();
  document.getElementById("closeDecisionDialog").addEventListener("click", closeDialog);
  document.getElementById("decisionForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!selected) return;
    try {
      await window.sgcfApi(`/workflow/requests/${selected.id_solicitud_credito}/decision`, {
        method: "POST",
        body: JSON.stringify({
          decision: document.getElementById("decisionType").value,
          monto_aprobado: Number(document.getElementById("decisionAmount").value),
          plazo_aprobado_meses: Number(document.getElementById("decisionTerm").value),
          motivo: document.getElementById("decisionReason").value
        })
      });
      window.sgcfUI.showFeedback("decisionFeedback", "success", "Decisión registrada correctamente.");
      setTimeout(async () => { closeDialog(); selected = null; await load(); }, 450);
    } catch (error) {
      window.sgcfUI.showFeedback("decisionFeedback", "error", error.message);
    }
  });
});
