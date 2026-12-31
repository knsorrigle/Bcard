import { useLayoutEffect, useRef, useState, type SVGProps } from 'react'

type Props = Omit<SVGProps<SVGTextElement>, 'width'> & {
  lines: string[]
  x: number
  /** Baseline of the last line. */
  y: number
  size: number
  width: number
}

// The prerender has no layout to measure, and the default text is known to fit.
const useMeasure = typeof window === 'undefined' ? () => {} : useLayoutEffect

/** Svg text that shrinks until its longest line fits. Measured, because nobody's business name is in my font metrics. */
export function FitText({ lines, x, y, size, width, ...rest }: Props) {
  const ref = useRef<SVGTextElement>(null)
  const [fit, setFit] = useState(size)
  const text = lines.join('\n')

  useMeasure(() => {
    const el = ref.current!
    el.setAttribute('font-size', String(size))
    const longest = Math.max(...[...el.children].map((line) => (line as SVGTSpanElement).getComputedTextLength()))
    const next = longest > width ? (size * width) / longest : size
    el.setAttribute('font-size', String(next))
    setFit(next)
  }, [text, size, width])

  return (
    <text ref={ref} fontSize={fit} {...rest}>
      {lines.map((line, i) => (
        <tspan key={i} x={x} y={y - (lines.length - 1 - i) * fit * 1.02}>
          {line}
        </tspan>
      ))}
    </text>
  )
}
