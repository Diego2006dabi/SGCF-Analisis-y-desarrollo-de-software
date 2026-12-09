"use strict";

function empty(message) {
  return `<div class="empty-state">${message}</div>`;
}

function loading() {
  return `<div class="loading-state"><div class="spinner"></div></div>`;
}

function infoRows(rows) {
  return `<div class="info-list">${rows
    .map(([label, value]) => `<div class="info-row"><span>${label}</span><strong>${value ?? "—"}</strong></div>`)
    .join("")}</div>`;
}

function operationRow(item) {
  const { money, dateTime, badgeClass, statusLabel } = window.sgcfFormat;
  const incoming = item.naturaleza === "ENTRADA";
  const risky = String(item.estado_movimiento).includes("PENDIENTE");
  const iconClass = risky ? "operation-icon--risk" : incoming ? "operation-icon--in" : "operation-icon--out";
  return `<div class="operation-row">
    <div class="operation-icon ${iconClass}">${risky ? "!" : incoming ? "↓" : "↑"}</div>
    <div class="operation-copy"><strong>${item.nombres ? `${item.nombres} ${item.apellidos}` : item.descripcion}</strong><span>${item.descripcion} · ${dateTime(item.fecha_movimiento)}</span></div>
    <div class="operation-amount">${incoming ? "+" : "-"}${money(item.monto)}<small class="badge ${badgeClass(item.estado_movimiento)}">${statusLabel(item.estado_movimiento)}</small></div>
  </div>`;
}

function showFeedback(id, type, message) {
  const el = document.getElementById(id);
  if (!el) return;
  el.className = `feedback feedback--${type} is-visible`;
  el.textContent = message;
}

window.sgcfUI = { empty, loading, infoRows, operationRow, showFeedback };
