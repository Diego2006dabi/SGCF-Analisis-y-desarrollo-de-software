"use strict";

const settingsState = {
  config: null
};

function cloneSettingsConfig() {
  return JSON.parse(
    JSON.stringify(
      SGCF_CONFIGURACION_DEMO
    )
  );
}

function loadSettingsConfig() {
  const saved =
    sessionStorage.getItem(
      "sgcf-system-settings"
    );

  if (!saved) {
    settingsState.config =
      cloneSettingsConfig();

    return;
  }

  try {
    const parsed =
      JSON.parse(saved);

    settingsState.config = {
      ...cloneSettingsConfig(),
      ...parsed,

      general: {
        ...SGCF_CONFIGURACION_DEMO.general,
        ...parsed.general
      },

      credito: {
        ...SGCF_CONFIGURACION_DEMO.credito,
        ...parsed.credito
      },

      operaciones: {
        ...SGCF_CONFIGURACION_DEMO.operaciones,
        ...parsed.operaciones
      },

      seguridad: {
        ...SGCF_CONFIGURACION_DEMO.seguridad,
        ...parsed.seguridad
      },

      notificaciones: {
        ...SGCF_CONFIGURACION_DEMO.notificaciones,
        ...parsed.notificaciones
      },

      cartera: {
        ...SGCF_CONFIGURACION_DEMO.cartera,
        ...parsed.cartera
      }
    };
  } catch (error) {
    console.error(
      "No fue posible recuperar la configuración.",
      error
    );

    settingsState.config =
      cloneSettingsConfig();
  }
}

