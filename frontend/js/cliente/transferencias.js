"use strict";

document.addEventListener("DOMContentLoaded", async () => {
  const { money } = window.sgcfFormat;
  const data = (await window.sgcfApi("/client/dashboard")).data;
  document.getElementById("originAccount").innerHTML = data.cuenta
    ? `<span class="page-eyebrow">Cuenta origen</span><h2 style="font-size:2rem;margin:12px 0">${money(data.cuenta.saldo_disponible)}</h2><p>Cuenta •••• ${String(data.cuenta.numero_cuenta).slice(-4)}</p>`
    : window.sgcfUI.empty("No tienes una cuenta activa.");

  document.getElementById("transferForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    try {
      const result = await window.sgcfApi("/client/transfers", {
        method: "POST",
        body: JSON.stringify({
          numero_cuenta_destino: document.getElementById("destinationAccount").value,
          monto: Number(document.getElementById("transferAmount").value),
          descripcion: document.getElementById("transferDescription").value
        })
      });
      const pending = result.data.code === "PENDING_REVIEW";
      window.sgcfUI.showFeedback("transferFeedback", pending ? "info" : "success", result.message);
      if (!pending) setTimeout(() => window.location.reload(), 500);
    } catch (error) {
      window.sgcfUI.showFeedback("transferFeedback", "error", error.message);
    }
  });
});
