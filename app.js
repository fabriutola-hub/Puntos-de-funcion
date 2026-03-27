const STORAGE_KEYS = {
  measurements: "ifpug-fpa-measurements"
};

const FUNCTION_WEIGHTS = {
  EI: { Baja: 3, Media: 4, Alta: 6 },
  EO: { Baja: 4, Media: 5, Alta: 7 },
  EQ: { Baja: 3, Media: 4, Alta: 6 },
  ILF: { Baja: 7, Media: 10, Alta: 15 },
  EIF: { Baja: 5, Media: 7, Alta: 10 }
};

const FUNCTION_LABELS = {
  EI: "Entradas Externas",
  EO: "Salidas Externas",
  EQ: "Consultas Externas",
  ILF: "Archivos Logicos Internos",
  EIF: "Archivos de Interfaz Externos"
};

const GSC_DEFINITIONS = [
  { key: "dataCommunication", name: "Comunicacion de Datos", description: "Mide la necesidad de intercambiar informacion con otros sistemas o dispositivos." },
  { key: "distributedProcessing", name: "Procesamiento Distribuido", description: "Evalua cuanto procesamiento se reparte entre multiples ubicaciones o componentes." },
  { key: "performance", name: "Rendimiento", description: "Considera restricciones de tiempo de respuesta, throughput o capacidad." },
  { key: "heavilyUsedConfiguration", name: "Configuracion Muy Utilizada", description: "Refleja si el sistema debe operar en entornos intensamente compartidos o cargados." },
  { key: "transactionRate", name: "Tasa de Transacciones", description: "Valora la frecuencia o el volumen esperado de transacciones en periodos criticos." },
  { key: "onlineDataEntry", name: "Ingreso de Datos en Linea", description: "Mide el nivel de captura interactiva de datos directamente por usuarios." },
  { key: "endUserEfficiency", name: "Eficiencia del Usuario Final", description: "Considera requisitos de usabilidad, productividad y experiencia del usuario." },
  { key: "onlineUpdate", name: "Actualizacion en Linea", description: "Evalua si los archivos logicos se actualizan de forma interactiva e inmediata." },
  { key: "complexProcessing", name: "Procesamiento Complejo", description: "Captura la presencia de reglas avanzadas, calculos intensivos o logica sofisticada." },
  { key: "reusability", name: "Reusabilidad", description: "Refleja si el software debe ser reutilizable o componible en otros contextos." },
  { key: "installationEase", name: "Facilidad de Instalacion", description: "Valora la automatizacion y sencillez requeridas para instalar o desplegar el sistema." },
  { key: "operationalEase", name: "Facilidad de Operacion", description: "Mide cuanto soporte de operacion automatica, monitoreo o administracion se requiere." },
  { key: "multipleSites", name: "Multiples Sitios", description: "Evalua si el sistema se utilizara en varias sedes con necesidades operativas distintas." },
  { key: "changeEase", name: "Facilidad de Cambio", description: "Considera la necesidad de adaptar, parametrizar o mantener el sistema con facilidad." }
];

