import { motion } from 'framer-motion'

/**
 * 인터랙티브 슬라이더 컴포넌트
 * y = a*x^2 + b 형태의 매개변수를 조절하여 그래프 변화를 관찰
 */
export default function SliderControls({ params, setParams, setExpression }) {
  const handleChange = (key, value) => {
    const next = { ...params, [key]: value }
    setParams(next)
    // 매개변수로 수식 자동 생성
    const expr = `${next.a}*x^2 + ${next.b}`
    setExpression(expr)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
      className="bg-[#1a1a2e] rounded-2xl p-5 border border-[#252547] shadow-lg"
    >
      <h2 className="text-lg font-bold text-amber-300 mb-4 flex items-center gap-2">
        🎛️ 매개변수 조절
      </h2>

      <p className="text-gray-400 text-sm mb-4 font-mono">
        y = <span className="text-amber-400">a</span>·x² + <span className="text-amber-400">b</span>
      </p>

      {/* a 슬라이더 */}
      <div className="mb-4">
        <label className="text-sm text-gray-400 flex justify-between">
          <span>a (계수)</span>
          <span className="text-amber-400 font-mono">{params.a.toFixed(1)}</span>
        </label>
        <input type="range" min={-5} max={5} step={0.1} value={params.a}
          onChange={(e) => handleChange('a', parseFloat(e.target.value))}
          className="w-full mt-1" />
      </div>

      {/* b 슬라이더 */}
      <div className="mb-4">
        <label className="text-sm text-gray-400 flex justify-between">
          <span>b (상수)</span>
          <span className="text-amber-400 font-mono">{params.b.toFixed(1)}</span>
        </label>
        <input type="range" min={-10} max={10} step={0.1} value={params.b}
          onChange={(e) => handleChange('b', parseFloat(e.target.value))}
          className="w-full mt-1" />
      </div>

      <div className="bg-[#0f0f1a] rounded-xl p-3 text-center font-mono text-sm">
        <span className="text-gray-400">현재 함수: </span>
        <span className="text-blue-400">y = {params.a.toFixed(1)}x² + {params.b.toFixed(1)}</span>
      </div>
    </motion.div>
  )
}
