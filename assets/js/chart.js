import { CURVES, generateCurvePoints } from './curves.js';

let chart;

function datasetFor(curve, selected) {
  return {
    label: `Curva ${curve}`,
    data: generateCurvePoints(curve),
    borderColor: CURVES[curve].color,
    backgroundColor: CURVES[curve].color,
    borderWidth: selected ? 3 : 1.5,
    pointRadius: 0,
    tension: 0.18
  };
}

export function renderChart(canvas, selectedCurve, compare, analysisPoint) {
  const visibleCurves = compare ? ['B', 'C', 'D'] : [selectedCurve];
  const datasets = visibleCurves.map(key => datasetFor(key, key === selectedCurve));
  datasets.push({
    label: 'Ponto analisado', data: [analysisPoint], showLine: false,
    pointRadius: 6, pointHoverRadius: 8, pointBackgroundColor: '#ff647c',
    pointBorderColor: '#ffffff', pointBorderWidth: 2
  });

  if (chart) chart.destroy();
  chart = new Chart(canvas, {
    type: 'line', data: { datasets },
    options: {
      responsive: true, maintainAspectRatio: false, parsing: false,
      interaction: { mode: 'nearest', intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: { callbacks: { label: ctx => `${ctx.dataset.label}: ${formatTooltip(ctx.parsed.y)}` } }
      },
      scales: {
        x: { type: 'logarithmic', min: 1, max: 30, title: { display: true, text: 'Múltiplo da corrente nominal (I / In)' }, grid: { color: 'rgba(143,161,182,.13)' }, ticks: { color: '#8fa1b6' } },
        y: { type: 'logarithmic', min: 0.003, max: 10000, title: { display: true, text: 'Tempo de atuação (s)' }, grid: { color: 'rgba(143,161,182,.13)' }, ticks: { color: '#8fa1b6' } }
      }
    }
  });
  renderLegend(visibleCurves);
  return chart;
}

function formatTooltip(seconds) {
  if (seconds >= 60) return `${(seconds / 60).toFixed(1)} min`;
  return `${seconds < 0.1 ? seconds.toFixed(3) : seconds.toFixed(2)} s`;
}

function renderLegend(curves) {
  const legend = document.querySelector('#customLegend');
  legend.innerHTML = curves.map(key => `<span class="legend-item"><i class="legend-dot" style="background:${CURVES[key].color}"></i>Curva ${key}</span>`).join('') + '<span class="legend-item"><i class="legend-dot" style="background:#ff647c"></i>Ponto analisado</span>';
}

export function exportChartPng() {
  if (!chart) return;
  const link = document.createElement('a');
  link.download = 'curva-tempo-corrente.png'; link.href = chart.toBase64Image('image/png', 1); link.click();
}
