"use strict";

let requestData = null;

function openDialog(title, html) {
  document.getElementById("dialogTitle").textContent = title;
  document.getElementById("dialogContent").innerHTML = html;
  document.getElementById("workflowDialog").classList.add("is-open");
}

function closeDialog() {
  document.getElementById("workflowDialog").classList.remove("is-open");
}

async function showChecklist() {
  const result = await window.sgcfApi(`/workflow/requests/${requestData.solicitud.id_solicitud_credito}/checklist`);
  const data = result.data;
  openDialog(
    data.complete ? "Expediente completo" : "Requisitos pendientes",
    `<div class="feedback ${data.complete ? "feedback--success" : "feedback--error"} is-visible">${data.existingClient ? "Cliente existente: SGCF reutiliza información vigente." : "Cliente sin expediente previo completo."}</div>
     <div class="info-list">${data.requirements.map((item) => `<div class="info-row"><span>${item.complete ? "✓" : "!"} ${item.label}<br><small>${item.detail}</small></span><strong class="badge ${item.complete ? "badge--success" : "badge--danger"}">${item.complete ? "COMPLETO" : "PENDIENTE"}</strong></div>`).join("")}</div>`
  );
  return data;
}

async function requestInformation() {
  openDialog("Solicitar información", `<form id="infoRequestForm" class="form-grid"><div class="form-group form-group--full"><label class="form-label">Información requerida</label><textarea id="infoMessage" class="form-control" placeholder="Ej. Actualizar comprobante de ingresos..."></textarea></div><div id="infoFeedback" class="feedback form-group--full"></div><button class="btn btn--primary form-group--full">Enviar solicitud de información</button></form>`);
  document.getElementById("infoRequestForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    try {
      await window.sgcfApi(`/workflow/requests/${requestData.solicitud.id_solicitud_credito}/request-information`, {
        method: "POST",
        body: JSON.stringify({ mensaje: document.getElementById("infoMessage").value })
      });
      window.sgcfUI.showFeedback("infoFeedback", "success", "El caso quedó en documentación pendiente.");
    } catch (error) {
      window.sgcfUI.showFeedback("infoFeedback", "error", error.message);
    }
  });
}

async function reassign() {
  const users = (await window.sgcfApi("/workflow/internal-users")).data;
  openDialog("Reasignar responsable", `<form id="reassignForm" class="form-grid"><div class="form-group form-group--full"><label class="form-label">Nuevo responsable</label><select id="responsibleSelect" class="form-control">${users.map((u) => `<option value="${u.id_usuario}">${u.nombres} ${u.apellidos} · ${u.roles}</option>`).join("")}</select></div><div id="reassignFeedback" class="feedback form-group--full"></div><button class="btn btn--primary form-group--full">Reasignar</button></form>`);
  document.getElementById("reassignForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    try {
      await window.sgcfApi(`/workflow/requests/${requestData.solicitud.id_solicitud_credito}/reassign`, {
        method: "PATCH",
        body: JSON.stringify({ id_usuario: Number(document.getElementById("responsibleSelect").value) })
      });
      window.sgcfUI.showFeedback("reassignFeedback", "success", "Responsable actualizado.");
    } catch (error) {
      window.sgcfUI.showFeedback("reassignFeedback", "error", error.message);
    }
  });
}

async function continueEvaluation() {
  const checklist = await showChecklist();
  if (!checklist.complete) return;
  setTimeout(() => {
    sessionStorage.setItem("sgcf-entity-request-id", requestData.solicitud.id_solicitud_credito);
    window.location.href = "./evaluacion.html";
  }, 300);
}

document.addEventListener("DOMContentLoaded", async () => {
  const id = sessionStorage.getItem("sgcf-entity-request-id");
  if (!id) return (window.location.href = "./solicitudes.html");
  const { money, date, badgeClass, statusLabel } = window.sgcfFormat;
  const { infoRows, empty } = window.sgcfUI;

  try {
    requestData = (await window.sgcfApi(`/workflow/requests/${id}`)).data;
    const s = requestData.solicitud;
    document.getElementById("requestNumber").textContent = s.numero_solicitud;
    document.getElementById("requestHeroText").innerHTML = `${s.cliente_nombres} ${s.cliente_apellidos} · ${s.producto_nombre} · <span class="badge ${badgeClass(s.estado_solicitud)}">${statusLabel(s.estado_solicitud)}</span>`;
    document.getElementById("requestData").innerHTML = infoRows([
      ["Cliente", `${s.cliente_nombres} ${s.cliente_apellidos}`], ["Documento", `${s.tipo_documento} ${s.numero_documento}`],
      ["Producto", s.producto_nombre], ["Monto solicitado", money(s.monto_solicitado)], ["Plazo", `${s.plazo_solicitado_meses} meses`],
      ["Finalidad", s.finalidad_credito], ["Responsable", s.responsable?.trim() || "Sin asignar"], ["Fecha", date(s.fecha_solicitud)]
    ]);

    const docs = [...requestData.documentosSolicitud.map((d) => ({ name: d.nombre_archivo, state: d.estado_validacion, source: "Solicitud" })), ...requestData.documentosCliente.map((d) => ({ name: d.nombre, state: d.estado_validacion, source: "Expediente cliente" }))];
    document.getElementById("requestDocuments").innerHTML = docs.length
      ? docs.map((d) => `<div class="info-row"><span>${d.name}<br><small>${d.source}</small></span><strong class="badge ${badgeClass(d.state)}">${statusLabel(d.state)}</strong></div>`).join("")
      : empty("No hay documentos registrados.");

    document.getElementById("checkFileButton").addEventListener("click", showChecklist);
    document.getElementById("requestInfoButton").addEventListener("click", requestInformation);
    document.getElementById("reassignButton").addEventListener("click", reassign);
    document.getElementById("evaluationButton").addEventListener("click", continueEvaluation);
    document.getElementById("closeDialog").addEventListener("click", closeDialog);
  } catch (error) {
    console.error(error);
  }
});
