"use strict";

const money = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });
const fmtMoney = (value) => money.format(Number(value || 0));
const fmtDate = (value) => value ? new Intl.DateTimeFormat("es-CO", { dateStyle: "medium" }).format(new Date(value)) : "Sin fecha";

function summaryCard({ className = "", label, value, footerLeft, footerRight, href }) {
  return `<article class="card summary-card ${className} fade-up" ${href ? `data-href="${href}" style="cursor:pointer"` : ""}>
    <p class="summary-card__label">${label}</p><h2 class="summary-card__value">${value}</h2>
    <div class="summary-card__footer"><span>${footerLeft || ""}</span><span>${footerRight || ""}</span></div></article>`;
}

function renderPortal(data) {
  const user = data.usuario;
  const welcome = document.getElementById("welcomeName");
  if (welcome) welcome.textContent = user.primerNombre;

  const selectorWrap = document.getElementById("demoClientSelector")?.closest(".demo-selector");
  if (selectorWrap) selectorWrap.style.display = "none";

  const cards = [];
  if (data.cuenta) {
    cards.push(summaryCard({ className: "card-primary", label: "Saldo disponible", value: fmtMoney(data.cuenta.saldo_disponible), footerLeft: `Cuenta •••• ${String(data.cuenta.numero_cuenta).slice(-4)}`, footerRight: "Ver cuenta →", href: "./cuenta.html" }));
  }
  cards.push(summaryCard({ className: "card-success", label: "Productos activos", value: String(data.productos.length), footerLeft: data.productos.length ? data.productos.map((p) => p.nombre).join(" · ") : "Sin productos activos", footerRight: "Ver productos →", href: "./productos.html" }));
  if (data.proximoPago) {
    cards.push(summaryCard({ label: "Próximo pago", value: fmtMoney(data.proximoPago.saldo_pendiente), footerLeft: fmtDate(data.proximoPago.fecha_vencimiento), footerRight: "Ver préstamo →", href: "./prestamo.html" }));
  } else if (data.solicitudes[0]) {
    cards.push(summaryCard({ label: "Solicitud activa", value: fmtMoney(data.solicitudes[0].monto_solicitado), footerLeft: data.solicitudes[0].estado_solicitud, footerRight: "Ver solicitud →", href: "./solicitudes.html" }));
  }
  document.getElementById("summaryGrid").innerHTML = cards.join("");
  document.querySelectorAll("[data-href]").forEach((card) => card.addEventListener("click", () => { window.location.href = card.dataset.href; }));

  const active = data.solicitudes.find((s) => !["finalizada", "rechazada"].includes(String(s.estado_solicitud).toLowerCase()));
  const activeSection = document.getElementById("activeRequestSection");
  if (active) {
    activeSection.classList.remove("hidden");
    activeSection.innerHTML = `<article class="active-request fade-up"><div class="active-request__top"><div><span class="badge badge-primary">Solicitud en proceso</span><h2 style="margin-top:14px;font-size:1.2rem">${active.producto}</h2><p class="active-request__amount">${fmtMoney(active.monto_solicitado)}</p></div><span class="badge badge-info">${active.estado_solicitud}</span></div><button class="btn btn-primary" type="button" data-open-request>Ver solicitud →</button></article>`;
    activeSection.querySelector("[data-open-request]").addEventListener("click", () => { window.location.href = "./solicitudes.html"; });
  } else { activeSection.classList.add("hidden"); activeSection.innerHTML = ""; }

  const actions = [
    ["◫","Mis productos","Cuenta, crédito y productos activos.","./productos.html","quick-action--green"],
    ["⇄","Transferencias","Envía dinero a otra cuenta SGCF.","./transferencias.html",""],
    ["◉","Solicitudes","Consulta o solicita un crédito.","./solicitudes.html","quick-action--dark"],
    ["□","Documentos","Identidad, contratos y evaluaciones.","./documentos.html",""] ,
    ["◌","Notificaciones","Revisa novedades y próximos eventos.","./notificaciones.html","quick-action--warning"],
    ["◎","Perfil","Consulta tus datos y licencia SGCF.","./perfil.html",""]
  ];
  document.getElementById("quickActionsGrid").innerHTML = actions.map((a,i)=>`<button class="card quick-action ${a[4]} hover-lift fade-up stagger-${Math.min(i+1,6)}" type="button" data-route="${a[3]}"><span class="quick-action__icon">${a[0]}</span><h3>${a[1]}</h3><p>${a[2]}</p></button>`).join("");
  document.querySelectorAll("[data-route]").forEach((b)=>b.addEventListener("click",()=>{window.location.href=b.dataset.route;}));

  const movements = data.movimientos || [];
  document.getElementById("movementsList").innerHTML = movements.length ? movements.slice(0,5).map((m)=>`<div class="movement-item ${m.naturaleza === "ENTRADA" ? "movement-item--income" : ""}"><div class="movement-item__icon">${m.naturaleza === "ENTRADA" ? "↓" : "↑"}</div><div><p class="movement-item__name">${m.descripcion}</p><p class="movement-item__meta">${fmtDate(m.fecha_movimiento)} · ${m.estado_movimiento}</p></div><div class="movement-item__amount ${m.naturaleza === "ENTRADA" ? "movement-item__amount--income" : ""}">${m.naturaleza === "ENTRADA" ? "+" : "-"}${fmtMoney(m.monto)}</div></div>`).join("") : `<div class="dashboard-empty"><div class="dashboard-empty__icon">◫</div><h3>Sin movimientos recientes</h3><p>Tus operaciones aparecerán aquí.</p></div>`;

  const notes = [];
  if (data.licencia) notes.push({t:"Licencia activa",d:`${data.licencia.codigo_licencia} · ${data.licencia.estado_licencia}`,c:"success"});
  if (data.proximoPago) notes.push({t:"Próximo pago",d:`Vence ${fmtDate(data.proximoPago.fecha_vencimiento)} por ${fmtMoney(data.proximoPago.saldo_pendiente)}.`,c:"warning"});
  if (active) notes.push({t:"Solicitud en proceso",d:`${active.producto}: ${active.estado_solicitud}.`,c:"info"});
  document.getElementById("notificationList").innerHTML = notes.length ? notes.map((n)=>`<article class="notification-item notification-item--${n.c}"><div class="notification-item__header"><span class="notification-item__dot"></span><h3 class="notification-item__title">${n.t}</h3></div><p class="notification-item__description">${n.d}</p></article>`).join("") : `<div class="dashboard-empty"><div class="dashboard-empty__icon">◌</div><h3>Todo al día</h3><p>No tienes notificaciones pendientes.</p></div>`;
}

async function init() {
  try {
    const result = await window.sgcfApi("/portal/me");
    if (!result.data?.usuario?.roles?.includes("CLIENTE")) {
      window.location.href = "../entidad/dashboard.html";
      return;
    }
    renderPortal(result.data);
  } catch (error) {
    if (error.status === 401) window.location.href = "../auth/login.html";
    else console.error(error);
  }
}

document.addEventListener("DOMContentLoaded", init);
