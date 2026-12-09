"use strict";

document.addEventListener("DOMContentLoaded", async () => {
  const rows = (await window.sgcfApi("/admin/operations")).data;
  document.getElementById("operationsList").innerHTML = rows.length
    ? rows.map(window.sgcfUI.operationRow).join("")
    : window.sgcfUI.empty("No hay operaciones registradas.");
});
