"use strict";

const securityState = {
  filtro: "todas",
  busqueda: "",
  alertaId: null
};

const securityCurrencyFormatter =
  new Intl.NumberFormat(
    "es-CO",
    {
      style: "currency",
      currency: "COP",
      maximumFractionDigits: 0
    }
  );

function formatSecurityCurrency(value) {
  return securityCurrencyFormatter.format(
    value
  );
}

function renderSecurityIdentity() {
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

function getSecuritySeverityClass(
  severity
) {
  const classes = {
    ALTA: "badge-danger",
    MEDIA: "badge-warning",
    BAJA: "badge-info"
  };

  return classes[severity]
    || "badge-info";
}

function getFilteredAlerts() {
  const search =
    securityState.busqueda
      .toLowerCase()
      .trim();

  return SGCF_SEGURIDAD_DEMO.filter(
    (alert) => {
      const matchesSearch =
        !search
        || alert.id
          .toLowerCase()
          .includes(search)
        || alert.cliente
          .toLowerCase()
          .includes(search)
        || alert.titulo
          .toLowerCase()
          .includes(search)
        || (
          alert.operacionId
          && alert.operacionId
            .toLowerCase()
            .includes(search)
        );

      let matchesFilter = true;

      if (
        securityState.filtro
        === "alta"
      ) {
        matchesFilter =
          alert.severidad === "ALTA";
      }

      if (
        securityState.filtro
        === "media"
      ) {
        matchesFilter =
          alert.severidad === "MEDIA";
      }

      if (
        securityState.filtro
        === "baja"
      ) {
        matchesFilter =
          alert.severidad === "BAJA";
      }

      if (
        securityState.filtro
        === "pendientes"
      ) {
        matchesFilter =
          alert.estado === "PENDIENTE";
      }

      if (
        securityState.filtro
        === "resueltas"
      ) {
        matchesFilter =
          alert.estado === "RESUELTA";
      }

      return (
        matchesSearch
        && matchesFilter
      );
    }
  );
}

function renderSecuritySummary() {
  const alerts =
    SGCF_SEGURIDAD_DEMO;

  const high =
    alerts.filter(
      (alert) =>
        alert.severidad === "ALTA"
    ).length;

  const pending =
    alerts.filter(
      (alert) =>
        alert.estado === "PENDIENTE"
    ).length;

  const resolved =
    alerts.filter(
      (alert) =>
        alert.estado === "RESUELTA"
    ).length;

  document.getElementById(
    "securityTotal"
  ).textContent =
    alerts.length;

  document.getElementById(
    "securityHigh"
  ).textContent =
    high;

  document.getElementById(
    "securityPending"
  ).textContent =
    pending;

  document.getElementById(
    "securityResolved"
  ).textContent =
    resolved;
}

function renderSecurityAlerts() {
  const container =
    document.getElementById(
      "securityAlerts"
    );

  const alerts =
    getFilteredAlerts();

  document.getElementById(
    "securityResultCount"
  ).textContent =
    `${alerts.length} alertas`;

  if (!alerts.length) {
    container.innerHTML = `
      <article class="card">

        <h3>
          No se encontraron alertas
        </h3>

        <p
          class="text-secondary"
          style="margin-top: 6px;"
        >
          Ajusta los filtros o la búsqueda.
        </p>

      </article>
    `;

    return;
  }

  container.innerHTML =
    alerts
      .map(
        (alert) => `
          <article class="security-alert">

            <div class="security-alert__header">

              <div>

                <p class="security-alert__id">
                  ${alert.id}
                </p>

                <h2 class="security-alert__title">
                  ${alert.titulo}
                </h2>

                <p class="security-alert__client">
                  ${alert.cliente}
                </p>

              </div>

              <span
                class="
                  badge
                  ${getSecuritySeverityClass(
                    alert.severidad
                  )}
                "
              >
                ${alert.severidad}
              </span>

            </div>

            <p class="security-alert__description">
              ${alert.descripcion}
            </p>

            <div class="security-alert__footer">

              <span class="security-alert__date">
                ${alert.fecha}
                ·
                ${alert.hora}
              </span>

              <button
                class="btn btn-light"
                type="button"
                data-security-alert="${alert.id}"
                style="
                  min-height: 34px;
                  padding: 0 12px;
                "
              >
                Revisar
              </button>

            </div>

          </article>
        `
      )
      .join("");
}

function setupSecuritySearch() {
  const input =
    document.getElementById(
      "securitySearchInput"
    );

  input.addEventListener(
    "input",
    () => {
      securityState.busqueda =
        input.value;

      renderSecurityAlerts();
    }
  );
}

function setupSecurityFilters() {
  const buttons =
    document.querySelectorAll(
      "[data-security-filter]"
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

          securityState.filtro =
            button.dataset.securityFilter;

          renderSecurityAlerts();
        }
      );
    }
  );
}

function setupSecurityNavigation() {
  document.getElementById(
    "securityAlerts"
  ).addEventListener(
    "click",
    (event) => {
      const button =
        event.target.closest(
          "[data-security-alert]"
        );

      if (!button) {
        return;
      }

      sessionStorage.setItem(
        "sgcf-security-alert-id",
        button.dataset.securityAlert
      );

      window.location.href =
        "./alerta-detalle.html";
    }
  );
}

document.addEventListener(
  "DOMContentLoaded",
  () => {
    renderSecurityIdentity();
    renderSecuritySummary();
    renderSecurityAlerts();

    setupSecuritySearch();
    setupSecurityFilters();
    setupSecurityNavigation();
  }
);