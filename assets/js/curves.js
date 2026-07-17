/** Parâmetros didáticos das curvas: limiar magnético e cor de apresentação. */
export const CURVES = {
  B: { magneticStart: 3, magneticEnd: 5, color: '#43d9ff' },
  C: { magneticStart: 5, magneticEnd: 10, color: '#c8ff3d' },
  D: { magneticStart: 10, magneticEnd: 20, color: '#ff9f43' }
};

/** Retorna o tempo aproximado de atuação em segundos para um múltiplo I/In. */
export function calculateTripTime(multiple, curveKey) {
  const curve = CURVES[curveKey];
  if (!curve || multiple <= 1) return null;

  // Região térmica: uma aproximação inversa que decresce suavemente em escala log.
  if (multiple < curve.magneticStart) {
    const time = 95 / Math.pow(multiple - 1, 1.72);
    return Math.min(10000, time);
  }

  // Faixa de transição magnética: queda rápida entre os limiares típicos.
  if (multiple <= curve.magneticEnd) {
    const progress = (multiple - curve.magneticStart) / (curve.magneticEnd - curve.magneticStart);
    return 0.1 * Math.pow(0.1, progress);
  }

  return Math.max(0.004, 0.01 * Math.pow(curve.magneticEnd / multiple, 0.6));
}

export function getRegion(multiple, curveKey) {
  const { magneticStart, magneticEnd } = CURVES[curveKey];
  if (multiple < magneticStart) return 'Térmica';
  if (multiple <= magneticEnd) return 'Transição';
  return 'Magnética';
}

/** Gera pontos espaçados logaritmicamente, adequados ao gráfico log-log. */
export function generateCurvePoints(curveKey, count = 90) {
  const min = Math.log10(1.05), max = Math.log10(30);
  return Array.from({ length: count }, (_, index) => {
    const x = Math.pow(10, min + (index / (count - 1)) * (max - min));
    return { x, y: calculateTripTime(x, curveKey) };
  });
}
