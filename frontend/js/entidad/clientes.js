"use strict";

const clientsState = {
  filtro: "todos",
  busqueda: ""
};

const clientsCurrencyFormatter =
  new Intl.NumberFormat(
    "es-CO",
    {
      style: "currency",
      currency: "COP",
      maximumFractionDigits: 0
    }
  );

function formatClientsCurrency(value) {
  return clientsCurrencyFormatter.format(
    value
  );
}

function renderClientsIdentity() {
  const user =
    SGCF_ENTIDAD_DEMO.usuarioInterno;

  document.getElementById(
    "navbarUserName"
  ).textContent =
    user.nombre;

  document.getElementById(
    "navbarAvatar"
  ).textContent =
    user.iniciales;

  document.getElementById(
    "navbarUserRole"
  ).textContent =
    user.rol;

  document.getElementById(
    "sidebarUserName"
  ).textContent =
    user.nombre;

  document.getElementById(
    "sidebarAvatar"
  ).textContent =
    user.iniciales;

  document.getElementById(
    "sidebarUserRole"
  ).textContent =
    user.rol;
}

function getRiskClass(risk) {
  const classes = {
    BAJO: "client-risk--low",
    MEDIO: "client-risk--medium",
    ALTO: "client-risk--high"
  };

  return classes[risk]
    || "client-risk--medium";
}

function getFilteredClients() {
  const search =
    clientsState.busqueda
      .toLowerCase()
      .trim();

  return SGCF_ENTIDAD_DEMO.clientes
    .filter(
      (cliente) => {
        const matchesSearch =
          !search
          || cliente.nombre
            .toLowerCase()
            .includes(search)
          || cliente.id
            .toLowerCase()
            .includes(search)
          || cliente.documento
            .toLowerCase()
            .includes(search);

        let matchesFilter = true;

        if (
          clientsState.filtro
          === "con-alertas"
        ) {
          matchesFilter =
            cliente.alertas > 0;
        }

        if (
          clientsState.filtro
          === "con-solicitud"
        ) {
          matchesFilter =
            cliente.solicitudesActivas > 0;
        }

        if (
          clientsState.filtro
          === "con-credito"
        ) {
          matchesFilter =
            cliente.deudaTotal > 0;
        }

        return (
          matchesSearch
          && matchesFilter
        );
      }
    );
}

function renderClientsTable() {
  const body =
    document.getElementById(
      "clientsTableBody"
    );

  const clients =
    getFilteredClients();

  document.getElementById(
    "clientsResultCount"
  ).textContent =
    `${clients.length} clientes`;

  if (!clients.length) {
    body.innerHTML = `
      <tr>
        <td colspan="9">
          <div class="clients-empty">
            No se encontraron clientes
            con los criterios seleccionados.
          </div>
        </td>
      </tr>
    `;

    return;
  }

  body.innerHTML =
    clients
      .map(
        (cliente) => `
          <tr>

            <td>
              <div class="client-cell">

                <div class="client-cell__avatar">
                  ${cliente.iniciales}
                </div>

                <div>

                  <p class="client-cell__name">
                    ${cliente.nombre}
                  </p>

                  <p class="client-cell__id">
                    ${cliente.id}
                  </p>

                </div>

              </div>
            </td>

            <td>
              ${cliente.segmento}
            </td>

            <td>
              ${cliente.ciudad}
            </td>

            <td>
              ${cliente.productos}
            </td>

            <td>
              ${formatClientsCurrency(
                cliente.saldoTotal
              )}
            </td>

            <td>
              ${formatClientsCurrency(
                cliente.deudaTotal
              )}
            </td>

            <td>
              <span
                class="
                  client-risk
                  ${getRiskClass(
                    cliente.nivelRiesgo
                  )}
                "
              >
                ${cliente.nivelRiesgo}
              </span>
            </td>

            <td>
              ${
                cliente.alertas > 0
                  ? `
                    <span class="badge badge-danger">
                      ${cliente.alertas}
                    </span>
                  `
                  : `
                    <span class="badge badge-success">
                      0
                    </span>
                  `
              }
            </td>

            <td>
              <button
                class="btn btn-light"
                type="button"
                data-client-id="${cliente.id}"
                style="
                  min-height: 34px;
                  padding: 0 12px;
                "
              >
                Ver 360°
              </button>
            </td>

          </tr>
        `
      )
      .join("");
}

function setupClientsSearch() {
  const input =
    document.getElementById(
      "clientsSearchInput"
    );

  input.addEventListener(
    "input",
    () => {
      clientsState.busqueda =
        input.value;

      renderClientsTable();
    }
  );
}

function setupClientsFilters() {
  const buttons =
    document.querySelectorAll(
      "[data-client-filter]"
    );

  buttons.forEach(
    (button) => {
      button.addEventListener(
        "click",
        () => {
          buttons.forEach(
            (item) =>
              item.classList.remove(
                "is-active"
              )
          );

          button.classList.add(
            "is-active"
          );

          clientsState.filtro =
            button.dataset.clientFilter;

          renderClientsTable();
        }
      );
    }
  );
}

function setupClientNavigation() {
  document.getElementById(
    "clientsTableBody"
  ).addEventListener(
    "click",
    (event) => {
      const button =
        event.target.closest(
          "[data-client-id]"
        );

      if (!button) {
        return;
      }

      sessionStorage.setItem(
        "sgcf-entity-client-id",
        button.dataset.clientId
      );

      window.location.href =
        "./cliente-detalle.html";
    }
  );
}

document.addEventListener(
  "DOMContentLoaded",
  () => {
    renderClientsIdentity();
    renderClientsTable();

    setupClientsSearch();
    setupClientsFilters();
    setupClientNavigation();
  }
);