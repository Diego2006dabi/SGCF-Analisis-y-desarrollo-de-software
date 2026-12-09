"use strict";

async function loadProducts() {
  const { money, date, badgeClass, statusLabel } = window.sgcfFormat;
  const data = (await window.sgcfApi("/client/products")).data;
  const blocks = [];

  if (data.account) {
    blocks.push(`<article class="client-balance-card" style="margin-bottom:20px"><span>${data.account.tipo_cuenta}</span><h2>${money(data.account.saldo_disponible)}</h2><p>Cuenta •••• ${String(data.account.numero_cuenta).slice(-4)} · ${data.account.estado_cuenta}</p></article>`);
  }

  if (data.contracts.length) {
    blocks.push(`<div class="client-grid">${data.contracts.map((co) => `<article class="card section-card"><span class="page-eyebrow">Crédito activo</span><h2>${co.producto_nombre}</h2><p><strong>${co.numero_contrato}</strong></p><div class="info-list"><div class="info-row"><span>Monto original</span><strong>${money(co.monto_contrato)}</strong></div><div class="info-row"><span>Próxima cuota</span><strong>${co.proxima_cuota_monto ? money(co.proxima_cuota_monto) : "Al día"}</strong></div><div class="info-row"><span>Vencimiento</span><strong>${date(co.proxima_cuota_fecha)}</strong></div><div class="info-row"><span>Estado</span><strong class="badge ${badgeClass(co.estado_contrato)}">${statusLabel(co.estado_contrato)}</strong></div></div>${co.proxima_cuota_id ? `<button class="btn btn--primary" data-pay="${co.id_contrato}" style="margin-top:16px">Pagar próxima cuota</button>` : ""}</article>`).join("")}</div>`);
  } else {
    blocks.push(window.sgcfUI.empty("No tienes créditos formalizados."));
  }

  document.getElementById("productsContent").innerHTML = blocks.join("");

  document.querySelectorAll("[data-pay]").forEach((button) => button.addEventListener("click", async () => {
    if (!confirm("¿Pagar la próxima cuota con el saldo de tu cuenta SGCF?")) return;
    try {
      const result = await window.sgcfApi(`/client/loans/${button.dataset.pay}/pay-next`, { method: "POST" });
      alert(`Pago completado por ${money(result.data.amount)}.`);
      await loadProducts();
    } catch (error) { alert(error.message); }
  }));
}

document.addEventListener("DOMContentLoaded", loadProducts);
