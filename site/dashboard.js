"use strict";

const es = {
  territoryLink: "Enlace al territorio",
  registry: "Registro territorial", search: "Buscar por nombre", level: "Nivel territorial", compare: "Comparar con",
  noComparison: "Sin comparación", map: "Mapa territorial esquemático", version: "Versión", resolution: "Resolución",
  spatialCoverage: "Cobertura de la fuente", registryHint: "Selecciona un territorio para consultar su procedencia.",
  draw: "Dibujar piloto", pilotName: "Nombre del piloto", savePilot: "Guardar piloto", cancel: "Cancelar",
  drawHint: "Marca al menos tres vértices sobre el mapa esquemático.", invalidPilot: "Introduce un nombre y un polígono válido.",
  request: "Solicitar cálculo", needsRun: "Oferta, cobertura y acceso requieren cálculo para este corte.",
  queued: "Solicitud guardada en este navegador. Falta conectar un servicio de ejecución.",
  demo: "Registro de cooperativas DeltaX", title: "Disponibilidad y acceso alimentario",
  territory: "Territorio", period: "Mes", export: "Exportar CSV", chart: "Acceso alimentario de los hogares",
  reading: "Porcentaje de hogares de la muestra cuyo presupuesto mensual cubre la canasta alimentaria.",
  table: "Indicadores territoriales", net: "Oferta neta (kg)", perPerson: "kg/persona",
  coverage: "Cobertura (%)", households: "Hogares", access: "Acceso (%)",
  suppression: "Los resultados familiares suprimidos se muestran con un guion.",
  source: "Fuente", date: "Períodos de los datos", method: "Método", confidence: "Confianza",
  all: "Todos", unavailable: "Sin información", loading: "Cargando datos…", failed: "No se pudieron cargar los datos.",
  empty: "No hay resultados para estos filtros.", hidden: "Acceso suprimido",
  filters: "Filtros", otherLanguage: "English", otherLang: "en",
};
const en = {
  territoryLink: "Territory link",
  registry: "Territory registry", search: "Search by name", level: "Territory level", compare: "Compare with",
  noComparison: "No comparison", map: "Schematic territory map", version: "Version", resolution: "Resolution",
  spatialCoverage: "Source coverage", registryHint: "Select a territory to see its provenance.",
  draw: "Draw pilot", pilotName: "Pilot name", savePilot: "Save pilot", cancel: "Cancel",
  drawHint: "Mark at least three vertices on the schematic map.", invalidPilot: "Enter a name and a valid polygon.",
  request: "Request calculation", needsRun: "Supply, coverage and access require calculation for this selection.",
  queued: "Request saved in this browser. A processing service still needs to be connected.",
  demo: "DeltaX cooperative registry", title: "Food availability and access",
  territory: "Territory", period: "Month", export: "Export CSV", chart: "Household food access",
  reading: "Share of sampled households whose monthly budget covers the food basket.",
  table: "Territorial indicators", net: "Net supply (kg)", perPerson: "kg/person",
  coverage: "Coverage (%)", households: "Households", access: "Access (%)",
  suppression: "Suppressed household results are shown with a dash.",
  source: "Source", date: "Data periods", method: "Method", confidence: "Confidence",
  all: "All", unavailable: "Unavailable", loading: "Loading data…", failed: "Data could not be loaded.",
  empty: "No results match these filters.", hidden: "Access suppressed",
  filters: "Filters", otherLanguage: "Español", otherLang: "es",
};
const byId = (id) => document.getElementById(id);
const columns = ["territorio", "mes", "oferta_neta_kg", "oferta_kg_por_persona", "cobertura_pct", "hogares", "acceso_pct"];
let language = "es";
let data;
let selector;
let failed = false;

function selectedRows() {
  const territory = byId("territory").value;
  const comparison = selector.comparison();
  const period = byId("period").value;
  return data.rows.filter((row) => (!territory || registry.key({id: row.territory_id, version: row.territory_version}) === territory ||
    registry.key({id: row.territory_id, version: row.territory_version}) === comparison) && (!period || row.mes === period));
}

