import * as math from 'mathjs'

/**
 * 사용자 입력 수식을 math.js가 이해할 수 있는 형태로 변환
 * 예: "2x" → "2*x", "e^x" → "e^x" (math.js는 e를 자연상수로 인식)
 */
export function sanitizeExpression(expr) {
  let s = expr.trim()
  // 숫자 뒤에 바로 x가 오면 곱셈 추가: 2x → 2*x
  s = s.replace(/(\d)([a-zA-Z])/g, '$1*$2')
  // x 뒤에 바로 숫자가 오면 곱셈 추가 (드물지만): x2 → x*2
  s = s.replace(/([a-zA-Z])(\d)/g, (match, a, b) => {
    // x2 같은 경우는 보통 없지만, 변수명이 아닌 경우 처리
    return match
  })
  return s
}

/**
 * 수식 문자열로부터 x값에 대한 y값 계산
 * @param {string} expr - 수식 문자열 (예: "x^2")
 * @param {number} x - x값
 * @returns {number|null} - 계산된 y값, 오류 시 null
 */
export function evaluateAt(expr, x) {
  try {
    const sanitized = sanitizeExpression(expr)
    const result = math.evaluate(sanitized, { x })
    if (typeof result === 'number' && isFinite(result)) return result
    return null
  } catch {
    return null
  }
}

/**
 * 주어진 구간에서 x, y 배열 생성 (그래프용)
 * @param {string} expr - 수식
 * @param {number} xMin - x 최솟값
 * @param {number} xMax - x 최댓값
 * @param {number} points - 점 개수
 */
export function generatePoints(
  expr,
  xMin = -100,
  xMax = 100,
  points = 6000
) {
  const xs = []
  const ys = []

  // 화면 표시 제한
  const Y_LIMIT = 1e6

  // 중앙부 고해상도
  const CENTER_RANGE = 10

  // step 계산
  const outerStep =
    (xMax - xMin) / points

  const innerStep =
    outerStep / 8

  let prevY = null

  function addPoint(x) {
    // 0 근처 직접 접근 방지
    if (Math.abs(x) < 1e-12) {
      xs.push(x)
      ys.push(NaN)
      prevY = null
      return
    }

    const y = evaluateAt(expr, x)

    // 계산 실패
    if (
      y === null ||
      y === undefined ||
      isNaN(y) ||
      !isFinite(y)
    ) {
      xs.push(x)
      ys.push(NaN)
      prevY = null
      return
    }

    // 너무 큰 값 제거
    if (Math.abs(y) > Y_LIMIT) {
      xs.push(x)
      ys.push(NaN)
      prevY = null
      return
    }

    // 수직 점근선 감지
    if (
      prevY !== null &&
      Math.abs(y - prevY) > 1000
    ) {
      xs.push(x)
      ys.push(NaN)
      prevY = null
      return
    }

    xs.push(x)
    ys.push(y)

    prevY = y
  }

  // 왼쪽 바깥
  for (
    let x = xMin;
    x < -CENTER_RANGE;
    x += outerStep
  ) {
    addPoint(x)
  }

  // 중앙 고해상도
  for (
    let x = -CENTER_RANGE;
    x <= CENTER_RANGE;
    x += innerStep
  ) {
    addPoint(x)
  }

  // 오른쪽 바깥
  for (
    let x = CENTER_RANGE;
    x <= xMax;
    x += outerStep
  ) {
    addPoint(x)
  }

  return { xs, ys }
}

/**
 * math.js의 symbolic derivative를 사용하여 도함수 문자열 반환
 * @param {string} expr - 원본 수식
 * @returns {string} - 도함수 수식 문자열
 */
export function getDerivative(expr) {
  try {
    const sanitized = sanitizeExpression(expr)
    const node = math.parse(sanitized)
    const derivative = math.derivative(node, 'x')
    return derivative.toString()
  } catch {
    return null
  }
}

/**
 * 특정 x값에서의 접선 방정식 데이터 생성
 * 접선: y = f'(a)(x - a) + f(a)
 */
export function getTangentLine(expr, a, xMin, xMax) {
  const fa = evaluateAt(expr, a)
  const derivExpr = getDerivative(expr)
  if (fa === null || !derivExpr) return null
  const slope = evaluateAt(derivExpr, a)
  if (slope === null) return null

  const xs = []
  const ys = []
  const step = (xMax - xMin) / 200
  for (let i = 0; i <= 200; i++) {
    const x = xMin + i * step
    const y = slope * (x - a) + fa
    xs.push(x)
    ys.push(y)
  }
  return { xs, ys, slope, point: { x: a, y: fa } }
}

/**
 * 정적분 수치 계산 (심슨 법칙)
 */
