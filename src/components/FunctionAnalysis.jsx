import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { analyzeFunctionFeatures } from '../utils/mathHelpers'

/**
 * 함수 분석 패널
 * - 극댓값/극솟값
 * - 증가/감소 구간
 * - 변곡점
 * - 요약
 */
export default function FunctionAnalysis({ expression }) {
  const features = useMemo(
    () => analyzeFunctionFeatures(expression),
    [expression]
  )

  const Section = ({ title, color, items, render }) => (
    items.length > 0 && (
      <div className="mb-3">
        <h3 className={`text-sm font-semibold ${color} mb-1`}>{title}</h3>
        <div className="flex flex-wrap gap-2">
          {items.map((item, i) => (
            <span key={i} className="bg-[#0f0f1a] px-2 py-1 rounded-lg text-xs font-mono text-gray-300">
              {render(item)}
            </span>
          ))}
        </div>
      </div>
    )
  )

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.35 }}
      className="bg-[#1a1a2e] rounded-2xl p-5 border border-[#252547] shadow-lg"
    >
      <h2 className="text-lg font-bold text-cyan-300 mb-4 flex items-center gap-2">
        🔍 함수 분석
      </h2>

      <Section title="극댓값" color="text-red-400" items={features.localMax}
        render={(p) => `(${p.x}, ${p.y})`} />
      <Section title="극솟값" color="text-blue-400" items={features.localMin}
        render={(p) => `(${p.x}, ${p.y})`} />
      <Section title="변곡점" color="text-purple-400" items={features.inflectionPoints}
        render={(p) => `(${p.x}, ${p.y})`} />
      <Section title="증가 구간" color="text-green-400" items={features.increasing}
        render={(r) => `[${r[0]}, ${r[1]}]`} />
      <Section title="감소 구간" color="text-orange-400" items={features.decreasing}
        render={(r) => `[${r[0]}, ${r[1]}]`} />

      {/* 요약 */}
      <div className="mt-3 bg-[#0f0f1a] rounded-xl p-3 text-sm text-gray-300">
        💡 {features.summary}
      </div>
    </motion.div>
  )
}
