"use strict";

const entityCurrencyFormatter =
  new Intl.NumberFormat(
    "es-CO",
    {
      style: "currency",
      currency: "COP",
      maximumFractionDigits: 0
    }
  );

function formatEntityCurrency(value) {
  return entityCurrencyFormatter.format(
    value
  );
}

function getSeverityBadge(
  severity
) {
  const classes = {
    ALTA: "badge-danger",
    MEDIA: "badge-warning",
    BAJA: "badge-info"
  };

  return classes[severity]
    || "badge-primary";
}

function getOperationBadge(
  status
) {
  const classes = {
    COMPLETADA: "badge-success",
    APLICADO: "badge-success",
    EN_REVISION: "badge-warning",
    RECHAZADA: "badge-danger"
  };

  return classes[status]
    || "badge-info";
}

function renderEntityIdentity() {
  const user =
    SGCF_ENTIDAD_DEMO.usuarioInterno;

  document.getElementById(
    "entityWelcomeName"
  ).textContent =
    user.primerNombre;

  document.getElementById(
    "navbarUserName"
  ).textContent =
    user.nombre;

  document.getElementById(
    "navbarAvatar"
  ).textContent =
    user.iniciales;

  document.getElementById(
    "sidebarUserName"
  ).textContent =
    user.nombre;

  document.getElementById(
    "sidebarAvatar"
  ).textContent =
    user.iniciales;

  document.getElementById(
    "navbarUserRole"
  ).textContent =
    user.rol;

  document.getElementById(
    "sidebarUserRole"
  ).textContent =
    user.rol;
}

function renderEntityKPIs() {
  const metrics =
    SGCF_ENTIDAD_DEMO.metricas;

  document.getElementById(
    "metricClients"
  ).textContent =
    metrics.clientesActivos;

  document.getElementById(
    "metricRequests"
  ).textContent =
    metrics.solicitudesActivas;

  document.getElementById(
    "metricPortfolio"
  ).textContent =
    formatEntityCurrency(
      metrics.saldoCartera
    );

  document.getElementById(
    "metricAlerts"
  ).textContent =
    metrics.alertasPendientes;

  document.getElementById(
    "metricOperations"
  ).textContent =
    `${metrics.operacionesHoy} operaciones hoy`;

  document.getElementById(
    "metricOverdue"
  ).textContent =
    `Vencida: ${formatEntityCurrency(
      metrics.carteraVencida
    )}`;
}

function renderEntityRequests() {
  const body =
    document.getElementById(
      "requestsTableBody"
    );

  body.innerHTML =
    SGCF_ENTIDAD_DEMO.solicitudes
      .map(
        (request) => `
          <tr>

            <td>
              <strong>
                ${request.id}
              </strong>
            </td>

            <td>
              ${request.cliente}
            </td>

            <td>
              ${request.producto}
            </td>

            <td>
              ${formatEntityCurrency(
                request.monto
              )}
            </td>

            <td>
              <span class="badge badge-info">
                ${request.estado}
              </span>
            </td>

            <td>
              ${request.responsable}
            </td>

            <td>
              <button
                class="btn btn-light"
                type="button"
                data-request="${request.id}"
                style="
                  min-height: 34px;
                  padding:
                    0 12px;
                "
              >
                Ver
              </button>
            </td>

          </tr>
        `
      )
      .join("");
}

function renderEntityAlerts() {
  const container =
    document.getElementById(
      "entityAlerts"
    );

  container.innerHTML =
    SGCF_ENTIDAD_DEMO.alertas
      .map(
        (alert) => `
          <article class="entity-alert">

            <div class="entity-alert__header">

              <div>

                <p class="entity-alert__client">
                  ${alert.cliente}
                </p>

                <p class="entity-alert__type">
                  ${alert.tipo}
                </p>

              </div>

              <span
                class="
                  badge
                  ${getSeverityBadge(
                    alert.severidad
                  )}
                "
              >
                ${alert.severidad}
              </span>

            </div>

            <p class="entity-alert__description">
              ${alert.descripcion}
            </p>

          </article>
        `
      )
      .join("");
}

function renderEntityOperations() {
  const container =
    document.getElementById(
      "entityOperations"
    );

  container.innerHTML =
    SGCF_ENTIDAD_DEMO.operaciones
      .map(
        (operation) => `
          <article class="entity-operation">

            <div class="entity-operation__icon">
              $
            </div>

            <div>

              <p class="entity-operation__title">
                ${operation.cliente}
              </p>

              <p class="entity-operation__meta">
                ${operation.tipo}
                ·
                ${operation.fecha}
              </p>

              <span
                class="
                  badge
                  ${getOperationBadge(
                    operation.estado
                  )}
                "
                style="
                  margin-top: 5px;
                "
              >
                ${operation.estado}
              </span>

            </div>

            <p class="entity-operation__amount">
              ${formatEntityCurrency(
                operation.monto
              )}
            </p>

          </article>
        `
      )
      .join("");
}

function setupDashboardNavigation() {
  document.getElementById(
    "requestsTableBody"
  ).addEventListener(
    "click",
    (event) => {
      const button =
        event.target.closest(
          "[data-request]"
        );

      if (!button) {
        return;
      }

      sessionStorage.setItem(
        "sgcf-entity-request-id",
        button.dataset.request
      );

      window.location.href =
        "./solicitud-detalle.html";
    }
  );

  document.getElementById(
    "viewAlertsButton"
  ).addEventListener(
    "click",
    () => {
      window.location.href =
        "./seguridad.html";
    }
  );

  document.getElementById(
    "viewClientsButton"
  ).addEventListener(
    "click",
    () => {
      window.location.href =
        "./clientes.html";
    }
  );
}

document.addEventListener(
  "DOMContentLoaded",
  () => {
    renderEntityIdentity();
    renderEntityKPIs();
    renderEntityRequests();
    renderEntityAlerts();
    renderEntityOperations();

    setupDashboardNavigation();
  }
);