"use strict";

const formatDate = (value) => value ? new Intl.DateTimeFormat("es-CO", { dateStyle:"medium" }).format(new Date(value)) : "—";

function maskDocument(type, value) {
  const text=String(value || "");
  return `${type || "DOC"} ••••••${text.slice(-4)}`;
}

function renderProfile(data) {
  const u=data.usuario;
  const set=(id,value)=>{const el=document.getElementById(id);if(el)el.textContent=value ?? "—";};
  set("profileAvatar",u.iniciales); set("profileName",u.nombreCompleto); set("profileClientId",u.id_cliente ? `CLI-${String(u.id_cliente).padStart(3,"0")}` : `USR-${u.id_usuario}`);
  set("profileEmail",u.correo); set("profilePhone",u.telefono || "Sin teléfono registrado"); set("profileDocument",maskDocument(u.tipo_documento,u.numero_documento));
  set("profileCity",String(u.direccion || "Bogotá D.C.").split(",")[0]); set("profileAddress",u.direccion || "Sin dirección registrada");
  set("profileRegisterDate",formatDate(data.cuenta?.fecha_apertura || u.ultimo_acceso));

  const grid=document.querySelector(".profile-grid");
  if(grid && !document.getElementById("profileLicenseCard")){
    const license=data.licencia;
    const card=document.createElement("article");
    card.id="profileLicenseCard"; card.className="profile-card";
    card.innerHTML=`<h2 class="section-title">Licencia y credencial</h2><div style="min-height:150px;border:1px dashed var(--border-color);border-radius:18px;display:grid;place-items:center;text-align:center;color:var(--text-muted);margin:16px 0;background:var(--bg-main)">🖼️<br>Espacio reservado para imagen de licencia</div><div class="profile-data"><div class="profile-data__row"><span class="profile-data__label">Código</span><strong class="profile-data__value">${license?.codigo_licencia || "Pendiente"}</strong></div><div class="profile-data__row"><span class="profile-data__label">Tipo</span><strong class="profile-data__value">${license?.tipo_licencia || "SGCF Cliente"}</strong></div><div class="profile-data__row"><span class="profile-data__label">Estado</span><strong class="profile-data__value">${license?.estado_licencia || "PENDIENTE"}</strong></div><div class="profile-data__row"><span class="profile-data__label">Vencimiento</span><strong class="profile-data__value">${formatDate(license?.fecha_vencimiento)}</strong></div></div>`;
    grid.appendChild(card);
  }
}

async function logout() {
  try { await window.sgcfApi("/auth/logout",{method:"POST",body:"{}"}); } catch (_) {}
  sessionStorage.clear(); window.location.href="../auth/login.html";
}

document.addEventListener("DOMContentLoaded", async()=>{
  document.getElementById("changePasswordButton")?.addEventListener("click",()=>{window.location.href="../auth/restablecer-password.html";});
  document.getElementById("logoutButton")?.addEventListener("click",logout);
  try { const result=await window.sgcfApi("/portal/me"); renderProfile(result.data); }
  catch(error){ if(error.status===401)window.location.href="../auth/login.html"; else console.error(error); }
});
