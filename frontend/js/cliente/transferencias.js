"use strict";

const money = new Intl.NumberFormat("es-CO", { style:"currency", currency:"COP", maximumFractionDigits:0 });
let portalData = null;
let recipients = [];

function showError(message) {
  const el = document.getElementById("transferError");
  if (el) { el.textContent = message; el.classList.add("is-visible"); }
}
function clearError() { const el=document.getElementById("transferError"); if(el){el.textContent="";el.classList.remove("is-visible");} }

async function loadData() {
  const [portal, targets] = await Promise.all([
    window.sgcfApi("/portal/me"),
    window.sgcfApi("/portal/destinatarios")
  ]);
  portalData = portal.data;
  recipients = targets.data || [];
  const balance = document.getElementById("availableBalance");
  if (balance) balance.textContent = money.format(Number(portalData.cuenta?.saldo_disponible || 0));
  const select = document.getElementById("recipientSelect");
  if (select) select.innerHTML = `<option value="">Selecciona un destinatario</option>` + recipients.map((r)=>`<option value="${r.id_cuenta}">${r.nombres} ${r.apellidos} · ••••${String(r.numero_cuenta).slice(-4)}</option>`).join("");
  const list = document.getElementById("recipientList");
  if (list) list.innerHTML = recipients.map((r)=>`<button type="button" class="transfer-recipient" data-recipient="${r.id_cuenta}"><div class="transfer-recipient__avatar">${r.nombres.charAt(0)}${r.apellidos.charAt(0)}</div><div><p class="transfer-recipient__name">${r.nombres} ${r.apellidos}</p><p class="transfer-recipient__meta">Cuenta •••• ${String(r.numero_cuenta).slice(-4)}</p></div></button>`).join("");
  document.querySelectorAll("[data-recipient]").forEach((b)=>b.addEventListener("click",()=>{ if(select) select.value=b.dataset.recipient; }));
}

function findElement(...ids) { return ids.map((id)=>document.getElementById(id)).find(Boolean); }

async function submitTransfer(event) {
  event.preventDefault(); clearError();
  const select=findElement("recipientSelect");
  const amount=findElement("transferAmount","amountInput","montoTransferencia");
  const concept=findElement("transferConcept","conceptInput","conceptoTransferencia");
  const idDest=Number(select?.value || 0); const value=Number(String(amount?.value || "").replace(/[^0-9.]/g,""));
  if (!idDest) return showError("Selecciona un destinatario.");
  if (!Number.isFinite(value) || value<=0) return showError("Ingresa un monto válido.");
  if (value > Number(portalData?.cuenta?.saldo_disponible || 0)) return showError("No tienes saldo suficiente.");
  try {
    const result=await window.sgcfApi("/portal/transferencias",{method:"POST",body:JSON.stringify({id_cuenta_destino:idDest,monto:value,concepto:concept?.value || "Transferencia SGCF"})});
    alert(`✅ ${result.message}\nReferencia: ${result.data.referencia}`);
    window.location.href="./cuenta.html";
  } catch(error){showError(error.message);}
}

document.addEventListener("DOMContentLoaded", async()=>{
  try { await loadData(); } catch(error){ if(error.status===401){window.location.href="../auth/login.html";return;} showError(error.message); }
  const form=findElement("transferForm");
  if(form) form.addEventListener("submit",submitTransfer);
  const continueButton=findElement("continueTransferButton");
  if(continueButton && !form) continueButton.addEventListener("click",submitTransfer);
});
