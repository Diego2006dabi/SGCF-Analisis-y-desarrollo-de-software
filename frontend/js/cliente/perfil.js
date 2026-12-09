"use strict";

document.addEventListener("DOMContentLoaded", async () => {
  const { money, date, badgeClass, statusLabel } = window.sgcfFormat;
  const data = (await window.sgcfApi("/client/profile")).data;
  const c = data.client;
  const l = data.license;
  document.getElementById("profileData").innerHTML = window.sgcfUI.infoRows([
    ["Nombre", `${c.nombres} ${c.apellidos}`], ["Documento", `${c.tipo_documento} ${c.numero_documento}`],
    ["Correo", c.correo], ["Teléfono", c.telefono], ["Dirección", c.direccion],
    ["Actividad económica", c.actividad_economica], ["Ingresos", money(c.ingresos_mensuales)], ["Egresos", money(c.egresos_mensuales)]
  ]);
  document.getElementById("licenseData").innerHTML = l
    ? window.sgcfUI.infoRows([
        ["Licencia", l.codigo_licencia], ["Tipo", l.tipo_licencia],
        ["Estado", `<span class="badge ${badgeClass(l.estado_licencia)}">${statusLabel(l.estado_licencia)}</span>`],
        ["Inicio", date(l.fecha_inicio)], ["Vencimiento", date(l.fecha_vencimiento)]
      ])
    : window.sgcfUI.empty("Sin licencia registrada.");
});
