import { useEffect, useState } from 'react'
import { motion, useMotionValue, useTransform, animate } from 'framer-motion'

function AnimatedNumber({ value, duration = 0.8 }) {
  const [display, setDisplay] = useState(0)
  const motionValue = useMotionValue(0)

  useEffect(() => {
    const controls = animate(motionValue, value, {
      duration,
      ease: 'easeOut',
      onUpdate: (v) => setDisplay(Math.round(v))
    })
    return controls.stop
  }, [value])

  return <>{display}</>
}

export default AnimatedNumber