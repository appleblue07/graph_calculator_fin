import { useMemo } from 'react'
import Plot from 'react-plotly.js'
import { motion } from 'framer-motion'
import { generatePoints, getDerivative, getTangentLine } from '../utils/mathHelpers'
import { getBaseLayout, plotConfig, COLORS } from '../utils/graphHelpers'

/**
 * 메인 그래프 캔버스 컴포넌트
 * - 원본 함수 렌더링
 * - 도함수 오버레이 (옵션)
 * - 접선 표시 (옵션)
 * - 적분 영역 표시 (옵션)
 */
export default function GraphCanvas({
  expression,
  showDerivative,
  tangentX,
  showTangent,
  integralRange,
  showIntegral,
  riemannData,
  xRange = [-100, 100],
}) {
  // 메모이제이션으로 불필요한 재계산 방지
  const traces = useMemo(() => {
    if (!expression) return []
    const result = []

    // 1) 원본 함수
    const { xs, ys } = generatePoints(expression, xRange[0], xRange[1], 600)
    result.push({
      x: xs, y: ys,
      type: 'scatter', mode: 'lines',
      name: `y = ${expression}`,
      line: { color: COLORS.primary, width: 3 },
      hovertemplate: 'x: %{x:.2f}<br>y: %{y:.2f}<extra></extra>',
    })

    // 2) 도함수
    if (showDerivative) {
      const dExpr = getDerivative(expression)
      if (dExpr) {
        const d = generatePoints(dExpr, xRange[0], xRange[1], 600)
        result.push({
          x: d.xs, y: d.ys,
          type: 'scatter', mode: 'lines',
          name: `y' = ${dExpr}`,
          line: { color: COLORS.secondary, width: 2, dash: 'dash' },
          hovertemplate: 'x: %{x:.2f}<br>y\': %{y:.2f}<extra></extra>',
        })
      }
    }

    // 3) 접선
    if (showTangent && tangentX !== undefined) {
      const tl = getTangentLine(expression, tangentX, xRange[0], xRange[1])
      if (tl) {
        result.push({
          x: tl.xs, y: tl.ys,
          type: 'scatter', mode: 'lines',
          name: `접선 (기울기: ${tl.slope.toFixed(2)})`,
          line: { color: COLORS.tangent, width: 2, dash: 'dot' },
        })
        // 접점 마커
        result.push({
          x: [tl.point.x], y: [tl.point.y],
          type: 'scatter', mode: 'markers',
          name: '접점',
          marker: { color: COLORS.orange, size: 10, symbol: 'circle',
                    line: { color: 'white', width: 2 } },
          hovertemplate: `접점 (${tl.point.x.toFixed(2)}, ${tl.point.y.toFixed(2)})<extra></extra>`,
        })
      }
    }

    // 4) 적분 영역 (면적 색칠)
    if (showIntegral && integralRange) {
      const [a, b] = integralRange
      const fill = generatePoints(expression, a, b, 200)
      result.push({
        x: [a, ...fill.xs, b],
        y: [0, ...fill.ys.map(v => v ?? 0), 0],
        type: 'scatter', fill: 'tozeroy', mode: 'lines',
        name: '적분 영역',
        fillcolor: COLORS.integral,
        line: { color: COLORS.green, width: 1 },
      })
    }

    // 5) 리만합 직사각형
    if (riemannData && riemannData.length > 0) {
      const shapes = []
      riemannData.forEach((r, i) => {
        if (r.yLeft !== undefined) {
          // 사다리꼴
          result.push({
            x: [r.x, r.x, r.x + r.width, r.x + r.width, r.x],
            y: [0, r.yLeft, r.yRight, 0, 0],
            type: 'scatter', mode: 'lines', fill: 'toself',
            fillcolor: `rgba(168, 85, 247, ${0.15})`,
            line: { color: COLORS.secondary, width: 1 },
            showlegend: i === 0,
            name: '사다리꼴 근사',
          })
        } else {
          result.push({
            x: [r.x, r.x, r.x + r.width, r.x + r.width, r.x],
            y: [0, r.height, r.height, 0, 0],
            type: 'scatter', mode: 'lines', fill: 'toself',
            fillcolor: `rgba(168, 85, 247, ${0.15})`,
            line: { color: COLORS.secondary, width: 1 },
            showlegend: i === 0,
            name: '리만합 근사',
          })
        }
      })
    }

    return result
  }, [expression, showDerivative, tangentX, showTangent, integralRange, showIntegral, riemannData, xRange])

  const layout = {
  ...getBaseLayout(),
    xaxis: { ...getBaseLayout().xaxis, range: [-10, 10], scaleanchor: 'y' },
    yaxis: { ...getBaseLayout().yaxis, range: [-10, 10] },
    autosize: true,
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className="bg-[#1a1a2e] rounded-2xl border border-[#252547] shadow-lg overflow-hidden"
    >
      <Plot
        data={traces}
        layout={layout}
        config={plotConfig}
        style={{ width: '100%', height: '450px' }}
        useResizeHandler
      />
    </motion.div>
  )
}
