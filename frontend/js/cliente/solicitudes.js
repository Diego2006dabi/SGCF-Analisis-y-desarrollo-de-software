"use strict";

const requestsState = {
  clienteActivo: "miguel",
  filtroActivo: "todas"
};

const requestsCurrencyFormatter =
  new Intl.NumberFormat(
    "es-CO",
    {
      style: "currency",
      currency: "COP",
      maximumFractionDigits: 0
    }
  );

function formatRequestCurrency(value) {
  return requestsCurrencyFormatter.format(value);
}

function loadRequestsClient() {
  const savedClient =
    sessionStorage.getItem(
      "sgcf-demo-client"
    );

  if (
    savedClient
    && SGCF_CLIENTES_DEMO[savedClient]
  ) {
    requestsState.clienteActivo =
      savedClient;
  }
}

function getRequestsClient() {
  return SGCF_CLIENTES_DEMO[
    requestsState.clienteActivo
  ];
}

function renderRequestsIdentity(cliente) {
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

  document.getElementById(
    "requestsUserName"
  ).textContent =
    cliente.primerNombre;
}

function getClientRequests(cliente) {
  const requests = [];

  if (cliente.solicitudActiva) {
    requests.push({
      ...cliente.solicitudActiva,
      fecha: "18 sep 2026",
      categoria: "activas"
    });
  }

  if (
    cliente.id === "CLI-001"
  ) {
    requests.push({
      id: "SOL-0008",
      producto: "Crédito personal",
      monto: 15000000,
      estado: "Aprobada",
      progreso: 100,
      fecha: "10 mar 2025",
      categoria: "finalizadas"
    });
  }

  return requests;
}

function getStatusBadgeClass(status) {
  const normalized =
    status.toLowerCase();

  if (
    normalized.includes("aprob")
  ) {
    return "badge-success";
  }

  if (
    normalized.includes("rechaz")
  ) {
    return "badge-danger";
  }

  if (
    normalized.includes("evalu")
  ) {
    return "badge-info";
  }

  return "badge-warning";
}

function renderRequests() {
  const cliente =
    getRequestsClient();

  const grid =
    document.getElementById(
      "requestsGrid"
    );

  let requests =
    getClientRequests(cliente);

  if (
    requestsState.filtroActivo
    !== "todas"
  ) {
    requests =
      requests.filter(
        (request) =>
          request.categoria
          === requestsState.filtroActivo
      );
  }

  if (!requests.length) {
    grid.innerHTML = `
      <article
        class="card requests-empty fade-up"
      >
        <div class="requests-empty__icon">
          ◉
        </div>

        <h2>
          No hay solicitudes para mostrar
        </h2>

        <p>
          Puedes iniciar una nueva solicitud
          de crédito cuando lo necesites.
        </p>

        <button
          id="emptyNewRequestButton"
          class="btn btn-primary"
          type="button"
          style="margin-top: 22px;"
        >
          + Nueva solicitud
        </button>
      </article>
    `;

    const button =
      document.getElementById(
        "emptyNewRequestButton"
      );

    if (button) {
      button.addEventListener(
        "click",
        showNewRequestForm
      );
    }

    return;
  }

  grid.innerHTML =
    requests
      .map(
        (request, index) => `
          <article
            class="
              request-card
              fade-up
              stagger-${Math.min(
                index + 1,
                6
              )}
            "
          >
            <div class="request-card__header">

              <div>
                <p class="request-card__id">
                  ${request.id}
                </p>

                <h2 class="request-card__title">
                  ${request.producto}
                </h2>
              </div>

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

            </div>

            <div class="request-card__body">

              <p class="request-card__amount">
                ${formatRequestCurrency(
                  request.monto
                )}
              </p>

              <p class="request-card__meta">
                Solicitud creada:
                ${request.fecha}
              </p>

              <div class="request-card__progress">

                <div class="request-card__track">

                  <div
                    class="request-card__bar"
                    style="
                      width:
                      ${request.progreso}%;
                    "
                  ></div>

                </div>

                <p
                  class="request-card__meta"
                  style="margin-top: 8px;"
                >
                  ${request.progreso}%
                  del proceso completado
                </p>

              </div>

            </div>

            <div class="request-card__footer">

              <span class="text-sm text-secondary">
                ${request.estado}
              </span>

              <button
                class="request-card__action"
                type="button"
                data-request-id="${request.id}"
              >
                Ver detalle →
              </button>

            </div>

          </article>
        `
      )
      .join("");
}

function setupFilters() {
  const filters =
    document.querySelectorAll(
      "[data-request-filter]"
    );

  filters.forEach(
    (filter) => {
      filter.addEventListener(
        "click",
        () => {
          filters.forEach(
            (item) =>
              item.classList.remove(
                "is-active"
              )
          );

          filter.classList.add(
            "is-active"
          );

          requestsState.filtroActivo =
            filter.dataset.requestFilter;

          renderRequests();
        }
      );
    }
  );
}

function showNewRequestForm() {
  document
    .getElementById(
      "newRequestSection"
    )
    .classList.remove("hidden");

  document
    .getElementById(
      "newRequestSection"
    )
    .scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
}

function hideNewRequestForm() {
  document
    .getElementById(
      "newRequestSection"
    )
    .classList.add("hidden");
}

function setupNewRequestButtons() {
  document
    .getElementById(
      "newRequestButton"
    )
    .addEventListener(
      "click",
      showNewRequestForm
    );

  document
    .getElementById(
      "cancelRequestButton"
    )
    .addEventListener(
      "click",
      hideNewRequestForm
    );
}

function setupRequestForm() {
  const form =
    document.getElementById(
      "newRequestForm"
    );

  const feedback =
    document.getElementById(
      "requestFeedback"
    );

  form.addEventListener(
    "submit",
    (event) => {
      event.preventDefault();

      const product =
        document
          .getElementById(
            "requestProduct"
          )
          .value;

      const amount =
        Number(
          document
            .getElementById(
              "requestAmount"
            )
            .value
        );

      const term =
        Number(
          document
            .getElementById(
              "requestTerm"
            )
            .value
        );

      if (
        !product
        || !amount
        || amount <= 0
        || !term
      ) {
        feedback.className =
          "request-feedback request-feedback--error is-visible";

        feedback.textContent =
          "Completa correctamente los campos obligatorios.";

        return;
      }

      feedback.className =
        "request-feedback request-feedback--success is-visible";

      feedback.textContent =
        "Solicitud preparada correctamente. La creación real se conectará al backend del SGCF.";

      form.reset();
    }
  );
}

function setupRequestDetailNavigation() {
  const grid =
    document.getElementById(
      "requestsGrid"
    );

  grid.addEventListener(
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
        "sgcf-request-id",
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
    loadRequestsClient();

    const cliente =
      getRequestsClient();

    renderRequestsIdentity(cliente);
    renderRequests();

    setupFilters();
    setupNewRequestButtons();
    setupRequestForm();
    setupRequestDetailNavigation();
  }
);