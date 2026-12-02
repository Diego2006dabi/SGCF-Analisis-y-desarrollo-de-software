"use strict";

const documentsState = {
  clienteActivo: "miguel",
  filtroActivo: "todos"
};

const SGCF_DOCUMENTOS_DEMO = {
  miguel: [
    {
      id: "DOC-001",
      nombre: "Documento de identidad",
      tipo: "identidad",
      fecha: "12 mar 2025",
      formato: "PDF",
      estado: "Disponible"
    },
    {
      id: "DOC-002",
      nombre: "Contrato préstamo personal",
      tipo: "contratos",
      fecha: "10 mar 2025",
      formato: "PDF",
      estado: "Disponible"
    },
    {
      id: "DOC-003",
      nombre: "Plan de pagos",
      tipo: "creditos",
      fecha: "10 mar 2025",
      formato: "PDF",
      estado: "Disponible"
    },
    {
      id: "DOC-004",
      nombre: "Comprobante de desembolso",
      tipo: "creditos",
      fecha: "11 mar 2025",
      formato: "PDF",
      estado: "Disponible"
    }
  ],

  juliana: [
    {
      id: "DOC-011",
      nombre: "Documento de identidad",
      tipo: "identidad",
      fecha: "18 sep 2026",
      formato: "PDF",
      estado: "Recibido"
    },
    {
      id: "DOC-012",
      nombre: "Comprobante de ingresos",
      tipo: "solicitudes",
      fecha: "18 sep 2026",
      formato: "PDF",
      estado: "Recibido"
    },
    {
      id: "DOC-013",
      nombre: "Solicitud de crédito",
      tipo: "solicitudes",
      fecha: "18 sep 2026",
      formato: "PDF",
      estado: "Recibido"
    }
  ],

  julian: [
    {
      id: "DOC-021",
      nombre: "Documento de identidad",
      tipo: "identidad",
      fecha: "03 jun 2026",
      formato: "PDF",
      estado: "Disponible"
    }
  ],

  juanjose: [
    {
      id: "DOC-031",
      nombre: "Documento de identidad",
      tipo: "identidad",
      fecha: "22 ago 2026",
      formato: "PDF",
      estado: "Disponible"
    }
  ]
};

function loadDocumentsClient() {
  const savedClient =
    sessionStorage.getItem(
      "sgcf-demo-client"
    );

  if (
    savedClient
    && SGCF_CLIENTES_DEMO[savedClient]
  ) {
    documentsState.clienteActivo =
      savedClient;
  }
}

function getDocumentsClient() {
  return SGCF_CLIENTES_DEMO[
    documentsState.clienteActivo
  ];
}

function renderDocumentsIdentity(cliente) {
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
    "documentsUserName"
  ).textContent =
    cliente.primerNombre;
}

function renderDocuments() {
  const grid =
    document.getElementById(
      "documentsGrid"
    );

  let documents =
    SGCF_DOCUMENTOS_DEMO[
      documentsState.clienteActivo
    ] || [];

  if (
    documentsState.filtroActivo
    !== "todos"
  ) {
    documents =
      documents.filter(
        (documento) =>
          documento.tipo
          === documentsState.filtroActivo
      );
  }

  if (!documents.length) {
    grid.innerHTML = `
      <article class="card documents-empty fade-up">
        <div class="dashboard-empty__icon">
          □
        </div>

        <h2>
          No hay documentos para mostrar
        </h2>

        <p
          class="text-secondary"
          style="
            margin-top: 8px;
            max-width: 430px;
          "
        >
          Cuando existan documentos asociados
          a tus productos o solicitudes,
          aparecerán aquí.
        </p>
      </article>
    `;

    return;
  }

  grid.innerHTML =
    documents
      .map(
        (documento, index) => `
          <article
            class="
              document-card
              fade-up
              stagger-${Math.min(
                index + 1,
                6
              )}
            "
          >
            <div class="document-card__icon">
              PDF
            </div>

            <h2 class="document-card__title">
              ${documento.nombre}
            </h2>

            <p class="document-card__meta">
              ${documento.formato}
              ·
              ${documento.fecha}
              ·
              ${documento.estado}
            </p>

            <div class="document-card__footer">

              <span class="badge badge-success">
                ${documento.estado}
              </span>

              <button
                class="document-card__action"
                type="button"
                data-document-id="${documento.id}"
              >
                Ver documento →
              </button>

            </div>
          </article>
        `
      )
      .join("");
}

function setupDocumentFilters() {
  const buttons =
    document.querySelectorAll(
      "[data-document-filter]"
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

          documentsState.filtroActivo =
            button.dataset.documentFilter;

          renderDocuments();
        }
      );
    }
  );
}

function setupDocumentActions() {
  document.getElementById(
    "documentsGrid"
  ).addEventListener(
    "click",
    (event) => {
      const button =
        event.target.closest(
          "[data-document-id]"
        );

      if (!button) {
        return;
      }

      alert(
        `Vista previa del documento ${button.dataset.documentId}. La descarga real se conectará al backend.`
      );
    }
  );
}

document.addEventListener(
  "DOMContentLoaded",
  () => {
    loadDocumentsClient();

    renderDocumentsIdentity(
      getDocumentsClient()
    );

    renderDocuments();

    setupDocumentFilters();
    setupDocumentActions();
  }
)