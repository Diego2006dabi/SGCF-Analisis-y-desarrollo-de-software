"use strict";

const evaluationState = {
  solicitudId: "SOL-0001"
};

const evaluationCurrencyFormatter =
  new Intl.NumberFormat(
    "es-CO",
    {
      style: "currency",
      currency: "COP",
      maximumFractionDigits: 0
    }
  );

function formatEvaluationCurrency(value) {
  return evaluationCurrencyFormatter.format(
    value
  );
}

function loadEvaluationState() {
  const savedRequest =
    sessionStorage.getItem(
      "sgcf-entity-request-id"
    );

  if (savedRequest) {
    evaluationState.solicitudId =
      savedRequest;
  }
}

function getEvaluationRequest() {
  return SGCF_ENTIDAD_DEMO.solicitudes
    .find(
      (request) =>
        request.id
        === evaluationState.solicitudId
    );
}

function getEvaluationData() {
  return SGCF_EVALUACIONES_DEMO[
    evaluationState.solicitudId
  ] || null;
}

function getEvaluationClient(request) {
  if (!request) {
    return null;
  }

  return SGCF_ENTIDAD_DEMO.clientes
    .find(
      (client) =>
        client.id
        === request.clienteId
    ) || null;
}

function renderEvaluationIdentity() {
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

function getEvaluationRiskClass(level) {
  const classes = {
    BAJO: "badge-success",
    MEDIO: "badge-warning",
    ALTO: "badge-danger",
    PENDIENTE: "badge-info"
  };

  return classes[level]
    || "badge-info";
}

function renderEvaluationHero(
  request,
  evaluation
) {
  document.getElementById(
    "evaluationRequestId"
  ).textContent =
    request.id;

  document.getElementById(
    "evaluationTitle"
  ).textContent =
    request.producto;

  document.getElementById(
    "evaluationClient"
  ).textContent =
    `${request.cliente} · ${request.clienteId}`;

  document.getElementById(
    "evaluationAmount"
  ).textContent =
    formatEvaluationCurrency(
      request.monto
    );

  document.getElementById(
    "evaluationStatus"
  ).textContent =
    evaluation.estado;

  const risk =
    document.getElementById(
      "evaluationRisk"
    );

  risk.textContent =
    evaluation.score.nivel;

  risk.className =
    `badge ${getEvaluationRiskClass(
      evaluation.score.nivel
    )}`;
}

function renderScore(evaluation) {
  const score =
    evaluation.score.valor;

  document.getElementById(
    "evaluationScoreValue"
  ).textContent =
    score;

  document.getElementById(
    "evaluationScoreResult"
  ).textContent =
    evaluation.score.resultado;

  const ring =
    document.getElementById(
      "evaluationScoreRing"
    );

  const angle =
    Math.max(
      0,
      Math.min(
        score,
        100
      )
    ) * 3.6;

  ring.style.setProperty(
    "--score-angle",
    `${angle}deg`
  );
}

function renderFinancialData(evaluation) {
  const data =
    evaluation.informacionFinanciera;

  document.getElementById(
    "financialIncome"
  ).textContent =
    formatEvaluationCurrency(
      data.ingresoTotal
    );

  document.getElementById(
    "financialExpenses"
  ).textContent =
    formatEvaluationCurrency(
      data.gastosMensuales
    );

  document.getElementById(
    "financialObligations"
  ).textContent =
    formatEvaluationCurrency(
      data.obligacionesActuales
    );

  document.getElementById(
    "financialEstimatedPayment"
  ).textContent =
    formatEvaluationCurrency(
      data.cuotaEstimada
    );

  document.getElementById(
    "financialCapacity"
  ).textContent =
    formatEvaluationCurrency(
      data.capacidadPago
    );

  document.getElementById(
    "financialAvailable"
  ).textContent =
    formatEvaluationCurrency(
      data.disponibleDespuesCredito
    );

  document.getElementById(
    "debtCurrent"
  ).textContent =
    `${data.endeudamientoActual}% actual`;

  document.getElementById(
    "debtProjected"
  ).textContent =
    `${data.endeudamientoProyectado}% proyectado`;

  document.getElementById(
    "debtProjectedBar"
  ).style.width =
    `${Math.min(
      data.endeudamientoProyectado,
      100
    )}%`;
}

function getVariableBadge(result) {
  const classes = {
    FAVORABLE: "badge-success",
    COMPLETA: "badge-success",
    NEUTRO: "badge-info",
    PENDIENTE: "badge-warning",
    DESFAVORABLE: "badge-danger"
  };

  return classes[result]
    || "badge-info";
}

function renderEvaluationVariables(
  evaluation
) {
  const container =
    document.getElementById(
      "evaluationVariables"
    );

  if (!evaluation.variables.length) {
    container.innerHTML = `
      <div class="evaluation-empty">
        Las variables todavía no han sido evaluadas.
      </div>
    `;

    return;
  }

  container.innerHTML =
    evaluation.variables
      .map(
        (variable) => `
          <article class="evaluation-variable">

            <div>

              <div
                class="flex items-center gap-2"
              >

                <h3
                  class="evaluation-variable__title"
                >
                  ${variable.nombre}
                </h3>

                <span
                  class="
                    badge
                    ${getVariableBadge(
                      variable.resultado
                    )}
                  "
                >
                  ${variable.resultado}
                </span>

              </div>

              <p
                class="evaluation-variable__category"
              >
                ${variable.categoria}
              </p>

              <p
                class="evaluation-variable__description"
              >
                ${variable.descripcion}
              </p>

            </div>

            <div class="evaluation-variable__score">
              ${variable.puntaje}
            </div>

          </article>
        `
      )
      .join("");
}

function renderEvaluationDocuments(
  evaluation
) {
  const container =
    document.getElementById(
      "evaluationDocuments"
    );

  container.innerHTML =
    evaluation.documentos
      .map(
        (document) => `
          <article class="evaluation-document">

            <span
              class="evaluation-document__name"
            >
              ${document.nombre}
            </span>

            <span
              class="
                badge
                ${
                  document.estado === "VALIDADO"
                    ? "badge-success"
                    : "badge-warning"
                }
              "
            >
              ${document.estado}
            </span>

          </article>
        `
      )
      .join("");
}

function renderEvaluationMetadata(
  evaluation
) {
  document.getElementById(
    "evaluationAnalyst"
  ).textContent =
    evaluation.analista;

  document.getElementById(
    "evaluationStartDate"
  ).textContent =
    evaluation.fechaInicio;

  document.getElementById(
    "evaluationUpdateDate"
  ).textContent =
    evaluation.fechaActualizacion;

  document.getElementById(
    "recommendedAmount"
  ).value =
    evaluation.recomendacion
      .montoRecomendado;

  document.getElementById(
    "recommendedTerm"
  ).value =
    String(
      evaluation.recomendacion
        .plazoRecomendado
    );

  document.getElementById(
    "evaluationObservations"
  ).value =
    evaluation.recomendacion
      .observaciones;
}

function showEvaluationFeedback(
  type,
  message
) {
  const feedback =
    document.getElementById(
      "evaluationFeedback"
    );

  feedback.className =
    `evaluation-feedback evaluation-feedback--${type} is-visible`;

  feedback.textContent =
    message;
}

function setupRecommendationForm(
  evaluation
) {
  const form =
    document.getElementById(
      "evaluationForm"
    );

  form.addEventListener(
    "submit",
    (event) => {
      event.preventDefault();

      const recommendation =
        document.getElementById(
          "evaluationRecommendation"
        ).value;

      const amount =
        Number(
          document.getElementById(
            "recommendedAmount"
          ).value
        );

      const term =
        Number(
          document.getElementById(
            "recommendedTerm"
          ).value
        );

      const observations =
        document.getElementById(
          "evaluationObservations"
        ).value.trim();

      if (
        !recommendation
        || !amount
        || amount <= 0
        || !term
      ) {
        showEvaluationFeedback(
          "error",
          "Completa la recomendación, monto y plazo antes de guardar."
        );

        return;
      }

      evaluation.recomendacion.estado =
        "COMPLETA";

      evaluation.recomendacion.decision =
        recommendation;

      evaluation.recomendacion
        .montoRecomendado =
        amount;

      evaluation.recomendacion
        .plazoRecomendado =
        term;

      evaluation.recomendacion
        .observaciones =
        observations;

      sessionStorage.setItem(
        `sgcf-evaluation-${evaluation.solicitudId}`,
        JSON.stringify(
          evaluation.recomendacion
        )
      );

      showEvaluationFeedback(
        "success",
        "Evaluación guardada correctamente en la sesión demo. Ya puede continuar a Decisión."
      );

      document.getElementById(
        "goToDecisionButton"
      ).disabled =
        false;
    }
  );
}

function loadSavedRecommendation(
  evaluation
) {
  const saved =
    sessionStorage.getItem(
      `sgcf-evaluation-${evaluation.solicitudId}`
    );

  if (!saved) {
    return;
  }

  try {
    const recommendation =
      JSON.parse(saved);

    evaluation.recomendacion = {
      ...evaluation.recomendacion,
      ...recommendation
    };

    document.getElementById(
      "evaluationRecommendation"
    ).value =
      recommendation.decision || "";

    document.getElementById(
      "recommendedAmount"
    ).value =
      recommendation.montoRecomendado
      || "";

    document.getElementById(
      "recommendedTerm"
    ).value =
      String(
        recommendation.plazoRecomendado
        || ""
      );

    document.getElementById(
      "evaluationObservations"
    ).value =
      recommendation.observaciones
      || "";

    if (
      recommendation.estado
      === "COMPLETA"
    ) {
      document.getElementById(
        "goToDecisionButton"
      ).disabled =
        false;
    }
  } catch (error) {
    console.error(
      "No fue posible recuperar la evaluación demo.",
      error
    );
  }
}

function setupEvaluationNavigation(
  request,
  evaluation
) {
  document.getElementById(
    "viewEvaluationClientButton"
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
    "backToRequestButton"
  ).addEventListener(
    "click",
    () => {
      sessionStorage.setItem(
        "sgcf-entity-request-id",
        request.id
      );

      window.location.href =
        "./solicitud-detalle.html";
    }
  );

  document.getElementById(
    "goToDecisionButton"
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

  if (
    evaluation.recomendacion.estado
    !== "COMPLETA"
  ) {
    document.getElementById(
      "goToDecisionButton"
    ).disabled =
      true;
  }
}

function renderEvaluationPage() {
  const request =
    getEvaluationRequest();

  const evaluation =
    getEvaluationData();

  if (
    !request
    || !evaluation
  ) {
    document.getElementById(
      "evaluationContent"
    ).innerHTML = `
      <section class="card evaluation-empty">

        <h2>
          Evaluación no disponible
        </h2>

        <p
          class="text-secondary"
          style="margin-top: 8px;"
        >
          La solicitud seleccionada todavía
          no cuenta con información suficiente
          para realizar una evaluación.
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

  renderEvaluationHero(
    request,
    evaluation
  );

  renderScore(
    evaluation
  );

  renderFinancialData(
    evaluation
  );

  renderEvaluationVariables(
    evaluation
  );

  renderEvaluationDocuments(
    evaluation
  );

  renderEvaluationMetadata(
    evaluation
  );

  loadSavedRecommendation(
    evaluation
  );

  setupRecommendationForm(
    evaluation
  );

  setupEvaluationNavigation(
    request,
    evaluation
  );
}

document.addEventListener(
  "DOMContentLoaded",
  () => {
    loadEvaluationState();
    renderEvaluationIdentity();
    renderEvaluationPage();
  }
);