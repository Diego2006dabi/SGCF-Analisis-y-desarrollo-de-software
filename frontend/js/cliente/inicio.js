"use strict";

document.addEventListener("DOMContentLoaded", async () => {
  const { money, date, badgeClass, statusLabel } = window.sgcfFormat;
  const { operationRow, empty } = window.sgcfUI;

  try {
    const data = (await window.sgcfApi("/client/dashboard")).data;
    document.getElementById("welcomeName").textContent = data.cliente.nombres.split(" ")[0];

    const summary = [];
    if (data.cuenta) {
      summary.push(`<article class="client-balance-card"><span>Saldo disponible</span><h2>${money(data.cuenta.saldo_disponible)}</h2><p>Cuenta •••• ${String(data.cuenta.numero_cuenta).slice(-4)} · ${data.cuenta.estado_cuenta}</p></article>`);
    }

    summary.push(`<article class="metric-card metric-card--green"><div class="metric-card__head"><span>Productos activos</span><span class="metric-card__icon">▣</span></div><div class="metric-card__value">${(data.cuenta ? 1 : 0) + data.contratos.length}</div><div class="metric-card__meta">Cuenta y créditos</div></article>`);

    if (data.proximoPago) {
      summary.push(`<article class="metric-card metric-card--gold"><div class="metric-card__head"><span>Próximo pago</span><span class="metric-card__icon">$</span></div><div class="metric-card__value">${money(data.proximoPago.proxima_cuota_monto)}</div><div class="metric-card__meta">Vence ${date(data.proximoPago.proxima_cuota_fecha)}</div></article>`);
    } else if (data.solicitudes[0]) {
      const s = data.solicitudes[0];
      summary.push(`<article class="metric-card metric-card--purple"><div class="metric-card__head"><span>Solicitud reciente</span><span class="metric-card__icon">◉</span></div><div class="metric-card__value">${money(s.monto_solicitado)}</div><div class="metric-card__meta"><span class="badge ${badgeClass(s.estado_solicitud)}">${statusLabel(s.estado_solicitud)}</span></div></article>`);
    }

    document.getElementById("clientSummary").innerHTML = summary.join("");
    document.getElementById("clientMovements").innerHTML = data.movimientos.length
      ? data.movimientos.map(operationRow).join("")
      : empty("Todavía no tienes movimientos.");
  } catch (error) {
    console.error(error);
  }
});