function render() {
  const t = language === "es" ? es : en;
  const formatter = new Intl.NumberFormat(language, { maximumFractionDigits: 2 });
  document.documentElement.lang = language;
  document.title = "DeltaX · " + t.title;
  document.querySelectorAll("[data-label]").forEach((element) => { element.textContent = t[element.dataset.label]; });
  byId("language").lang = t.otherLang;
  byId("language").textContent = t.otherLanguage;
  byId("filters").setAttribute("aria-label", t.filters);
  byId("table-region").setAttribute("aria-label", t.table);
  byId("status").textContent = failed ? t.failed : t.loading;
  if (!data) {
    for (const id of ["source", "date", "method", "confidence"]) {
      byId(id).textContent = t.unavailable;
    }
    return;
  }
  byId("period").options[0].textContent = t.all;
  const period = byId("period").value;
  const hasResults = data.rows.some((row) =>
    registry.key({id: row.territory_id, version: row.territory_version}) === selector.active() &&
    (!period || row.mes === period));
  selector.paint(t, language, hasResults, period);
  byId("source").textContent = data.source ?? t.unavailable;
  byId("date").textContent = [...new Set(data.rows.map((row) => row.mes))].sort().join(", ") || t.unavailable;
  byId("method").textContent = data.method ?? t.unavailable;
  byId("confidence").textContent = data.confidence ?? t.unavailable;
  const rows = selectedRows();
  byId("status").textContent = rows.length ? "" : t.empty;
  byId("results").hidden = !rows.length;
  byId("download").disabled = !rows.length;
  byId("rows").replaceChildren(...rows.map((row) => {
    const tr = document.createElement("tr");
    for (const key of columns) {
      const value = row[key];
      tr.insertCell().textContent = typeof value === "number" ? formatter.format(value) : (value ?? "—");
    }
    return tr;
  }));
  byId("chart").replaceChildren(...rows.map((row) => {
    const item = document.createElement("li");
    const name = document.createElement("span");
    name.textContent = row.territorio + " · " + row.mes;
    const value = document.createElement("span");
    if (row.acceso_pct == null) {
      value.textContent = t.hidden;
      item.classList.add("suppressed");
      item.append(name, value);
    } else {
      const bar = document.createElement("progress");
      bar.max = 100;
      bar.value = row.acceso_pct;
      bar.setAttribute("aria-hidden", "true");
      value.textContent = formatter.format(row.acceso_pct) + " %";
      item.append(name, bar, value);
    }
    return item;
  }));
}

function fillFilter(id, key) {
  const select = byId(id);
  const values = [...new Set(data.rows.map((row) => row[key]))].sort();
  select.replaceChildren(new Option("", ""), ...values.map((value) => new Option(value, value)));
  select.disabled = false;
  select.addEventListener("change", render);
}

function csvCell(value) {
  if (value == null) return "";
  if (typeof value === "number") return String(value);
  const text = /^[\s]*[=+@-]|^[\t\r\n]/.test(value) ? "'" + value : value;
  return '"' + text.replaceAll('"', '""') + '"';
}

byId("language").addEventListener("click", () => {
  language = language === "es" ? "en" : "es";
  render();
});
byId("download").addEventListener("click", () => {
  const headings = ["source", "method", "confidence", "territory_id", "territory_version", ...columns];
  const lines = selectedRows().map((row) => headings.map((key) => csvCell(row[key] ?? data[key])).join(","));
  const file = new Blob([[headings.join(","), ...lines].join("\r\n") + "\r\n"], { type: "text/csv;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = "deltax-foodsecurity.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
});
render();
Promise.all([fetch("data.json")
  .then((response) => {
    if (!response.ok) throw new Error("HTTP " + response.status);
    return response.json();
  })
  , registry.load()])
  .then(([payload, territories]) => {
    if (!Array.isArray(payload.rows) || payload.source === "demo" ||
        (payload.rows.length && (typeof payload.source !== "string" || !payload.source.trim()))) throw new Error("Invalid operational dataset");
    const names=new Map(territories.map(r=>[r.id,r.name]));
    if(payload.rows.some(r=>!names.has(r.territory_id)||r.territory_version!==1)) throw new Error("Unknown cooperative in food observations");
    data={...payload,rows:payload.rows.map(r=>({...r,territorio:names.get(r.territory_id)}))};
    selector = registry.mount(territories, byId, render);
    fillFilter("period", "mes");
    render();
  })
  .catch(() => {
    failed = true;
    render();
  });
