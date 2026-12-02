"use strict";

const clientDetailState = {
  clienteId: "CLI-001"
};

const detailCurrencyFormatter =
  new Intl.NumberFormat(
    "es-CO",
    {
      style: "currency",
      currency: "COP",
      maximumFractionDigits: 0
    }
  );

function formatDetailCurrency(value) {
  return detailCurrencyFormatter.format(
    value
  );
}

function loadDetailClient() {
  const savedClientId =
    sessionStorage.getItem(
      "sgcf-entity-client-id"
    );

  if (savedClientId) {
    clientDetailState.clienteId =
      savedClientId;
  }
}

function getDetailEntityClient() {
  return SGCF_ENTIDAD_DEMO.clientes
    .find(
      (cliente) =>
        cliente.id
        === clientDetailState.clienteId
    );
}

function renderInternalIdentity() {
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

function getRiskBadgeClass(risk) {
  const classes = {
    BAJO: "badge-success",
    MEDIO: "badge-warning",
    ALTO: "badge-danger"
  };

  return classes[risk]
    || "badge-info";
}

function renderClientHeader(cliente) {
  document.getElementById(
    "clientDetailAvatar"
  ).textContent =
    cliente.iniciales;

  document.getElementById(
    "clientDetailId"
  ).textContent =
    cliente.id;

  document.getElementById(
    "clientDetailName"
  ).textContent =
    cliente.nombre;

  document.getElementById(
    "clientDetailMeta"
  ).textContent =
    `${cliente.segmento} · ${cliente.ciudad}`;

  document.getElementById(
    "clientDetailStatus"
  ).textContent =
    cliente.estado;

  const riskBadge =
    document.getElementById(
      "clientDetailRisk"
    );

  riskBadge.textContent =
    `Riesgo ${cliente.nivelRiesgo}`;

  riskBadge.className =
    `badge ${getRiskBadgeClass(
      cliente.nivelRiesgo
    )}`;
}

function renderClientKPIs(cliente) {
  document.getElementById(
    "clientMetricProducts"
  ).textContent =
    cliente.productos;

  document.getElementById(
    "clientMetricBalance"
  ).textContent =
    formatDetailCurrency(
      cliente.saldoTotal
    );

  document.getElementById(
    "clientMetricDebt"
  ).textContent =
    formatDetailCurrency(
      cliente.deudaTotal
    );

  document.getElementById(
    "clientMetricAlerts"
  ).textContent =
    cliente.alertas;
}

function renderGeneralData(cliente) {
  document.getElementById(
    "generalData"
  ).innerHTML = `
    <div class="client-detail-row">
      <span class="client-detail-row__label">
        Documento
      </span>

      <strong class="client-detail-row__value">
        ${cliente.documento}
      </strong>
    </div>

    <div class="client-detail-row">
      <span class="client-detail-row__label">
        Correo
      </span>

      <strong class="client-detail-row__value">
        ${cliente.correo}
      </strong>
    </div>

    <div class="client-detail-row">
      <span class="client-detail-row__label">
        Teléfono
      </span>

      <strong class="client-detail-row__value">
        ${cliente.telefono}
      </strong>
    </div>

    <div class="client-detail-row">
      <span class="client-detail-row__label">
        Ciudad
      </span>

      <strong class="client-detail-row__value">
        ${cliente.ciudad}
      </strong>
    </div>

    <div class="client-detail-row">
      <span class="client-detail-row__label">
        Registro
      </span>

      <strong class="client-detail-row__value">
        ${cliente.fechaRegistro}
      </strong>
    </div>

    <div class="client-detail-row">
      <span class="client-detail-row__label">
        Segmento
      </span>

      <strong class="client-detail-row__value">
        ${cliente.segmento}
      </strong>
    </div>
  `;
}

function getPortalClient(cliente) {
  if (
    typeof SGCF_CLIENTES_DEMO === "undefined"
  ) {
    return null;
  }

  return SGCF_CLIENTES_DEMO[
    cliente.key
  ] || null;
}

function renderProducts(cliente) {
  const container =
    document.getElementById(
      "clientProducts"
    );

  const portalClient =
    getPortalClient(cliente);

  if (
    !portalClient
    || !portalClient.productos.length
  ) {
    container.innerHTML = `
      <div class="client-detail-empty">
        El cliente no tiene productos activos.
      </div>
    `;

    return;
  }

  container.innerHTML =
    portalClient.productos
      .map(
        (producto) => `
          <article class="client-product-item">

            <div>

              <p class="client-item__title">
                ${producto.nombre}
              </p>

              <p class="client-item__meta">
                ${producto.id}
              </p>

            </div>

            <span class="badge badge-success">
              ${producto.estado}
            </span>

          </article>
        `
      )
      .join("");
}

function renderRequests(cliente) {
  const container =
    document.getElementById(
      "clientRequests"
    );

  const requests =
    SGCF_ENTIDAD_DEMO.solicitudes
      .filter(
        (request) =>
          request.clienteId
          === cliente.id
      );

  if (!requests.length) {
    container.innerHTML = `
      <div class="client-detail-empty">
        No hay solicitudes activas asociadas.
      </div>
    `;

    return;
  }

  container.innerHTML =
    requests
      .map(
        (request) => `
          <article class="client-request-item">

            <div>

              <p class="client-item__title">
                ${request.id}
                ·
                ${request.producto}
              </p>

              <p class="client-item__meta">
                ${formatDetailCurrency(
                  request.monto
                )}
                ·
                ${request.fecha}
              </p>

            </div>

            <span class="badge badge-info">
              ${request.estado}
            </span>

          </article>
        `
      )
      .join("");
}

function renderPortfolio(cliente) {
  const container =
    document.getElementById(
      "clientPortfolio"
    );

  const credits =
    SGCF_ENTIDAD_DEMO.cartera
      .filter(
        (credit) =>
          credit.clienteId
          === cliente.id
      );

  if (!credits.length) {
    container.innerHTML = `
      <div class="client-detail-empty">
        El cliente no tiene créditos activos.
      </div>
    `;

    return;
  }

  container.innerHTML =
    credits
      .map(
        (credit) => `
          <article class="client-request-item">

            <div>

              <p class="client-item__title">
                ${credit.credito}
              </p>

              <p class="client-item__meta">
                Saldo:
                ${formatDetailCurrency(
                  credit.saldo
                )}
                ·
                Cuota:
                ${formatDetailCurrency(
                  credit.cuota
                )}
              </p>

            </div>

            <span
              class="
                badge
                ${
                  credit.estado === "AL_DIA"
                    ? "badge-success"
                    : "badge-danger"
                }
              "
            >
              ${credit.estado}
            </span>

          </article>
        `
      )
      .join("");
}

function renderOperations(cliente) {
  const container =
    document.getElementById(
      "clientOperations"
    );

  const operations =
    SGCF_ENTIDAD_DEMO.operaciones
      .filter(
        (operation) =>
          operation.clienteId
          === cliente.id
      );

  if (!operations.length) {
    container.innerHTML = `
      <div class="client-detail-empty">
        No hay operaciones recientes.
      </div>
    `;

    return;
  }

  container.innerHTML =
    operations
      .map(
        (operation) => `
          <article class="client-operation-item">

            <div>

              <p class="client-item__title">
                ${operation.tipo}
              </p>

              <p class="client-item__meta">
                ${operation.id}
                ·
                ${operation.fecha}
              </p>

            </div>

            <div style="text-align: right;">

              <strong>
                ${formatDetailCurrency(
                  operation.monto
                )}
              </strong>

              <div style="margin-top: 5px;">

                <span
                  class="
                    badge
                    ${
                      operation.estado
                        === "EN_REVISION"
                        ? "badge-warning"
                        : "badge-success"
                    }
                  "
                >
                  ${operation.estado}
                </span>

              </div>

            </div>

          </article>
        `
      )
      .join("");
}

function renderAlerts(cliente) {
  const container =
    document.getElementById(
      "clientAlerts"
    );

  const alerts =
    SGCF_ENTIDAD_DEMO.alertas
      .filter(
        (alert) =>
          alert.clienteId
          === cliente.id
      );

  if (!alerts.length) {
    container.innerHTML = `
      <div class="client-detail-empty">
        No hay alertas activas para este cliente.
      </div>
    `;

    return;
  }

  container.innerHTML =
    alerts
      .map(
        (alert) => `
          <article
            class="
              client-alert-item
              ${
                alert.severidad === "MEDIA"
                  ? "client-alert-item--medium"
                  : ""
              }
            "
          >

            <div>

              <p class="client-item__title">
                ${alert.tipo}
              </p>

              <p class="client-item__meta">
                ${alert.descripcion}
              </p>

            </div>

            <span
              class="
                badge
                ${getRiskBadgeClass(
                  alert.severidad
                )}
              "
            >
              ${alert.severidad}
            </span>

          </article>
        `
      )
      .join("");
}

function renderDocuments(cliente) {
  const container =
    document.getElementById(
      "clientDocuments"
    );

  const documents =
    SGCF_ENTIDAD_DEMO
      .documentosClientes[
        cliente.id
      ] || [];

  if (!documents.length) {
    container.innerHTML = `
      <div class="client-detail-empty">
        No hay documentos registrados.
      </div>
    `;

    return;
  }

  container.innerHTML =
    documents
      .map(
        (document) => `
          <article class="client-document-item">

            <div>

              <p class="client-item__title">
                ${document.nombre}
              </p>

              <p class="client-item__meta">
                ${document.tipo}
              </p>

            </div>

            <span class="badge badge-success">
              ${document.estado}
            </span>

          </article>
        `
      )
      .join("");
}

function setupClientTabs() {
  const buttons =
    document.querySelectorAll(
      "[data-client-tab]"
    );

  const panels =
    document.querySelectorAll(
      "[data-client-panel]"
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

          panels.forEach(
            (panel) =>
              panel.classList.remove(
                "is-active"
              )
          );

          button.classList.add(
            "is-active"
          );

          document.querySelector(
            `[data-client-panel="${button.dataset.clientTab}"]`
          ).classList.add(
            "is-active"
          );
        }
      );
    }
  );
}

function renderClientDetail() {
  const cliente =
    getDetailEntityClient();

  if (!cliente) {
    document.getElementById(
      "clientDetailContent"
    ).innerHTML = `
      <section class="card client-detail-empty">
        Cliente no encontrado.
      </section>
    `;

    return;
  }

  renderClientHeader(cliente);
  renderClientKPIs(cliente);
  renderGeneralData(cliente);
  renderProducts(cliente);
  renderRequests(cliente);
  renderPortfolio(cliente);
  renderOperations(cliente);
  renderAlerts(cliente);
  renderDocuments(cliente);
}

document.addEventListener(
  "DOMContentLoaded",
  () => {
    loadDetailClient();
    renderInternalIdentity();
    renderClientDetail();
    setupClientTabs();
  }
);