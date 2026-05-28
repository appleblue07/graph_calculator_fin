/**
 * Plotly 그래프의 공통 레이아웃 설정 (다크 테마)
 */
export function getBaseLayout(title = '') {
  return {
    paper_bgcolor: '#1a1a2e',
    plot_bgcolor: '#0f0f1a',
    font: { color: '#e2e8f0', family: 'Segoe UI, system-ui, sans-serif' },
    title: { text: title, font: { size: 16, color: '#a5b4fc' } },
    xaxis: {
      gridcolor: '#252547',
      zerolinecolor: '#4f8ff7',
      zerolinewidth: 1.5,
      color: '#94a3b8',
    },
    yaxis: {
      gridcolor: '#252547',
      zerolinecolor: '#4f8ff7',
      zerolinewidth: 1.5,
      color: '#94a3b8',
    },
    margin: { t: 40, r: 20, b: 40, l: 50 },
    showlegend: true,
    legend: {
      bgcolor: 'rgba(26,26,46,0.8)',
      bordercolor: '#252547',
      font: { color: '#e2e8f0' }
    },
    dragmode: 'pan',
    hovermode: 'closest',
  }
}

/**
 * Plotly 설정 옵션
 */
export const plotConfig = {
  responsive: true,
  scrollZoom: true, 
  displayModeBar: true,
  modeBarButtonsToRemove: ['lasso2d', 'select2d', 'autoScale2d'],
  displaylogo: false,
  toImageButtonOptions: { format: 'png', filename: 'calcvision_graph' },
}

/**
 * 색상 팔레트
 */
export const COLORS = {
  primary: '#4f8ff7',
  secondary: '#a855f7',
  green: '#22c55e',
  orange: '#f59e0b',
  red: '#ef4444',
  pink: '#ec4899',
  tangent: '#f59e0b',
  integral: 'rgba(34, 197, 94, 0.3)',
}