function createId() {
  return `row-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function createEmptyRow() {
  return {
    id: createId(),
    type: "EI",
    description: "",
    complexity: "Baja"
  };
}

function createInitialState() {
  return {
    measurementName: "",
    rows: [createEmptyRow()],
    gscValues: Object.fromEntries(GSC_DEFINITIONS.map((item) => [item.key, 0]))
  };
}

const EXAMPLE_MEASUREMENT = {
  measurementName: "Sistema de ventas web",
  rows: [
    { id: createId(), type: "EI", description: "Registro de clientes", complexity: "Media" },
    { id: createId(), type: "EI", description: "Carga de pedidos", complexity: "Alta" },
    { id: createId(), type: "EO", description: "Reporte diario de ventas", complexity: "Alta" },
    { id: createId(), type: "EQ", description: "Consulta de estado de pedido", complexity: "Media" },
    { id: createId(), type: "ILF", description: "Catalogo de productos", complexity: "Alta" },
    { id: createId(), type: "ILF", description: "Historial de pedidos", complexity: "Alta" },
    { id: createId(), type: "EIF", description: "Pasarela de pagos externa", complexity: "Media" }
  ],
  gscValues: {
    dataCommunication: 4,
    distributedProcessing: 3,
    performance: 4,
    heavilyUsedConfiguration: 2,
    transactionRate: 4,
    onlineDataEntry: 5,
    endUserEfficiency: 4,
    onlineUpdate: 4,
    complexProcessing: 3,
    reusability: 2,
    installationEase: 2,
    operationalEase: 3,
    multipleSites: 2,
    changeEase: 4
  }
};

let state = createInitialState();
let dom = {};

document.addEventListener("DOMContentLoaded", () => {
  dom = {
    measurementName: document.getElementById("measurementName"),
    savedMeasurementsSelect: document.getElementById("savedMeasurementsSelect"),
    statusMessage: document.getElementById("statusMessage"),
    nameError: document.getElementById("nameError"),
    ufpTableBody: document.getElementById("ufpTableBody"),
    subtotalsGrid: document.getElementById("subtotalsGrid"),
    gscContainer: document.getElementById("gscContainer"),
    ufpInlineTotal: document.getElementById("ufpInlineTotal"),
    ufpValue: document.getElementById("ufpValue"),
    tdiValue: document.getElementById("tdiValue"),
    vafValue: document.getElementById("vafValue"),
    afpValue: document.getElementById("afpValue"),
    vafExactLabel: document.getElementById("vafExactLabel"),
    formulaSummary: document.getElementById("formulaSummary"),
    savedMeasurementsList: document.getElementById("savedMeasurementsList"),
    heroUfpValue: document.getElementById("heroUfpValue"),
    heroTdiValue: document.getElementById("heroTdiValue"),
    heroVafValue: document.getElementById("heroVafValue"),
    heroAfpValue: document.getElementById("heroAfpValue"),
    heroFormula: document.getElementById("heroFormula")
  };

  bindEvents();
  renderAll();
});

function bindEvents() {
  document.getElementById("addRowBtn").addEventListener("click", () => {
    state.rows.push(createEmptyRow());
    renderAll();
  });

  document.getElementById("newMeasurementBtn").addEventListener("click", handleNewMeasurement);
  document.getElementById("clearAllBtn").addEventListener("click", handleClearAll);
  document.getElementById("loadExampleBtn").addEventListener("click", handleLoadExample);
  document.getElementById("saveMeasurementBtn").addEventListener("click", handleSaveMeasurement);
  document.getElementById("loadMeasurementBtn").addEventListener("click", handleLoadMeasurement);
  document.getElementById("exportJsonBtn").addEventListener("click", handleExportJson);

  dom.measurementName.addEventListener("input", (event) => {
    state.measurementName = event.target.value;
    clearNameError();
  });

  dom.ufpTableBody.addEventListener("input", handleTableInput);
  dom.ufpTableBody.addEventListener("change", handleTableInput);
  dom.ufpTableBody.addEventListener("click", handleTableDelete);
  dom.gscContainer.addEventListener("input", handleGscInput);
}

function handleTableInput(event) {
  const target = event.target;
  const rowId = target.dataset.rowId;
  const field = target.dataset.field;
  if (!rowId || !field) {
    return;
  }

  const row = state.rows.find((item) => item.id === rowId);
  if (!row) {
    return;
  }

  row[field] = target.value;
  if (field === "description") {
    return;
  }

  renderTable();
  renderSubtotals();
  renderResultsOnly();
}

function handleTableDelete(event) {
  const button = event.target.closest("[data-action='delete-row']");
  if (!button) {
    return;
  }

  const rowId = button.dataset.rowId;
  state.rows = state.rows.filter((row) => row.id !== rowId);
  if (state.rows.length === 0) {
    state.rows = [createEmptyRow()];
  }

  renderAll();
}

function handleGscInput(event) {
  const target = event.target;
  const key = target.dataset.gscKey;
  if (!key) {
    return;
  }

  const safeValue = clampValue(target.value);
  target.value = safeValue;
  state.gscValues[key] = safeValue;

  if (target.type === "range") {
    const pairInput = dom.gscContainer.querySelector(`input[type='number'][data-gsc-key='${key}']`);
    if (pairInput) {
      pairInput.value = safeValue;
    }
  } else {
    const pairRange = dom.gscContainer.querySelector(`input[type='range'][data-gsc-key='${key}']`);
    if (pairRange) {
      pairRange.value = safeValue;
    }
  }

  renderResultsOnly();
}

function handleNewMeasurement() {
  if (isDirty()) {
    const confirmed = window.confirm("Hay cambios en la medicion actual. Deseas iniciar una nueva medicion y perder los cambios no guardados?");
    if (!confirmed) {
      return;
    }
  }

  state = createInitialState();
  setStatus("Nueva medicion iniciada.", "success");
  renderAll();
}

function handleClearAll() {
  state.rows = [createEmptyRow()];
  state.gscValues = Object.fromEntries(GSC_DEFINITIONS.map((item) => [item.key, 0]));
  setStatus("Se restablecieron filas y factores de ajuste.", "warning");
  renderAll();
}

function handleLoadExample() {
  state.measurementName = EXAMPLE_MEASUREMENT.measurementName;
  state.rows = EXAMPLE_MEASUREMENT.rows.map((row) => ({ ...row, id: createId() }));
  state.gscValues = { ...EXAMPLE_MEASUREMENT.gscValues };
  clearNameError();
  setStatus("Ejemplo realista cargado.", "success");
  renderAll();
}

function handleSaveMeasurement() {
  const trimmedName = state.measurementName.trim();
  if (!trimmedName) {
    showNameError("Ingresa un nombre para guardar la medicion.");
    setStatus("No se pudo guardar la medicion.", "error");
    return;
  }

  clearNameError();
  state.measurementName = trimmedName;

  const savedMeasurements = getSavedMeasurements();
  savedMeasurements[trimmedName] = {
    measurementName: trimmedName,
    rows: state.rows.map((row) => ({
      id: row.id,
      type: row.type,
      description: row.description,
      complexity: row.complexity
    })),
    gscValues: { ...state.gscValues },
    savedAt: new Date().toISOString()
  };

  localStorage.setItem(STORAGE_KEYS.measurements, JSON.stringify(savedMeasurements));
  setStatus(`Medicion "${trimmedName}" guardada en localStorage.`, "success");
  renderAll();
}

function handleLoadMeasurement() {
  const selectedName = dom.savedMeasurementsSelect.value;
  if (!selectedName) {
    setStatus("Selecciona una medicion guardada para cargarla.", "warning");
    return;
  }

  const savedMeasurements = getSavedMeasurements();
  const savedMeasurement = savedMeasurements[selectedName];

  if (!savedMeasurement) {
    setStatus("La medicion seleccionada ya no existe en localStorage.", "error");
    renderSavedMeasurements();
    return;
  }

  state.measurementName = savedMeasurement.measurementName || selectedName;
  state.rows = Array.isArray(savedMeasurement.rows) && savedMeasurement.rows.length > 0
    ? savedMeasurement.rows.map((row) => ({
        id: row.id || createId(),
        type: FUNCTION_WEIGHTS[row.type] ? row.type : "EI",
        description: row.description || "",
        complexity: ["Baja", "Media", "Alta"].includes(row.complexity) ? row.complexity : "Baja"
      }))
    : [createEmptyRow()];

  state.gscValues = {
    ...Object.fromEntries(GSC_DEFINITIONS.map((item) => [item.key, 0])),
    ...(savedMeasurement.gscValues || {})
  };

  clearNameError();
  setStatus(`Medicion "${state.measurementName}" cargada.`, "success");
  renderAll();
}

function handleExportJson() {
  const exportPayload = buildExportPayload();
  const blob = new Blob([JSON.stringify(exportPayload, null, 2)], { type: "application/json" });
  const fileNameBase = slugify(state.measurementName.trim()) || "medicion-fpa-ifpug";
  const link = document.createElement("a");
  const objectUrl = URL.createObjectURL(blob);

  link.href = objectUrl;
  link.download = `${fileNameBase}.json`;
  document.body.appendChild(link);
  link.click();
  URL.revokeObjectURL(objectUrl);
  link.remove();
  setStatus("Resultados exportados a JSON.", "success");
}

function renderAll() {
  renderMeasurementName();
  renderSavedMeasurements();
  renderTable();
  renderSubtotals();
  renderGsc();
  renderResultsOnly();
}

function renderMeasurementName() {
  dom.measurementName.value = state.measurementName;
}

function renderTable() {
  dom.ufpTableBody.innerHTML = state.rows.map((row) => {
    const points = calculateRowPoints(row);
    return `
      <tr>
        <td>
          <select class="table-select" data-row-id="${row.id}" data-field="type" aria-label="Tipo de funcion">
            ${Object.keys(FUNCTION_WEIGHTS).map((type) => `
              <option value="${type}" ${type === row.type ? "selected" : ""}>${type} - ${FUNCTION_LABELS[type]}</option>
            `).join("")}
          </select>
        </td>
        <td>
          <input
            class="table-input"
            type="text"
            maxlength="90"
            placeholder="Descripcion opcional"
            value="${escapeHtml(row.description)}"
            data-row-id="${row.id}"
            data-field="description"
            aria-label="Descripcion breve"
          >
        </td>
        <td>
          <select class="table-select" data-row-id="${row.id}" data-field="complexity" aria-label="Complejidad">
            ${["Baja", "Media", "Alta"].map((level) => `
              <option value="${level}" ${level === row.complexity ? "selected" : ""}>${level}</option>
            `).join("")}
          </select>
        </td>
        <td><span class="points-pill">${points}</span></td>
        <td>
          <div class="table-actions">
            <button class="icon-btn" type="button" data-action="delete-row" data-row-id="${row.id}" aria-label="Eliminar fila" title="Eliminar fila">&times;</button>
          </div>
        </td>
      </tr>
    `;
  }).join("");
}

function renderSubtotals() {
  const subtotals = calculateSubtotals(state.rows);
  dom.subtotalsGrid.innerHTML = Object.keys(FUNCTION_WEIGHTS).map((type) => `
    <article class="subtotal-card">
      <span>${type} - ${FUNCTION_LABELS[type]}</span>
      <strong>${subtotals[type]}</strong>
    </article>
  `).join("");
}

function renderGsc() {
  dom.gscContainer.innerHTML = GSC_DEFINITIONS.map((item, index) => {
    const currentValue = clampValue(state.gscValues[item.key]);
    return `
      <article class="gsc-card">
        <div class="gsc-top">
          <div class="gsc-title">
            <span class="gsc-index">${index + 1}</span>
            <strong>${item.name}</strong>
          </div>
          <span class="tooltip" tabindex="0" data-tooltip="${escapeHtml(item.description)}">?</span>
        </div>
        <div class="gsc-controls">
          <input class="range-input" type="range" min="0" max="5" step="1" value="${currentValue}" data-gsc-key="${item.key}" aria-label="${item.name}">
          <input class="compact-input gsc-number" type="number" min="0" max="5" step="1" value="${currentValue}" data-gsc-key="${item.key}" aria-label="${item.name} valor numerico">
        </div>
      </article>
    `;
  }).join("");
}

function renderResultsOnly() {
  const totals = calculateTotals();
  const formulaText = `AFP = ${totals.ufp} x ${totals.vaf.toFixed(2)} = ${totals.afp.toFixed(2)}`;

  dom.ufpInlineTotal.textContent = `${totals.ufp} UFP`;
  dom.ufpValue.textContent = totals.ufp;
  dom.tdiValue.textContent = totals.tdi;
  dom.vafValue.textContent = totals.vaf.toFixed(2);
  dom.vafExactLabel.textContent = `Valor exacto: ${totals.vaf.toFixed(2)}`;
  dom.afpValue.textContent = totals.afp.toFixed(2);
  dom.formulaSummary.textContent = formulaText;

  if (dom.heroUfpValue) {
    dom.heroUfpValue.textContent = totals.ufp;
  }

  if (dom.heroTdiValue) {
    dom.heroTdiValue.textContent = totals.tdi;
  }

  if (dom.heroVafValue) {
    dom.heroVafValue.textContent = totals.vaf.toFixed(2);
  }

  if (dom.heroAfpValue) {
    dom.heroAfpValue.textContent = totals.afp.toFixed(2);
  }

  if (dom.heroFormula) {
    dom.heroFormula.textContent = formulaText;
  }
}

function renderSavedMeasurements() {
  const savedMeasurements = getSavedMeasurements();
  const names = Object.keys(savedMeasurements).sort((a, b) => a.localeCompare(b, "es"));

  dom.savedMeasurementsSelect.innerHTML = [
    "<option value=''>Selecciona una medicion</option>",
    ...names.map((name) => `<option value="${escapeHtml(name)}">${escapeHtml(name)}</option>`)
  ].join("");

  if (state.measurementName && names.includes(state.measurementName)) {
    dom.savedMeasurementsSelect.value = state.measurementName;
  }

  dom.savedMeasurementsList.innerHTML = names.length
    ? names.map((name) => {
        const savedAt = savedMeasurements[name].savedAt
          ? new Date(savedMeasurements[name].savedAt).toLocaleString("es-VE")
          : "Fecha no disponible";
        return `
          <div class="storage-item">
            <div>
              <strong>${escapeHtml(name)}</strong>
              <span>Guardada: ${escapeHtml(savedAt)}</span>
            </div>
            <span>${calculateUfp(savedMeasurements[name].rows || [])} UFP</span>
          </div>
        `;
      }).join("")
    : "<div class='empty-state'>Todavia no hay mediciones guardadas.</div>";
}

function calculateTotals() {
  const ufp = calculateUfp(state.rows);
  const tdi = calculateTdi(state.gscValues);
  const vaf = calculateVaf(tdi);
  const afp = calculateAfp(ufp, vaf);
  return { ufp, tdi, vaf, afp };
}

function getWeight(type, complexity) {
  return FUNCTION_WEIGHTS[type]?.[complexity] ?? 0;
}

function calculateRowPoints(row) {
  return getWeight(row.type, row.complexity);
}

function calculateUfp(rows) {
  return rows.reduce((total, row) => total + calculateRowPoints(row), 0);
}

function calculateSubtotals(rows) {
  return rows.reduce((accumulator, row) => {
    const key = FUNCTION_WEIGHTS[row.type] ? row.type : "EI";
    accumulator[key] += calculateRowPoints({ ...row, type: key });
    return accumulator;
  }, Object.fromEntries(Object.keys(FUNCTION_WEIGHTS).map((type) => [type, 0])));
}

function calculateTdi(gscValues) {
  return GSC_DEFINITIONS.reduce((total, item) => total + clampValue(gscValues[item.key]), 0);
}

function calculateVaf(tdi) {
  return 0.65 + (tdi * 0.01);
}

function calculateAfp(ufp, vaf) {
  return ufp * vaf;
}

function clampValue(value) {
  const numericValue = Number.parseInt(value, 10);
  if (Number.isNaN(numericValue)) {
    return 0;
  }

  return Math.min(5, Math.max(0, numericValue));
}

function getSavedMeasurements() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.measurements)) || {};
  } catch (error) {
    console.warn("No se pudieron leer las mediciones guardadas.", error);
    return {};
  }
}

function buildExportPayload() {
  const totals = calculateTotals();
  return {
    app: "Calculadora de Puntos de Funcion IFPUG",
    version: "1.0.0",
    exportedAt: new Date().toISOString(),
    measurementName: state.measurementName.trim() || "Medicion sin nombre",
    rows: state.rows.map((row) => ({
      ...row,
      points: calculateRowPoints(row)
    })),
    gsc: GSC_DEFINITIONS.map((item) => ({
      id: item.key,
      name: item.name,
      value: clampValue(state.gscValues[item.key])
    })),
    subtotalsByType: calculateSubtotals(state.rows),
    totals
  };
}

function isDirty() {
  const initial = createInitialState();
  const normalizedRows = state.rows.map(({ type, description, complexity }) => ({ type, description, complexity }));
  const initialRows = initial.rows.map(({ type, description, complexity }) => ({ type, description, complexity }));

  return state.measurementName.trim().length > 0 ||
    JSON.stringify(normalizedRows) !== JSON.stringify(initialRows) ||
    JSON.stringify(state.gscValues) !== JSON.stringify(initial.gscValues);
}

function slugify(value) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function showNameError(message) {
  dom.nameError.textContent = message;
  dom.measurementName.setAttribute("aria-invalid", "true");
}

function clearNameError() {
  dom.nameError.textContent = "";
  dom.measurementName.removeAttribute("aria-invalid");
}

function setStatus(message, type = "") {
  dom.statusMessage.className = `status-line ${type}`.trim();
  dom.statusMessage.textContent = message;
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