function renderSettingsIdentity() {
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

function setFieldValue(
  id,
  value
) {
  const element =
    document.getElementById(id);

  if (!element) {
    return;
  }

  element.value =
    value;
}

function setCheckboxValue(
  id,
  value
) {
  const element =
    document.getElementById(id);

  if (!element) {
    return;
  }

  element.checked =
    Boolean(value);
}

function renderSettingsForm() {
  const config =
    settingsState.config;

  setFieldValue(
    "settingEntityName",
    config.general.nombreEntidad
  );

  setFieldValue(
    "settingEntityCode",
    config.general.codigoEntidad
  );

  setFieldValue(
    "settingCurrency",
    config.general.moneda
  );

  setFieldValue(
    "settingTimezone",
    config.general.zonaHoraria
  );

  setFieldValue(
    "settingLanguage",
    config.general.idioma
  );

  setFieldValue(
    "settingOperationDate",
    config.general.fechaOperacion
  );

  setFieldValue(
    "settingCreditMin",
    config.credito.montoMinimo
  );

  setFieldValue(
    "settingCreditMax",
    config.credito.montoMaximo
  );

  setFieldValue(
    "settingTermMin",
    config.credito.plazoMinimo
  );

  setFieldValue(
    "settingTermMax",
    config.credito.plazoMaximo
  );

  setFieldValue(
    "settingBaseRate",
    config.credito.tasaBase
  );

  setFieldValue(
    "settingDebtMax",
    config.credito.endeudamientoMaximo
  );

  setFieldValue(
    "settingScoreMin",
    config.credito.scoreMinimo
  );

  setCheckboxValue(
    "settingRequiresEvaluation",
    config.credito.requiereEvaluacion
  );

  setCheckboxValue(
    "settingRequiresDecision",
    config.credito.requiereDecision
  );

  setCheckboxValue(
    "settingRequiresFormalization",
    config.credito.requiereFormalizacion
  );

  setFieldValue(
    "settingTransferLimit",
    config.operaciones.limiteTransferencia
  );

  setFieldValue(
    "settingReviewLimit",
    config.operaciones.limiteRevision
  );

  setCheckboxValue(
    "settingTransfersEnabled",
    config.operaciones.habilitarTransferencias
  );

  setCheckboxValue(
    "settingDepositsEnabled",
    config.operaciones.habilitarDepositos
  );

  setCheckboxValue(
    "settingCreditPaymentsEnabled",
    config.operaciones.habilitarPagosCredito
  );

  setCheckboxValue(
    "settingDisbursementsEnabled",
    config.operaciones.habilitarDesembolsos
  );

  setCheckboxValue(
    "settingHighValueReview",
    config.operaciones.revisionOperacionesAltas
  );

  setFieldValue(
    "settingLoginAttempts",
    config.seguridad.intentosLogin
  );

  setFieldValue(
    "settingLockMinutes",
    config.seguridad.minutosBloqueo
  );

  setFieldValue(
    "settingSessionDuration",
    config.seguridad.duracionSesion
  );

  setCheckboxValue(
    "settingDoubleValidation",
    config.seguridad.dobleValidacionInterna
  );

  setCheckboxValue(
    "settingIdleLogout",
    config.seguridad.cierreSesionInactividad
  );

  setCheckboxValue(
    "settingAuditEnabled",
    config.seguridad.registrarAuditoria
  );

  setCheckboxValue(
    "settingAlertReview",
    config.seguridad.revisionAlertas
  );

  setCheckboxValue(
    "notifyRequestCreated",
    config.notificaciones.solicitudCreada
  );

  setCheckboxValue(
    "notifyEvaluation",
    config.notificaciones.solicitudEvaluada
  );

  setCheckboxValue(
    "notifyDecision",
    config.notificaciones.decisionRegistrada
  );

  setCheckboxValue(
    "notifyDisbursement",
    config.notificaciones.creditoDesembolsado
  );

  setCheckboxValue(
    "notifyUpcomingInstallment",
    config.notificaciones.cuotaProximaVencer
  );

  setCheckboxValue(
    "notifyOverdueInstallment",
    config.notificaciones.cuotaVencida
  );

  setCheckboxValue(
    "notifySecurityAlert",
    config.notificaciones.alertaSeguridad
  );

  setFieldValue(
    "settingMoraAlertDays",
    config.cartera.diasMoraAlerta
  );

  setFieldValue(
    "settingCriticalMoraDays",
    config.cartera.diasMoraCritica
  );

  setFieldValue(
    "settingNotifyBeforeDays",
    config.cartera.notificarAntesVencimiento
  );

  setCheckboxValue(
    "settingAutoOverdue",
    config.cartera.marcarVencidaAutomaticamente
  );

  setCheckboxValue(
    "settingPartialPayments",
    config.cartera.permitirPagoParcial
  );

  renderSettingsSummary();
}

function getInputNumber(id) {
  return Number(
    document.getElementById(id).value
  );
}

function getInputText(id) {
  return document
    .getElementById(id)
    .value
    .trim();
}

function getInputChecked(id) {
  return document
    .getElementById(id)
    .checked;
}

function collectSettingsForm() {
  return {
    general: {
      nombreEntidad:
        getInputText(
          "settingEntityName"
        ),

      codigoEntidad:
        getInputText(
          "settingEntityCode"
        ),

      moneda:
        getInputText(
          "settingCurrency"
        ),

      zonaHoraria:
        getInputText(
          "settingTimezone"
        ),

      idioma:
        getInputText(
          "settingLanguage"
        ),

      fechaOperacion:
        getInputText(
          "settingOperationDate"
        )
    },

    credito: {
      montoMinimo:
        getInputNumber(
          "settingCreditMin"
        ),

      montoMaximo:
        getInputNumber(
          "settingCreditMax"
        ),

      plazoMinimo:
        getInputNumber(
          "settingTermMin"
        ),

      plazoMaximo:
        getInputNumber(
          "settingTermMax"
        ),

      tasaBase:
        getInputNumber(
          "settingBaseRate"
        ),

      endeudamientoMaximo:
        getInputNumber(
          "settingDebtMax"
        ),

      scoreMinimo:
        getInputNumber(
          "settingScoreMin"
        ),

      requiereEvaluacion:
        getInputChecked(
          "settingRequiresEvaluation"
        ),

      requiereDecision:
        getInputChecked(
          "settingRequiresDecision"
        ),

      requiereFormalizacion:
        getInputChecked(
          "settingRequiresFormalization"
        )
    },

    operaciones: {
      limiteTransferencia:
        getInputNumber(
          "settingTransferLimit"
        ),

      limiteRevision:
        getInputNumber(
          "settingReviewLimit"
        ),

      habilitarTransferencias:
        getInputChecked(
          "settingTransfersEnabled"
        ),

      habilitarDepositos:
        getInputChecked(
          "settingDepositsEnabled"
        ),

      habilitarPagosCredito:
        getInputChecked(
          "settingCreditPaymentsEnabled"
        ),

      habilitarDesembolsos:
        getInputChecked(
          "settingDisbursementsEnabled"
        ),

      revisionOperacionesAltas:
        getInputChecked(
          "settingHighValueReview"
        )
    },

    seguridad: {
      intentosLogin:
        getInputNumber(
          "settingLoginAttempts"
        ),

      minutosBloqueo:
        getInputNumber(
          "settingLockMinutes"
        ),

      duracionSesion:
        getInputNumber(
          "settingSessionDuration"
        ),

      dobleValidacionInterna:
        getInputChecked(
          "settingDoubleValidation"
        ),

      cierreSesionInactividad:
        getInputChecked(
          "settingIdleLogout"
        ),

      registrarAuditoria:
        getInputChecked(
          "settingAuditEnabled"
        ),

      revisionAlertas:
        getInputChecked(
          "settingAlertReview"
        )
    },

    notificaciones: {
      solicitudCreada:
        getInputChecked(
          "notifyRequestCreated"
        ),

      solicitudEvaluada:
        getInputChecked(
          "notifyEvaluation"
        ),

      decisionRegistrada:
        getInputChecked(
          "notifyDecision"
        ),

      creditoDesembolsado:
        getInputChecked(
          "notifyDisbursement"
        ),

      cuotaProximaVencer:
        getInputChecked(
          "notifyUpcomingInstallment"
        ),

      cuotaVencida:
        getInputChecked(
          "notifyOverdueInstallment"
        ),

      alertaSeguridad:
        getInputChecked(
          "notifySecurityAlert"
        )
    },

    cartera: {
      diasMoraAlerta:
        getInputNumber(
          "settingMoraAlertDays"
        ),

      diasMoraCritica:
        getInputNumber(
          "settingCriticalMoraDays"
        ),

      notificarAntesVencimiento:
        getInputNumber(
          "settingNotifyBeforeDays"
        ),

      marcarVencidaAutomaticamente:
        getInputChecked(
          "settingAutoOverdue"
        ),

      permitirPagoParcial:
        getInputChecked(
          "settingPartialPayments"
        )
    }
  };
}

function validateSettings(config) {
  if (
    !config.general.nombreEntidad
    || !config.general.codigoEntidad
  ) {
    return "Nombre y código de entidad son obligatorios.";
  }

  if (
    config.credito.montoMinimo <= 0
    || config.credito.montoMaximo <= 0
  ) {
    return "Los montos de crédito deben ser mayores a cero.";
  }

  if (
    config.credito.montoMinimo
    >= config.credito.montoMaximo
  ) {
    return "El monto mínimo debe ser menor que el monto máximo.";
  }

  if (
    config.credito.plazoMinimo
    >= config.credito.plazoMaximo
  ) {
    return "El plazo mínimo debe ser menor que el plazo máximo.";
  }

  if (
    config.credito.scoreMinimo < 0
    || config.credito.scoreMinimo > 100
  ) {
    return "El score mínimo debe estar entre 0 y 100.";
  }

  if (
    config.credito.endeudamientoMaximo <= 0
    || config.credito.endeudamientoMaximo > 100
  ) {
    return "El endeudamiento máximo debe estar entre 1% y 100%.";
  }

  if (
    config.operaciones.limiteRevision
    > config.operaciones.limiteTransferencia
  ) {
    return "El límite de revisión no puede superar el límite máximo de transferencia.";
  }

  return null;
}

function showSettingsFeedback(
  type,
  message
) {
  const feedback =
    document.getElementById(
      "settingsFeedback"
    );

  feedback.className =
    `settings-feedback settings-feedback--${type} is-visible`;

  feedback.textContent =
    message;
}

function renderSettingsSummary() {
  const config =
    settingsState.config;

  document.getElementById(
    "summaryEntity"
  ).textContent =
    config.general.nombreEntidad;

  document.getElementById(
    "summaryCreditRange"
  ).textContent =
    `$${config.credito.montoMinimo.toLocaleString(
      "es-CO"
    )} - $${config.credito.montoMaximo.toLocaleString(
      "es-CO"
    )}`;

  document.getElementById(
    "summaryReviewLimit"
  ).textContent =
    `$${config.operaciones.limiteRevision.toLocaleString(
      "es-CO"
    )}`;

  document.getElementById(
    "summaryScore"
  ).textContent =
    `${config.credito.scoreMinimo}/100`;

  document.getElementById(
    "summaryDebt"
  ).textContent =
    `${config.credito.endeudamientoMaximo}%`;

  document.getElementById(
    "summarySession"
  ).textContent =
    `${config.seguridad.duracionSesion} min`;
}

function saveSettings() {
  const newConfig =
    collectSettingsForm();

  const validationError =
    validateSettings(
      newConfig
    );

  if (validationError) {
    showSettingsFeedback(
      "error",
      validationError
    );

    return;
  }

  settingsState.config =
    newConfig;

  sessionStorage.setItem(
    "sgcf-system-settings",
    JSON.stringify(
      newConfig
    )
  );

  renderSettingsSummary();

  showSettingsFeedback(
    "success",
    "Configuración guardada correctamente en la sesión demo."
  );
}

function restoreDefaultSettings() {
  settingsState.config =
    cloneSettingsConfig();

  sessionStorage.removeItem(
    "sgcf-system-settings"
  );

  renderSettingsForm();

  showSettingsFeedback(
    "success",
    "Se restauró la configuración demo predeterminada."
  );
}

function setupSettingsNavigation() {
  const buttons =
    document.querySelectorAll(
      "[data-settings-tab]"
    );

  const panels =
    document.querySelectorAll(
      "[data-settings-panel]"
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
            `[data-settings-panel="${button.dataset.settingsTab}"]`
          ).classList.add(
            "is-active"
          );
        }
      );
    }
  );
}

function setupSettingsActions() {
  document.getElementById(
    "saveSettingsButton"
  ).addEventListener(
    "click",
    saveSettings
  );

  document.getElementById(
    "restoreSettingsButton"
  ).addEventListener(
    "click",
    restoreDefaultSettings
  );
}

document.addEventListener(
  "DOMContentLoaded",
  () => {
    loadSettingsConfig();
    renderSettingsIdentity();
    renderSettingsForm();

    setupSettingsNavigation();
    setupSettingsActions();
  }
);