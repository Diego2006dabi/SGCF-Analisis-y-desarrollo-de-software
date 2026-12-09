"use strict";

const moneyFormatter = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0
});

const dateFormatter = new Intl.DateTimeFormat("es-CO", {
  dateStyle: "medium"
});

const dateTimeFormatter = new Intl.DateTimeFormat("es-CO", {
  dateStyle: "medium",
  timeStyle: "short"
});

function money(value) {
  return moneyFormatter.format(Number(value || 0));
}

function date(value) {
  return value ? dateFormatter.format(new Date(value)) : "—";
}

function dateTime(value) {
  return value ? dateTimeFormatter.format(new Date(value)) : "—";
}

function statusLabel(value) {
  return String(value || "")
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/(^|\s)\S/g, (char) => char.toUpperCase());
}

function badgeClass(value) {
  const text = String(value || "").toUpperCase();
  if (/APROB|ACTIV|COMPLET|PAGAD|BAJO|VALIDADO|VIGENTE|DESEMBOLS/.test(text)) return "badge--success";
  if (/RECHAZ|ALTO|CANCEL|INACTIV/.test(text)) return "badge--danger";
  if (/PEND|DOCUMENT|MEDIO|CONDICION/.test(text)) return "badge--warning";
  return "badge--info";
}

window.sgcfFormat = { money, date, dateTime, statusLabel, badgeClass };
