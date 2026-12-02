"use strict";

const operationsState = {
  filtro: "todas",
  busqueda: "",
  operacionActiva: null
};

const operationsCurrencyFormatter =
  new Intl.NumberFormat(
    "es-CO",
    {
      style: "currency",
      currency: "COP",
      maximumFractionDigits: 0
    }
  );

function formatOperationCurrency(value) {
  return operationsCurrencyFormatter.format(
    value
  );
}

function renderOperationsIdentity() {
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

function getOperationStatusClass(status) {
  const classes = {
    COMPLETADA: "badge-success",
    APLICADO: "badge-success",
    EN_REVISION: "badge-warning",
    RECHAZADA: "badge-danger",
    PENDIENTE: "badge-info"
  };

  return classes[status]
    || "badge-info";
}

function getOperationTypeLabel(type) {
  const labels = {
    TRANSFERENCIA: "Transferencia",
    PAGO_CREDITO: "Pago crédito",
    DEPOSITO: "Depósito",
    DESEMBOLSO: "Desembolso"
  };

  return labels[type]
    || type;
}

function getOperationCategory(operation) {
  if (
    operation.estado === "EN_REVISION"
  ) {
    return "revision";
  }

  if (
    operation.estado === "RECHAZADA"
  ) {
    return "rechazadas";
  }

  if (
    operation.tipo === "TRANSFERENCIA"
  ) {
    return "transferencias";
  }

  if (
    operation.tipo === "PAGO_CREDITO"
  ) {
    return "pagos";
  }

  if (
    operation.tipo === "DESEMBOLSO"
  ) {
    return "desembolsos";
  }

  if (
    operation.tipo === "DEPOSITO"
  ) {
    return "depositos";
  }

  return "otras";
}

function getFilteredOperations() {
  const search =
    operationsState.busqueda
      .toLowerCase()
      .trim();

  return SGCF_OPERACIONES_DEMO.filter(
    (operation) => {
      const matchesSearch =
        !search
        || operation.id
          .toLowerCase()
          .includes(search)
        || operation.cliente
          .toLowerCase()
          .includes(search)
        || operation.referencia
          .toLowerCase()
          .includes(search)
        || operation.descripcion
          .toLowerCase()
          .includes(search);

      const category =
        getOperationCategory(
          operation
        );

      const matchesFilter =
        operationsState.filtro
          === "todas"
        || operationsState.filtro
          === category;

      return (
        matchesSearch
        && matchesFilter
      );
    }
  );
}

function renderOperationsSummary() {
  const operations =
    SGCF_OPERACIONES_DEMO;

  const totalAmount =
    operations.reduce(
      (sum, operation) =>
        sum + operation.monto,
      0
    );

  const reviewCount =
    operations.filter(
      (operation) =>
        operation.estado
        === "EN_REVISION"
    ).length;

  const completedCount =
    operations.filter(
      (operation) =>
        operation.estado
          === "COMPLETADA"
        || operation.estado
          === "APLICADO"
    ).length;

  const rejectedCount =
    operations.filter(
      (operation) =>
        operation.estado
        === "RECHAZADA"
    ).length;

  document.getElementById(
    "operationsTotal"
  ).textContent =
    operations.length;

  document.getElementById(
    "operationsAmount"
  ).textContent =
    formatOperationCurrency(
      totalAmount
    );

  document.getElementById(
    "operationsReview"
  ).textContent =
    reviewCount;

  document.getElementById(
    "operationsCompleted"
  ).textContent =
    completedCount;

  document.getElementById(
    "operationsRejected"
  ).textContent =
    `${rejectedCount} rechazadas`;
}

function renderOperationsTable() {
  const body =
    document.getElementById(
      "operationsTableBody"
    );

  const operations =
    getFilteredOperations();

  document.getElementById(
    "operationsResultCount"
  ).textContent =
    `${operations.length} operaciones`;

  if (!operations.length) {
    body.innerHTML = `
      <tr>
        <td colspan="8">

          <div class="operations-empty">

            <h3>
              No se encontraron operaciones
            </h3>

            <p
              class="text-secondary"
              style="margin-top: 6px;"
            >
              Ajusta los filtros o la búsqueda.
            </p>

          </div>

        </td>
      </tr>
    `;

    return;
  }

  body.innerHTML =
    operations
      .map(
        (operation) => {
          const client =
            SGCF_ENTIDAD_DEMO.clientes
              .find(
                (item) =>
                  item.id
                  === operation.clienteId
              );

          const initials =
            client
              ? client.iniciales
              : operation.cliente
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
                  ${operation.id}
                </strong>
              </td>

              <td>

                <div class="operation-client">

                  <div
                    class="operation-client__avatar"
                  >
                    ${initials}
                  </div>

                  <div>

                    <p
                      class="operation-client__name"
                    >
                      ${operation.cliente}
                    </p>

                    <p
                      class="operation-client__id"
                    >
                      ${operation.clienteId}
                    </p>

                  </div>

                </div>

              </td>

              <td>
                ${getOperationTypeLabel(
                  operation.tipo
                )}
              </td>

              <td>
                <strong>
                  ${formatOperationCurrency(
                    operation.monto
                  )}
                </strong>
              </td>

              <td>
                <span
                  class="
                    badge
                    ${getOperationStatusClass(
                      operation.estado
                    )}
                  "
                >
                  ${operation.estado}
                </span>
              </td>

              <td>
                ${operation.fecha}
              </td>

              <td>
                ${operation.hora}
              </td>

              <td>

                <button
                  class="btn btn-light"
                  type="button"
                  data-operation-id="${operation.id}"
                  style="
                    min-height: 34px;
                    padding: 0 12px;
                  "
                >
                  Ver detalle
                </button>

              </td>

            </tr>
          `;
        }
      )
      .join("");
}

function setupOperationsSearch() {
  const input =
    document.getElementById(
      "operationsSearchInput"
    );

  input.addEventListener(
    "input",
    () => {
      operationsState.busqueda =
        input.value;

      renderOperationsTable();
    }
  );
}

function setupOperationsFilters() {
  const buttons =
    document.querySelectorAll(
      "[data-operation-filter]"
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

          operationsState.filtro =
            button.dataset.operationFilter;

          renderOperationsTable();
        }
      );
    }
  );
}

function getOperationById(id) {
  return SGCF_OPERACIONES_DEMO.find(
    (operation) =>
      operation.id === id
  ) || null;
}

function openOperationDetail(operation) {
  operationsState.operacionActiva =
    operation;

  const detail =
    document.getElementById(
      "operationDetail"
    );

  const overlay =
    document.getElementById(
      "operationDetailOverlay"
    );

  document.getElementById(
    "operationDetailId"
  ).textContent =
    operation.id;

  document.getElementById(
    "operationDetailTitle"
  ).textContent =
    getOperationTypeLabel(
      operation.tipo
    );

  document.getElementById(
    "operationDetailAmount"
  ).textContent =
    formatOperationCurrency(
      operation.monto
    );

  const status =
    document.getElementById(
      "operationDetailStatus"
    );

  status.textContent =
    operation.estado;

  status.className =
    `badge ${getOperationStatusClass(
      operation.estado
    )}`;

  document.getElementById(
    "operationDetailData"
  ).innerHTML = `
    <div class="operation-detail__row">

      <span class="operation-detail__label">
        Cliente
      </span>

      <strong class="operation-detail__value">
        ${operation.cliente}
      </strong>

    </div>

    <div class="operation-detail__row">

      <span class="operation-detail__label">
        Referencia
      </span>

      <strong class="operation-detail__value">
        ${operation.referencia}
      </strong>

    </div>

    <div class="operation-detail__row">

      <span class="operation-detail__label">
        Fecha
      </span>

      <strong class="operation-detail__value">
        ${operation.fecha}
        ·
        ${operation.hora}
      </strong>

    </div>

    <div class="operation-detail__row">

      <span class="operation-detail__label">
        Cuenta origen
      </span>

      <strong class="operation-detail__value">
        ${operation.cuentaOrigen}
      </strong>

    </div>

    <div class="operation-detail__row">

      <span class="operation-detail__label">
        Cuenta destino
      </span>

      <strong class="operation-detail__value">
        ${operation.cuentaDestino}
      </strong>

    </div>

    <div class="operation-detail__row">

      <span class="operation-detail__label">
        Destinatario
      </span>

      <strong class="operation-detail__value">
        ${operation.destinatario}
      </strong>

    </div>

    <div class="operation-detail__row">

      <span class="operation-detail__label">
        Canal
      </span>

      <strong class="operation-detail__value">
        ${operation.canal}
      </strong>

    </div>
  `;

  document.getElementById(
    "operationDetailNote"
  ).textContent =
    operation.observacion;

  const securityButton =
    document.getElementById(
      "operationSecurityButton"
    );

  securityButton.style.display =
    operation.estado === "EN_REVISION"
      ? "inline-flex"
      : "none";

  detail.classList.add(
    "is-visible"
  );

  overlay.classList.add(
    "is-visible"
  );
}

function closeOperationDetail() {
  document.getElementById(
    "operationDetail"
  ).classList.remove(
    "is-visible"
  );

  document.getElementById(
    "operationDetailOverlay"
  ).classList.remove(
    "is-visible"
  );

  operationsState.operacionActiva =
    null;
}

function setupOperationDetails() {
  document.getElementById(
    "operationsTableBody"
  ).addEventListener(
    "click",
    (event) => {
      const button =
        event.target.closest(
          "[data-operation-id]"
        );

      if (!button) {
        return;
      }

      const operation =
        getOperationById(
          button.dataset.operationId
        );

      if (operation) {
        openOperationDetail(
          operation
        );
      }
    }
  );

  document.getElementById(
    "closeOperationDetail"
  ).addEventListener(
    "click",
    closeOperationDetail
  );

  document.getElementById(
    "operationDetailOverlay"
  ).addEventListener(
    "click",
    closeOperationDetail
  );
}

function setupOperationNavigation() {
  document.getElementById(
    "operationClientButton"
  ).addEventListener(
    "click",
    () => {
      const operation =
        operationsState.operacionActiva;

      if (!operation) {
        return;
      }

      sessionStorage.setItem(
        "sgcf-entity-client-id",
        operation.clienteId
      );

      window.location.href =
        "./cliente-detalle.html";
    }
  );

  document.getElementById(
    "operationSecurityButton"
  ).addEventListener(
    "click",
    () => {
      const operation =
        operationsState.operacionActiva;

      if (!operation) {
        return;
      }

      sessionStorage.setItem(
        "sgcf-security-operation-id",
        operation.id
      );

      sessionStorage.setItem(
        "sgcf-entity-client-id",
        operation.clienteId
      );

      window.location.href =
        "./seguridad.html";
    }
  );
}

document.addEventListener(
  "DOMContentLoaded",
  () => {
    renderOperationsIdentity();
    renderOperationsSummary();
    renderOperationsTable();

    setupOperationsSearch();
    setupOperationsFilters();
    setupOperationDetails();
    setupOperationNavigation();
  }
);