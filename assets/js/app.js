import { calculateTripTime, generateCurvePoints, getRegion } from './curves.js';
import { renderChart, exportChartPng } from './chart.js';

const state = { curve: 'C', ratedCurrent: 20, multiple: 6, compare: false };
const $ = selector => document.querySelector(selector);
const refs = {
  canvas: $('#tripChart'), current: $('#ratedCurrent'), range: $('#ratedCurrentRange'),
  multiple: $('#testMultiple'), compare: $('#compareToggle'), table: $('#referenceTable')
};

function formatTime(seconds) {
  if (seconds === null) return 'Sem atuação';
  if (seconds >= 3600) return `${(seconds / 3600).toFixed(1)} h`;
  if (seconds >= 60) return `${(seconds / 60).toFixed(1)} min`;
  if (seconds < 0.1) return `${seconds.toFixed(3)} s`;
  return `${seconds.toFixed(2)} s`;
}

function update() {
  const tripTime = calculateTripTime(state.multiple, state.curve);
  $('#testCurrentText').textContent = `Corrente aplicada: ${(state.ratedCurrent * state.multiple).toLocaleString('pt-BR')} A`;
  $('#resultCurve').textContent = state.curve;
  $('#resultTime').textContent = formatTime(tripTime);
  $('#resultRegion').textContent = `Região ${getRegion(state.multiple, state.curve).toLowerCase()}`;
  renderChart(refs.canvas, state.curve, state.compare, { x: state.multiple, y: tripTime });
  updateTable();
}

function updateTable() {
  const points = [1.13, 1.45, 2, state.multiple, 5, 10, 20]
    .filter((value, index, list) => list.indexOf(value) === index).sort((a, b) => a - b);
  refs.table.innerHTML = points.map(multiple => {
    const time = calculateTripTime(multiple, state.curve);
    return `<tr><td>${multiple.toLocaleString('pt-BR')} × In</td><td>${(multiple * state.ratedCurrent).toLocaleString('pt-BR')} A</td><td>${formatTime(time)}</td><td><span class="badge">${getRegion(multiple, state.curve)}</span></td></tr>`;
  }).join('');
}

function setCurve(curve) {
  state.curve = curve;
  document.querySelectorAll('[data-curve]').forEach(button => button.classList.toggle('active', button.dataset.curve === curve));
  update();
}

document.querySelectorAll('[data-curve]').forEach(button => button.addEventListener('click', () => setCurve(button.dataset.curve)));
refs.current.addEventListener('input', event => {
  state.ratedCurrent = Math.max(1, Math.min(125, Number(event.target.value) || 1)); refs.range.value = state.ratedCurrent; update();
});
refs.range.addEventListener('input', event => { state.ratedCurrent = Number(event.target.value); refs.current.value = state.ratedCurrent; update(); });
refs.multiple.addEventListener('input', event => { state.multiple = Math.max(1.01, Math.min(30, Number(event.target.value) || 1.01)); update(); });
refs.compare.addEventListener('change', event => { state.compare = event.target.checked; update(); });
$('#resetButton').addEventListener('click', () => {
  Object.assign(state, { curve: 'C', ratedCurrent: 20, multiple: 6, compare: false });
  refs.current.value = refs.range.value = 20; refs.multiple.value = 6; refs.compare.checked = false; setCurve('C');
});
$('#themeToggle').addEventListener('click', () => { document.documentElement.classList.toggle('light'); localStorage.setItem('theme', document.documentElement.classList.contains('light') ? 'light' : 'dark'); update(); });
$('#downloadPng').addEventListener('click', exportChartPng);
$('#downloadCsv').addEventListener('click', () => {
  const rows = [['multiplo_I_In', 'corrente_A', 'tempo_s', 'regiao'], ...generateCurvePoints(state.curve).map(point => [point.x.toFixed(4), (point.x * state.ratedCurrent).toFixed(3), point.y.toFixed(6), getRegion(point.x, state.curve)])];
  const blob = new Blob([rows.map(row => row.join(';')).join('\n')], { type: 'text/csv;charset=utf-8' });
  const link = document.createElement('a'); link.download = `curva-${state.curve}.csv`; link.href = URL.createObjectURL(blob); link.click(); URL.revokeObjectURL(link.href);
});

if (localStorage.getItem('theme') === 'light') document.documentElement.classList.add('light');
update();
