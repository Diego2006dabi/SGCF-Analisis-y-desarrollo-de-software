"use strict";

let users = [];

function metrics() {
  const active = users.filter((u) => Number(u.estado) === 1).length;
  const inactive = users.length - active;
  const internal = users.filter((u) => !u.id_cliente).length;
  const clients = users.filter((u) => u.id_cliente).length;
  document.getElementById("userMetrics").innerHTML = `
    <article class="metric-card metric-card--purple"><div class="metric-card__head"><span>Total usuarios</span><span class="metric-card__icon">◎</span></div><div class="metric-card__value">${users.length}</div><div class="metric-card__meta">Credenciales SGCF</div></article>
    <article class="metric-card metric-card--green"><div class="metric-card__head"><span>Activos</span><span class="metric-card__icon">✓</span></div><div class="metric-card__value">${active}</div><div class="metric-card__meta">Acceso habilitado</div></article>
    <article class="metric-card metric-card--gold"><div class="metric-card__head"><span>Entidad</span><span class="metric-card__icon">◇</span></div><div class="metric-card__value">${internal}</div><div class="metric-card__meta">Usuarios internos</div></article>
    <article class="metric-card metric-card--red"><div class="metric-card__head"><span>Inactivos</span><span class="metric-card__icon">!</span></div><div class="metric-card__value">${inactive}</div><div class="metric-card__meta">Suspendidos/cancelados</div></article>`;
  document.getElementById("usersCount").textContent = `${clients} clientes digitales · ${internal} internos`;
}

function render() {
  const { dateTime } = window.sgcfFormat;
  const term = document.getElementById("userSearch").value.trim().toLowerCase();
  const filtered = users.filter((u) => `${u.nombres} ${u.apellidos} ${u.correo} ${u.roles}`.toLowerCase().includes(term));
  document.getElementById("usersTable").innerHTML = filtered.map((u) => `<tr>
    <td><strong>${u.nombres} ${u.apellidos}</strong><br><small>${u.correo}</small></td>
    <td>${u.roles || "Sin rol"}</td><td>${u.id_cliente ? "Cliente" : "Entidad"}</td>
    <td><span class="badge ${Number(u.estado) === 1 ? "badge--success" : "badge--danger"}">${Number(u.estado) === 1 ? "ACTIVO" : "INACTIVO"}</span></td>
    <td>${dateTime(u.ultimo_acceso)}</td>
    <td>${Number(u.estado) === 1
      ? `<button class="btn btn--secondary" data-status="0" data-user="${u.id_usuario}">Suspender</button> <button class="btn btn--danger" data-status="0" data-user="${u.id_usuario}">Cancelar</button>`
      : `<button class="btn btn--success" data-status="1" data-user="${u.id_usuario}">Aprobar / Activar</button>`}</td>
  </tr>`).join("");

  document.querySelectorAll("[data-user]").forEach((button) => button.addEventListener("click", async () => {
    const status = Number(button.dataset.status);
    if (!confirm(status === 1 ? "¿Activar este usuario?" : "¿Desactivar el acceso de este usuario?")) return;
    try {
      await window.sgcfApi(`/admin/users/${button.dataset.user}/status`, {
        method: "PATCH",
        body: JSON.stringify({ estado: status })
      });
      const target = users.find((u) => Number(u.id_usuario) === Number(button.dataset.user));
      if (target) target.estado = status;
      metrics(); render();
    } catch (error) { alert(error.message); }
  }));
}

document.addEventListener("DOMContentLoaded", async () => {
  users = (await window.sgcfApi("/admin/users")).data;
  metrics(); render();
  document.getElementById("userSearch").addEventListener("input", render);
});
