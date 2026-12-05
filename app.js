/* ============================================================
   ATLAS CENSO 2022 — lógica de tableros
   Datos: window.CENSO_DATA (extraído de datos_censo_2022.xlsx)
   ============================================================ */

(function () {
  "use strict";

  const D = window.CENSO_DATA;
  if (!D) {
    console.error("No se encontró CENSO_DATA");
    return;
  }

  /* ---------------- utilidades ---------------- */
  const nf = new Intl.NumberFormat("es-AR");
  const nf1 = new Intl.NumberFormat("es-AR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const nfc = new Intl.NumberFormat("es-AR", { notation: "compact", maximumFractionDigits: 1 });

  const fmtInt = (v) => nf.format(Math.round(v));
  const fmt1 = (v) => nf1.format(v);
  const fmtPct = (v) => nf1.format(v) + " %";
  const fmtCompact = (v) => nfc.format(v);

  const shortName = {
    "Ciudad Autónoma de Buenos Aires": "CABA",
    "Santiago del Estero": "Sgo. del Estero",
    "Tierra del Fuego": "Tierra del Fuego",
  };
  const sName = (n) => shortName[n] || n;

  const norm = (s) =>
    s.toString().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

  const COLORS = {
    sky: "#ff2b3d",      // rojo principal
    sun: "#ffc857",      // oro
    coral: "#ff6b5a",    // coral
    mint: "#f5f5f5",     // blanco
    violet: "#b30d1c",   // rojo profundo
    lime: "#ff9aa5",     // rosa
    rose: "#ff9aa5",     // rosa
    orange: "#ff8a5c",   // naranja rojizo
    grey: "#bda6a6",     // gris cálido
  };

  const TICK = "#d7a0a5";
  const GRID = "rgba(255, 80, 90, 0.12)";
  const TEXT = "#fff4f4";

  /* ---------------- tema global de Chart.js ---------------- */
  Chart.defaults.font.family = "'Inter', system-ui, sans-serif";
  Chart.defaults.font.size = 11.5;
  Chart.defaults.color = TICK;
  Chart.defaults.borderColor = GRID;

  function baseOptions(extra) {
    const base = {
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 1000, easing: "easeOutQuart" },
      layout: { padding: { top: 6, right: 6 } },
      plugins: {
        legend: {
          labels: {
            color: "#f2dada",
            usePointStyle: true,
            pointStyle: "circle",
            boxWidth: 9,
            boxHeight: 9,
            padding: 14,
            font: { size: 11 },
          },
        },
        tooltip: {
          backgroundColor: "rgba(20, 3, 6, 0.97)",
          borderColor: "rgba(255, 90, 100, 0.30)",
          borderWidth: 1,
          titleColor: TEXT,
          bodyColor: "#f2dada",
          titleFont: { family: "'Space Grotesk', sans-serif", size: 12.5, weight: "600" },
          bodyFont: { size: 12 },
          padding: 12,
          cornerRadius: 10,
          boxPadding: 5,
          displayColors: true,
        },
      },
    };
    return deepMerge(base, extra || {});
  }

  function deepMerge(a, b) {
    const out = Array.isArray(a) ? a.slice() : Object.assign({}, a);
    for (const k in b) {
      if (b[k] && typeof b[k] === "object" && !Array.isArray(b[k]) && a && typeof a[k] === "object" && !Array.isArray(a[k])) {
        out[k] = deepMerge(a[k], b[k]);
      } else {
        out[k] = b[k];
      }
    }
    return out;
  }

  function axis(extra) {
    return Object.assign(
      {
        grid: { color: GRID, drawBorder: false },
        ticks: { color: TICK, font: { size: 10.5 } },
      },
      extra || {}
    );
  }

  /* ---------------- plugin: texto al centro de la dona ---------------- */
  const centerText = {
    id: "centerText",
    afterDraw(chart, _args, opts) {
      if (!opts || !opts.text) return;
      const { ctx, chartArea } = chart;
      if (!chartArea) return;
      const x = (chartArea.left + chartArea.right) / 2;
      const y = (chartArea.top + chartArea.bottom) / 2;
      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#fff4f4";
      ctx.font = '700 19px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillText(opts.text, x, y - 6);
      ctx.fillStyle = "#d7a0a5";
      ctx.font = '500 9px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillText(opts.sub, x, y + 14);
      ctx.restore();
    },
  };
  Chart.register(centerText);

  /* ============================================================
     01 · TOTALES — KPI + cobertura
     ============================================================ */
  function renderTotales() {
    const rows = D.totales.rows;
    const find = (needle) => rows.find((r) => r[0] && r[0].includes(needle));

    const defs = [
      { needle: "Población total", label: "Población total", unit: "hab", dec: 0, share: "porcentaje" },
      { needle: "Hogares", label: "Hogares", unit: "", dec: 0, share: "porcentaje" },
      { needle: "Viviendas particulares", label: "Viviendas ocupadas", unit: "", dec: 0, share: "porcentaje" },
      { needle: "Superficie", label: "Superficie", unit: "km²", dec: 0, share: "porcentaje" },
      { needle: "Densidad", label: "Densidad", unit: "hab/km²", dec: 1, share: "densidad" },
      { needle: "Edad mediana", label: "Edad mediana", unit: "años", dec: 0, share: "edad" },
    ];

    const grid = document.getElementById("kpi-grid");
    const esc = document.getElementById("escala-bars");

    defs.forEach((def) => {
      const row = find(def.needle);
      if (!row) return;
      const ar = row[1];
      const cat = row[2];
      const ratio = cat / ar;
      const width = Math.max(2, Math.min(100, ratio * 100));
      let shareTxt;
      if (def.share === "densidad") shareTxt = fmt1(ratio * 100) + " % de la densidad";
      else if (def.share === "edad") shareTxt = Math.round(ar - cat) + " año menos";
      else shareTxt = fmt1(ratio * 100) + " % del país";

      const valueTxt = def.dec === 1 ? fmt1(ar) : fmtInt(ar);

      const el = document.createElement("div");
      el.className = "kpi";
      el.innerHTML = `
        <div class="kpi-label">${def.label}</div>
        <div class="kpi-value">${valueTxt}${def.unit ? ` <span class="kpi-unit">${def.unit}</span>` : ""}</div>
        <div class="kpi-foot"><span>Catamarca <b>${def.dec === 1 ? fmt1(cat) : fmtInt(cat)}</b></span><span class="kpi-share">${shareTxt}</span></div>
        <div class="kpi-bar"><span style="width:${width}%"></span></div>
      `;
      grid.appendChild(el);
    });

    // mini barras de escala
    const escDefs = ["Población total", "Hogares", "Superficie", "Viviendas particulares"];
    const escRows = escDefs.map((n) => find(n)).filter(Boolean);
    const maxRatio = Math.max(...escRows.map((r) => r[2] / r[1]));
    escRows.forEach((r) => {
      const ratio = r[2] / r[1];
      const w = Math.max(3, (ratio / maxRatio) * 100);
      const label = r[0].replace(" (km²)", "").replace("Viviendas particulares ocupadas", "Viviendas ocupadas");
      const div = document.createElement("div");
      div.className = "mini-bar-row";
      div.innerHTML = `
        <div class="mini-bar-top"><span>${label}</span><b>${fmt1(ratio * 100)} %</b></div>
        <div class="mini-bar-track"><div class="mini-bar-fill" style="width:${w}%"></div></div>
      `;
      esc.appendChild(div);
    });

    // cobertura
    const cob = [
      { needle: "internet", label: "Internet" },
      { needle: "computadora", label: "Computadora o tablet" },
      { needle: "agua de red", label: "Agua de red" },
      { needle: "cloaca", label: "Cloaca" },
    ];
    const labels = [], arVals = [], catVals = [];
    cob.forEach((c) => {
      const row = find(c.needle);
      labels.push(c.label);
      arVals.push(row[1]);
      catVals.push(row[2]);
    });

    new Chart(document.getElementById("chartCobertura"), {
      type: "bar",
      data: {
        labels,
        datasets: [
          { label: "Argentina", data: arVals, backgroundColor: COLORS.sky, borderRadius: 4, barPercentage: 0.72, categoryPercentage: 0.66 },
          { label: "Catamarca", data: catVals, backgroundColor: COLORS.sun, borderRadius: 4, barPercentage: 0.72, categoryPercentage: 0.66 },
        ],
      },
      options: baseOptions({
        indexAxis: "y",
        scales: {
          x: axis({ min: 0, max: 100, ticks: { color: TICK, callback: (v) => v + "%" } }),
          y: axis({ grid: { display: false }, ticks: { color: "#f2dada", font: { size: 11.5 } } }),
        },
        plugins: {
          tooltip: { callbacks: { label: (c) => ` ${c.dataset.label}: ${fmt1(c.parsed.x)} %` } },
        },
      }),
    });
  }

  /* ============================================================
     02 · PROVINCIAS — barras, burbujas, tabla
     ============================================================ */
  const provRows = () => D.provincias.rows;
  const provIndex = () => {
    const m = new Map();
    provRows().forEach((r) => m.set(r[0], r));
    return m;
  };

  function renderProvincias() {
    const rows = provRows().slice().sort((a, b) => b[2] - a[2]);
    const labels = rows.map((r) => sName(r[0]));
    const data = rows.map((r) => r[2]);
    const colors = rows.map((r) => (r[0] === "Catamarca" ? COLORS.sun : "rgba(255,43,61,0.78)"));

    new Chart(document.getElementById("chartProvincias"), {
      type: "bar",
      data: { labels, datasets: [{ label: "Población 2022", data, backgroundColor: colors, borderRadius: 4, barPercentage: 0.84 }] },
      options: baseOptions({
        indexAxis: "y",
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (c) => {
                const r = rows[c.dataIndex];
                return [
                  ` Población: ${fmtInt(r[2])}`,
                  ` Crecimiento 2010-2022: ${fmt1(r[3])} %`,
                  ` Densidad: ${fmt1(r[7])} hab/km²`,
                ];
              },
            },
          },
        },
        scales: {
          x: axis({ ticks: { color: TICK, callback: (v) => fmtCompact(v) } }),
          y: axis({ grid: { display: false }, ticks: { color: "#f2dada", font: { size: 10.5 }, autoSkip: false } }),
        },
      }),
    });

    // burbujas
    const maxPop = Math.max(...rows.map((r) => r[2]));
    const bubbles = rows.map((r) => ({
      x: r[6],
      y: r[7],
      r: 6 + Math.sqrt(r[2] / maxPop) * 22,
      name: r[0],
      pop: r[2],
      dens: r[7],
      sup: r[6],
    }));

    new Chart(document.getElementById("chartBurbujas"), {
      type: "bubble",
      data: {
        datasets: [
          {
            label: "Provincias",
            data: bubbles,
            backgroundColor: bubbles.map((b) =>
              b.name === "Catamarca" ? "rgba(255,200,87,0.85)" : "rgba(255,43,61,0.42)"
            ),
            borderColor: bubbles.map((b) => (b.name === "Catamarca" ? COLORS.sun : "rgba(255,43,61,0.9)")),
            borderWidth: 1,
          },
        ],
      },
      options: baseOptions({
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (c) => {
                const b = c.raw;
                return [
                  ` ${b.name}`,
                  ` Población: ${fmtInt(b.pop)}`,
                  ` Densidad: ${fmt1(b.dens)} hab/km²`,
                  ` Superficie: ${fmtInt(b.sup)} km²`,
                ];
              },
            },
          },
        },
        scales: {
          x: axis({
            type: "logarithmic",
            title: { display: true, text: "Superficie (km², log)", color: TICK, font: { size: 10.5 } },
            ticks: { color: TICK, callback: (v) => fmtCompact(v) },
          }),
          y: axis({
            type: "logarithmic",
            title: { display: true, text: "Densidad (hab/km², log)", color: TICK, font: { size: 10.5 } },
            ticks: { color: TICK, callback: (v) => fmtCompact(v) },
          }),
        },
      }),
    });

    renderProvTable();
  }

  function renderProvTable() {
    const tbody = document.getElementById("provTableBody");
    const search = document.getElementById("tableSearch");
    const headers = Array.from(document.querySelectorAll("#provTable thead th"));
    const state = { key: 2, asc: false, q: "" };

    const fmtCol = [
      null,
      fmtInt,
      fmtInt,
      (v) => fmt1(v) + " %",
      fmtInt,
      fmtInt,
      fmtInt,
      (v) => fmt1(v),
    ];

    function draw() {
      let rows = provRows().slice();
      if (state.q) rows = rows.filter((r) => norm(r[0]).includes(state.q));
      if (state.key !== null) {
        rows.sort((a, b) => {
          const va = a[state.key], vb = b[state.key];
          if (typeof va === "string") return state.asc ? va.localeCompare(vb) : vb.localeCompare(va);
          return state.asc ? va - vb : vb - va;
        });
      }
      tbody.innerHTML = rows
        .map((r) => {
          const cls = r[0] === "Catamarca" ? ' class="is-highlight"' : "";
          const cells = r
            .map((v, i) => {
              const txt = i === 0 ? v : fmtCol[i] ? fmtCol[i](v) : v;
              return `<td>${txt}</td>`;
            })
            .join("");
          return `<tr${cls}>${cells}</tr>`;
        })
        .join("");
    }

    headers.forEach((th) => {
      th.addEventListener("click", () => {
        const key = Number(th.dataset.key);
        if (state.key === key) state.asc = !state.asc;
        else {
          state.key = key;
          state.asc = key === 0;
        }
        headers.forEach((h) => h.classList.remove("sorted", "asc"));
        th.classList.add("sorted");
        if (state.asc) th.classList.add("asc");
        draw();
      });
    });

    if (search) {
      search.addEventListener("input", () => {
        state.q = norm(search.value.trim());
        draw();
      });
    }

    // estado inicial: población 2022 desc
    headers.forEach((h) => h.classList.remove("sorted", "asc"));
    headers[2].classList.add("sorted");
    draw();
  }

  /* ============================================================
     03 · COCINA — barras apiladas 100%
     ============================================================ */
  function renderCocina() {
    const rows = D.cocina.rows.slice();
    const fuels = D.cocina.headers.slice(1, 7);
    const colors = [COLORS.sun, COLORS.sky, COLORS.violet, COLORS.coral, COLORS.mint, COLORS.grey];

    // ordenar por % de gas de red ascendente
    rows.sort((a, b) => a[2] / a[7] - b[2] / b[7]);

    const labels = rows.map((r) => sName(r[0]));
    const datasets = fuels.map((f, i) => ({
      label: f,
      data: rows.map((r) => (r[i + 1] / r[7]) * 100),
      backgroundColor: colors[i],
      borderRadius: i === fuels.length - 1 ? 3 : 0,
      barPercentage: 0.86,
    }));

    new Chart(document.getElementById("chartCocina"), {
      type: "bar",
      data: { labels, datasets },
      options: baseOptions({
        indexAxis: "y",
        scales: {
          x: axis({ stacked: true, min: 0, max: 100, ticks: { color: TICK, callback: (v) => v + "%" } }),
          y: axis({ stacked: true, grid: { display: false }, ticks: { color: "#f2dada", font: { size: 10.5 }, autoSkip: false } }),
        },
        plugins: {
          legend: { position: "bottom", labels: { color: "#f2dada", usePointStyle: true, pointStyle: "circle", boxWidth: 9, boxHeight: 9, padding: 14, font: { size: 10.5 } } },
          tooltip: {
            callbacks: {
              label: (c) => ` ${c.dataset.label}: ${fmt1(c.parsed.x)} %`,
              footer: (items) => {
                const r = rows[items[0].dataIndex];
                return `Hogares: ${fmtInt(r[7])}`;
              },
            },
          },
        },
      }),
    });
  }

  /* ============================================================
     04 · SERVICIOS — mapa de calor
     ============================================================ */
  function renderHeatmap() {
    const headers = D.servicios.headers; // Provincia + 5
    const services = headers.slice(1);
    const rows = D.servicios.rows.slice();
    const el = document.getElementById("heatmap");
    const legend = document.getElementById("heatmap-legend");
    const state = { col: null, asc: false };

    const stops = [
      [0, [34, 5, 9]],
      [40, [109, 7, 16]],
      [65, [179, 13, 28]],
      [82, [227, 6, 19]],
      [92, [255, 107, 90]],
      [100, [255, 200, 87]],
    ];

    function colorFor(v) {
      v = Math.max(0, Math.min(100, v));
      for (let i = 0; i < stops.length - 1; i++) {
        const [v0, c0] = stops[i];
        const [v1, c1] = stops[i + 1];
        if (v <= v1) {
          const t = (v - v0) / (v1 - v0);
          const c = c0.map((x, j) => Math.round(x + (c1[j] - x) * t));
          return { bg: `rgb(${c[0]},${c[1]},${c[2]})`, dark: luminance(c) > 145 };
        }
      }
      const c = stops[stops.length - 1][1];
      return { bg: `rgb(${c[0]},${c[1]},${c[2]})`, dark: luminance(c) > 145 };
    }

    function luminance(c) {
      return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
    }

    function draw() {
      let data = rows.slice();
      if (state.col !== null) {
        data.sort((a, b) => (state.asc ? a[state.col + 1] - b[state.col + 1] : b[state.col + 1] - a[state.col + 1]));
      }

      el.innerHTML = "";
      const corner = document.createElement("div");
      corner.className = "hm-head corner";
      corner.textContent = "Provincia";
      el.appendChild(corner);

      services.forEach((s, i) => {
        const h = document.createElement("div");
        h.className = "hm-head" + (state.col === i ? " active" : "");
        h.textContent = s.replace(" (%)", "");
        h.title = "Ordenar por " + s.replace(" (%)", "");
        h.addEventListener("click", () => {
          if (state.col === i) state.asc = !state.asc;
          else { state.col = i; state.asc = false; }
          draw();
        });
        el.appendChild(h);
      });

      data.forEach((r) => {
        const prov = document.createElement("div");
        prov.className = "hm-prov" + (r[0] === "Catamarca" ? " is-cat" : "");
        prov.textContent = r[0];
        el.appendChild(prov);

        services.forEach((s, i) => {
          const v = r[i + 1];
          const { bg, dark } = colorFor(v);
          const cell = document.createElement("div");
          cell.className = "hm-cell" + (r[0] === "Catamarca" ? " is-cat" : "");
          cell.style.background = bg;
          cell.style.color = dark ? "#2a0508" : "#fff4f4";
          cell.textContent = fmt1(v);
          cell.title = `${r[0]} · ${s.replace(" (%)", "")}: ${fmt1(v)} %`;
          el.appendChild(cell);
        });
      });
    }

    legend.innerHTML = `<span>0 %</span><span class="scale-bar"></span><span>100 %</span><span style="margin-left:8px">· menor cobertura a mayor cobertura</span>`;
    draw();
  }

  /* ============================================================
     05 · CATAMARCA VS PAÍS — radar
     ============================================================ */
  function renderRadar() {
    const rows = D.catamarcaPais.rows;
    const labels = rows.map((r) => r[0].replace(" (% de personas)", "").replace(" para cocinar", ""));
    const ar = rows.map((r) => r[1]);
    const cat = rows.map((r) => r[2]);

    new Chart(document.getElementById("chartRadar"), {
      type: "radar",
      data: {
        labels,
        datasets: [
          {
            label: "Argentina",
            data: ar,
            borderColor: COLORS.sky,
            backgroundColor: "rgba(255,43,61,0.14)",
            pointBackgroundColor: COLORS.sky,
            pointBorderColor: "#140306",
            pointRadius: 4,
            borderWidth: 2,
          },
          {
            label: "Catamarca",
            data: cat,
            borderColor: COLORS.sun,
            backgroundColor: "rgba(255,200,87,0.16)",
            pointBackgroundColor: COLORS.sun,
            pointBorderColor: "#140306",
            pointRadius: 4,
            borderWidth: 2,
          },
        ],
      },
      options: baseOptions({
        scales: {
          r: {
            min: 0,
            max: 100,
            angleLines: { color: GRID },
            grid: { color: GRID },
            pointLabels: { color: "#f2dada", font: { size: 10.5 } },
            ticks: { color: TICK, backdropColor: "transparent", stepSize: 25, font: { size: 9 } },
          },
        },
        plugins: {
          tooltip: { callbacks: { label: (c) => ` ${c.dataset.label}: ${fmt1(c.parsed.r)} %` } },
        },
      }),
    });
  }

  /* ============================================================
     06 · DENSIDAD E INTERNET — dispersión
     ============================================================ */
  function renderScatter() {
    const pi = provIndex();
    const rows = D.densidadInternet.rows.map((r) => {
      const p = pi.get(r[0]);
      return { name: r[0], dens: r[1], internet: r[2], pop: p ? p[2] : 0 };
    });
    const maxPop = Math.max(...rows.map((r) => r.pop));
    const radiusFor = (pop) => 5 + Math.sqrt(pop / maxPop) * 16;

    const chart = new Chart(document.getElementById("chartScatter"), {
      type: "scatter",
      data: {
        datasets: [
          {
            label: "Provincias",
            data: rows.map((r) => ({ x: r.dens, y: r.internet, r: radiusFor(r.pop), name: r.name, pop: r.pop })),
            backgroundColor: (ctx) => {
              const raw = ctx.raw;
              return raw && raw.name === "Catamarca" ? "rgba(255,200,87,0.9)" : "rgba(255,43,61,0.5)";
            },
            borderColor: (ctx) => {
              const raw = ctx.raw;
              return raw && raw.name === "Catamarca" ? COLORS.sun : "rgba(255,43,61,0.95)";
            },
            borderWidth: 1.5,
          },
        ],
      },
      options: baseOptions({
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (c) => {
                const b = c.raw;
                return [` ${b.name}`, ` Densidad: ${fmt1(b.x)} hab/km²`, ` Internet: ${fmt1(b.y)} %`, ` Población: ${fmtInt(b.pop)}`];
              },
            },
          },
        },
        scales: {
          x: axis({
            type: "logarithmic",
            title: { display: true, text: "Densidad (hab/km², log)", color: TICK, font: { size: 10.5 } },
            ticks: { color: TICK, callback: (v) => fmtCompact(v) },
          }),
          y: axis({
            min: 40,
            max: 95,
            title: { display: true, text: "Hogares con internet (%)", color: TICK, font: { size: 10.5 } },
            ticks: { color: TICK, callback: (v) => v + "%" },
          }),
        },
      }),
    });

    const note = document.getElementById("corrNote");
    const toggle = document.getElementById("toggleCaba");

    function updateNote(dataRows) {
      const r = pearson(dataRows.map((d) => Math.log10(d.dens)), dataRows.map((d) => d.internet));
      note.textContent = `Correlación de Pearson (log densidad vs. internet): r = ${nf1.format(r)} · ${dataRows.length} jurisdicciones`;
    }

    function applyFilter() {
      const exclude = toggle.checked;
      const shown = rows.filter((r) => !(exclude && r.name === "Ciudad Autónoma de Buenos Aires"));
      chart.data.datasets[0].data = shown.map((r) => ({ x: r.dens, y: r.internet, r: radiusFor(r.pop), name: r.name, pop: r.pop }));
      chart.update();
      updateNote(shown);
    }

    toggle.addEventListener("change", applyFilter);
    updateNote(rows);
  }

  function pearson(xs, ys) {
    const n = xs.length;
    const mx = xs.reduce((a, b) => a + b, 0) / n;
    const my = ys.reduce((a, b) => a + b, 0) / n;
    let num = 0, dx = 0, dy = 0;
    for (let i = 0; i < n; i++) {
      const a = xs[i] - mx, b = ys[i] - my;
      num += a * b; dx += a * a; dy += b * b;
    }
    return num / Math.sqrt(dx * dy);
  }

  /* ============================================================
     07 · CENSOS 1869-2022 — línea/área
     ============================================================ */
  function renderCensos() {
    const rows = D.censos.rows;
    const labels = rows.map((r) => String(r[0]));
    const data = rows.map((r) => r[1]);

    new Chart(document.getElementById("chartCensos"), {
      type: "line",
      data: {
        labels,
        datasets: [
          {
            label: "Población total",
            data,
            borderColor: COLORS.sky,
            backgroundColor: (ctx) => {
              const { chart } = ctx;
              const { ctx: c, chartArea } = chart;
              if (!chartArea) return "rgba(255,43,61,0.18)";
              const g = c.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
              g.addColorStop(0, "rgba(255,43,61,0.34)");
              g.addColorStop(1, "rgba(255,43,61,0)");
              return g;
            },
            fill: true,
            tension: 0.35,
            borderWidth: 2.5,
            pointBackgroundColor: COLORS.sun,
            pointBorderColor: "#140306",
            pointBorderWidth: 2,
            pointRadius: 4.5,
            pointHoverRadius: 7,
          },
        ],
      },
      options: baseOptions({
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              title: (items) => `Censo ${items[0].label}`,
              label: (c) => ` Población: ${fmtInt(c.parsed.y)}`,
            },
          },
        },
        scales: {
          x: axis({ grid: { display: false }, ticks: { color: TICK, font: { size: 10.5 } } }),
          y: axis({ beginAtZero: true, ticks: { color: TICK, callback: (v) => fmtCompact(v) } }),
        },
      }),
    });
  }

  /* ============================================================
     08 · MAYORES DE 65 — dos líneas
     ============================================================ */
  function renderMayores() {
    const rows = D.mayores65.rows;
    const labels = rows.map((r) => String(r[0]));

    new Chart(document.getElementById("chartMayores"), {
      type: "line",
      data: {
        labels,
        datasets: [
          {
            label: "Argentina",
            data: rows.map((r) => r[1]),
            borderColor: COLORS.sky,
            backgroundColor: "rgba(255,43,61,0.10)",
            fill: true,
            tension: 0.35,
            borderWidth: 2.5,
            pointRadius: 4,
            pointBackgroundColor: COLORS.sky,
            pointBorderColor: "#140306",
            pointBorderWidth: 2,
          },
          {
            label: "Catamarca",
            data: rows.map((r) => r[2]),
            borderColor: COLORS.sun,
            backgroundColor: "rgba(255,200,87,0.08)",
            fill: true,
            tension: 0.35,
            borderWidth: 2.5,
            pointRadius: 4,
            pointBackgroundColor: COLORS.sun,
            pointBorderColor: "#140306",
            pointBorderWidth: 2,
          },
        ],
      },
      options: baseOptions({
        interaction: { mode: "index", intersect: false },
        plugins: {
          tooltip: { callbacks: { label: (c) => ` ${c.dataset.label}: ${fmt1(c.parsed.y)} %` } },
        },
        scales: {
          x: axis({ grid: { display: false } }),
          y: axis({ beginAtZero: true, ticks: { color: TICK, callback: (v) => v + "%" } }),
        },
      }),
    });
  }

  /* ============================================================
     09 · SALUD Y SEXO — donas
     ============================================================ */
  function renderDonuts() {
    const rows = D.saludSexo.rows;
    const get = (i) => ({ ar: rows[i][1], cat: rows[i][2] });

    const saludLabels = ["Obra social o prepaga", "Planes estatales", "No tiene"];
    const saludColors = [COLORS.mint, COLORS.sky, COLORS.coral];
    const saludIdx = [0, 1, 2];

    const sexoLabels = ["Mujeres", "Varones"];
    const sexoColors = [COLORS.rose, COLORS.mint];
    const sexoIdx = [3, 4];

    function makeDonut(id, labels, colors, idx, col) {
      const data = idx.map((i) => rows[i][col]);
      const total = data.reduce((a, b) => a + b, 0);
      new Chart(document.getElementById(id), {
        type: "doughnut",
        data: {
          labels,
          datasets: [
            {
              data,
              backgroundColor: colors,
              borderColor: "#140306",
              borderWidth: 2,
              hoverOffset: 6,
            },
          ],
        },
        options: baseOptions({
          cutout: "68%",
          layout: { padding: 4 },
          plugins: {
            legend: { position: "bottom", labels: { color: "#f2dada", usePointStyle: true, pointStyle: "circle", boxWidth: 8, boxHeight: 8, padding: 10, font: { size: 10 } } },
            centerText: { text: fmtCompact(total), sub: "PERSONAS" },
            tooltip: {
              callbacks: {
                label: (c) => {
                  const pct = (c.parsed / total) * 100;
                  return ` ${c.label}: ${fmtInt(c.parsed)} (${fmt1(pct)} %)`;
                },
              },
            },
          },
        }),
      });
    }

    makeDonut("chartSaludAR", saludLabels, saludColors, saludIdx, "ar");
    makeDonut("chartSaludCat", saludLabels, saludColors, saludIdx, "cat");
    makeDonut("chartSexoAR", sexoLabels, sexoColors, sexoIdx, "ar");
    makeDonut("chartSexoCat", sexoLabels, sexoColors, sexoIdx, "cat");
  }

  /* ============================================================
     10 · EDUCACIÓN — embudo + nivel
     ============================================================ */
  function renderEducacion() {
    const rows = D.educacion.rows;
    const max = rows[0][1];
    const colors = [COLORS.mint, COLORS.sky, COLORS.violet, COLORS.orange, COLORS.coral];
    const holder = document.getElementById("funnel");

    rows.forEach((r, i) => {
      const name = r[0];
      const val = r[1];
      const pct = (val / max) * 100;
      const item = document.createElement("div");
      item.className = "funnel-item";
      item.innerHTML = `
        <div class="funnel-top">
          <span class="funnel-name">${name}</span>
          <span class="funnel-val">${fmtInt(val)} · ${fmt1(pct)} %</span>
        </div>
        <div class="funnel-track"><div class="funnel-fill" style="background:${colors[i]};width:0"></div></div>
      `;
      holder.appendChild(item);
      requestAnimationFrame(() => {
        item.querySelector(".funnel-fill").style.width = Math.max(2, pct) + "%";
      });
    });

    // nivel educativo
    const nrows = D.nivelEducativo.rows.filter((r) => r[2] !== null && r[3] !== null);
    new Chart(document.getElementById("chartNivel"), {
      type: "bar",
      data: {
        labels: nrows.map((r) => r[0]),
        datasets: [
          {
            label: "Completo",
            data: nrows.map((r) => r[3]),
            backgroundColor: COLORS.mint,
            borderRadius: 3,
          },
          {
            label: "Incompleto",
            data: nrows.map((r) => r[2]),
            backgroundColor: COLORS.sun,
            borderRadius: 3,
          },
        ],
      },
      options: baseOptions({
        indexAxis: "y",
        scales: {
          x: axis({ stacked: true, ticks: { color: TICK, callback: (v) => fmtCompact(v) } }),
          y: axis({ stacked: true, grid: { display: false }, ticks: { color: "#f2dada", font: { size: 10.5 } } }),
        },
        plugins: {
          tooltip: {
            callbacks: {
              label: (c) => ` ${c.dataset.label}: ${fmtInt(c.parsed.x)}`,
              afterBody: (items) => {
                const r = nrows[items[0].dataIndex];
                return `Total: ${fmtInt(r[1])}`;
              },
            },
          },
        },
      }),
    });
  }

  /* ============================================================
     11 · EDADES — pirámide
     ============================================================ */
  function renderPiramide() {
    const rows = D.edades.rows.slice().reverse(); // jóvenes abajo
    const labels = rows.map((r) => r[0]);
    const mujeres = rows.map((r) => -r[1]);
    const varones = rows.map((r) => r[2]);
    const max = Math.max(...rows.map((r) => Math.max(r[1], r[2])));

    new Chart(document.getElementById("chartPiramide"), {
      type: "bar",
      data: {
        labels,
        datasets: [
          {
            label: "Mujeres",
            data: mujeres,
            backgroundColor: COLORS.rose,
            borderRadius: 2,
            barPercentage: 0.92,
          },
          {
            label: "Varones",
            data: varones,
            backgroundColor: COLORS.mint,
            borderRadius: 2,
            barPercentage: 0.92,
          },
        ],
      },
      options: baseOptions({
        indexAxis: "y",
        scales: {
          x: axis({
            min: -max * 1.02,
            max: max * 1.02,
            ticks: { color: TICK, callback: (v) => fmtCompact(Math.abs(v)) },
          }),
          y: axis({ grid: { display: false }, ticks: { color: "#f2dada", font: { size: 10.5 }, autoSkip: false } }),
        },
        plugins: {
          tooltip: {
            callbacks: {
              label: (c) => ` ${c.dataset.label}: ${fmtInt(Math.abs(c.parsed.x))}`,
            },
          },
        },
      }),
    });
  }

  /* ============================================================
     12 · DEPARTAMENTOS DE CATAMARCA
     ============================================================ */
  function renderDeptos() {
    const rows = D.deptosCatamarca.rows.slice().sort((a, b) => b[2] - a[2]);
    new Chart(document.getElementById("chartDeptos"), {
      type: "bar",
      data: {
        labels: rows.map((r) => r[0]),
        datasets: [
          {
            label: "Población 2022",
            data: rows.map((r) => r[2]),
            backgroundColor: rows.map((r) => (r[0] === "Capital" ? COLORS.sun : "rgba(255,43,61,0.62)")),
            borderColor: rows.map((r) => (r[0] === "Capital" ? COLORS.sun : "rgba(255,43,61,0.95)")),
            borderWidth: 1,
            borderRadius: 4,
            barPercentage: 0.82,
          },
        ],
      },
      options: baseOptions({
        indexAxis: "y",
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (c) => {
                const r = rows[c.dataIndex];
                return [` Población 2022: ${fmtInt(r[2])}`, ` Población 2010: ${fmtInt(r[1])}`, ` Variación: +${fmtInt(r[3])} (${fmt1(r[4])} %)`];
              },
            },
          },
        },
        scales: {
          x: axis({ ticks: { color: TICK, callback: (v) => fmtCompact(v) } }),
          y: axis({ grid: { display: false }, ticks: { color: "#f2dada", font: { size: 10.5 }, autoSkip: false } }),
        },
      }),
    });
  }

  /* ============================================================
     INTERACCIÓN DE PÁGINA
     ============================================================ */
  function animateCounters() {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.querySelectorAll("[data-count]").forEach((el) => {
      const target = Number(el.dataset.count);
      if (reduce) {
        el.textContent = fmtInt(target);
        return;
      }
      const duration = 1600;
      const start = performance.now();
      function tick(now) {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = fmtInt(Math.round(target * eased));
        if (t < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
  }

  function setupReveal() {
    const items = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      items.forEach((i) => i.classList.add("in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    items.forEach((i) => io.observe(i));
  }

  function setupNav() {
    const links = Array.from(document.querySelectorAll(".nav a"));
    const map = new Map();
    links.forEach((l) => {
      const id = l.getAttribute("href").slice(1);
      const sec = document.getElementById(id);
      if (sec) map.set(sec, l);
    });
    if (!("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            links.forEach((l) => l.classList.remove("is-active"));
            const l = map.get(e.target);
            if (l) l.classList.add("is-active");
          }
        });
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
    );
    map.forEach((_l, sec) => io.observe(sec));
  }

  function setupProgress() {
    const bar = document.getElementById("progressbar");
    function update() {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      const p = max > 0 ? (h.scrollTop / max) * 100 : 0;
      bar.style.width = p + "%";
    }
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  /* ============================================================
     INIT
     ============================================================ */
  function init() {
    renderTotales();
    renderProvincias();
    renderCocina();
    renderHeatmap();
    renderRadar();
    renderScatter();
    renderCensos();
    renderMayores();
    renderDonuts();
    renderEducacion();
    renderPiramide();
    renderDeptos();

    animateCounters();
    setupReveal();
    setupNav();
    setupProgress();
  }

  init();
})();
