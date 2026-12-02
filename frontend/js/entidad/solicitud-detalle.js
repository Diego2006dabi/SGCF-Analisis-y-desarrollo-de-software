"use strict";

const entityRequestDetailState = {
  solicitudId: "SOL-0001"
};

const entityRequestDetailCurrencyFormatter =
  new Intl.NumberFormat(
    "es-CO",
    {
      style: "currency",
      currency: "COP",
      maximumFractionDigits: 0
    }
  );

function formatEntityRequestDetailCurrency(
  value
) {
  return entityRequestDetailCurrencyFormatter
    .format(value);
}

function loadEntityRequestDetailState() {
  const savedRequest =
    sessionStorage.getItem(
      "sgcf-entity-request-id"
    );

  if (savedRequest) {
    entityRequestDetailState.solicitudId =
      savedRequest;
  }
}

function getEntityRequestDetail() {
  return SGCF_ENTIDAD_DEMO.solicitudes
    .find(
      (request) =>
        request.id
        === entityRequestDetailState.solicitudId
    );
}

function getEntityRequestClient(request) {
  return SGCF_ENTIDAD_DEMO.clientes
    .find(
      (cliente) =>
        cliente.id
        === request.clienteId
    );
}

function renderEntityDetailIdentity() {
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

function getRequestStage(status) {
  const normalized =
    status.toLowerCase();

  if (
    normalized.includes("documentación")
  ) {
    return 2;
  }

  if (
    normalized.includes("evaluación")
  ) {
    return 4;
  }

  if (
    normalized.includes("decisión")
  ) {
    return 5;
  }

  if (
    normalized.includes("formalización")
  ) {
    return 6;
  }

  return 1;
}

function renderEntityRequestHeader(
  request,
  cliente
) {
  document.getElementById(
    "entityRequestId"
  ).textContent =
    request.id;

  document.getElementById(
    "entityRequestTitle"
  ).textContent =
    request.producto;

  document.getElementById(
    "entityRequestClient"
  ).textContent =
    `${request.cliente} · ${request.clienteId}`;

  document.getElementById(
    "entityRequestAmount"
  ).textContent =
    formatEntityRequestDetailCurrency(
      request.monto
    );

  document.getElementById(
    "entityRequestStatus"
  ).textContent =
    request.estado;

  document.getElementById(
    "entityRequestRisk"
  ).textContent =
    cliente
      ? `Riesgo ${cliente.nivelRiesgo}`
      : "Riesgo no disponible";

  document.getElementById(
    "entityRequestRisk"
  ).className =
    `badge ${
      cliente
        && cliente.nivelRiesgo === "ALTO"
        ? "badge-danger"
        : cliente
          && cliente.nivelRiesgo === "MEDIO"
          ? "badge-warning"
          : "badge-success"
    }`;
}

function renderEntityRequestKPIs(
  request,
  cliente
) {
  document.getElementById(
    "entityRequestResponsible"
  ).textContent =
    request.responsable;

  document.getElementById(
    "entityRequestDate"
  ).textContent =
    request.fecha;

  document.getElementById(
    "entityRequestClientProducts"
  ).textContent =
    cliente
      ? cliente.productos
      : "N/D";

  document.getElementById(
    "entityRequestClientAlerts"
  ).textContent =
    cliente
      ? cliente.alertas
      : "N/D";
}

function renderEntityRequestGeneralData(
  request,
  cliente
) {
  document.getElementById(
    "entityRequestGeneralData"
  ).innerHTML = `
    <div class="entity-request-data__row">

      <span class="entity-request-data__label">
        Cliente
      </span>

      <strong class="entity-request-data__value">
        ${request.cliente}
      </strong>

    </div>

    <div class="entity-request-data__row">

      <span class="entity-request-data__label">
        Producto solicitado
      </span>

      <strong class="entity-request-data__value">
        ${request.producto}
      </strong>

    </div>

    <div class="entity-request-data__row">

      <span class="entity-request-data__label">
        Monto solicitado
      </span>

      <strong class="entity-request-data__value">
        ${formatEntityRequestDetailCurrency(
          request.monto
        )}
      </strong>

    </div>

    <div class="entity-request-data__row">

      <span class="entity-request-data__label">
        Estado actual
      </span>

      <strong class="entity-request-data__value">
        ${request.estado}
      </strong>

    </div>

    <div class="entity-request-data__row">

      <span class="entity-request-data__label">
        Responsable
      </span>

      <strong class="entity-request-data__value">
        ${request.responsable}
      </strong>

    </div>

    <div class="entity-request-data__row">

      <span class="entity-request-data__label">
        Segmento
      </span>

      <strong class="entity-request-data__value">
        ${
          cliente
            ? cliente.segmento
            : "No disponible"
        }
      </strong>

    </div>
  `;
}

function renderEntityRequestClientData(
  cliente
) {
  const container =
    document.getElementById(
      "entityRequestClientData"
    );

  if (!cliente) {
    container.innerHTML = `
      <div class="entity-request-note">
        No hay información ampliada
        del cliente para esta solicitud demo.
      </div>
    `;

    return;
  }

  container.innerHTML = `
    <div class="entity-request-data__row">

      <span class="entity-request-data__label">
        Documento
      </span>

      <strong class="entity-request-data__value">
        ${cliente.documento}
      </strong>

    </div>

    <div class="entity-request-data__row">

      <span class="entity-request-data__label">
        Correo
      </span>

      <strong class="entity-request-data__value">
        ${cliente.correo}
      </strong>

    </div>

    <div class="entity-request-data__row">

      <span class="entity-request-data__label">
        Teléfono
      </span>

      <strong class="entity-request-data__value">
        ${cliente.telefono}
      </strong>

    </div>

    <div class="entity-request-data__row">

      <span class="entity-request-data__label">
        Ciudad
      </span>

      <strong class="entity-request-data__value">
        ${cliente.ciudad}
      </strong>

    </div>

    <div class="entity-request-data__row">

      <span class="entity-request-data__label">
        Riesgo interno
      </span>

      <strong class="entity-request-data__value">
        ${cliente.nivelRiesgo}
      </strong>

    </div>
  `;
}

function renderEntityRequestDocuments(
  request
) {
  const container =
    document.getElementById(
      "entityRequestDocuments"
    );

  const documents =
    SGCF_ENTIDAD_DEMO
      .documentosClientes[
        request.clienteId
      ] || [];

  if (!documents.length) {
    container.innerHTML = `
      <div class="entity-request-note">
        No hay documentos asociados
        disponibles en los datos demo.
      </div>
    `;

    return;
  }

  container.innerHTML =
    documents
      .map(
        (document) => `
          <article class="entity-request-document">

            <div>

              <p class="entity-request-document__name">
                ${document.nombre}
              </p>

              <p class="entity-request-document__meta">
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

function renderEntityRequestProcess(
  request
) {
  const currentStage =
    getRequestStage(
      request.estado
    );

  const stages = [
    {
      number: 1,
      title: "Solicitud creada",
      description:
        "Registro inicial de la solicitud."
    },
    {
      number: 2,
      title: "Documentación",
      description:
        "Validación documental del expediente."
    },
    {
      number: 3,
      title: "Preevaluación",
      description:
        "Validaciones iniciales del crédito."
    },
    {
      number: 4,
      title: "Evaluación",
      description:
        "Análisis financiero y de riesgo."
    },
    {
      number: 5,
      title: "Decisión",
      description:
        "Aprobación, rechazo o condicionamiento."
    },
    {
      number: 6,
      title: "Formalización",
      description:
        "Generación y firma de documentos."
    },
    {
      number: 7,
      title: "Desembolso",
      description:
        "Activación y entrega del crédito."
    }
  ];

  document.getElementById(
    "entityRequestProcess"
  ).innerHTML =
    stages
      .map(
        (stage) => {
          const isComplete =
            stage.number < currentStage;

          const isCurrent =
            stage.number === currentStage;

          return `
            <div
              class="
                entity-request-stage
                ${
                  isComplete
                    ? "is-complete"
                    : ""
                }
                ${
                  isCurrent
                    ? "is-current"
                    : ""
                }
              "
            >

              <div class="entity-request-stage__dot">
                ${
                  isComplete
                    ? "✓"
                    : stage.number
                }
              </div>

              <div>

                <h3 class="entity-request-stage__title">
                  ${stage.title}
                </h3>

                <p class="entity-request-stage__description">
                  ${stage.description}
                </p>

              </div>

            </div>
          `;
        }
      )
      .join("");
}

function setupEntityRequestActions(
  request
) {
  const clientButton =
    document.getElementById(
      "viewRequestClientButton"
    );

  const evaluationButton =
    document.getElementById(
      "goToEvaluationButton"
    );

  clientButton.addEventListener(
    "click",
    () => {
      sessionStorage.setItem(
        "sgcf-entity-client-id",
        request.clienteId
      );

      window.location.href =
        "./cliente-detalle.html";
    }
  );

  evaluationButton.addEventListener(
    "click",
    () => {
      sessionStorage.setItem(
        "sgcf-entity-request-id",
        request.id
      );

      window.location.href =
        "./evaluacion.html";
    }
  );
}

function renderEntityRequestDetail() {
  const request =
    getEntityRequestDetail();

  if (!request) {
    document.getElementById(
      "entityRequestDetailContent"
    ).innerHTML = `
      <section class="card">
        <h2>
          Solicitud no encontrada
        </h2>

        <p
          class="text-secondary"
          style="margin-top: 8px;"
        >
          No existe información demo para
          la solicitud seleccionada.
        </p>

        <a
          href="./solicitudes.html"
          class="btn btn-primary"
          style="margin-top: 20px;"
        >
          Volver a solicitudes
        </a>
      </section>
    `;

    return;
  }

  const cliente =
    getEntityRequestClient(
      request
    );

  renderEntityRequestHeader(
    request,
    cliente
  );

  renderEntityRequestKPIs(
    request,
    cliente
  );

  renderEntityRequestGeneralData(
    request,
    cliente
  );

  renderEntityRequestClientData(
    cliente
  );

  renderEntityRequestDocuments(
    request
  );

  renderEntityRequestProcess(
    request
  );

  setupEntityRequestActions(
    request
  );
}

document.addEventListener(
  "DOMContentLoaded",
  () => {
    loadEntityRequestDetailState();
    renderEntityDetailIdentity();
    renderEntityRequestDetail();
  }
);