"use strict";

const notificationsState = {
  clienteActivo: "miguel"
};

function loadNotificationsClient() {
  const savedClient =
    sessionStorage.getItem(
      "sgcf-demo-client"
    );

  if (
    savedClient
    && SGCF_CLIENTES_DEMO[savedClient]
  ) {
    notificationsState.clienteActivo =
      savedClient;
  }
}

function getNotificationsClient() {
  return SGCF_CLIENTES_DEMO[
    notificationsState.clienteActivo
  ];
}

function renderNotificationsIdentity(cliente) {
  document.getElementById(
    "navbarUserName"
  ).textContent =
    cliente.nombre;

  document.getElementById(
    "navbarAvatar"
  ).textContent =
    cliente.iniciales;

  document.getElementById(
    "sidebarUserName"
  ).textContent =
    cliente.nombre;

  document.getElementById(
    "sidebarAvatar"
  ).textContent =
    cliente.iniciales;
}

function getNotificationIcon(tipo) {
  const icons = {
    success: "✓",
    warning: "!",
    info: "i"
  };

  return icons[tipo] || "•";
}

function renderNotifications() {
  const cliente =
    getNotificationsClient();

  const container =
    document.getElementById(
      "notificationsList"
    );

  if (!cliente.notificaciones.length) {
    container.innerHTML = `
      <article class="card dashboard-empty">
        <div class="dashboard-empty__icon">
          ◌
        </div>

        <h2>
          Todo está al día
        </h2>

        <p>
          No tienes notificaciones pendientes.
        </p>
      </article>
    `;

    return;
  }

  container.innerHTML =
    cliente.notificaciones
      .map(
        (notificacion, index) => `
          <article
            class="
              notification-card
              notification-card--${notificacion.tipo}
              fade-up
              stagger-${Math.min(index + 1, 6)}
            "
          >
            <div class="notification-card__icon">
              ${getNotificationIcon(
                notificacion.tipo
              )}
            </div>

            <div>

              <h2 class="notification-card__title">
                ${notificacion.titulo}
              </h2>

              <p class="notification-card__description">
                ${notificacion.descripcion}
              </p>

            </div>

            <span class="notification-card__date">
              Reciente
            </span>
          </article>
        `
      )
      .join("");
}

document.addEventListener(
  "DOMContentLoaded",
  () => {
    loadNotificationsClient();

    renderNotificationsIdentity(
      getNotificationsClient()
    );

    renderNotifications();
  }
);