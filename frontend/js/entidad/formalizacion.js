"use strict";

const formalizationState = {
  solicitudId: "SOL-0001"
};

const formalizationCurrencyFormatter =
  new Intl.NumberFormat(
    "es-CO",
    {
      style: "currency",
      currency: "COP",
      maximumFractionDigits: 0
    }
  );

function formatFormalizationCurrency(value) {
  return formalizationCurrencyFormatter.format(
    value
  );
}

function loadFormalizationState() {
  const savedRequest =
    sessionStorage.getItem(
      "sgcf-entity-request-id"
    );

  if (savedRequest) {
    formalizationState.solicitudId =
      savedRequest;
  }
}

function getFormalizationRequest() {
  return SGCF_ENTIDAD_DEMO.solicitudes
    .find(
      (request) =>
        request.id
        === formalizationState.solicitudId
    ) || null;
}

function getFormalizationDecision() {
  const base =
    SGCF_DECISIONES_DEMO[
      formalizationState.solicitudId
    ];

  if (!base) {
    return null;
  }

  const saved =
    sessionStorage.getItem(
      `sgcf-decision-${formalizationState.solicitudId}`
    );

  if (!saved) {
    return base;
  }

  try {
    return {
      ...base,
      ...JSON.parse(saved)
    };
  } catch (error) {
    console.error(
      "No fue posible leer la decisión guardada.",
      error
    );

    return base;
  }
}

function getFormalizationData() {
  const base =
    SGCF_FORMALIZACION_DEMO[
      formalizationState.solicitudId
    ];

  if (!base) {
    return null;
  }

  const saved =
    sessionStorage.getItem(
      `sgcf-formalization-${formalizationState.solicitudId}`
    );

  if (!saved) {
    return base;
  }

  try {
    return {
      ...base,
      ...JSON.parse(saved)
    };
  } catch (error) {
    console.error(
      "No fue posible leer la formalización guardada.",
      error
    );

    return base;
  }
}

