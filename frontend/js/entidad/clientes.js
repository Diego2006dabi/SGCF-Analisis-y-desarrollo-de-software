"use strict";

let clients = [];

function renderClients() {
  const { money } = window.sgcfFormat;
  const term = document.getElementById("clientSearch").value.trim().toLowerCase();
  const filtered = clients.filter((client) =>
    `${client.nombres} ${client.apellidos} ${client.numero_documento} ${client.correo}`.toLowerCase().includes(term)
  );

  document.getElementById("clientsCount").textContent = `${filtered.length} clientes`;
  document.getElementById("clientsTable").innerHTML = filtered.length
    ? filtered.map((client) => `<tr>
        <td><strong>${client.nombres} ${client.apellidos}</strong><br><small>${client.correo}</small></td>
        <td>${client.tipo_documento} ${client.numero_documento}</td>
        <td>${client.numero_cuenta ? `•••• ${String(client.numero_cuenta).slice(-4)}` : "—"}</td>
        <td>${money(client.saldo_disponible)}</td>
        <td>${client.solicitudes}</td><td>${client.creditos}</td>
        <td><button class="btn btn--light" data-client="${client.id_cliente}">Ver detalle</button></td>
      </tr>`).join("")
    : `<tr><td colspan="7">No se encontraron clientes.</td></tr>`;

  document.querySelectorAll("[data-client]").forEach((button) => {
    button.addEventListener("click", () => {
      sessionStorage.setItem("sgcf-entity-client-id", button.dataset.client);
      window.location.href = "./cliente-detalle.html";
    });
  });
}

document.addEventListener("DOMContentLoaded", async () => {
  try {
    const result = await window.sgcfApi("/admin/clients");
    clients = result.data || [];
    renderClients();
    document.getElementById("clientSearch").addEventListener("input", renderClients);
  } catch (error) {
    console.error(error);
  }
});
