const chart = document.querySelector("#chart");
const tableBody = document.querySelector("#tableBody");
const metric = document.querySelector("#metric");
const status = document.querySelector("#status");
const sum = document.querySelector("#sum");
const max = document.querySelector("#max");
const metricHeader = document.querySelector("#metricHeader");
let rows = [];
const NS = "http://www.w3.org/2000/svg";
function svgElement(tag, attributes = {}, text = "") {
  const el = document.createElementNS(NS, tag);
  for (const [key, value] of Object.entries(attributes))
    el.setAttribute(key, String(value));
  if (text !== "") el.textContent = text;
  return el;
}
function renderTable(key) {
  tableBody.replaceChildren();
  for (const item of rows) {
    const tr = document.createElement("tr");
    const name = document.createElement("td");
    name.textContent = item.month;
    const value = document.createElement("td");
    value.textContent = item[key];
    tr.append(name, value);
    tableBody.append(tr);
  }
}
function drawChart(key) {
  chart.replaceChildren();
  if (!rows.length) return;
  const values = rows.map((row) => row[key]);
  const maximum = Math.max(...values);
  const average = values.reduce((total, value) => total + value, 0) / rows.length;
  const baseline = 310;
  const scale = 238 / (maximum || 1);
  const step = 720 / rows.length;
  const width = Math.min(64, step * 0.64);
  chart.append(svgElement("line", {
    x1: 35, y1: baseline, x2: 765, y2: baseline, stroke: "#64748b",
  }));
  rows.forEach((row, index) => {
    const center = 40 + step * (index + 0.5);
    const height = row[key] * scale;
    const y = baseline - height;
    chart.append(
      svgElement("rect", { x: center - width / 2, y, width, height, rx: 5, fill: "#305fba" }),
      svgElement("text", { x: center, y: y - 9, "text-anchor": "middle", fill: "#172d4a" }, row[key]),
      svgElement("text", { x: center, y: 337, "text-anchor": "middle", fill: "#172d4a" }, row.month),
    );
  });
  const averageY = baseline - average * scale;
  chart.append(
    svgElement("line", { x1: 35, y1: averageY, x2: 765, y2: averageY, stroke: "#a43214", "stroke-dasharray": "6 5" }),
    svgElement("text", { x: 40, y: 38, fill: "#a43214" }, "Среднее: " + average.toLocaleString("ru-RU", { maximumFractionDigits: 1 })),
  );
}

function updateDashboard() {
  const key = metric.value;
  const values = rows.map((row) => row[key]);
  drawChart(key);
  renderTable(key);
  sum.textContent = values.reduce((total, value) => total + value, 0);
  max.textContent = values.length ? Math.max(...values) : 0;
  metricHeader.textContent = metric.selectedOptions[0].textContent;
}

async function loadMetrics() {
  status.textContent = "Получаем показатели…";
  status.classList.remove("error");
  try {
    const response = await fetch("/api/metrics");
    if (!response.ok) throw new Error("HTTP " + response.status);
    const data = await response.json();
    rows = data.items;
    status.textContent = "Данные за " + data.period + " год загружены.";
    updateDashboard();
  } catch (error) {
    status.textContent = "Ошибка: " + error.message;
    status.classList.add("error");
  }
}
metric.addEventListener("change", updateDashboard);
document.querySelector("#reload").addEventListener("click", loadMetrics);
loadMetrics();
