import { useState } from 'react'
import { motion } from 'framer-motion'
import { numericalIntegral, riemannRectangles } from '../utils/mathHelpers'

/**
 * 적분 시각화 패널
 * - 적분 구간 슬라이더 (a, b)
 * - 리만합 분할 수 조절
 * - 근사 방법 선택 (좌측, 우측, 중점, 사다리꼴)
 * - 적분값 실시간 표시
 */
export default function IntegralPanel({
  expression,
  showIntegral, setShowIntegral,
  integralRange, setIntegralRange,
  setRiemannData,
}) {
  const [numRects, setNumRects] = useState(10)
  const [method, setMethod] = useState('left')
  const [showRiemann, setShowRiemann] = useState(false)

  const [a, b] = integralRange
  const integralValue = numericalIntegral(expression, a, b)

  // 리만합 업데이트
  const updateRiemann = (n, m) => {
    if (showRiemann) {
      const data = riemannRectangles(expression, a, b, n, m)
      setRiemannData(data)
    }
  }

  const methods = [
    { key: 'left', label: '좌측합' },
    { key: 'right', label: '우측합' },
    { key: 'midpoint', label: '중점합' },
    { key: 'trapezoid', label: '사다리꼴' },
  ]

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.3 }}
      className="bg-[#1a1a2e] rounded-2xl p-5 border border-[#252547] shadow-lg"
    >
      <h2 className="text-lg font-bold text-green-300 mb-4 flex items-center gap-2">
        📊 적분 시각화
      </h2>

      {/* 적분 토글 */}
      <div className="flex gap-3 mb-4">
        <button
          onClick={() => setShowIntegral(!showIntegral)}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all
            ${showIntegral
              ? 'bg-green-600 text-white shadow-lg shadow-green-600/30'
              : 'bg-[#252547] text-gray-400 hover:text-white'}`}
        >
          {showIntegral ? '면적 숨기기' : '면적 표시'}
        </button>
        <button
          onClick={() => {
            const next = !showRiemann
            setShowRiemann(next)
            if (next) {
              setRiemannData(riemannRectangles(expression, a, b, numRects, method))
            } else {
              setRiemannData([])
            }
          }}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all
            ${showRiemann
              ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30'
              : 'bg-[#252547] text-gray-400 hover:text-white'}`}
        >
          {showRiemann ? '리만합 숨기기' : '리만합 표시'}
        </button>
      </div>

      {/* 적분 구간 설정 */}
<div className="bg-gray-900 rounded-2xl p-5 border border-gray-700 mb-4 space-y-5">

  {/* 제목 */}
  <div className="flex items-center justify-between">
    <h3 className="text-lg font-semibold text-white">
      적분 구간
    </h3>

    <div className="text-sm text-gray-400">
      [ 
      <span className="text-green-400 font-mono mx-1">
        {a.toFixed(1)}
      </span>
      ,
      <span className="text-cyan-400 font-mono mx-1">
        {b.toFixed(1)}
      </span>
      ]
    </div>
  </div>

  {/* 하한 */}
  <div className="space-y-2">
    <div className="flex justify-between items-center">
      <label className="text-sm text-gray-300">
        하한 a
      </label>

      <input
        type="number"
        value={a}
        step={0.1}
        onChange={(e) => {
          const v = Math.min(parseFloat(e.target.value), b - 0.1)
          setIntegralRange([v, b])

          if (showRiemann) {
            setRiemannData(
              riemannRectangles(expression, v, b, numRects, method)
            )
          }
        }}
        className="w-24 bg-gray-800 border border-gray-600 rounded-lg px-2 py-1 text-green-400 font-mono"
      />
    </div>

    <input
      type="range"
      min={-10}
      max={10}
      step={0.1}
      value={a}
      onChange={(e) => {
        const v = Math.min(parseFloat(e.target.value), b - 0.1)

        setIntegralRange([v, b])

        if (showRiemann) {
          setRiemannData(
            riemannRectangles(expression, v, b, numRects, method)
          )
        }
      }}
      className="
        w-full
        accent-green-400
        cursor-pointer
      "
    />
  </div>

  {/* 상한 */}
  <div className="space-y-2">
    <div className="flex justify-between items-center">
      <label className="text-sm text-gray-300">
        상한 b
      </label>

      <input
        type="number"
        value={b}
        step={0.1}
        onChange={(e) => {
          const v = Math.max(parseFloat(e.target.value), a + 0.1)

          setIntegralRange([a, v])

          if (showRiemann) {
            setRiemannData(
              riemannRectangles(expression, a, v, numRects, method)
            )
          }
        }}
        className="w-24 bg-gray-800 border border-gray-600 rounded-lg px-2 py-1 text-cyan-400 font-mono"
      />
    </div>

    <input
      type="range"
      min={-10}
      max={10}
      step={0.1}
      value={b}
      onChange={(e) => {
        const v = Math.max(parseFloat(e.target.value), a + 0.1)

        setIntegralRange([a, v])

        if (showRiemann) {
          setRiemannData(
            riemannRectangles(expression, a, v, numRects, method)
          )
        }
      }}
      className="
        w-full
        accent-cyan-400
        cursor-pointer
      "
    />
  </div>

</div>

      {/* 리만합 옵션 */}
      {showRiemann && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-4">
          <label className="text-sm text-gray-400 block mb-2">
            분할 수: <span className="text-purple-400 font-mono">{numRects}</span>
          </label>
          <input type="range" min={2} max={100} step={1} value={numRects}
            onChange={(e) => {
              const n = parseInt(e.target.value)
              setNumRects(n)
              setRiemannData(riemannRectangles(expression, a, b, n, method))
            }}
            className="w-full" />

          <div className="flex flex-wrap gap-2 mt-2">
            {methods.map((m) => (
              <button key={m.key}
                onClick={() => {
                  setMethod(m.key)
                  setRiemannData(riemannRectangles(expression, a, b, numRects, m.key))
                }}
                className={`px-3 py-1 rounded-lg text-xs transition-all
                  ${method === m.key
                    ? 'bg-purple-600 text-white'
                    : 'bg-[#252547] text-gray-400 hover:text-white'}`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </motion.div>
      )}

      {/* 적분값 표시 */}
      <div className="bg-[#0f0f1a] rounded-xl p-4 text-center">
        <div className="text-gray-500 text-xs mb-1">정적분 값</div>
        <div className="text-2xl font-mono">
          <span className="text-green-400">∫</span>
          <sub className="text-sm text-gray-400">{a.toFixed(1)}</sub>
          <sup className="text-sm text-gray-400">{b.toFixed(1)}</sup>
          <span className="text-blue-400 text-base ml-1">{expression}</span>
          <span className="text-gray-400 text-base"> dx = </span>
          <span className="text-green-400">
            {integralValue !== null ? integralValue.toFixed(4) : 'N/A'}
          </span>
        </div>
      </div>
    </motion.div>
  )
}
