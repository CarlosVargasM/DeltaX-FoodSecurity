"use strict";

// Shared wire format. Storage events synchronize compatible tabs on this origin.
const registry = (() => {
  const selectionKey = "deltax.territory.selection.v1";
  const pilotsKey = "deltax.territory.pilots.v1";
  const requestPrefix = "deltax.foodsecurity.requests.v1.";
  const types = ["country", "department", "municipality", "community", "cooperative", "producer", "farm", "parcel"];
  const labels = {
    es: ["País", "Departamento", "Municipio", "Comunidad", "Cooperativa", "Productor", "Finca", "Parcela"],
    en: ["Country", "Department", "Municipality", "Community", "Cooperative", "Producer", "Farm", "Parcel"],
  };
  const key = (item) => JSON.stringify([item.id, item.version]);
  const normalize = (value) => value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  const read = (name, fallback) => JSON.parse(localStorage.getItem(name) ?? JSON.stringify(fallback));
  const write = (name, value) => localStorage.setItem(name, JSON.stringify(value));
  const rings = (geometry) => {
    if (geometry?.type === "Polygon") return geometry.coordinates;
    if (geometry?.type === "MultiPolygon") return geometry.coordinates.flat();
    return [];
  };
  async function load() {
    const response = await fetch("registry.json");
    if (!response.ok) throw new Error("HTTP " + response.status);
    const payload = await response.json();
    if (payload.schema !== 1 || !Array.isArray(payload.territories)) throw new Error("Invalid territory registry");
    return payload.territories;
  }

  function mount(base, byId, render) {
    const main = byId("territory");
    const compare = byId("compare-territory");
    const map = byId("territory-map");
    const form = byId("pilot-form");
    let saved = read(pilotsKey, []);
    let points = null;
    const publicSelection = (value) => base.some((item) => item.coverage === "demo" && key(item) === value);
    const sharedSelection = new URLSearchParams(location.hash.slice(1)).get("territory");
    let active = publicSelection(sharedSelection) ? sharedSelection : read(selectionKey, "");
    let message = "";
    const items = () => [...base, ...saved];
    const matches = (item) => normalize(item.name).includes(normalize(byId("territory-search").value.trim())) &&
      (!byId("territory-type").value || item.type === byId("territory-type").value);
    const svg = (tag) => document.createElementNS("http://www.w3.org/2000/svg", tag);

    function select(value) {
      write(selectionKey, value);
      active = value;
      const context = new URLSearchParams(location.hash.slice(1));
      if (context.has("territory") && context.get("territory") !== value) {
        context.delete("territory");
        history.replaceState(null, "", context.size ? "#" + context : location.pathname + location.search);
      }
      render();
    }

    function dimensions() {
      const coords = items().flatMap((item) => rings(item.geometry).flat());
      if (!coords.length) return [-180, -90, 180, 90];
      const xs = coords.map(([x]) => x);
      const ys = coords.map(([, y]) => y);
      return [Math.min(...xs) - 1, Math.min(...ys) - 1, Math.max(...xs) + 1, Math.max(...ys) + 1];
    }

    function paint(t, lang, hasResults, period) {
      for (const [id, first] of [["territory-type", t.all], ["pilot-type", null]]) {
        const picker = byId(id);
        const value = picker.value;
        picker.replaceChildren(...types.map((type, i) => new Option(labels[lang][i], type)));
        if (first) picker.prepend(new Option(first, ""));
        if ([...picker.options].some((option) => option.value === value)) picker.value = value;
      }
      const visible = items().filter((item) => matches(item));
      const other = compare.value;
      main.replaceChildren(new Option(t.all, ""), ...items().filter((item) => matches(item) || key(item) === active)
        .map((item) => new Option(item.name, key(item))));
      main.value = [...main.options].some((option) => option.value === active) ? active : "";
      compare.replaceChildren(new Option(t.noComparison, ""), ...items().filter((item) => key(item) !== main.value)
        .map((item) => new Option(item.name, key(item))));
      compare.value = [...compare.options].some((option) => option.value === other) ? other : "";
      main.disabled = false;
      const [left, bottom, right, top] = dimensions();
      const project = ([x, y]) => [(x - left) * 640 / (right - left), (top - y) * 260 / (top - bottom)];
      map.querySelectorAll("path, polyline").forEach((element) => element.remove());
      for (const item of visible) {
        const shape = svg("path");
        const polygon = rings(item.geometry);
        if (!polygon.length) continue;
        shape.setAttribute("d", polygon.map((ring) => "M" + ring.map(project).join(" L") + " Z").join(" "));
        shape.setAttribute("fill-rule", "evenodd");
        shape.setAttribute("tabindex", points ? "-1" : "0");
        shape.setAttribute("role", "button");
        shape.setAttribute("aria-label", item.name);
        shape.setAttribute("aria-pressed", String(key(item) === main.value));
        shape.classList.toggle("active", key(item) === main.value);
        shape.classList.toggle("comparison", key(item) === compare.value);
        shape.addEventListener("click", () => { if (!points) select(key(item)); });
        shape.addEventListener("keydown", (event) => {
          if (!points && ["Enter", " "].includes(event.key)) {
            event.preventDefault();
            select(key(item));
            [...map.querySelectorAll("path")].find((node) => node.getAttribute("aria-label") === item.name)?.focus();
          }
        });
        map.append(shape);
      }
      if (points?.length) {
        const line = svg("polyline");
        line.setAttribute("points", points.map(project).join(" "));
        map.append(line);
      }
      const selected = items().find((item) => key(item) === main.value);
      byId("territory-meta").textContent = selected
        ? [selected.name, labels[lang][types.indexOf(selected.type)], selected.source, selected.date,
          t.version + " " + selected.version, t.resolution + " " + (selected.resolution ?? t.unavailable),
          t.spatialCoverage + " " + (selected.coverage === "demo" ? t.demo : selected.coverage ?? t.unavailable)].join(" · ")
        : t.registryHint;
      const share = byId("share-territory");
      share.hidden = !publicSelection(main.value);
      if (share.hidden) {
        share.removeAttribute("href");
      } else {
        share.href = "#" + new URLSearchParams({territory: main.value});
      }
      const request = byId("request-run");
      request.hidden = !selected || hasResults;
      const runKey = requestPrefix + JSON.stringify([main.value, period]);
      request.disabled = Boolean(read(runKey, null));
      byId("registry-status").textContent = message ? t[message]
        : points ? t.drawHint : request.hidden ? "" : request.disabled ? t.queued : t.needsRun;
      request.onclick = () => {
        write(runKey, { territory: selected.id, version: selected.version, period: period || null, status: "local-pending", requestedAt: new Date().toISOString() });
        render();
      };
      map.onclick = (event) => {
        if (!points) return;
        const position = new DOMPoint(event.clientX, event.clientY).matrixTransform(map.getScreenCTM().inverse());
        const x = position.x * (right - left) / 640 + left;
        const y = top - position.y * (top - bottom) / 260;
        if (position.x >= 0 && position.x <= 640 && position.y >= 0 && position.y <= 260 &&
            Math.abs(x) <= 180 && Math.abs(y) <= 90) {
          points.push([x, y]);
          message = "";
          render();
        }
      };
    }

    function stopDrawing() {
      points = null;
      message = "";
      form.hidden = true;
      form.reset();
    }
    byId("draw-territory").onclick = () => {
      points = [];
      message = "";
      form.hidden = false;
      render();
      byId("pilot-name").focus();
    };
    byId("cancel-territory").onclick = () => { stopDrawing(); render(); };
    form.onsubmit = (event) => {
      event.preventDefault();
      const name = byId("pilot-name").value.trim();
      const ring = points && [...points, points[0]];
      const area = points?.length >= 3 && points.reduce((total, [x, y], i) => {
        const [nextX, nextY] = ring[i + 1];
        return total + x * nextY - nextX * y;
      }, 0);
      if (!name || !area || new Set(points.map((point) => JSON.stringify(point))).size !== points.length) {
        message = "invalidPilot";
        render();
        return;
      }
      const pilot = {
        id: "local:" + crypto.randomUUID(), name, type: byId("pilot-type").value, version: 1,
        source: "Local · demo", date: new Date().toISOString().slice(0, 10),
        resolution: null, coverage: "demo", geometry: { type: "Polygon", coordinates: [ring] },
      };
      saved = [...read(pilotsKey, []), pilot];
      write(pilotsKey, saved);
      stopDrawing();
      byId("territory-search").value = "";
      byId("territory-type").value = "";
      select(key(pilot));
    };
    main.onchange = () => select(main.value);
    compare.onchange = render;
    byId("territory-search").oninput = render;
    byId("territory-type").onchange = render;
    window.addEventListener("hashchange", () => {
      const value = new URLSearchParams(location.hash.slice(1)).get("territory");
      if (publicSelection(value)) select(value);
    });
    window.addEventListener("storage", (event) => {
      if (event.key === selectionKey) active = read(selectionKey, "");
      if (event.key === pilotsKey) saved = read(pilotsKey, []);
      if ([selectionKey, pilotsKey].includes(event.key)) render();
    });
    return { paint, active: () => active, comparison: () => compare.value };
  }
  return { load, mount, key };
})();
