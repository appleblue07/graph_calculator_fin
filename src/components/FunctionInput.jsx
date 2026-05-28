import { useState } from 'react'
import { motion } from 'framer-motion'

/**
 * 함수 입력 컴포넌트
 * - 수식 입력 필드
 * - 프리셋 버튼 (빠른 함수 선택)
 * - 입력 유효성 검증
 */

// 자주 사용하는 함수 프리셋
const PRESETS = [
  { label: 'x²', expr: 'x^2' },
  { label: 'x³', expr: 'x^3' },
  { label: 'sin(x)', expr: 'sin(x)' },
  { label: 'cos(x)', expr: 'cos(x)' },
  { label: 'eˣ', expr: 'e^x' },
  { label: 'ln(x)', expr: 'log(x)' },
  { label: 'x³-3x', expr: 'x^3 - 3*x' },
  { label: '1/x', expr: '1/x' },
]

export default function FunctionInput({ expression, setExpression, error }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-[#1a1a2e] rounded-2xl p-5 border border-[#252547] shadow-lg"
    >
      {/* 제목 */}
      <h2 className="text-lg font-bold text-indigo-300 mb-3 flex items-center gap-2">
        <span className="text-2xl">ƒ</span> 함수 입력
      </h2>

      {/* 입력 필드 */}
      <div className="relative">
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-indigo-400 font-mono text-lg">
          y =
        </span>
        <input
          type="text"
          value={expression}
          onChange={(e) => setExpression(e.target.value)}
          placeholder="수식을 입력하세요 (예: x^2)"
          className="w-full bg-[#0f0f1a] border border-[#252547] rounded-xl pl-14 pr-4 py-3
                     text-white font-mono text-lg placeholder-gray-600
                     focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500
                     transition-all duration-200"
        />
      </div>

      {/* 에러 메시지 */}
      {error && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-red-400 text-sm mt-2 flex items-center gap-1"
        >
          ⚠️ {error}
        </motion.p>
      )}

      {/* 프리셋 버튼들 */}
      <div className="flex flex-wrap gap-2 mt-3">
        {PRESETS.map((p) => (
          <button
            key={p.expr}
            onClick={() => setExpression(p.expr)}
            className="px-3 py-1.5 bg-[#252547] hover:bg-indigo-600 text-sm rounded-lg
                       text-gray-300 hover:text-white transition-all duration-200
                       border border-transparent hover:border-indigo-400"
          >
            {p.label}
          </button>
        ))}
      </div>
    </motion.div>
  )
}
