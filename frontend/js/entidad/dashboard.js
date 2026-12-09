"use strict";

const entityMoney = new Intl.NumberFormat("es-CO", { style:"currency", currency:"COP", maximumFractionDigits:0 });
const entityDate = (value) => value ? new Intl.DateTimeFormat("es-CO", { dateStyle:"medium", timeStyle:"short" }).format(new Date(value)) : "—";

function setText(id, value) { const el=document.getElementById(id); if(el)el.textContent=value; }

async function renderDashboard() {
  const [summaryRes, requestsRes, movesRes, supportsRes, meRes] = await Promise.all([
    window.sgcfApi("/portal/admin/resumen"),
    window.sgcfApi("/solicitudes"),
    window.sgcfApi("/portal/admin/movimientos"),
    window.sgcfApi("/portal/admin/soportes"),
    window.sgcfApi("/portal/me")
  ]);

  const user=meRes.data.usuario; setText("entityWelcomeName",user.primerNombre); setText("navbarUserName",user.nombreCompleto); setText("sidebarUserName",user.nombreCompleto);
  setText("navbarUserRole",user.roles.join(" · ")); setText("sidebarUserRole",user.roles.join(" · "));
  setText("navbarAvatar",user.iniciales); setText("sidebarAvatar",user.iniciales);

  const m=summaryRes.data;
  setText("metricClients",m.clientesActivos); setText("metricRequests",m.solicitudesActivas); setText("metricPortfolio",entityMoney.format(m.saldoCartera));
  setText("metricOverdue",`Consultas abiertas: ${m.inquietudesAbiertas}`); setText("metricAlerts",m.inquietudesAbiertas); setText("metricOperations",`${m.operacionesHoy} operaciones hoy`);

  const requests=requestsRes.data || [];
  const body=document.getElementById("requestsTableBody");
  body.innerHTML=requests.length ? requests.slice(0,6).map((r)=>`<tr><td><strong>${r.numero_solicitud}</strong></td><td>${r.cliente_nombres} ${r.cliente_apellidos}</td><td>${r.producto_nombre}</td><td>${entityMoney.format(Number(r.monto_solicitado))}</td><td><span class="badge badge-info">${r.estado_solicitud}</span></td><td>${r.id_usuario_asesor || "—"}</td><td><button class="btn btn-light" type="button" data-request="${r.id_solicitud_credito}" style="min-height:34px;padding:0 12px">Ver</button></td></tr>`).join("") : `<tr><td colspan="7">No hay solicitudes registradas.</td></tr>`;

  const supports=supportsRes.data || [];
  document.getElementById("entityAlerts").innerHTML=supports.length ? supports.slice(0,5).map((s)=>`<article class="entity-alert"><div class="entity-alert__header"><div><p class="entity-alert__client">${s.nombres} ${s.apellidos}</p><p class="entity-alert__type">${s.asunto}</p></div><span class="badge ${s.estado_soporte === "ABIERTA" ? "badge-warning" : "badge-success"}">${s.estado_soporte}</span></div><p class="entity-alert__description">${s.mensaje}</p></article>`).join("") : `<article class="entity-alert"><p class="entity-alert__description">✅ No hay inquietudes abiertas en este momento.</p></article>`;

  const moves=movesRes.data || [];
  document.getElementById("entityOperations").innerHTML=moves.length ? moves.slice(0,6).map((op)=>`<article class="entity-operation"><div class="entity-operation__icon">${op.naturaleza === "ENTRADA" ? "↓" : "↑"}</div><div><p class="entity-operation__title">${op.nombres} ${op.apellidos}</p><p class="entity-operation__meta">${op.descripcion} · ${entityDate(op.fecha_movimiento)}</p><span class="badge badge-success" style="margin-top:5px">${op.estado_movimiento}</span></div><p class="entity-operation__amount">${entityMoney.format(Number(op.monto))}</p></article>`).join("") : `<article class="entity-operation"><div><p class="entity-operation__title">Sin movimientos</p><p class="entity-operation__meta">Las operaciones de clientes aparecerán aquí.</p></div></article>`;

  body.querySelectorAll("[data-request]").forEach((button)=>button.addEventListener("click",()=>{sessionStorage.setItem("sgcf-entity-request-id",button.dataset.request);window.location.href="./solicitud-detalle.html";}));
}

document.addEventListener("DOMContentLoaded", async()=>{
  document.getElementById("viewAlertsButton")?.addEventListener("click",()=>{window.location.href="./seguridad.html";});
  document.getElementById("viewClientsButton")?.addEventListener("click",()=>{window.location.href="./clientes.html";});
  try { await renderDashboard(); }
  catch(error){ if(error.status===401)window.location.href="../auth/login.html"; else console.error("Dashboard:",error); }
});
