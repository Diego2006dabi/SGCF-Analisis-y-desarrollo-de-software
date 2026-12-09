"use strict";

function metricCard(label, value, color, icon, meta) {
  return `<article class="metric-card metric-card--${color}"><div class="metric-card__head"><span>${label}</span><span class="metric-card__icon">${icon}</span></div><div class="metric-card__value">${value}</div><div class="metric-card__meta">${meta}</div></article>`;
}

function setupTabs() {
  document.querySelectorAll("[data-tab]").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll("[data-tab]").forEach((b) => b.classList.remove("is-active"));
      document.querySelectorAll(".tab-panel").forEach((panel) => panel.classList.remove("is-active"));
      button.classList.add("is-active");
      document.getElementById(`panel-${button.dataset.tab}`).classList.add("is-active");
    });
  });
}

document.addEventListener("DOMContentLoaded", async () => {
  const id = sessionStorage.getItem("sgcf-entity-client-id");
  if (!id) return (window.location.href = "./clientes.html");

  const { money, date, dateTime, badgeClass, statusLabel } = window.sgcfFormat;
  const { infoRows, empty, operationRow } = window.sgcfUI;

  try {
    const result = await window.sgcfApi(`/admin/clients/${id}`);
    const data = result.data;
    const c = data.cliente;

    document.getElementById("clientName").textContent = `${c.nombres} ${c.apellidos}`;
    document.getElementById("clientMeta").textContent = `${c.actividad_economica || "Sin actividad económica"} · ${c.tipo_documento} ${c.numero_documento}`;

    const debt = data.contratos.reduce((sum, contract) => sum + Number(contract.monto_contrato || 0), 0);
    const highRisk = data.evaluaciones.filter((evaluation) => String(evaluation.nivel_riesgo).toUpperCase() === "ALTO").length;
    document.getElementById("clientMetrics").innerHTML = [
      metricCard("Productos", (data.cuenta ? 1 : 0) + data.contratos.length, "purple", "▣", "Cuenta y créditos"),
      metricCard("Saldo disponible", money(data.cuenta?.saldo_disponible), "green", "$", "Cuenta transaccional"),
      metricCard("Créditos", money(debt), "gold", "◇", `${data.contratos.length} contrato(s)`),
      metricCard("Alertas", highRisk, "red", "!", "Evaluaciones de riesgo alto")
    ].join("");

    document.getElementById("panel-resumen").innerHTML = infoRows([
      ["Documento", `${c.tipo_documento} ${c.numero_documento}`],
      ["Correo", c.correo], ["Teléfono", c.telefono], ["Dirección", c.direccion],
      ["Actividad económica", c.actividad_economica], ["Ingresos mensuales", money(c.ingresos_mensuales)],
      ["Egresos mensuales", money(c.egresos_mensuales)], ["Estado", Number(c.estado) === 1 ? "ACTIVO" : "INACTIVO"]
    ]);

    document.getElementById("panel-productos").innerHTML = data.cuenta
      ? `<article class="client-balance-card"><span>Cuenta activa</span><h2>${money(data.cuenta.saldo_disponible)}</h2><p>Cuenta •••• ${String(data.cuenta.numero_cuenta).slice(-4)} · ${data.cuenta.tipo_cuenta}</p></article>`
      : empty("El cliente no tiene cuenta activa.");

    document.getElementById("panel-solicitudes").innerHTML = data.solicitudes.length
      ? data.solicitudes.map((s) => `<div class="operation-row"><div class="operation-icon operation-icon--out">◉</div><div class="operation-copy"><strong>${s.numero_solicitud} · ${s.producto_nombre}</strong><span>${date(s.fecha_solicitud)} · ${money(s.monto_solicitado)}</span></div><div class="operation-amount"><small class="badge ${badgeClass(s.estado_solicitud)}">${statusLabel(s.estado_solicitud)}</small></div></div>`).join("")
      : empty("No hay solicitudes registradas.");

    document.getElementById("panel-creditos").innerHTML = data.contratos.length
      ? data.contratos.map((co) => `<div class="operation-row"><div class="operation-icon operation-icon--in">$</div><div class="operation-copy"><strong>${co.numero_contrato} · ${co.producto_nombre}</strong><span>${money(co.monto_contrato)} · ${date(co.fecha_vencimiento)}</span></div><div class="operation-amount"><small class="badge ${badgeClass(co.estado_contrato)}">${statusLabel(co.estado_contrato)}</small></div></div>`).join("")
      : empty("No hay créditos formalizados.");

    document.getElementById("panel-operaciones").innerHTML = data.movimientos.length ? data.movimientos.map(operationRow).join("") : empty("No hay operaciones.");
    document.getElementById("panel-documentos").innerHTML = data.documentos.length
      ? data.documentos.map((doc) => `<div class="info-row"><span>${doc.nombre}<br><small>${doc.categoria}</small></span><strong class="badge ${badgeClass(doc.estado_validacion)}">${statusLabel(doc.estado_validacion)}</strong></div>`).join("")
      : empty("No hay documentos.");
    document.getElementById("panel-alertas").innerHTML = data.evaluaciones.length
      ? data.evaluaciones.map((e) => `<div class="info-row"><span>${e.numero_solicitud}<br><small>${dateTime(e.fecha_evaluacion)}</small></span><strong class="badge ${badgeClass(e.nivel_riesgo)}">Riesgo ${e.nivel_riesgo}</strong></div>`).join("")
      : empty("Sin evaluaciones de riesgo registradas.");

    setupTabs();
  } catch (error) {
    console.error(error);
  }
});
