"use strict";

const productsMoney=new Intl.NumberFormat("es-CO",{style:"currency",currency:"COP",maximumFractionDigits:0});

function renderProducts(data){
  const user=data.usuario; const grid=document.getElementById("productsGrid"); const summary=document.getElementById("productsSummary");
  const welcome=document.getElementById("productsWelcomeName"); if(welcome)welcome.textContent=user.primerNombre;
  const items=[];
  if(data.cuenta)items.push({type:"cuenta",icon:"◫",title:data.cuenta.tipo_cuenta,status:data.cuenta.estado_cuenta,main:productsMoney.format(Number(data.cuenta.saldo_disponible)),meta:`Cuenta •••• ${String(data.cuenta.numero_cuenta).slice(-4)}`,href:"./cuenta.html",cls:"product-card--account"});
  data.productos.filter((p)=>p.tipo==="prestamo").forEach((p)=>items.push({type:"prestamo",icon:"$",title:p.nombre,status:p.estado,main:"Crédito activo",meta:"Consulta cuotas, saldo y próximos pagos",href:"./prestamo.html",cls:"product-card--loan"}));
  summary.innerHTML=`<article class="card"><span class="text-secondary">Productos activos</span><strong style="display:block;font-size:2rem;margin-top:6px">${items.length}</strong></article><article class="card"><span class="text-secondary">Saldo disponible</span><strong style="display:block;font-size:1.35rem;margin-top:6px">${productsMoney.format(Number(data.cuenta?.saldo_disponible||0))}</strong></article><article class="card"><span class="text-secondary">Solicitudes</span><strong style="display:block;font-size:2rem;margin-top:6px">${data.solicitudes.length}</strong></article>`;
  grid.innerHTML=items.length?items.map((p,i)=>`<article class="card product-card ${p.cls||""} fade-up stagger-${Math.min(i+1,6)}"><div class="product-card__icon">${p.icon}</div><span class="badge badge-success">${p.status}</span><h2 class="product-card__title">${p.title}</h2><p class="product-card__amount">${p.main}</p><p class="text-secondary">${p.meta}</p><a class="btn btn-light" style="margin-top:18px" href="${p.href}">Ver detalle →</a></article>`).join(""):`<article class="card"><h2>Sin productos activos</h2><p class="text-secondary">Puedes iniciar una solicitud de crédito desde el módulo Solicitudes.</p><a class="btn btn-primary" href="./solicitudes.html">Solicitar crédito</a></article>`;
}

document.addEventListener("DOMContentLoaded",async()=>{try{const result=await window.sgcfApi("/portal/me");renderProducts(result.data);}catch(error){if(error.status===401)window.location.href="../auth/login.html";else console.error(error);}});
