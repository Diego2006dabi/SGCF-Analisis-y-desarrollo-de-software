"use strict";

let selectedRequest = null;

function previewRisk(s) {
  const income = Number(s.ingresos_mensuales || 0);
  const expenses = Number(s.egresos_mensuales || 0);
  const amount = Number(s.monto_solicitado || 0);
  const term = Math.max(Number(s.plazo_solicitado_meses || 1), 1);
  const payment = amount / term;
  const capacity = Math.max(income - expenses, 0);
  const ratio = income > 0 ? (expenses + payment) / income : 1;
  let score = 720;
  if (ratio <= .35) score += 80; else if (ratio <= .45) score += 40; else if (ratio <= .55) score -= 20; else score -= 100;
  if (capacity >= payment * 2) score += 30; else if (capacity >= payment) score += 10; else score -= 80;
  score = Math.max(300, Math.min(850, Math.round(score)));
  const risk = score >= 700 ? "BAJO" : score >= 600 ? "MEDIO" : "ALTO";
  const result = risk === "BAJO" ? "FAVORABLE" : risk === "MEDIO" ? "CONDICIONADO" : "DESFAVORABLE";
  return { income, expenses, payment, capacity, ratio, score, risk, result };
}

function metric(label, value, color, icon, meta) {
  return `<article class="metric-card metric-card--${color}"><div class="metric-card__head"><span>${label}</span><span class="metric-card__icon">${icon}</span></div><div class="metric-card__value">${value}</div><div class="metric-card__meta">${meta}</div></article>`;
}

async function openEvaluation(id) {
  sessionStorage.setItem("sgcf-entity-request-id", id);
  const [detailResult, checklistResult] = await Promise.all([
    window.sgcfApi(`/workflow/requests/${id}`),
    window.sgcfApi(`/workflow/requests/${id}/checklist`)
  ]);

  selectedRequest = detailResult.data;
  const s = selectedRequest.solicitud;
  const checklist = checklistResult.data;
  const p = previewRisk(s);
  const { money } = window.sgcfFormat;

  if (s.id_evaluacion_riesgo) {
    document.getElementById("evaluationWorkspace").style.display = "block";
    document.getElementById("evalRequest").textContent = s.numero_solicitud;
    document.getElementById("evalClient").textContent = `${s.cliente_nombres} ${s.cliente_apellidos} · evaluación ya registrada`;
    document.getElementById("evaluationMetrics").innerHTML = [
      metric("Score", s.puntaje_riesgo, "purple", "◇", `Riesgo ${s.nivel_riesgo}`),
      metric("Capacidad", money(s.capacidad_pago), "green", "$", "Capacidad registrada"),
      metric("Endeudamiento", `${(Number(s.nivel_endeudamiento) * 100).toFixed(1)}%`, "gold", "%", "Proyectado"),
      metric("Resultado", s.resultado_evaluacion, "red", "✓", "Evaluación persistida")
    ].join("");
    document.getElementById("evaluationVariables").innerHTML = window.sgcfUI.empty("La evaluación ya está registrada. Continúa al módulo Decisiones.");
    document.getElementById("saveEvaluation").disabled = true;
    window.sgcfUI.showFeedback("evaluationFeedback", "success", "Evaluación existente. La solicitud está lista para decisión.");
    return;
  }

  if (!checklist.complete) {
    window.sgcfUI.showFeedback("evaluationFeedback", "error", "El expediente aún tiene requisitos pendientes.");
  }

  document.getElementById("evaluationWorkspace").style.display = "block";
  document.getElementById("evalRequest").textContent = s.numero_solicitud;
  document.getElementById("evalClient").textContent = `${s.cliente_nombres} ${s.cliente_apellidos} · ${s.producto_nombre}`;
  document.getElementById("evaluationMetrics").innerHTML = [
    metric("Score estimado", p.score, "purple", "◇", `Riesgo ${p.risk}`),
    metric("Capacidad", money(p.capacity), "green", "$", "Ingreso menos egreso"),
    metric("Cuota estimada", money(p.payment), "gold", "▣", `${s.plazo_solicitado_meses} meses`),
    metric("Endeudamiento", `${(p.ratio * 100).toFixed(1)}%`, "red", "%", p.result)
  ].join("");
  document.getElementById("evaluationVariables").innerHTML = window.sgcfUI.infoRows([
    ["Ingresos", money(p.income)], ["Egresos", money(p.expenses)], ["Capacidad de pago", money(p.capacity)],
    ["Cuota estimada", money(p.payment)], ["Nivel de endeudamiento", `${(p.ratio * 100).toFixed(1)}%`],
    ["Resultado técnico", `${p.result} · Riesgo ${p.risk}`]
  ]);
  document.getElementById("saveEvaluation").disabled = !checklist.complete;
}

async function renderQueue() {
  const { money, badgeClass, statusLabel } = window.sgcfFormat;
  const requests = (await window.sgcfApi("/workflow/requests")).data.filter((r) =>
    !r.id_evaluacion_riesgo && !["rechazada", "desembolsada", "finalizada"].includes(String(r.estado_solicitud).toLowerCase())
  );

  document.getElementById("evaluationQueue").innerHTML = `<div class="section-head"><div><h2>Solicitudes por evaluar</h2><p>${requests.length} caso(s) disponibles.</p></div></div>${requests.length
    ? requests.map((r) => `<div class="operation-row"><div class="operation-icon operation-icon--out">◇</div><div class="operation-copy"><strong>${r.numero_solicitud} · ${r.cliente_nombres} ${r.cliente_apellidos}</strong><span>${r.producto_nombre} · ${money(r.monto_solicitado)}</span></div><div class="operation-amount"><small class="badge ${badgeClass(r.estado_solicitud)}">${statusLabel(r.estado_solicitud)}</small><br><button class="btn btn--light" data-evaluate="${r.id_solicitud_credito}" style="margin-top:8px">Evaluar</button></div></div>`).join("")
    : window.sgcfUI.empty("No hay solicitudes pendientes de evaluación.")}`;

  document.querySelectorAll("[data-evaluate]").forEach((button) => button.addEventListener("click", () => openEvaluation(button.dataset.evaluate)));
}

document.addEventListener("DOMContentLoaded", async () => {
  await renderQueue();
  const saved = sessionStorage.getItem("sgcf-entity-request-id");
  if (saved) {
    try { await openEvaluation(saved); } catch (_error) { /* selection can be stale */ }
  }

  document.getElementById("saveEvaluation").addEventListener("click", async () => {
    if (!selectedRequest) return;
    try {
      const result = await window.sgcfApi(`/workflow/requests/${selectedRequest.solicitud.id_solicitud_credito}/evaluation`, {
        method: "POST",
        body: JSON.stringify({ observaciones: document.getElementById("evaluationObservations").value })
      });
      window.sgcfUI.showFeedback("evaluationFeedback", "success", `Evaluación guardada. Score ${result.data.score}, riesgo ${result.data.risk}.`);
      document.getElementById("saveEvaluation").disabled = true;
      await renderQueue();
    } catch (error) {
      window.sgcfUI.showFeedback("evaluationFeedback", "error", error.message);
    }
  });
});