export function numericalIntegral(expr, a, b, n = 1000) {
  if (a >= b) return 0
  const h = (b - a) / n
  let sum = evaluateAt(expr, a) + evaluateAt(expr, b)
  for (let i = 1; i < n; i++) {
    const x = a + i * h
    const y = evaluateAt(expr, x)
    if (y === null) continue
    sum += (i % 2 === 0 ? 2 : 4) * y
  }
  return (h / 3) * sum
}

/**
 * 리만합 직사각형 데이터 생성
 * @param {string} method - 'left' | 'right' | 'midpoint' | 'trapezoid'
 */
export function riemannRectangles(expr, a, b, n, method = 'left') {
  const rects = []
  const width = (b - a) / n
  for (let i = 0; i < n; i++) {
    const xLeft = a + i * width
    const xRight = xLeft + width
    const xMid = (xLeft + xRight) / 2
    let height
    if (method === 'left') height = evaluateAt(expr, xLeft)
    else if (method === 'right') height = evaluateAt(expr, xRight)
    else if (method === 'midpoint') height = evaluateAt(expr, xMid)
    else if (method === 'trapezoid') {
      // 사다리꼴은 별도 처리
      const yL = evaluateAt(expr, xLeft) || 0
      const yR = evaluateAt(expr, xRight) || 0
      rects.push({ x: xLeft, width, yLeft: yL, yRight: yR })
      continue
    }
    rects.push({ x: xLeft, width, height: height || 0 })
  }
  return rects
}

/**
 * 함수 분석: 극값, 변곡점, 증감 구간
 */
export function analyzeFunctionFeatures(expr, xMin = -100, xMax = 100) {
  const features = {
    localMax: [],
    localMin: [],
    inflectionPoints: [],
    increasing: [],
    decreasing: [],
    summary: ''
  }

  try {
    const deriv = getDerivative(expr)
    if (!deriv) return features
    const deriv2 = getDerivative(deriv)

    const step = 0.002
    let prevSign = null
    let incStart = null
    let decStart = null

    for (let x = xMin; x <= xMax; x += step) {
      const dy = evaluateAt(deriv, x)
      if (dy === null) continue
      const DERIV_LIMIT = 1000

      const currentSign =
        !Number.isFinite(dy) ||
        Math.abs(dy) > DERIV_LIMIT
          ? 0
          : dy > 0
            ? 1
            : dy < 0
              ? -1
              : 0

      // 극값 탐지: 부호 변화
      if (prevSign !== null && prevSign !== currentSign) {
        const critX = Math.round((x - step / 2) * 100) / 100
        const critY = evaluateAt(expr, critX)
        if (critY !== null) {
          if (prevSign > 0 && currentSign < 0) {
            features.localMax.push({ x: critX, y: Math.round(critY * 100) / 100 })
          } else if (prevSign < 0 && currentSign > 0) {
            features.localMin.push({ x: critX, y: Math.round(critY * 100) / 100 })
          }
        }
      }

      // 증가/감소 구간 추적
      if (currentSign === 1) {
        if (incStart === null) incStart = x
        if (decStart !== null) {
          features.decreasing.push([Math.round(decStart*100)/100, Math.round(x*100)/100])
          decStart = null
        }
      } else if (currentSign === -1) {
        if (decStart === null) decStart = x
        if (incStart !== null) {
          features.increasing.push([Math.round(incStart*100)/100, Math.round(x*100)/100])
          incStart = null
        }
      }

      prevSign = currentSign
    }

    if (incStart !== null) features.increasing.push([Math.round(incStart*100)/100, xMax])
    if (decStart !== null) features.decreasing.push([Math.round(decStart*100)/100, xMax])

    // 변곡점 탐지 (이계도함수 부호 변화)
    if (deriv2) {
      let prevD2Sign = null
      for (let x = xMin; x <= xMax; x += step) {
        const d2y = evaluateAt(deriv2, x)
        if (d2y === null) continue
        const s = d2y > 0 ? 1 : d2y < 0 ? -1 : 0
        if (prevD2Sign !== null && prevD2Sign !== s && s !== 0) {
          const ix = Math.round((x - step/2)*100)/100
          const iy = evaluateAt(expr, ix)
          if (iy !== null) features.inflectionPoints.push({ x: ix, y: Math.round(iy*100)/100 })
        }
        prevD2Sign = s
      }
    }

    // 요약 생성
    const parts = []
    if (features.localMax.length) parts.push(`극댓값 ${features.localMax.length}개`)
    if (features.localMin.length) parts.push(`극솟값 ${features.localMin.length}개`)
    if (features.inflectionPoints.length) parts.push(`변곡점 ${features.inflectionPoints.length}개`)
    features.summary = parts.length ? parts.join(', ') + '을 가지는 함수입니다.' : '특이점이 없는 단조 함수입니다.'
  } catch {
    features.summary = '분석 중 오류가 발생했습니다.'
  }

  return features
}
