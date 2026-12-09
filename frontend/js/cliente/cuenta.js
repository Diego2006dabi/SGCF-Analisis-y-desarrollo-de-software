"use strict";

const accountMoney = new Intl.NumberFormat("es-CO", { style:"currency", currency:"COP", maximumFractionDigits:0 });
const accountDate = (value) => value ? new Intl.DateTimeFormat("es-CO", { dateStyle:"medium" }).format(new Date(value)) : "—";

function setupAccountTabs() {
  document.querySelectorAll("[data-account-tab]").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll("[data-account-tab]").forEach((b)=>b.classList.remove("is-active"));
      document.querySelectorAll("[data-account-panel]").forEach((p)=>p.classList.remove("is-active"));
      button.classList.add("is-active");
      document.querySelector(`[data-account-panel="${button.dataset.accountTab}"]`)?.classList.add("is-active");
    });
  });
}

function renderAccount(data) {
  const account = data.cuenta;
  const content = document.getElementById("accountContent");
  if (!account) {
    content.innerHTML = `<article class="card dashboard-empty"><div class="dashboard-empty__icon">◫</div><h2>No tienes una cuenta activa</h2><p>Cuando se habilite una cuenta de ahorros aparecerá aquí.</p><a class="btn btn-primary" href="./productos.html">Ver mis productos</a></article>`;
    return;
  }

  document.getElementById("accountNumber").textContent = `Cuenta •••• ${String(account.numero_cuenta).slice(-4)}`;
  document.getElementById("accountBalance").textContent = accountMoney.format(Number(account.saldo_disponible));
  document.getElementById("accountStatus").textContent = account.estado_cuenta;

  const inflows = data.movimientos.filter((m)=>m.naturaleza === "ENTRADA").reduce((a,m)=>a+Number(m.monto),0);
  const outflows = data.movimientos.filter((m)=>m.naturaleza === "SALIDA").reduce((a,m)=>a+Number(m.monto),0);
  document.getElementById("accountSummary").innerHTML = `
    <article class="account-summary__card"><span class="account-summary__label">Saldo total</span><strong class="account-summary__value">${accountMoney.format(Number(account.saldo_total))}</strong></article>
    <article class="account-summary__card"><span class="account-summary__label">Entradas recientes</span><strong class="account-summary__value text-success">+${accountMoney.format(inflows)}</strong></article>
    <article class="account-summary__card"><span class="account-summary__label">Salidas recientes</span><strong class="account-summary__value text-danger">-${accountMoney.format(outflows)}</strong></article>`;

  const list = document.getElementById("accountMovements");
  list.innerHTML = data.movimientos.length ? data.movimientos.map((m)=>`<div class="movement-item ${m.naturaleza === "ENTRADA" ? "movement-item--income" : ""}"><div class="movement-item__icon">${m.naturaleza === "ENTRADA" ? "↓" : "↑"}</div><div><p class="movement-item__name">${m.descripcion}</p><p class="movement-item__meta">${accountDate(m.fecha_movimiento)} · ${m.estado_movimiento} · ${m.referencia}</p></div><div class="movement-item__amount ${m.naturaleza === "ENTRADA" ? "movement-item__amount--income" : ""}">${m.naturaleza === "ENTRADA" ? "+" : "-"}${accountMoney.format(Number(m.monto))}</div></div>`).join("") : `<div class="dashboard-empty"><h3>Sin movimientos</h3><p>Aún no hay actividad registrada en esta cuenta.</p></div>`;

  const pockets = document.getElementById("pocketsGrid");
  if (pockets) pockets.innerHTML = `<article class="card" style="grid-column:1/-1"><span class="badge badge-info">Próxima mejora</span><h3 style="margin-top:12px">Bolsillos de ahorro</h3><p class="text-secondary" style="margin-top:6px">La cuenta ya es persistente. Los bolsillos quedarán conectados en una migración posterior sin modificar tu saldo principal.</p></article>`;

  const details = document.getElementById("accountDetails");
  if (details) details.innerHTML = `
    <div class="account-detail"><span class="account-detail__label">Número de cuenta</span><strong class="account-detail__value">${account.numero_cuenta}</strong></div>
    <div class="account-detail"><span class="account-detail__label">Tipo</span><strong class="account-detail__value">${account.tipo_cuenta}</strong></div>
    <div class="account-detail"><span class="account-detail__label">Estado</span><strong class="account-detail__value">${account.estado_cuenta}</strong></div>
    <div class="account-detail"><span class="account-detail__label">Fecha de apertura</span><strong class="account-detail__value">${accountDate(account.fecha_apertura)}</strong></div>`;
}

document.addEventListener("DOMContentLoaded", async () => {
  setupAccountTabs();
  document.getElementById("accountTransferButton")?.addEventListener("click",()=>{window.location.href="./transferencias.html";});
  document.getElementById("backToProductsButton")?.addEventListener("click",()=>{window.location.href="./productos.html";});
  try {
    const result = await window.sgcfApi("/portal/me");
    renderAccount(result.data);
  } catch (error) {
    if (error.status === 401) window.location.href = "../auth/login.html";
    else document.getElementById("accountContent").innerHTML = `<article class="card"><h2>No fue posible cargar la cuenta</h2><p>${error.message}</p></article>`;
  }
});
