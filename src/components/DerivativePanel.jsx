import { motion } from 'framer-motion'
import { getDerivative, evaluateAt } from '../utils/mathHelpers'

/**
 * 미분 시각화 패널
 * - 도함수 표시/숨기기 토글
 * - 접선 표시 토글
 * - 접점 x값 슬라이더
 * - 현재 기울기 표시
 */
export default function DerivativePanel({
  expression,
  showDerivative, setShowDerivative,
  showTangent, setShowTangent,
  tangentX, setTangentX,
}) {
  const derivExpr = getDerivative(expression)
  const slope = derivExpr ? evaluateAt(derivExpr, tangentX) : null
  const yVal = evaluateAt(expression, tangentX)

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.2 }}
      className="bg-[#1a1a2e] rounded-2xl p-5 border border-[#252547] shadow-lg"
    >
      <h2 className="text-lg font-bold text-purple-300 mb-4 flex items-center gap-2">
        📐 미분 시각화
      </h2>

      {/* 도함수 정보 */}
      {derivExpr && (
        <div className="bg-[#0f0f1a] rounded-xl p-3 mb-4 font-mono text-sm">
          <span className="text-gray-400">f(x) = </span>
          <span className="text-blue-400">{expression}</span>
          <br />
          <span className="text-gray-400">f'(x) = </span>
          <span className="text-purple-400">{derivExpr}</span>
        </div>
      )}

      {/* 토글 버튼들 */}
      <div className="flex gap-3 mb-4">
        <button
          onClick={() => setShowDerivative(!showDerivative)}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200
            ${showDerivative
              ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30'
              : 'bg-[#252547] text-gray-400 hover:text-white'}`}
        >
          {showDerivative ? '도함수 숨기기' : '도함수 표시'}
        </button>
        <button
          onClick={() => setShowTangent(!showTangent)}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200
            ${showTangent
              ? 'bg-amber-600 text-white shadow-lg shadow-amber-600/30'
              : 'bg-[#252547] text-gray-400 hover:text-white'}`}
        >
          {showTangent ? '접선 숨기기' : '접선 표시'}
        </button>
      </div>

      {/* 접점 슬라이더 */}
      {showTangent && (
        <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} className="overflow-hidden">
          <label className="text-sm text-gray-400 block mb-1">
            접점 x = <span className="text-amber-400 font-mono">{tangentX.toFixed(2)}</span>
          </label>
          <input
            type="range" min={-10} max={10} step={0.1}
            value={tangentX}
            onChange={(e) => setTangentX(parseFloat(e.target.value))}
            className="w-full"
          />

          {/* 기울기 & 좌표 표시 */}
          {slope !== null && yVal !== null && (
            <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
              <div className="bg-[#0f0f1a] rounded-lg p-2 text-center">
                <div className="text-gray-500 text-xs">접점 좌표</div>
                <div className="text-blue-400 font-mono">
                  ({tangentX.toFixed(2)}, {yVal.toFixed(2)})
                </div>
              </div>
              <div className="bg-[#0f0f1a] rounded-lg p-2 text-center">
                <div className="text-gray-500 text-xs">기울기</div>
                <div className="text-amber-400 font-mono text-lg">{slope.toFixed(3)}</div>
              </div>
            </div>
          )}
        </motion.div>
      )}
    </motion.div>
  )
}