function renderFormalizationIdentity() {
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

function saveFormalization(
  formalization
) {
  sessionStorage.setItem(
    `sgcf-formalization-${formalization.solicitudId}`,
    JSON.stringify(
      formalization
    )
  );
}

function showFormalizationFeedback(
  type,
  message
) {
  const feedback =
    document.getElementById(
      "formalizationFeedback"
    );

  feedback.className =
    `formalization-feedback formalization-feedback--${type} is-visible`;

  feedback.textContent =
    message;
}

function renderFormalizationHero(
  request,
  formalization
) {
  document.getElementById(
    "formalizationRequestId"
  ).textContent =
    request.id;

  document.getElementById(
    "formalizationTitle"
  ).textContent =
    request.producto;

  document.getElementById(
    "formalizationClient"
  ).textContent =
    `${request.cliente} · ${request.clienteId}`;

  document.getElementById(
    "formalizationAmount"
  ).textContent =
    formatFormalizationCurrency(
      formalization.montoAutorizado
    );

  document.getElementById(
    "formalizationStatus"
  ).textContent =
    formalization.estado;
}

function renderFormalizationSummary(
  formalization
) {
  document.getElementById(
    "formalizationAmountSummary"
  ).textContent =
    formatFormalizationCurrency(
      formalization.montoAutorizado
    );

  document.getElementById(
    "formalizationTerm"
  ).textContent =
    `${formalization.plazoAutorizado} meses`;

  document.getElementById(
    "formalizationRate"
  ).textContent =
    `${formalization.tasaAnual}%`;

  document.getElementById(
    "formalizationResponsible"
  ).textContent =
    formalization.responsable;
}

function getFormalizationStage(
  formalization
) {
  if (
    formalization.desembolso.estado
    === "COMPLETADO"
  ) {
    return 4;
  }

  if (
    formalization.contrato.estado
    === "FIRMADO"
  ) {
    return 3;
  }

  if (
    formalization.contrato.estado
    === "GENERADO"
  ) {
    return 2;
  }

  return 1;
}

function renderFormalizationProcess(
  formalization
) {
  const currentStage =
    getFormalizationStage(
      formalization
    );

  const steps = [
    {
      number: 1,
      title: "Checklist",
      description:
        "Validación de requisitos para formalizar."
    },
    {
      number: 2,
      title: "Contrato",
      description:
        "Generación documental del crédito."
    },
    {
      number: 3,
      title: "Firma",
      description:
        "Confirmación de contrato firmado."
    },
    {
      number: 4,
      title: "Desembolso",
      description:
        "Creación del crédito y entrega de recursos."
    }
  ];

  document.getElementById(
    "formalizationProcess"
  ).innerHTML =
    steps
      .map(
        (step) => {
          const complete =
            step.number < currentStage
            || (
              step.number === 4
              && formalization.desembolso.estado
                === "COMPLETADO"
            );

          const current =
            step.number === currentStage
            && !(
              step.number === 4
              && formalization.desembolso.estado
                === "COMPLETADO"
            );

          return `
            <article
              class="
                formalization-step
                ${complete ? "is-complete" : ""}
                ${current ? "is-current" : ""}
              "
            >

              <div
                class="formalization-step__number"
              >
                ${complete ? "✓" : step.number}
              </div>

              <h3 class="formalization-step__title">
                ${step.title}
              </h3>

              <p class="formalization-step__description">
                ${step.description}
              </p>

            </article>
          `;
        }
      )
      .join("");
}

function renderChecklist(
  formalization
) {
  const container =
    document.getElementById(
      "formalizationChecklist"
    );

  container.innerHTML =
    formalization.checklist
      .map(
        (item) => `
          <article
            class="
              formalization-check
              ${
                item.estado === "COMPLETO"
                  ? "is-complete"
                  : ""
              }
            "
          >

            <div class="formalization-check__left">

              <div
                class="formalization-check__icon"
              >
                ${
                  item.estado === "COMPLETO"
                    ? "✓"
                    : "!"
                }
              </div>

              <div>

                <p class="formalization-check__title">
                  ${item.nombre}
                </p>

                <p class="formalization-check__meta">
                  ${
                    item.obligatorio
                      ? "Obligatorio"
                      : "Opcional"
                  }
                </p>

              </div>

            </div>

            <span
              class="
                badge
                ${
                  item.estado === "COMPLETO"
                    ? "badge-success"
                    : "badge-warning"
                }
              "
            >
              ${item.estado}
            </span>

          </article>
        `
      )
      .join("");
}

function renderContract(
  formalization
) {
  const contract =
    formalization.contrato;

  document.getElementById(
    "contractNumber"
  ).textContent =
    contract.numero;

  document.getElementById(
    "contractStatus"
  ).textContent =
    contract.estado;

  document.getElementById(
    "contractStatus"
  ).className =
    `badge ${
      contract.estado === "FIRMADO"
        ? "badge-success"
        : contract.estado === "GENERADO"
          ? "badge-info"
          : "badge-warning"
    }`;

  document.getElementById(
    "contractAmount"
  ).textContent =
    formatFormalizationCurrency(
      formalization.montoAutorizado
    );

  document.getElementById(
    "contractTerm"
  ).textContent =
    `${formalization.plazoAutorizado} meses`;

  document.getElementById(
    "contractRate"
  ).textContent =
    `${formalization.tasaAnual}%`;

  document.getElementById(
    "contractSignedDate"
  ).textContent =
    contract.fechaFirma || "Pendiente";
}

function renderDisbursement(
  formalization
) {
  const disbursement =
    formalization.desembolso;

  document.getElementById(
    "disbursementAmount"
  ).textContent =
    formatFormalizationCurrency(
      disbursement.monto
    );

  document.getElementById(
    "disbursementAccount"
  ).textContent =
    disbursement.cuentaDestino;

  document.getElementById(
    "disbursementStatus"
  ).textContent =
    disbursement.estado;

  document.getElementById(
    "disbursementReference"
  ).textContent =
    disbursement.referencia || "Pendiente";
}

function renderFormalizationHistory(
  formalization
) {
  document.getElementById(
    "formalizationHistory"
  ).innerHTML =
    formalization.historial
      .map(
        (item) => `
          <article class="formalization-history__item">

            <p class="formalization-history__title">
              ${item.evento}
            </p>

            <p class="formalization-history__meta">
              ${item.fecha}
              ·
              ${item.responsable}
            </p>

          </article>
        `
      )
      .join("");
}

function areRequiredChecksComplete(
  formalization
) {
  return formalization.checklist
    .filter(
      (item) =>
        item.obligatorio
    )
    .every(
      (item) =>
        item.estado === "COMPLETO"
    );
}

function generateContract(
  formalization
) {
  if (
    formalization.contrato.estado
    !== "BORRADOR"
  ) {
    showFormalizationFeedback(
      "error",
      "El contrato ya fue generado."
    );

    return;
  }

  formalization.contrato.estado =
    "GENERADO";

  formalization.contrato.fechaGeneracion =
    "01 oct 2026";

  formalization.estado =
    "CONTRATO_GENERADO";

  formalization.historial.push({
    fecha: "01 oct 2026",
    evento: "Contrato generado",
    responsable:
      formalization.responsable
  });

  saveFormalization(
    formalization
  );

  renderAllFormalizationSections(
    formalization
  );

  showFormalizationFeedback(
    "success",
    "Contrato generado correctamente en la sesión demo."
  );
}

function signContract(
  formalization
) {
  if (
    formalization.contrato.estado
    !== "GENERADO"
  ) {
    showFormalizationFeedback(
      "error",
      "Primero debes generar el contrato."
    );

    return;
  }

  formalization.contrato.estado =
    "FIRMADO";

  formalization.contrato.fechaFirma =
    "01 oct 2026";

  formalization.estado =
    "CONTRATO_FIRMADO";

  const contractChecklist =
    formalization.checklist.find(
      (item) =>
        item.id === "CHK-004"
    );

  if (contractChecklist) {
    contractChecklist.estado =
      "COMPLETO";
  }

  formalization.historial.push({
    fecha: "01 oct 2026",
    evento: "Contrato firmado",
    responsable:
      formalization.cliente
  });

  saveFormalization(
    formalization
  );

  renderAllFormalizationSections(
    formalization
  );

  showFormalizationFeedback(
    "success",
    "Firma confirmada correctamente."
  );
}

function authorizeDisbursement(
  formalization
) {
  if (
    formalization.contrato.estado
    !== "FIRMADO"
  ) {
    showFormalizationFeedback(
      "error",
      "El contrato debe estar firmado antes de autorizar el desembolso."
    );

    return;
  }

  const authorization =
    formalization.checklist.find(
      (item) =>
        item.id === "CHK-005"
    );

  if (authorization) {
    authorization.estado =
      "COMPLETO";
  }

  formalization.estado =
    "LISTA_PARA_DESEMBOLSO";

  formalization.historial.push({
    fecha: "01 oct 2026",
    evento: "Desembolso autorizado",
    responsable:
      formalization.responsable
  });

  saveFormalization(
    formalization
  );

  renderAllFormalizationSections(
    formalization
  );

  showFormalizationFeedback(
    "success",
    "Desembolso autorizado. El crédito está listo para ser activado."
  );
}

function generateReference() {
  return `DES-${Date.now()
    .toString()
    .slice(-8)}`;
}

function executeDisbursement(
  formalization
) {
  if (
    formalization.estado
    !== "LISTA_PARA_DESEMBOLSO"
  ) {
    showFormalizationFeedback(
      "error",
      "Primero debes completar la formalización y autorizar el desembolso."
    );

    return;
  }

  if (
    !areRequiredChecksComplete(
      formalization
    )
  ) {
    showFormalizationFeedback(
      "error",
      "Existen requisitos obligatorios pendientes."
    );

    return;
  }

  formalization.desembolso.estado =
    "COMPLETADO";

  formalization.desembolso.fecha =
    "01 oct 2026";

  formalization.desembolso.cuentaDestino =
    "Cuenta SGCF •••• 7712";

  formalization.desembolso.referencia =
    generateReference();

  formalization.estado =
    "DESEMBOLSADA";

  formalization.creditoGenerado = {
    id: "CRE-002",
    producto:
      formalization.producto,
    estado: "ACTIVO",
    montoOriginal:
      formalization.montoAutorizado,
    saldoPendiente:
      formalization.montoAutorizado,
    tasa:
      formalization.tasaAnual,
    plazo:
      formalization.plazoAutorizado,
    cuotasRestantes:
      formalization.plazoAutorizado,
    proximaCuota: 0,
    proximaFecha:
      "15 nov 2026"
  };

  formalization.historial.push({
    fecha: "01 oct 2026",
    evento: "Crédito desembolsado",
    responsable:
      "Sistema SGCF"
  });

  saveFormalization(
    formalization
  );

  sessionStorage.setItem(
    "sgcf-juliana-disbursed",
    "true"
  );

  sessionStorage.setItem(
    "sgcf-juliana-disbursement",
    JSON.stringify({
      cuenta: {
        existe: true,
        id: "CTA-002",
        numero: "7712",
        tipo: "Cuenta de ahorros",
        estado: "ACTIVA",
        saldoDisponible:
          formalization.montoAutorizado,
        saldoBolsillos: 0,
        saldoTotal:
          formalization.montoAutorizado,
        fechaApertura:
          "01 oct 2026",
        bolsillos: []
      },

      prestamo:
        formalization.creditoGenerado
    })
  );

  renderAllFormalizationSections(
    formalization
  );

  renderFinalResult(
    formalization
  );

  showFormalizationFeedback(
    "success",
    "Desembolso completado correctamente."
  );
}

function renderFinalResult(
  formalization
) {
  const result =
    document.getElementById(
      "formalizationResult"
    );

  if (
    formalization.desembolso.estado
    !== "COMPLETADO"
  ) {
    result.classList.remove(
      "is-visible"
    );

    return;
  }

  result.className =
    "formalization-result is-visible";

  result.innerHTML = `
    <div class="formalization-result__icon">
      ✓
    </div>

    <h2 class="formalization-result__title">
      Crédito desembolsado
    </h2>

    <p class="formalization-result__description">
      La solicitud
      ${formalization.solicitudId}
      fue formalizada correctamente.
      Se creó el crédito
      ${formalization.creditoGenerado.id}
      y se desembolsaron
      ${formatFormalizationCurrency(
        formalization.desembolso.monto
      )}
      a la cuenta SGCF
      •••• 7712 de
      ${formalization.cliente}.
    </p>

    <div
      class="flex justify-center gap-3"
      style="
        margin-top: 22px;
        flex-wrap: wrap;
      "
    >

      <button
        id="viewFinalClientButton"
        class="btn btn-primary"
        type="button"
      >
        Ver cliente
      </button>

      <a
        href="./cartera.html"
        class="btn btn-light"
      >
        Ir a cartera
      </a>

    </div>
  `;

  document.getElementById(
    "viewFinalClientButton"
  ).addEventListener(
    "click",
    () => {
      sessionStorage.setItem(
        "sgcf-entity-client-id",
        formalization.clienteId
      );

      window.location.href =
        "./cliente-detalle.html";
    }
  );
}

function updateFormalizationButtons(
  formalization
) {
  const generateButton =
    document.getElementById(
      "generateContractButton"
    );

  const signButton =
    document.getElementById(
      "signContractButton"
    );

  const authorizeButton =
    document.getElementById(
      "authorizeDisbursementButton"
    );

  const disburseButton =
    document.getElementById(
      "executeDisbursementButton"
    );

  generateButton.disabled =
    formalization.contrato.estado
    !== "BORRADOR";

  signButton.disabled =
    formalization.contrato.estado
    !== "GENERADO";

  authorizeButton.disabled =
    formalization.contrato.estado
    !== "FIRMADO";

  disburseButton.disabled =
    formalization.estado
    !== "LISTA_PARA_DESEMBOLSO";
}

function renderAllFormalizationSections(
  formalization
) {
  renderFormalizationHero(
    getFormalizationRequest(),
    formalization
  );

  renderFormalizationSummary(
    formalization
  );

  renderFormalizationProcess(
    formalization
  );

  renderChecklist(
    formalization
  );

  renderContract(
    formalization
  );

  renderDisbursement(
    formalization
  );

  renderFormalizationHistory(
    formalization
  );

  updateFormalizationButtons(
    formalization
  );

  renderFinalResult(
    formalization
  );
}

function setupFormalizationActions(
  request,
  formalization
) {
  document.getElementById(
    "generateContractButton"
  ).addEventListener(
    "click",
    () => {
      generateContract(
        formalization
      );
    }
  );

  document.getElementById(
    "signContractButton"
  ).addEventListener(
    "click",
    () => {
      signContract(
        formalization
      );
    }
  );

  document.getElementById(
    "authorizeDisbursementButton"
  ).addEventListener(
    "click",
    () => {
      authorizeDisbursement(
        formalization
      );
    }
  );

  document.getElementById(
    "executeDisbursementButton"
  ).addEventListener(
    "click",
    () => {
      executeDisbursement(
        formalization
      );
    }
  );

  document.getElementById(
    "viewFormalizationClientButton"
  ).addEventListener(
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

  document.getElementById(
    "backToDecisionButton"
  ).addEventListener(
    "click",
    () => {
      sessionStorage.setItem(
        "sgcf-entity-request-id",
        request.id
      );

      window.location.href =
        "./decisiones.html";
    }
  );
}

function renderFormalizationPage() {
  const request =
    getFormalizationRequest();

  const decision =
    getFormalizationDecision();

  const formalization =
    getFormalizationData();

  if (
    !request
    || !decision
    || !formalization
  ) {
    document.getElementById(
      "formalizationContent"
    ).innerHTML = `
      <section class="card">

        <h2>
          Formalización no disponible
        </h2>

        <p
          class="text-secondary"
          style="margin-top: 8px;"
        >
          La solicitud seleccionada todavía
          no cuenta con información suficiente
          para esta etapa.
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

  if (
    !decision.decision
    || decision.decision === "RECHAZADA"
  ) {
    document.getElementById(
      "formalizationContent"
    ).innerHTML = `
      <section class="card">

        <h2>
          La solicitud no puede formalizarse
        </h2>

        <p
          class="text-secondary"
          style="margin-top: 8px;"
        >
          Debe existir una decisión aprobatoria
          antes de iniciar la formalización.
        </p>

        <a
          href="./decisiones.html"
          class="btn btn-primary"
          style="margin-top: 20px;"
        >
          Ir a Decisiones
        </a>

      </section>
    `;

    return;
  }

  formalization.montoAutorizado =
    decision.montoAutorizado;

  formalization.plazoAutorizado =
    decision.plazoAutorizado;

  renderAllFormalizationSections(
    formalization
  );

  setupFormalizationActions(
    request,
    formalization
  );
}

document.addEventListener(
  "DOMContentLoaded",
  () => {
    loadFormalizationState();
    renderFormalizationIdentity();
    renderFormalizationPage();
  }
);