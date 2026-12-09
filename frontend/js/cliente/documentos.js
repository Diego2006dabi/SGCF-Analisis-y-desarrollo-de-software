"use strict";

const state = { filtro: "todos", documentos: [], licencia: null };
const formatDate = (value) => value ? new Intl.DateTimeFormat("es-CO", { dateStyle:"medium" }).format(new Date(value)) : "Sin fecha";

function normalizeType(category) {
  const map = { IDENTIDAD:"identidad", CONTRATO:"contratos", EVALUACION_RIESGO:"solicitudes", LICENCIA:"identidad" };
  return map[String(category || "").toUpperCase()] || "creditos";
}

function badgeClass(status) {
  const s = String(status || "").toUpperCase();
  if (["VALIDADO","VIGENTE","DISPONIBLE","APROBADO"].includes(s)) return "badge-success";
  if (["PENDIENTE","EN_PROCESO"].includes(s)) return "badge-warning";
  return "badge-info";
}

function render() {
  const grid = document.getElementById("documentsGrid");
  const docs = state.documentos.filter((d)=>state.filtro === "todos" || normalizeType(d.categoria) === state.filtro);
  if (!docs.length) {
    grid.innerHTML = `<article class="card documents-empty fade-up"><div class="dashboard-empty__icon">□</div><h2>No hay documentos para mostrar</h2><p class="text-secondary" style="margin-top:8px">Los documentos asociados a tus productos y solicitudes aparecerán aquí.</p></article>`;
    return;
  }
  grid.innerHTML = docs.map((d,i)=>`<article class="document-card fade-up stagger-${Math.min(i+1,6)}">
    <div class="document-card__icon">${d.imagen_referencia_url ? "IMG" : "▧"}</div>
    <div style="min-height:110px;border:1px dashed var(--border-color);border-radius:14px;display:grid;place-items:center;margin-bottom:14px;background:var(--bg-main);color:var(--text-muted);text-align:center;padding:12px">
      ${d.imagen_referencia_url ? `<img src="${d.imagen_referencia_url}" alt="${d.nombre}" style="max-width:100%;max-height:105px;border-radius:10px">` : `<span>🖼️ Espacio reservado para<br>imagen / vista previa</span>`}
    </div>
    <h2 class="document-card__title">${d.nombre}</h2>
    <p class="document-card__meta">${d.categoria.replaceAll("_"," ")} · ${formatDate(d.fecha_emision)} · ${d.estado_validacion}</p>
    <p class="text-secondary" style="font-size:.8rem;margin-top:8px">${d.descripcion || "Documento asociado a tu perfil SGCF."}</p>
    <div class="document-card__footer"><span class="badge ${badgeClass(d.estado_validacion)}">${d.estado_validacion}</span><button class="document-card__action" type="button" data-doc="${d.id_documento_usuario}">Ver detalle →</button></div>
  </article>`).join("");
}

function setupFilters() {
  document.querySelectorAll("[data-document-filter]").forEach((button)=>button.addEventListener("click",()=>{
    document.querySelectorAll("[data-document-filter]").forEach((b)=>b.classList.remove("is-active"));
    button.classList.add("is-active"); state.filtro = button.dataset.documentFilter; render();
  }));
  document.getElementById("documentsGrid")?.addEventListener("click",(event)=>{
    const button=event.target.closest("[data-doc]"); if(!button)return;
    const doc=state.documentos.find((d)=>String(d.id_documento_usuario)===String(button.dataset.doc));
    if(doc) alert(`${doc.nombre}\nEstado: ${doc.estado_validacion}\n${doc.descripcion || "Sin observaciones."}\n\nLa imagen/archivo definitivo podrá cargarse después sin cambiar el diseño.`);
  });
}

document.addEventListener("DOMContentLoaded", async()=>{
  setupFilters();
  try {
    const result=await window.sgcfApi("/portal/me");
    state.documentos=result.data.documentos || []; state.licencia=result.data.licencia;
    const name=document.getElementById("documentsUserName"); if(name)name.textContent=result.data.usuario.primerNombre;
    render();
  } catch(error){ if(error.status===401)window.location.href="../auth/login.html"; else console.error(error); }
});
