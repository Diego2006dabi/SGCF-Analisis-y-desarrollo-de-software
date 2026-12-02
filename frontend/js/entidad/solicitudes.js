"use strict";

const entityRequestsState = {
  filtro: "todas",
  busqueda: ""
};

const entityRequestsCurrencyFormatter =
  new Intl.NumberFormat(
    "es-CO",
    {
      style: "currency",
      currency: "COP",
      maximumFractionDigits: 0
    }
  );

function formatEntityRequestCurrency(value) {
  return entityRequestsCurrencyFormatter.format(
    value
  );
}

function renderEntityRequestIdentity() {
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

function getStatusBadgeClass(status) {
  const normalized =
    status.toLowerCase();

  if (
    normalized.includes("evaluación")
  ) {
    return "badge-info";
  }

  if (
    normalized.includes("documentación")
  ) {
    return "badge-warning";
  }

  if (
    normalized.includes("decisión")
  ) {
    return "badge-primary";
  }

  if (
    normalized.includes("formalización")
  ) {
    return "badge-success";
  }

  return "badge-info";
}

function getEntityRequestCategory(status) {
  const normalized =
    status.toLowerCase();

  if (
    normalized.includes("documentación")
  ) {
    return "documentacion";
  }

  if (
    normalized.includes("evaluación")
  ) {
    return "evaluacion";
  }

  if (
    normalized.includes("decisión")
  ) {
    return "decision";
  }

  if (
    normalized.includes("formalización")
  ) {
    return "formalizacion";
  }

  return "otras";
}

function getFilteredRequests() {
  const search =
    entityRequestsState.busqueda
      .toLowerCase()
      .trim();

  return SGCF_ENTIDAD_DEMO.solicitudes
    .filter(
      (request) => {
        const matchesSearch =
          !search
          || request.id
            .toLowerCase()
            .includes(search)
          || request.cliente
            .toLowerCase()
            .includes(search)
          || request.producto
            .toLowerCase()
            .includes(search)
          || request.responsable
            .toLowerCase()
            .includes(search);

        const category =
          getEntityRequestCategory(
            request.estado
          );

        const matchesFilter =
          entityRequestsState.filtro
            === "todas"
          || entityRequestsState.filtro
            === category;

        return (
          matchesSearch
          && matchesFilter
        );
      }
    );
}

function renderRequestsSummary() {
  const requests =
    SGCF_ENTIDAD_DEMO.solicitudes;

  const evaluationCount =
    requests.filter(
      (request) =>
        getEntityRequestCategory(
          request.estado
        ) === "evaluacion"
    ).length;

  const decisionCount =
    requests.filter(
      (request) =>
        getEntityRequestCategory(
          request.estado
        ) === "decision"
    ).length;

  const formalizationCount =
    requests.filter(
      (request) =>
        getEntityRequestCategory(
          request.estado
        ) === "formalizacion"
    ).length;

  document.getElementById(
    "requestsTotal"
  ).textContent =
    requests.length;

  document.getElementById(
    "requestsEvaluation"
  ).textContent =
    evaluationCount;

  document.getElementById(
    "requestsDecision"
  ).textContent =
    decisionCount;

  document.getElementById(
    "requestsFormalization"
  ).textContent =
    formalizationCount;
}

function renderRequestsTable() {
  const requests =
    getFilteredRequests();

  const body =
    document.getElementById(
      "entityRequestsTableBody"
    );

  document.getElementById(
    "entityRequestsResultCount"
  ).textContent =
    `${requests.length} solicitudes`;

  if (!requests.length) {
    body.innerHTML = `
      <tr>
        <td colspan="8">
          <div class="entity-requests-empty">
            No se encontraron solicitudes
            con los criterios seleccionados.
          </div>
        </td>
      </tr>
    `;

    return;
  }

  body.innerHTML =
    requests
      .map(
        (request) => {
          const client =
            SGCF_ENTIDAD_DEMO.clientes
              .find(
                (item) =>
                  item.id
                  === request.clienteId
              );

          const initials =
            client
              ? client.iniciales
              : request.cliente
                .split(" ")
                .slice(0, 2)
                .map(
                  (word) =>
                    word.charAt(0)
                )
                .join("");

          return `
            <tr>

              <td>
                <strong>
                  ${request.id}
                </strong>
              </td>

              <td>
                <div class="request-client-cell">

                  <div
                    class="request-client-cell__avatar"
                  >
                    ${initials}
                  </div>

                  <div>

                    <p
                      class="request-client-cell__name"
                    >
                      ${request.cliente}
                    </p>

                    <p
                      class="request-client-cell__id"
                    >
                      ${request.clienteId}
                    </p>

                  </div>

                </div>
              </td>

              <td>
                ${request.producto}
              </td>

              <td>
                ${formatEntityRequestCurrency(
                  request.monto
                )}
              </td>

              <td>
                <span
                  class="
                    badge
                    ${getStatusBadgeClass(
                      request.estado
                    )}
                  "
                >
                  ${request.estado}
                </span>
              </td>

              <td>
                ${request.responsable}
              </td>

              <td>
                ${request.fecha}
              </td>

              <td>
                <button
                  class="btn btn-light"
                  type="button"
                  data-request-id="${request.id}"
                  style="
                    min-height: 34px;
                    padding: 0 12px;
                  "
                >
                  Abrir
                </button>
              </td>

            </tr>
          `;
        }
      )
      .join("");
}

function setupEntityRequestSearch() {
  const input =
    document.getElementById(
      "entityRequestsSearchInput"
    );

  input.addEventListener(
    "input",
    () => {
      entityRequestsState.busqueda =
        input.value;

      renderRequestsTable();
    }
  );
}

function setupEntityRequestFilters() {
  const buttons =
    document.querySelectorAll(
      "[data-request-filter]"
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

          entityRequestsState.filtro =
            button.dataset.requestFilter;

          renderRequestsTable();
        }
      );
    }
  );
}

function setupEntityRequestNavigation() {
  document.getElementById(
    "entityRequestsTableBody"
  ).addEventListener(
    "click",
    (event) => {
      const button =
        event.target.closest(
          "[data-request-id]"
        );

      if (!button) {
        return;
      }

      sessionStorage.setItem(
        "sgcf-entity-request-id",
        button.dataset.requestId
      );

      window.location.href =
        "./solicitud-detalle.html";
    }
  );
}

document.addEventListener(
  "DOMContentLoaded",
  () => {
    renderEntityRequestIdentity();
    renderRequestsSummary();
    renderRequestsTable();

    setupEntityRequestSearch();
    setupEntityRequestFilters();
    setupEntityRequestNavigation();
  }
);