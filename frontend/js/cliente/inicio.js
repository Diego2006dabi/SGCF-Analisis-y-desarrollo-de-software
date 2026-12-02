"use strict";

const dashboardState = {
  clienteActivo: "miguel"
};

const currencyFormatter =
  new Intl.NumberFormat(
    "es-CO",
    {
      style: "currency",
      currency: "COP",
      maximumFractionDigits: 0
    }
  );

function formatCurrency(value) {
  return currencyFormatter.format(value);
}

function getClienteActivo() {
  return SGCF_CLIENTES_DEMO[
    dashboardState.clienteActivo
  ];
}

function renderIdentity(cliente) {
  const welcomeName =
    document.getElementById(
      "welcomeName"
    );

  const navbarName =
    document.getElementById(
      "navbarUserName"
    );

  const navbarAvatar =
    document.getElementById(
      "navbarAvatar"
    );

  const sidebarName =
    document.getElementById(
      "sidebarUserName"
    );

  const sidebarAvatar =
    document.getElementById(
      "sidebarAvatar"
    );

  welcomeName.textContent =
    cliente.primerNombre;

  navbarName.textContent =
    cliente.nombre;

  navbarAvatar.textContent =
    cliente.iniciales;

  sidebarName.textContent =
    cliente.nombre;

  sidebarAvatar.textContent =
    cliente.iniciales;
}

function createSummaryCard({
  className = "",
  label,
  value,
  footerLeft = "",
  footerRight = ""
}) {
  return `
    <article
      class="card summary-card ${className} fade-up"
    >
      <p class="summary-card__label">
        ${label}
      </p>

      <h2 class="summary-card__value">
        ${value}
      </h2>

      <div class="summary-card__footer">
        <span>
          ${footerLeft}
        </span>

        <span>
          ${footerRight}
        </span>
      </div>
    </article>
  `;
}

function renderSummary(cliente) {
  const container =
    document.getElementById(
      "summaryGrid"
    );

  const cards = [];

  if (cliente.cuenta.existe) {
    cards.push(
      createSummaryCard({
        className: "card-primary",
        label: "Saldo disponible",
        value: formatCurrency(
          cliente.cuenta.saldoDisponible
        ),
        footerLeft:
          `Cuenta •••• ${cliente.cuenta.numero}`,
        footerRight:
          "Ver cuenta →"
      })
    );
  }

  cards.push(
    createSummaryCard({
      className: "card-success",
      label: "Productos activos",
      value: String(
        cliente.productos.length
      ),
      footerLeft:
        cliente.productos.length
          ? cliente.productos
              .map(
                (producto) =>
                  producto.tipo
              )
              .join(" · ")
          : "Sin productos activos",
      footerRight:
        cliente.productos.length
          ? "Ver productos →"
          : ""
    })
  );

  if (cliente.proximoPago.existe) {
    cards.push(
      createSummaryCard({
        label: "Próximo pago",
        value: formatCurrency(
          cliente.proximoPago.valor
        ),
        footerLeft:
          cliente.proximoPago.fecha,
        footerRight:
          "Ver préstamo →"
      })
    );
  }

  if (
    cliente.solicitudActiva
    && cards.length < 3
  ) {
    cards.push(
      createSummaryCard({
        label: "Solicitud activa",
        value: formatCurrency(
          cliente.solicitudActiva.monto
        ),
        footerLeft:
          cliente.solicitudActiva.estado,
        footerRight:
          "Ver solicitud →"
      })
    );
  }

  container.innerHTML =
    cards.join("");
}

function renderActiveRequest(cliente) {
  const section =
    document.getElementById(
      "activeRequestSection"
    );

  if (!cliente.solicitudActiva) {
    section.classList.add("hidden");
    section.innerHTML = "";

    return;
  }

  const solicitud =
    cliente.solicitudActiva;

  section.classList.remove("hidden");

  section.innerHTML = `
    <article
      class="active-request fade-up"
    >
      <div class="active-request__top">

        <div>
          <span class="badge badge-primary">
            Solicitud en proceso
          </span>

          <h2
            style="
              margin-top: 14px;
              font-size: 1.2rem;
            "
          >
            ${solicitud.producto}
          </h2>

          <p class="active-request__amount">
            ${formatCurrency(
              solicitud.monto
            )}
          </p>
        </div>

        <span class="badge badge-info">
          ${solicitud.estado}
        </span>

      </div>

      <div class="active-request__progress">

        <div class="active-request__progress-track">

          <div
            class="active-request__progress-bar"
            style="
              width:
              ${solicitud.progreso}%;
            "
          ></div>

        </div>

        <div
          class="active-request__progress-info"
        >
          <span>
            Progreso de la solicitud
          </span>

          <strong>
            ${solicitud.progreso}%
          </strong>
        </div>

      </div>

      <button
        class="btn btn-primary"
        type="button"
        style="margin-top: 22px;"
      >
        Ver solicitud
      </button>
    </article>
  `;
}

const quickActionDefinitions = {
  transferir: {
    icon: "⇄",
    title: "Transferir",
    description:
      "Envía dinero a otra cuenta.",
    modifier: ""
  },

  movimientos: {
    icon: "◫",
    title: "Movimientos",
    description:
      "Consulta tu actividad financiera.",
    modifier: "quick-action--green"
  },

  solicitarCredito: {
    icon: "+",
    title: "Solicitar crédito",
    description:
      "Inicia una nueva solicitud.",
    modifier: "quick-action--dark"
  },

  pagarCredito: {
    icon: "$",
    title: "Pagar crédito",
    description:
      "Gestiona tu próxima cuota.",
    modifier: "quick-action--warning"
  },

  documentos: {
    icon: "□",
    title: "Documentos",
    description:
      "Consulta tus archivos financieros.",
    modifier: ""
  }
};

