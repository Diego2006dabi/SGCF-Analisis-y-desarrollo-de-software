"use strict";

const entityMenu = [
  ["dashboard", "◈", "Dashboard", "dashboard.html"],
  ["clientes", "◎", "Clientes", "clientes.html"],
  ["solicitudes", "◉", "Solicitudes", "solicitudes.html"],
  ["evaluacion", "◇", "Evaluación", "evaluacion.html"],
  ["decisiones", "✓", "Decisiones", "decisiones.html"],
  ["formalizacion", "□", "Formalización", "formalizacion.html"],
  ["operaciones", "⇄", "Operaciones", "operaciones.html"],
  ["cartera", "$", "Cartera", "cartera.html"],
  ["seguridad", "!", "Seguridad", "seguridad.html"],
  ["auditoria", "≡", "Auditoría", "auditoria.html"],
  ["usuarios", "+", "Usuarios", "usuarios.html"]
];

const clientMenu = [
  ["inicio", "◇", "Inicio", "inicio.html"],
  ["productos", "▣", "Mis productos", "productos.html"],
  ["transferencias", "⇄", "Transferencias", "transferencias.html"],
  ["solicitudes", "◉", "Solicitudes", "solicitudes.html"],
  ["documentos", "□", "Documentos", "documentos.html"],
  ["perfil", "◎", "Perfil", "perfil.html"]
];

function renderMenu(menu, activePage) {
  return menu
    .map(
      ([key, icon, label, href]) => `
        <li>
          <a href="./${href}" class="sidebar__item ${key === activePage ? "is-active" : ""}">
            <span class="sidebar__icon">${icon}</span>
            <span>${label}</span>
          </a>
        </li>`
    )
    .join("");
}

async function logout() {
  try {
    await window.sgcfApi("/auth/logout", { method: "POST" });
  } finally {
    window.sgcfSession.clearSessionUser();
    window.location.href = "/frontend/pages/auth/login.html";
  }
}

async function mountShell() {
  const portal = document.body.dataset.portal;
  const activePage = document.body.dataset.page;
  const user = await window.sgcfSession.getCurrentUser();
  const isClient = user.roles.includes("CLIENTE");

  if (portal === "cliente" && !isClient) {
    window.location.href = "/frontend/pages/entidad/dashboard.html";
    return;
  }

  if (portal === "entidad" && isClient) {
    window.location.href = "/frontend/pages/cliente/inicio.html";
    return;
  }

  let menu = portal === "cliente" ? clientMenu : entityMenu;

  if (portal === "entidad") {
    const roles = user.roles;
    menu = menu.filter(([key]) => {
      if (key === "usuarios") return roles.includes("ADMINISTRADOR");
      if (key === "auditoria") return roles.some((r) => ["ADMINISTRADOR", "AUDITORIA"].includes(r));
      if (key === "seguridad") return roles.some((r) => ["ADMINISTRADOR", "SEGURIDAD"].includes(r));
      if (key === "formalizacion") return roles.some((r) => ["ADMINISTRADOR", "FORMALIZACION"].includes(r));
      if (["evaluacion", "decisiones"].includes(key)) return roles.some((r) => ["ADMINISTRADOR", "ANALISTA"].includes(r));
      return true;
    });
  }
  const subtitle = portal === "cliente" ? "Portal financiero" : "Entidad financiera";

  document.getElementById("sidebarMount").innerHTML = `
    <aside class="sidebar" id="sidebar">
      <div class="sidebar__brand-wrap">
        <div class="brand-logo">SG</div>
        <div><strong>SGCF</strong><span>${subtitle}</span></div>
      </div>

      <nav class="sidebar__nav">
        <p class="sidebar__section">${portal === "cliente" ? "PRINCIPAL" : "OPERACIÓN"}</p>
        <ul>${renderMenu(menu, activePage)}</ul>
      </nav>

      <div class="sidebar__footer">
        <div class="sidebar__profile">
          <div class="avatar avatar--mint">${user.iniciales}</div>
          <div class="sidebar__profile-copy">
            <strong>${user.nombreCompleto}</strong>
            <span>${user.roles.join(" · ")}</span>
          </div>
        </div>
        <button id="logoutButton" class="logout-button" type="button">
          <span>↪</span> Cerrar sesión
        </button>
      </div>
    </aside>`;

  document.getElementById("topbarMount").innerHTML = `
    <header class="topbar">
      <button id="mobileMenuButton" class="icon-button topbar__menu" type="button" aria-label="Abrir menú">☰</button>
      <div class="topbar__spacer"></div>
      <div class="topbar__user">
        <div class="avatar">${user.iniciales}</div>
        <div><strong>${user.nombreCompleto}</strong><span>${user.roles[0]}</span></div>
      </div>
    </header>`;

  document.getElementById("logoutButton")?.addEventListener("click", logout);
  document.getElementById("mobileMenuButton")?.addEventListener("click", () => {
    document.getElementById("sidebar")?.classList.toggle("is-open");
  });

  document.body.classList.add("shell-ready");
}

document.addEventListener("DOMContentLoaded", () => {
  mountShell().catch((error) => {
    console.error(error);
  });
});
