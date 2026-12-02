"use strict";

const decisionState = {
  solicitudId: "SOL-0001",
  decisionSeleccionada: ""
};

const decisionCurrencyFormatter =
  new Intl.NumberFormat(
    "es-CO",
    {
      style: "currency",
      currency: "COP",
      maximumFractionDigits: 0
    }
  );

function formatDecisionCurrency(value) {
  return decisionCurrencyFormatter.format(
    value
  );
}

function loadDecisionState() {
  const savedRequest =
    sessionStorage.getItem(
      "sgcf-entity-request-id"
    );

  if (savedRequest) {
    decisionState.solicitudId =
      savedRequest;
  }
}

function getDecisionRequest() {
  return SGCF_ENTIDAD_DEMO.solicitudes
    .find(
      (request) =>
        request.id
        === decisionState.solicitudId
    ) || null;
}

function getDecisionData() {
  return SGCF_DECISIONES_DEMO[
    decisionState.solicitudId
  ] || null;
}

function getDecisionEvaluation() {
  return SGCF_EVALUACIONES_DEMO[
    decisionState.solicitudId
  ] || null;
}

function renderDecisionIdentity() {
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

function renderDecisionHero(
  request,
  decision
) {
  document.getElementById(
    "decisionRequestId"
  ).textContent =
    request.id;

  document.getElementById(
    "decisionTitle"
  ).textContent =
    request.producto;

  document.getElementById(
    "decisionClient"
  ).textContent =
    `${request.cliente} · ${request.clienteId}`;

  document.getElementById(
    "decisionAmount"
  ).textContent =
    formatDecisionCurrency(
      request.monto
    );

  document.getElementById(
    "decisionStatus"
  ).textContent =
    decision.estado;

  document.getElementById(
    "decisionRisk"
  ).textContent =
    `Riesgo ${decision.nivelRiesgo}`;

  document.getElementById(
    "decisionRisk"
  ).className =
    `badge ${
      decision.nivelRiesgo === "ALTO"
        ? "badge-danger"
        : decision.nivelRiesgo === "MEDIO"
          ? "badge-warning"
          : "badge-success"
    }`;
}

function renderDecisionSummary(
  decision
) {
  document.getElementById(
    "decisionScore"
  ).textContent =
    `${decision.score}/100`;

  document.getElementById(
    "decisionRecommendedAmount"
  ).textContent =
    formatDecisionCurrency(
      decision.montoRecomendado
    );

  document.getElementById(
    "decisionRecommendedTerm"
  ).textContent =
    `${decision.plazoRecomendado} meses`;

  document.getElementById(
    "decisionResponsible"
  ).textContent =
    decision.responsableDecision;
}

function renderEvaluationSnapshot(
  evaluation,
  decision
) {
  const container =
    document.getElementById(
      "decisionEvaluation"
    );

  if (!evaluation) {
    container.innerHTML = `
      <div class="decision-evaluation__item">
        <p class="decision-evaluation__label">
          Evaluación
        </p>

        <p class="decision-evaluation__value">
          No disponible
        </p>
      </div>
    `;

    return;
  }

  container.innerHTML = `
    <article class="decision-evaluation__item">

      <p class="decision-evaluation__label">
        Score
      </p>

      <p class="decision-evaluation__value">
        ${evaluation.score.valor}/100
      </p>

    </article>

    <article class="decision-evaluation__item">

      <p class="decision-evaluation__label">
        Resultado
      </p>

      <p class="decision-evaluation__value">
        ${evaluation.score.resultado}
      </p>

    </article>

    <article class="decision-evaluation__item">

      <p class="decision-evaluation__label">
        Recomendación
      </p>

      <p class="decision-evaluation__value">
        ${
          decision.recomendacionAnalista
            .replaceAll("_", " ")
        }
      </p>

    </article>
  `;
}

function renderDecisionHistory(
  decision
) {
  const container =
    document.getElementById(
      "decisionHistory"
    );

  container.innerHTML =
    decision.historial
      .map(
        (item) => `
          <div class="decision-history__item">

            <div class="decision-history__dot">
              ✓
            </div>

            <div>

              <p class="decision-history__title">
                ${item.evento}
              </p>

              <p class="decision-history__meta">
                ${item.fecha}
                ·
                ${item.responsable}
              </p>

            </div>

          </div>
        `
      )
      .join("");
}

function renderDecisionDefaults(
  decision
) {
  document.getElementById(
    "authorizedAmount"
  ).value =
    decision.montoAutorizado;

  document.getElementById(
    "authorizedTerm"
  ).value =
    String(
      decision.plazoAutorizado
    );

  document.getElementById(
    "decisionConditions"
  ).value =
    decision.condiciones;

  document.getElementById(
    "decisionBasis"
  ).value =
    decision.fundamento;
}

function updateDecisionSelection() {
  const options =
    document.querySelectorAll(
      ".decision-option"
    );

  options.forEach(
    (option) => {
      const input =
        option.querySelector(
          "input"
        );

      option.classList.toggle(
        "is-selected",
        input.checked
      );
    }
  );

  const conditionsSection =
    document.getElementById(
      "decisionConditionsSection"
    );

  if (
    decisionState.decisionSeleccionada
    === "APROBADA_CON_CONDICIONES"
  ) {
    conditionsSection.classList.add(
      "is-visible"
    );
  } else {
    conditionsSection.classList.remove(
      "is-visible"
    );
  }
}

function setupDecisionOptions() {
  const inputs =
    document.querySelectorAll(
      "[name='creditDecision']"
    );

  inputs.forEach(
    (input) => {
      input.addEventListener(
        "change",
        () => {
          decisionState.decisionSeleccionada =
            input.value;

          updateDecisionSelection();
        }
      );
    }
  );
}

function showDecisionFeedback(
  type,
  message
) {
  const feedback =
    document.getElementById(
      "decisionFeedback"
    );

  feedback.className =
    `decision-feedback decision-feedback--${type} is-visible`;

  feedback.textContent =
    message;
}

function getDecisionLabel(
  decision
) {
  const labels = {
    APROBADA:
      "Aprobada",

    APROBADA_CON_CONDICIONES:
      "Aprobada con condiciones",

    RECHAZADA:
      "Rechazada"
  };

  return labels[decision]
    || decision;
}

function saveDecision(
  decision
) {
  const selected =
    decisionState.decisionSeleccionada;

  const authorizedAmount =
    Number(
      document.getElementById(
        "authorizedAmount"
      ).value
    );

  const authorizedTerm =
    Number(
      document.getElementById(
        "authorizedTerm"
      ).value
    );

  const conditions =
    document.getElementById(
      "decisionConditions"
    ).value.trim();

  const basis =
    document.getElementById(
      "decisionBasis"
    ).value.trim();

  if (!selected) {
    showDecisionFeedback(
      "error",
      "Selecciona una decisión antes de continuar."
    );

    return false;
  }

  if (
    selected !== "RECHAZADA"
    && (
      !authorizedAmount
      || authorizedAmount <= 0
      || !authorizedTerm
    )
  ) {
    showDecisionFeedback(
      "error",
      "Ingresa un monto y plazo autorizados válidos."
    );

    return false;
  }

  if (
    selected
      === "APROBADA_CON_CONDICIONES"
    && !conditions
  ) {
    showDecisionFeedback(
      "error",
      "Registra las condiciones de aprobación."
    );

    return false;
  }

  if (!basis) {
    showDecisionFeedback(
      "error",
      "Registra el fundamento de la decisión."
    );

    return false;
  }

  decision.decision =
    selected;

  decision.estado =
    "DECIDIDA";

  decision.montoAutorizado =
    selected === "RECHAZADA"
      ? 0
      : authorizedAmount;

  decision.plazoAutorizado =
    selected === "RECHAZADA"
      ? 0
      : authorizedTerm;

  decision.condiciones =
    conditions;

  decision.fundamento =
    basis;

  decision.fechaDecision =
    "01 oct 2026";

  decision.historial.push({
    fecha:
      decision.fechaDecision,

    evento:
      `Decisión: ${getDecisionLabel(
        selected
      )}`,

    responsable:
      decision.responsableDecision
  });

  sessionStorage.setItem(
    `sgcf-decision-${decision.solicitudId}`,
    JSON.stringify(
      decision
    )
  );

  showDecisionFeedback(
    "success",
    "Decisión registrada correctamente en la sesión demo."
  );

  renderDecisionHistory(
    decision
  );

  renderDecisionResult(
    decision
  );

  return true;
}

function renderDecisionResult(
  decision
) {
  const result =
    document.getElementById(
      "decisionResult"
    );

  const selected =
    decision.decision;

  if (!selected) {
    return;
  }

  let modifier =
    "approved";

  let icon =
    "✓";

  let title =
    "Crédito aprobado";

  let description =
    `La solicitud fue aprobada por ${formatDecisionCurrency(
      decision.montoAutorizado
    )} a ${decision.plazoAutorizado} meses.`;

  if (
    selected
    === "APROBADA_CON_CONDICIONES"
  ) {
    modifier =
      "conditional";

    icon =
      "!";

    title =
      "Aprobación condicionada";

    description =
      `La solicitud fue aprobada con condiciones por ${formatDecisionCurrency(
        decision.montoAutorizado
      )} a ${decision.plazoAutorizado} meses.`;
  }

  if (
    selected
    === "RECHAZADA"
  ) {
    modifier =
      "rejected";

    icon =
      "×";

    title =
      "Solicitud rechazada";

    description =
      "La solicitud fue rechazada y no continuará a formalización.";
  }

  result.className =
    `decision-result decision-result--${modifier} is-visible`;

  result.innerHTML = `
    <div class="decision-result__icon">
      ${icon}
    </div>

    <h2 class="decision-result__title">
      ${title}
    </h2>

    <p class="decision-result__description">
      ${description}
    </p>

    ${
      selected !== "RECHAZADA"
        ? `
          <button
            id="resultFormalizationButton"
            class="btn btn-primary"
            type="button"
            style="margin-top: 22px;"
          >
            Continuar a Formalización
          </button>
        `
        : `
          <a
            href="./solicitudes.html"
            class="btn btn-light"
            style="margin-top: 22px;"
          >
            Volver a solicitudes
          </a>
        `
    }
  `;

  const formalizationButton =
    document.getElementById(
      "resultFormalizationButton"
    );

  if (formalizationButton) {
    formalizationButton
      .addEventListener(
        "click",
        () => {
          sessionStorage.setItem(
            "sgcf-entity-request-id",
            decision.solicitudId
          );

          window.location.href =
            "./formalizacion.html";
        }
      );
  }
}

function loadSavedDecision(
  decision
) {
  const saved =
    sessionStorage.getItem(
      `sgcf-decision-${decision.solicitudId}`
    );

  if (!saved) {
    return;
  }

  try {
    const savedDecision =
      JSON.parse(saved);

    Object.assign(
      decision,
      savedDecision
    );

    decisionState.decisionSeleccionada =
      savedDecision.decision || "";

    const selectedInput =
      document.querySelector(
        `[name='creditDecision'][value='${savedDecision.decision}']`
      );

    if (selectedInput) {
      selectedInput.checked =
        true;
    }

    renderDecisionDefaults(
      decision
    );

    updateDecisionSelection();

    renderDecisionHistory(
      decision
    );

    renderDecisionResult(
      decision
    );
  } catch (error) {
    console.error(
      "No fue posible recuperar la decisión demo.",
      error
    );
  }
}

function setupDecisionForm(
  decision
) {
  document.getElementById(
    "decisionForm"
  ).addEventListener(
    "submit",
    (event) => {
      event.preventDefault();

      saveDecision(
        decision
      );
    }
  );
}

function setupDecisionNavigation(
  request
) {
  document.getElementById(
    "backToEvaluationButton"
  ).addEventListener(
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

  document.getElementById(
    "viewDecisionClientButton"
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
}

function renderDecisionPage() {
  const request =
    getDecisionRequest();

  const decision =
    getDecisionData();

  const evaluation =
    getDecisionEvaluation();

  if (
    !request
    || !decision
  ) {
    document.getElementById(
      "decisionContent"
    ).innerHTML = `
      <section class="card">

        <h2>
          Decisión no disponible
        </h2>

        <p
          class="text-secondary"
          style="margin-top: 8px;"
        >
          La solicitud seleccionada aún no tiene
          información suficiente para esta etapa.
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

  renderDecisionHero(
    request,
    decision
  );

  renderDecisionSummary(
    decision
  );

  renderEvaluationSnapshot(
    evaluation,
    decision
  );

  renderDecisionHistory(
    decision
  );

  renderDecisionDefaults(
    decision
  );

  setupDecisionOptions();

  setupDecisionForm(
    decision
  );

  setupDecisionNavigation(
    request
  );

  loadSavedDecision(
    decision
  );
}

document.addEventListener(
  "DOMContentLoaded",
  () => {
    loadDecisionState();
    renderDecisionIdentity();
    renderDecisionPage();
  }
);