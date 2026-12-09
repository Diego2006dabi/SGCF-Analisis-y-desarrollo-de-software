"use strict";

async function load() {
  const { money, date } = window.sgcfFormat;
  const rows = (await window.sgcfApi("/workflow/formalization/pending")).data;
  document.getElementById("formalizationCount").textContent = `${rows.length} caso(s) listos`;
  document.getElementById("formalizationList").innerHTML = rows.length
    ? rows.map((r) => `<div class="operation-row"><div class="operation-icon operation-icon--in">□</div><div class="operation-copy"><strong>${r.numero_solicitud} · ${r.cliente_nombres} ${r.cliente_apellidos}</strong><span>${r.producto_nombre} · ${money(r.monto_aprobado)} · ${r.plazo_aprobado_meses} meses · decisión ${date(r.fecha_decision)}</span></div><div class="operation-amount"><button class="btn btn--primary" data-formalize="${r.id_solicitud_credito}">Formalizar y desembolsar</button></div></div>`).join("")
    : window.sgcfUI.empty("No hay créditos aprobados pendientes de formalización.");

  document.querySelectorAll("[data-formalize]").forEach((button) => {
    button.addEventListener("click", async () => {
      if (!confirm("Se generará contrato, plan de cuotas y desembolso ficticio. ¿Continuar?")) return;
      button.disabled = true;
      button.textContent = "Procesando...";
      try {
        const result = await window.sgcfApi(`/workflow/requests/${button.dataset.formalize}/formalize`, { method: "POST" });
        alert(`Formalización completada. Contrato ${result.data.contractNumber}.`);
        await load();
      } catch (error) {
        alert(error.message);
        button.disabled = false;
        button.textContent = "Formalizar y desembolsar";
      }
    });
  });
}

document.addEventListener("DOMContentLoaded", load);
