# Flujo de crédito SGCF

## 1. Solicitud

El cliente selecciona un producto, monto, plazo y finalidad. SGCF registra la solicitud en `solicitud_credito` y asigna un asesor activo.

## 2. Expediente

El usuario interno puede:

- validar requisitos;
- solicitar información faltante;
- reasignar responsable;
- continuar a evaluación si el expediente está completo.

Si el cliente ya tiene productos o historial, SGCF reutiliza la información vigente almacenada.

## 3. Evaluación

El sistema calcula una pre-evaluación explicable usando ingresos, egresos, monto y plazo. El analista registra la evaluación en `evaluacion_riesgo`.

## 4. Decisión

Un usuario autorizado realiza la decisión humana:

- APROBADA;
- APROBADA_CONDICIONADA;
- RECHAZADA.

La decisión queda en `decision_credito`.

## 5. Formalización y desembolso

Para una decisión aprobada, SGCF:

1. crea contrato;
2. genera plan de cuotas;
3. crea una cuenta de desembolso si el cliente no posee cuenta;
4. acredita el monto aprobado;
5. registra el movimiento;
6. actualiza la solicitud a `desembolsada`.

## 6. Pago

Desde Mis productos, el cliente puede pagar la próxima cuota con su saldo ficticio. La operación debita la cuenta, registra el pago, aplica el monto a la cuota y genera el movimiento correspondiente.
