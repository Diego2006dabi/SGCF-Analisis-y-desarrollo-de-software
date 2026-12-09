"use strict";

const sidebar = document.getElementById("sidebar");
const sidebarToggle = document.getElementById("sidebarToggle");
const mobileMenuButton = document.getElementById("mobileMenuButton");
const sidebarOverlay = document.getElementById("sidebarOverlay");

function isMobile() {
  return window.innerWidth <= 900;
}

function toggleDesktopSidebar() {
  if (isMobile()) return;
  document.body.classList.toggle("sidebar-collapsed");
  localStorage.setItem(
    "sgcf-sidebar-collapsed",
    String(document.body.classList.contains("sidebar-collapsed"))
  );
}

function openMobileSidebar() {
  if (!sidebar || !sidebarOverlay) return;
  sidebar.classList.add("is-open");
  sidebarOverlay.classList.add("is-visible");
  document.body.style.overflow = "hidden";
}

function closeMobileSidebar() {
  if (!sidebar || !sidebarOverlay) return;
  sidebar.classList.remove("is-open");
  sidebarOverlay.classList.remove("is-visible");
  document.body.style.overflow = "";
}

function loadSidebarState() {
  if (localStorage.getItem("sgcf-sidebar-collapsed") === "true" && !isMobile()) {
    document.body.classList.add("sidebar-collapsed");
  }
}

if (sidebarToggle) sidebarToggle.addEventListener("click", () => isMobile() ? closeMobileSidebar() : toggleDesktopSidebar());
if (mobileMenuButton) mobileMenuButton.addEventListener("click", openMobileSidebar);
if (sidebarOverlay) sidebarOverlay.addEventListener("click", closeMobileSidebar);
window.addEventListener("resize", () => { if (!isMobile()) closeMobileSidebar(); });
loadSidebarState();

async function sgcfRequest(path, options = {}) {
  const response = await fetch(`${window.location.origin}/api${path}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options
  });
  const payload = await response.json().catch(() => ({ success: false, message: "Respuesta no válida." }));
  if (!response.ok) {
    const error = new Error(payload.message || "No fue posible completar la operación.");
    error.status = response.status;
    throw error;
  }
  return payload;
}

if (!window.sgcfApi) window.sgcfApi = sgcfRequest;

function setSharedIdentity(user) {
  if (!user) return;
  const fullName = user.nombreCompleto || `${user.nombres || ""} ${user.apellidos || ""}`.trim();
  const initials = user.iniciales || `${String(user.nombres || "").charAt(0)}${String(user.apellidos || "").charAt(0)}`.toUpperCase();
  const role = Array.isArray(user.roles) && user.roles.length ? user.roles.join(" · ") : "Usuario SGCF";
  ["navbarUserName", "sidebarUserName"].forEach((id) => {
    const el = document.getElementById(id); if (el) el.textContent = fullName;
  });
  ["navbarAvatar", "sidebarAvatar"].forEach((id) => {
    const el = document.getElementById(id); if (el) el.textContent = initials;
  });
  ["navbarUserRole", "sidebarUserRole"].forEach((id) => {
    const el = document.getElementById(id); if (el) el.textContent = role;
  });
  const welcome = document.getElementById("welcomeName");
  if (welcome) welcome.textContent = user.primerNombre || String(user.nombres || "Usuario").split(" ")[0];
}

async function hydrateSharedIdentity() {
  try {
    const result = await sgcfRequest("/portal/me");
    setSharedIdentity(result.data?.usuario);
    window.SGCF_PORTAL_DATA = result.data;
    window.dispatchEvent(new CustomEvent("sgcf:portal-ready", { detail: result.data }));
  } catch (error) {
    if (error.status === 401) return;
    console.warn("No fue posible actualizar la identidad desde la API.", error.message);
  }
}

function createSupportAssistant() {
  if (document.getElementById("sgcfAssistantButton")) return;

  const wrapper = document.createElement("div");
  wrapper.className = "sgcf-assistant";
  wrapper.innerHTML = `
    <button id="sgcfAssistantButton" class="sgcf-assistant__button" type="button" aria-label="Abrir asistente SGCF">
      <span class="sgcf-assistant__logo">SG</span>
      <span class="sgcf-assistant__pulse"></span>
    </button>
    <section id="sgcfAssistantPanel" class="sgcf-assistant__panel" aria-hidden="true">
      <header class="sgcf-assistant__header">
        <div><strong>✨ Asistente SGCF</strong><span>Ayuda financiera y soporte</span></div>
        <button id="sgcfAssistantClose" type="button" aria-label="Cerrar">×</button>
      </header>
      <div class="sgcf-assistant__body">
        <p>Hola 👋 Puedo ayudarte a ubicar productos, movimientos, solicitudes o enviar una inquietud a un asesor.</p>
        <label for="sgcfAssistantMessage">¿En qué necesitas ayuda?</label>
        <textarea id="sgcfAssistantMessage" rows="4" maxlength="1000" placeholder="Escribe tu consulta..."></textarea>
        <div id="sgcfAssistantStatus" class="sgcf-assistant__status" aria-live="polite"></div>
        <button id="sgcfAssistantSend" class="btn btn-primary" type="button">Enviar inquietud</button>
        <a id="sgcfAssistantWhatsapp" class="btn btn-light hidden" target="_blank" rel="noopener noreferrer">💬 Hablar con asesor</a>
      </div>
    </section>`;
  document.body.appendChild(wrapper);

  const button = document.getElementById("sgcfAssistantButton");
  const panel = document.getElementById("sgcfAssistantPanel");
  const close = document.getElementById("sgcfAssistantClose");
  const send = document.getElementById("sgcfAssistantSend");
  const message = document.getElementById("sgcfAssistantMessage");
  const status = document.getElementById("sgcfAssistantStatus");
  const whatsapp = document.getElementById("sgcfAssistantWhatsapp");

  const toggle = (open) => {
    panel.classList.toggle("is-open", open);
    panel.setAttribute("aria-hidden", String(!open));
    if (open) message.focus();
  };
  button.addEventListener("click", () => toggle(!panel.classList.contains("is-open")));
  close.addEventListener("click", () => toggle(false));

  send.addEventListener("click", async () => {
    const text = message.value.trim();
    if (!text) { status.textContent = "Escribe tu consulta antes de enviarla."; return; }
    send.disabled = true;
    status.textContent = "Enviando...";
    try {
      const result = await sgcfRequest("/portal/soporte", {
        method: "POST",
        body: JSON.stringify({ asunto: "Consulta desde asistente SGCF", mensaje: text, canal_preferido: "SGCF" })
      });
      status.textContent = `✅ ${result.message}`;
      message.value = "";
    } catch (error) {
      status.textContent = error.status === 401
        ? "Inicia sesión para enviar una consulta al asesor."
        : `⚠️ ${error.message}`;
    } finally { send.disabled = false; }
  });

  sgcfRequest("/portal/soporte/config")
    .then((result) => {
      const phone = String(result.data?.whatsapp || "").replace(/\D/g, "");
      if (!phone) return;
      whatsapp.href = `https://wa.me/${phone}?text=${encodeURIComponent("Hola, necesito ayuda con mi cuenta SGCF.")}`;
      whatsapp.classList.remove("hidden");
    })
    .catch(() => {});
}

createSupportAssistant();
hydrateSharedIdentity();
