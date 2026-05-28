import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

/**
 * AI 학습 도우미 패널 (목업)
 * 실제 API 연결 없이 사전 정의된 설명을 제공
 */

// 사전 정의된 Q&A 데이터베이스
const QA_DATABASE = {
  'x^2': {
    question: 'x²의 미분은 왜 2x인가요?',
    concept: '미분은 함수의 순간 변화율을 구하는 연산입니다. x²에서 x가 아주 조금(Δx) 변할 때, 함수값의 변화량은 (x+Δx)² - x² = 2xΔx + (Δx)²입니다. Δx로 나누고 극한을 취하면 2x가 됩니다.',
    graphMeaning: '그래프에서 보면, x=0에서는 기울기가 0(수평)이고, x가 양수로 갈수록 기울기가 가파르게 증가합니다. 이것이 도함수 2x의 의미입니다.',
    rateOfChange: 'x=1에서 기울기는 2, x=2에서는 4, x=3에서는 6입니다. x가 1 증가할 때마다 기울기가 2씩 일정하게 증가합니다.',
  },
  'sin(x)': {
    question: 'sin(x)의 미분은 왜 cos(x)인가요?',
    concept: '삼각함수의 미분은 단위원에서의 회전 운동으로 이해할 수 있습니다. sin(x)가 최대(1)일 때 변화율은 0이고, sin(x)=0일 때 변화율이 최대입니다. 이것이 바로 cos(x)의 패턴입니다.',
    graphMeaning: 'sin(x)의 꼭짓점(π/2)에서 cos(π/2)=0이므로 기울기가 0입니다. sin(x)가 0을 지나는 점(0, π)에서 cos 값이 최대/최소이므로 기울기가 가장 급합니다.',
    rateOfChange: 'sin(x)는 주기 2π로 진동하며, 그 변화 속도(cos(x))도 같은 주기로 진동합니다.',
  },
  'e^x': {
    question: 'e^x의 미분이 자기 자신인 이유는?',
    concept: '자연상수 e(≈2.718)는 "미분해도 변하지 않는 밑"으로 정의됩니다. 이것이 e가 특별한 이유입니다. 어떤 시점에서든 함수값과 변화율이 같습니다.',
    graphMeaning: '그래프의 모든 점에서 접선의 기울기가 그 점의 y좌표와 같습니다. y=1인 점에서 기울기도 1, y=e인 점에서 기울기도 e입니다.',
    rateOfChange: '복리 이자, 인구 증가, 방사성 붕괴 등 자연현상에서 "현재 양에 비례하여 변화"하는 현상을 모델링합니다.',
  },
}

const DEFAULT_QA = {
  question: '이 함수에 대해 알려주세요',
  concept: '입력된 함수의 미분은 각 항에 거듭제곱 법칙(nx^(n-1))을 적용하여 구할 수 있습니다. 합성함수인 경우 연쇄법칙을, 곱셈인 경우 곱의 미분법을 사용합니다.',
  graphMeaning: '그래프에서 도함수의 부호가 양수인 구간에서 원래 함수는 증가하고, 음수인 구간에서 감소합니다. 도함수가 0인 점이 극값 후보입니다.',
  rateOfChange: '미분은 물리에서 속도, 경제학에서 한계비용 등 다양한 분야에서 "변화의 속도"를 나타냅니다.',
}

export default function AIExplanationPanel({ expression }) {
  const [isOpen, setIsOpen] = useState(false)

  // 현재 수식에 맞는 설명 찾기
  const qa = QA_DATABASE[expression] || DEFAULT_QA

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5 }}
      className="bg-[#1a1a2e] rounded-2xl p-5 border border-[#252547] shadow-lg"
    >
      <h2 className="text-lg font-bold text-pink-300 mb-4 flex items-center gap-2">
        🤖 AI 학습 도우미
      </h2>

      {/* 질문 표시 */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full text-left bg-[#0f0f1a] rounded-xl p-4 border border-[#252547]
                   hover:border-pink-500/50 transition-all duration-200"
      >
        <div className="text-gray-500 text-xs mb-1">💬 질문</div>
        <div className="text-pink-300">{qa.question}</div>
        <div className="text-gray-600 text-xs mt-2">
          {isOpen ? '▲ 접기' : '▼ 펼쳐서 설명 보기'}
        </div>
      </button>

      {/* AI 설명 영역 */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="mt-4 space-y-3">
              {/* 개념 설명 */}
              <div className="bg-gradient-to-r from-blue-900/30 to-transparent rounded-xl p-4 border-l-4 border-blue-500">
                <h3 className="text-blue-400 text-sm font-bold mb-1">📘 개념 설명</h3>
                <p className="text-gray-300 text-sm leading-relaxed">{qa.concept}</p>
              </div>

              {/* 그래프적 의미 */}
              <div className="bg-gradient-to-r from-green-900/30 to-transparent rounded-xl p-4 border-l-4 border-green-500">
                <h3 className="text-green-400 text-sm font-bold mb-1">📈 그래프적 의미</h3>
                <p className="text-gray-300 text-sm leading-relaxed">{qa.graphMeaning}</p>
              </div>

              {/* 변화율 설명 */}
              <div className="bg-gradient-to-r from-amber-900/30 to-transparent rounded-xl p-4 border-l-4 border-amber-500">
                <h3 className="text-amber-400 text-sm font-bold mb-1">⚡ 변화율 해석</h3>
                <p className="text-gray-300 text-sm leading-relaxed">{qa.rateOfChange}</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
