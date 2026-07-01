'use client'

import { useEffect, useRef, useState } from 'react'

export type AnimatedValueExtra = {
  start?: number
  end: number
  prefix?: string
  suffix?: string
  decimals?: number
}

export type AnimatedValueConfig = {
  start?: number
  end: number
  prefix?: string
  suffix?: string
  decimals?: number
  extra?: AnimatedValueExtra
}

type AnimatedValueProps = {
  animation: AnimatedValueConfig
  delayMs?: number
  durationMs?: number
  className?: string
  /** Quando false (padrão), anima só na primeira exibição; mudanças posteriores atualizam direto. */
  animateOnChange?: boolean
}

type AnimatedNumbers = {
  end: number
  extraEnd: number
}

function easeOutCubic(t: number): number {
  return 1 - (1 - t) ** 3
}

function formatAnimatedNumber(value: number, decimals: number): string {
  if (decimals > 0) {
    return value.toFixed(decimals)
  }
  return String(Math.round(value))
}

function buildTextFromValues(animation: AnimatedValueConfig, values: AnimatedNumbers): string {
  const decimals = animation.decimals ?? 0
  let text = `${animation.prefix ?? ''}${formatAnimatedNumber(values.end, decimals)}${animation.suffix ?? ''}`

  if (animation.extra) {
    const extraDecimals = animation.extra.decimals ?? 0
    text += `${animation.extra.prefix ?? ''}${formatAnimatedNumber(values.extraEnd, extraDecimals)}${animation.extra.suffix ?? ''}`
  }

  return text
}

export default function AnimatedValue({
  animation,
  delayMs = 0,
  durationMs = 900,
  className,
  animateOnChange = false,
}: AnimatedValueProps) {
  const [values, setValues] = useState<AnimatedNumbers>({ end: 0, extraEnd: 0 })
  const valuesRef = useRef<AnimatedNumbers>({ end: 0, extraEnd: 0 })
  const hasAnimatedOnce = useRef(false)

  const animationKey = [
    animation.start ?? 0,
    animation.end,
    animation.extra?.start ?? 0,
    animation.extra?.end ?? 0,
  ].join(':')

  useEffect(() => {
    const targetEnd = animation.end
    const targetExtraEnd = animation.extra?.end ?? 0

    if (!animateOnChange && hasAnimatedOnce.current) {
      const next = { end: targetEnd, extraEnd: targetExtraEnd }
      valuesRef.current = next
      setValues(next)
      return
    }

    const fromEnd = hasAnimatedOnce.current ? valuesRef.current.end : (animation.start ?? 0)
    const fromExtraEnd = hasAnimatedOnce.current
      ? valuesRef.current.extraEnd
      : (animation.extra?.start ?? 0)

    let frameId = 0
    let timeoutId = 0

    const runAnimation = () => {
      const startTime = performance.now()

      const tick = (now: number) => {
        const elapsed = now - startTime
        const raw = Math.min(elapsed / durationMs, 1)
        const eased = easeOutCubic(raw)
        const current = {
          end: fromEnd + (targetEnd - fromEnd) * eased,
          extraEnd: fromExtraEnd + (targetExtraEnd - fromExtraEnd) * eased,
        }
        valuesRef.current = current
        setValues(current)

        if (raw < 1) {
          frameId = requestAnimationFrame(tick)
        } else {
          const finalValues = { end: targetEnd, extraEnd: targetExtraEnd }
          hasAnimatedOnce.current = true
          valuesRef.current = finalValues
          setValues(finalValues)
        }
      }

      frameId = requestAnimationFrame(tick)
    }

    if (delayMs > 0) {
      timeoutId = window.setTimeout(runAnimation, delayMs)
    } else {
      runAnimation()
    }

    return () => {
      window.clearTimeout(timeoutId)
      cancelAnimationFrame(frameId)
    }
  }, [animationKey, animateOnChange, delayMs, durationMs])

  return <span className={className}>{buildTextFromValues(animation, values)}</span>
}

export function useAnimatedProgress(
  target: number,
  options?: { delayMs?: number; durationMs?: number; animateOnChange?: boolean },
): number {
  const [displayValue, setDisplayValue] = useState(0)
  const displayRef = useRef(0)
  const hasAnimatedOnce = useRef(false)
  const delayMs = options?.delayMs ?? 0
  const durationMs = options?.durationMs ?? 900
  const animateOnChange = options?.animateOnChange ?? false

  useEffect(() => {
    if (!animateOnChange && hasAnimatedOnce.current) {
      displayRef.current = target
      setDisplayValue(target)
      return
    }

    const from = hasAnimatedOnce.current ? displayRef.current : 0
    let frameId = 0
    let timeoutId = 0

    const runAnimation = () => {
      const startTime = performance.now()

      const tick = (now: number) => {
        const elapsed = now - startTime
        const raw = Math.min(elapsed / durationMs, 1)
        const eased = easeOutCubic(raw)
        const current = from + (target - from) * eased
        displayRef.current = current
        setDisplayValue(current)

        if (raw < 1) {
          frameId = requestAnimationFrame(tick)
        } else {
          hasAnimatedOnce.current = true
          displayRef.current = target
          setDisplayValue(target)
        }
      }

      frameId = requestAnimationFrame(tick)
    }

    if (delayMs > 0) {
      timeoutId = window.setTimeout(runAnimation, delayMs)
    } else {
      runAnimation()
    }

    return () => {
      window.clearTimeout(timeoutId)
      cancelAnimationFrame(frameId)
    }
  }, [target, animateOnChange, delayMs, durationMs])

  return displayValue
}
