"use strict";

const securityDetailState = {
  alertaId: "ALT-001",
  resolucionSeleccionada: ""
};

const securityDetailCurrencyFormatter =
  new Intl.NumberFormat(
    "es-CO",
    {
      style: "currency",
      currency: "COP",
      maximumFractionDigits: 0
    }
  );

function formatSecurityDetailCurrency(
  value
) {
  return securityDetailCurrencyFormatter
    .format(value);
}

function loadSecurityDetailState() {
  const savedAlert =
    sessionStorage.getItem(
      "sgcf-security-alert-id"
    );

  const savedOperation =
    sessionStorage.getItem(
      "sgcf-security-operation-id"
    );

  if (savedAlert) {
    securityDetailState.alertaId =
      savedAlert;

    return;
  }

  if (savedOperation) {
    const alert =
      SGCF_SEGURIDAD_DEMO.find(
        (item) =>
          item.operacionId
          === savedOperation
      );

    if (alert) {
      securityDetailState.alertaId =
        alert.id;
    }
  }
}

function getSecurityAlert() {
  return SGCF_SEGURIDAD_DEMO.find(
    (alert) =>
      alert.id
      === securityDetailState.alertaId
  ) || null;
}

function renderSecurityDetailIdentity() {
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

function getDetailSeverityClass(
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

function renderSecurityDetailHero(
  alert
) {
  document.getElementById(
    "securityDetailId"
  ).textContent =
    alert.id;

  document.getElementById(
    "securityDetailTitle"
  ).textContent =
    alert.titulo;

  document.getElementById(
    "securityDetailClient"
  ).textContent =
    `${alert.cliente} · ${alert.clienteId}`;

  document.getElementById(
    "securityDetailAmount"
  ).textContent =
    alert.monto > 0
      ? formatSecurityDetailCurrency(
          alert.monto
        )
      : "Sin monto asociado";

  const severity =
    document.getElementById(
      "securityDetailSeverity"
    );

  severity.textContent =
    alert.severidad;

  severity.className =
    `badge ${getDetailSeverityClass(
      alert.severidad
    )}`;

  document.getElementById(
    "securityDetailStatus"
  ).textContent =
    alert.estado;
}

function renderSecuritySignals(
  alert
) {
  document.getElementById(
    "securitySignals"
  ).innerHTML =
    alert.señales
      .map(
        (signal) => `
          <article class="security-signal">

            <div class="security-signal__header">

              <h3 class="security-signal__title">
                ${signal.titulo}
              </h3>

              <span
                class="
                  badge
                  ${getDetailSeverityClass(
                    signal.nivel
                  )}
                "
              >
                ${signal.nivel}
              </span>

            </div>

            <p class="security-signal__description">
              ${signal.descripcion}
            </p>

          </article>
        `
      )
      .join("");
}

function renderSecurityHistory(
  alert
) {
  const container =
    document.getElementById(
      "securityHistory"
    );

  if (!alert.antecedentes.length) {
    container.innerHTML = `
      <div class="text-secondary text-sm">
        No hay antecedentes registrados.
      </div>
    `;

    return;
  }

  container.innerHTML =
    alert.antecedentes
      .map(
        (item) => `
          <article class="security-history__item">

            <div>

              <p class="security-history__title">
                ${item.evento}
              </p>

              <p class="security-history__meta">
                ${item.fecha}
                ·
                ${item.estado}
              </p>

            </div>

            <p class="security-history__amount">
              ${
                item.monto > 0
                  ? formatSecurityDetailCurrency(
                      item.monto
                    )
                  : "-"
              }
            </p>

          </article>
        `
      )
      .join("");
}

function renderSecurityMetadata(
  alert
) {
  document.getElementById(
    "securityAlertType"
  ).textContent =
    alert.tipo;

  document.getElementById(
    "securityAlertDate"
  ).textContent =
    `${alert.fecha} · ${alert.hora}`;

  document.getElementById(
    "securityAlertResponsible"
  ).textContent =
    alert.responsable;

  document.getElementById(
    "securityAlertOperation"
  ).textContent =
    alert.operacionId || "No aplica";

  document.getElementById(
    "securityAlertDescription"
  ).textContent =
    alert.descripcion;
}

function showSecurityFeedback(
  type,
  message
) {
  const feedback =
    document.getElementById(
      "securityFeedback"
    );

  feedback.className =
    `security-feedback security-feedback--${type} is-visible`;

  feedback.textContent =
    message;
}

function setupResolutionOptions() {
  const inputs =
    document.querySelectorAll(
      "[name='securityResolution']"
    );

  inputs.forEach(
    (input) => {
      input.addEventListener(
        "change",
        () => {
          securityDetailState
            .resolucionSeleccionada =
            input.value;

          document
            .querySelectorAll(
              ".security-resolution-option"
            )
            .forEach(
              (option) => {
                option.classList.remove(
                  "is-selected"
                );
              }
            );

          input
            .closest(
              ".security-resolution-option"
            )
            .classList.add(
              "is-selected"
            );
        }
      );
    }
  );
}

function updateOperationAfterResolution(
  alert,
  result
) {
  if (!alert.operacionId) {
    return;
  }

  const operation =
    SGCF_OPERACIONES_DEMO.find(
      (item) =>
        item.id
        === alert.operacionId
    );

  if (!operation) {
    return;
  }

  if (result === "LIBERADA") {
    operation.estado =
      "COMPLETADA";

    operation.observacion =
      "Operación liberada después de revisión interna.";
  }

  if (result === "RECHAZADA") {
    operation.estado =
      "RECHAZADA";

    operation.observacion =
      "Operación rechazada después de revisión interna.";
  }

  sessionStorage.setItem(
    `sgcf-operation-resolution-${operation.id}`,
    JSON.stringify(operation)
  );
}

function renderSecurityResult(
  alert
) {
  const result =
    document.getElementById(
      "securityResult"
    );

  if (
    alert.resolucion.estado
    !== "RESUELTA"
  ) {
    result.classList.remove(
      "is-visible"
    );

    return;
  }

  const released =
    alert.resolucion.resultado
    === "LIBERADA";

  result.className =
    `security-result ${
      released
        ? "security-result--release"
        : "security-result--reject"
    } is-visible`;

  result.innerHTML = `
    <div class="security-result__icon">
      ${released ? "✓" : "×"}
    </div>

    <h2 class="security-result__title">
      ${
        released
          ? "Operación liberada"
          : "Operación rechazada"
      }
    </h2>

    <p class="security-result__description">
      ${
        released
          ? "La alerta fue resuelta y la operación puede continuar."
          : "La alerta fue resuelta y la operación no continuará."
      }
    </p>
  `;
}

function saveSecurityResolution(
  alert
) {
  const result =
    securityDetailState
      .resolucionSeleccionada;

  const observations =
    document.getElementById(
      "securityResolutionObservations"
    ).value.trim();

  if (!result) {
    showSecurityFeedback(
      "error",
      "Selecciona una resolución."
    );

    return;
  }

  if (!observations) {
    showSecurityFeedback(
      "error",
      "Registra las observaciones de la revisión."
    );

    return;
  }

  alert.estado =
    "RESUELTA";

  alert.resolucion = {
    estado: "RESUELTA",
    resultado: result,
    observaciones,
    fecha: "01 oct 2026",
    responsable: "Alejandro Acosta"
  };

  updateOperationAfterResolution(
    alert,
    result
  );

  sessionStorage.setItem(
    `sgcf-security-resolution-${alert.id}`,
    JSON.stringify(
      alert.resolucion
    )
  );

  showSecurityFeedback(
    "success",
    `Alerta resuelta como ${result}.`
  );

  document.getElementById(
    "securityDetailStatus"
  ).textContent =
    "RESUELTA";

  renderSecurityResult(
    alert
  );
}

function loadSavedSecurityResolution(
  alert
) {
  const saved =
    sessionStorage.getItem(
      `sgcf-security-resolution-${alert.id}`
    );

  if (!saved) {
    return;
  }

  try {
    const resolution =
      JSON.parse(saved);

    alert.estado =
      "RESUELTA";

    alert.resolucion =
      resolution;

    securityDetailState
      .resolucionSeleccionada =
      resolution.resultado;

    const radio =
      document.querySelector(
        `[name='securityResolution'][value='${resolution.resultado}']`
      );

    if (radio) {
      radio.checked =
        true;

      radio
        .closest(
          ".security-resolution-option"
        )
        .classList.add(
          "is-selected"
        );
    }

    document.getElementById(
      "securityResolutionObservations"
    ).value =
      resolution.observaciones || "";

    document.getElementById(
      "securityDetailStatus"
    ).textContent =
      "RESUELTA";

    renderSecurityResult(
      alert
    );
  } catch (error) {
    console.error(
      "No fue posible recuperar la resolución.",
      error
    );
  }
}

function setupSecurityResolutionForm(
  alert
) {
  document.getElementById(
    "securityResolutionForm"
  ).addEventListener(
    "submit",
    (event) => {
      event.preventDefault();

      saveSecurityResolution(
        alert
      );
    }
  );
}

function setupSecurityDetailNavigation(
  alert
) {
  document.getElementById(
    "securityClientButton"
  ).addEventListener(
    "click",
    () => {
      sessionStorage.setItem(
        "sgcf-entity-client-id",
        alert.clienteId
      );

      window.location.href =
        "./cliente-detalle.html";
    }
  );

  const operationButton =
    document.getElementById(
      "securityOperationButton"
    );

  if (!alert.operacionId) {
    operationButton.style.display =
      "none";

    return;
  }

  operationButton.addEventListener(
    "click",
    () => {
      window.location.href =
        "./operaciones.html";
    }
  );
}

function renderSecurityDetailPage() {
  const alert =
    getSecurityAlert();

  if (!alert) {
    document.getElementById(
      "securityDetailContent"
    ).innerHTML = `
      <section class="card">

        <h2>
          Alerta no encontrada
        </h2>

        <a
          href="./seguridad.html"
          class="btn btn-primary"
          style="margin-top: 18px;"
        >
          Volver a Seguridad
        </a>

      </section>
    `;

    return;
  }

  renderSecurityDetailHero(
    alert
  );

  renderSecuritySignals(
    alert
  );

  renderSecurityHistory(
    alert
  );

  renderSecurityMetadata(
    alert
  );

  setupResolutionOptions();

  loadSavedSecurityResolution(
    alert
  );

  setupSecurityResolutionForm(
    alert
  );

  setupSecurityDetailNavigation(
    alert
  );
}

document.addEventListener(
  "DOMContentLoaded",
  () => {
    loadSecurityDetailState();
    renderSecurityDetailIdentity();
    renderSecurityDetailPage();
  }
);