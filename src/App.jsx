import { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import FunctionInput from './components/FunctionInput'
import GraphCanvas from './components/GraphCanvas'
import DerivativePanel from './components/DerivativePanel'
import IntegralPanel from './components/IntegralPanel'
import SliderControls from './components/SliderControls'
import AIExplanationPanel from './components/AIExplanationPanel'
import FunctionAnalysis from './components/FunctionAnalysis'
import { evaluateAt } from './utils/mathHelpers'

/**
 * CalcVision 메인 앱 컴포넌트
 * 모든 상태를 관리하고 자식 컴포넌트에 전달
 */

// 탭 정의
const TABS = [
  { key: 'derivative', label: '미분', icon: '📐', color: 'text-purple-300' },
  { key: 'integral', label: '적분', icon: '📊', color: 'text-green-300' },
  { key: 'analysis', label: '분석', icon: '🔍', color: 'text-cyan-300' },
  { key: 'slider', label: '매개변수', icon: '🎛️', color: 'text-amber-300' },
  { key: 'ai', label: 'AI 도우미', icon: '🤖', color: 'text-pink-300' },
]

export default function App() {
  // ── 전역 상태 ──
  const [expression, setExpression] = useState('x^2')
  const [error, setError] = useState('')
  const [activeTab, setActiveTab] = useState('derivative')

  // ── 미분 상태 ──
  const [showDerivative, setShowDerivative] = useState(false)
  const [showTangent, setShowTangent] = useState(false)
  const [tangentX, setTangentX] = useState(1)

  // ── 적분 상태 ──
  const [showIntegral, setShowIntegral] = useState(false)
  const [integralRange, setIntegralRange] = useState([0, 3])
  const [riemannData, setRiemannData] = useState([])

  // ── 슬라이더 매개변수 ──
  const [params, setParams] = useState({ a: 1, b: 0 })

  // 수식 변경 핸들러 (유효성 검증 포함)
  const handleExpressionChange = useCallback((expr) => {
    setExpression(expr)
    // 빈 입력 허용
    if (!expr.trim()) {
      setError('')
      return
    }
    
    // 변경: 여러 x값에서 테스트, 하나라도 성공하면 유효
    const testPoints = [0, 1, -1, 0.5, 2]
    const valid = testPoints.some(x => evaluateAt(expr, x) !== null)
    if (!valid) {
      setError('올바른 수식을 입력해주세요. 예: x^2, sin(x), e^x')
    } else {
      setError('')
    }

  }, [])

  return (
    <div className="min-h-screen bg-[#0f0f1a] text-white">
      {/* ── 헤더 ── */}
      <motion.header
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        className="border-b border-[#252547] bg-[#1a1a2e]/80 backdrop-blur-md sticky top-0 z-50"
      >
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-3xl">📐</span>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                CalcVision
              </h1>
              <p className="text-xs text-gray-500">미적분 시각화 학습 플랫폼</p>
            </div>
          </div>
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-gray-500 hover:text-white text-sm transition-colors"
          >
            v1.0
          </a>
        </div>
      </motion.header>

      {/* ── 메인 컨텐츠 ── */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        {/* 함수 입력 */}
        <FunctionInput
          expression={expression}
          setExpression={handleExpressionChange}
          error={error}
        />

        {/* 그래프 (항상 표시) */}
        <div className="mt-5">
          <GraphCanvas
            expression={expression}
            showDerivative={showDerivative}
            tangentX={tangentX}
            showTangent={showTangent}
            integralRange={integralRange}
            showIntegral={showIntegral}
            riemannData={riemannData}
          />
        </div>

        {/* 탭 네비게이션 */}
        <div className="mt-5 flex flex-wrap gap-2">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200
                flex items-center gap-2
                ${activeTab === tab.key
                  ? 'bg-[#252547] border border-indigo-500/50 shadow-lg ' + tab.color
                  : 'bg-[#1a1a2e] border border-[#252547] text-gray-500 hover:text-gray-300'
                }`}
            >
              <span>{tab.icon}</span>
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* 탭 컨텐츠 */}
        <div className="mt-4">
          <AnimatePresence mode="wait">
            {activeTab === 'derivative' && (
              <motion.div key="deriv" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <DerivativePanel
                  expression={expression}
                  showDerivative={showDerivative}
                  setShowDerivative={setShowDerivative}
                  showTangent={showTangent}
                  setShowTangent={setShowTangent}
                  tangentX={tangentX}
                  setTangentX={setTangentX}
                />
              </motion.div>
            )}
            {activeTab === 'integral' && (
              <motion.div key="integ" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <IntegralPanel
                  expression={expression}
                  showIntegral={showIntegral}
                  setShowIntegral={setShowIntegral}
                  integralRange={integralRange}
                  setIntegralRange={setIntegralRange}
                  setRiemannData={setRiemannData}
                />
              </motion.div>
            )}
            {activeTab === 'analysis' && (
              <motion.div key="analysis" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <FunctionAnalysis expression={expression} />
              </motion.div>
            )}
            {activeTab === 'slider' && (
              <motion.div key="slider" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <SliderControls
                  params={params}
                  setParams={setParams}
                  setExpression={handleExpressionChange}
                />
              </motion.div>
            )}
            {activeTab === 'ai' && (
              <motion.div key="ai" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <AIExplanationPanel expression={expression} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* ── 푸터 ── */}
      <footer className="border-t border-[#252547] mt-12 py-6 text-center text-gray-600 text-sm">
        CalcVision © 2024 — 미적분을 눈으로 이해하다
      </footer>
    </div>
  )
}