function renderQuickActions(cliente) {
  const container =
    document.getElementById(
      "quickActionsGrid"
    );

  const actionKeys =
    Object.keys(cliente.acciones)
      .filter(
        (key) =>
          cliente.acciones[key]
          && quickActionDefinitions[key]
      );

  container.innerHTML =
    actionKeys
      .map(
        (key, index) => {
          const action =
            quickActionDefinitions[key];

          return `
            <button
              class="
                card
                quick-action
                ${action.modifier}
                hover-lift
                fade-up
                stagger-${Math.min(
                  index + 1,
                  6
                )}
              "
              type="button"
              data-action="${key}"
            >
              <span
                class="quick-action__icon"
              >
                ${action.icon}
              </span>

              <h3>
                ${action.title}
              </h3>

              <p>
                ${action.description}
              </p>
            </button>
          `;
        }
      )
      .join("");
}

function renderMovements(cliente) {
  const container =
    document.getElementById(
      "movementsList"
    );

  if (!cliente.movimientos.length) {
    container.innerHTML = `
      <div class="dashboard-empty">

        <div
          class="dashboard-empty__icon"
        >
          ◫
        </div>

        <h3>
          Sin movimientos recientes
        </h3>

        <p>
          Cuando realices operaciones,
          aparecerán aquí.
        </p>

      </div>
    `;

    return;
  }

  container.innerHTML =
    cliente.movimientos
      .slice(0, 5)
      .map(
        (movimiento) => {
          const isIncome =
            movimiento.tipo
            === "entrada";

          const sign =
            isIncome
              ? "+"
              : "-";

          return `
            <div
              class="
                movement-item
                ${
                  isIncome
                    ? "movement-item--income"
                    : ""
                }
              "
            >

              <div
                class="movement-item__icon"
              >
                ${
                  isIncome
                    ? "↓"
                    : "↑"
                }
              </div>

              <div>

                <p
                  class="movement-item__name"
                >
                  ${movimiento.descripcion}
                </p>

                <p
                  class="movement-item__meta"
                >
                  ${movimiento.fecha}
                  ·
                  ${movimiento.estado}
                </p>

              </div>

              <div
                class="
                  movement-item__amount
                  ${
                    isIncome
                      ? "movement-item__amount--income"
                      : ""
                  }
                "
              >
                ${sign}${formatCurrency(
                  movimiento.monto
                )}
              </div>

            </div>
          `;
        }
      )
      .join("");
}

function renderNotifications(cliente) {
  const container =
    document.getElementById(
      "notificationList"
    );

  if (!cliente.notificaciones.length) {
    container.innerHTML = `
      <div class="dashboard-empty">

        <div
          class="dashboard-empty__icon"
        >
          ◌
        </div>

        <h3>
          Todo al día
        </h3>

        <p>
          No tienes notificaciones
          pendientes.
        </p>

      </div>
    `;

    return;
  }

  container.innerHTML =
    cliente.notificaciones
      .slice(0, 4)
      .map(
        (notificacion) => `
          <article
            class="
              notification-item
              notification-item--${notificacion.tipo}
            "
          >

            <div
              class="notification-item__header"
            >

              <span
                class="notification-item__dot"
              ></span>

              <h3
                class="notification-item__title"
              >
                ${notificacion.titulo}
              </h3>

            </div>

            <p
              class="notification-item__description"
            >
              ${notificacion.descripcion}
            </p>

          </article>
        `
      )
      .join("");
}

function renderDashboard() {
  const cliente =
    getClienteActivo();

  renderIdentity(cliente);
  renderSummary(cliente);
  renderActiveRequest(cliente);
  renderQuickActions(cliente);
  renderMovements(cliente);
  renderNotifications(cliente);
}

function handleClientSelector() {
  const selector =
    document.getElementById(
      "demoClientSelector"
    );

  selector.addEventListener(
    "change",
    (event) => {
      dashboardState.clienteActivo =
        event.target.value;

      sessionStorage.setItem(
        "sgcf-demo-client",
        dashboardState.clienteActivo
      );

      renderDashboard();
    }
  );
}

function loadDemoClient() {
  const savedClient =
    sessionStorage.getItem(
      "sgcf-demo-client"
    );

  if (
    savedClient
    && SGCF_CLIENTES_DEMO[savedClient]
  ) {
    dashboardState.clienteActivo =
      savedClient;
  }

  const selector =
    document.getElementById(
      "demoClientSelector"
    );

  selector.value =
    dashboardState.clienteActivo;
}

function handleQuickActions() {
  const container =
    document.getElementById(
      "quickActionsGrid"
    );

  container.addEventListener(
    "click",
    (event) => {
      const button =
        event.target.closest(
          "[data-action]"
        );

      if (!button) {
        return;
      }

      const action =
        button.dataset.action;

      const routes = {
        transferir:
          "./transferencias.html",

        movimientos:
          "./cuenta.html",

        solicitarCredito:
          "./solicitudes.html",

        pagarCredito:
          "./prestamo.html",

        documentos:
          "./documentos.html"
      };

      if (routes[action]) {
        window.location.href =
          routes[action];
      }
    }
  );
}

document.addEventListener(
  "DOMContentLoaded",
  () => {
    loadDemoClient();
    renderDashboard();
    handleClientSelector();
    handleQuickActions();
  }
);