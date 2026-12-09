"use strict";

const detailMoney=new Intl.NumberFormat("es-CO",{style:"currency",currency:"COP",maximumFractionDigits:0});
const detailDate=(v)=>v?new Intl.DateTimeFormat("es-CO",{dateStyle:"medium"}).format(new Date(v)):"—";

function set(id,v){const el=document.getElementById(id);if(el)el.textContent=v;}
function progressIndex(data){if(data.contrato)return 6;if(data.decision)return 5;if(data.evaluacion)return 4;const st=String(data.solicitud.estado_solicitud||"").toLowerCase();if(st.includes("document"))return 2;if(st.includes("pre"))return 3;return 1;}
function updateTimeline(index){document.querySelectorAll(".timeline-item").forEach((item,i)=>{item.classList.remove("is-complete","is-current");if(i+1<index)item.classList.add("is-complete");if(i+1===index)item.classList.add("is-current");const dot=item.querySelector(".timeline-item__dot");if(dot&&i+1<index)dot.textContent="✓";});}
function render(data){const s=data.solicitud;set("requestDetailId",s.numero_solicitud);set("requestDetailTitle",s.producto_nombre);set("requestDetailAmount",detailMoney.format(Number(s.monto_solicitado)));set("requestDetailStatus",s.estado_solicitud);set("requestDetailDate",detailDate(s.fecha_solicitud));set("requestDetailTerm",`${s.plazo_solicitado_meses} meses`);set("requestDetailPurpose",s.finalidad_credito);updateTimeline(progressIndex(data));
  const infoCards=document.querySelectorAll(".request-info-card");
  if(infoCards[1]){const docs=infoCards[1].querySelector(".request-documents");if(docs)docs.innerHTML=`<div class="request-document"><span class="request-document__name">Documento de identidad</span><span class="request-document__status">✓ Registrado</span></div><div class="request-document"><span class="request-document__name">Evaluación de riesgo</span><span class="request-document__status">${data.evaluacion?`✓ ${data.evaluacion.nivel_riesgo}`:"Pendiente"}</span></div><div class="request-document"><span class="request-document__name">Contrato</span><span class="request-document__status">${data.contrato?`✓ ${data.contrato.numero_contrato}`:"Pendiente"}</span></div>`;}
}

document.addEventListener("DOMContentLoaded",async()=>{let id=sessionStorage.getItem("sgcf-client-request-id");if(!id){try{const portal=await window.sgcfApi("/portal/me");id=portal.data.solicitudes[0]?.id_solicitud_credito;}catch(error){if(error.status===401)window.location.href="../auth/login.html";return;}}if(!id){window.location.href="./solicitudes.html";return;}try{const result=await window.sgcfApi(`/portal/solicitudes/${id}`);render(result.data);}catch(error){if(error.status===401)window.location.href="../auth/login.html";else alert(error.message);}});
