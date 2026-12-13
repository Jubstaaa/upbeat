import { useReducedMotion } from 'motion/react'
import * as m from 'motion/react-m'
import { useId, useMemo } from 'react'

import type { ResponseTime } from '@/shared/status/status.types'

import { cn } from '@/lib/utils'

import { buildSparkline } from './response-sparkline.utils'

interface ResponseSparklineProps {
    className?: string
    points: ResponseTime[]
    size?: 'large' | 'small'
}

const SIZES = {
    large: { height: 120, width: 600 },
    small: { height: 24, width: 96 },
}

const DRAW = { duration: 0.8, ease: 'easeOut' } as const

export default function ResponseSparkline({
    className,
    points,
    size = 'small',
}: ResponseSparklineProps) {
    const reactId = useId()
    const shouldReduceMotion = useReducedMotion()

    const { height, width } = SIZES[size]
    const path = useMemo(
        () => buildSparkline(points, width, height),
        [points, width, height]
    )
    const gradientId = `fill-${reactId.replaceAll(/[^\w-]/g, '')}`

    if (!path) {
        return null
    }

    return (
        <svg
            aria-hidden
            className={cn(
                size === 'small' ? 'h-6 w-24' : 'h-30 w-full',
                className
            )}
            preserveAspectRatio="none"
            viewBox={`0 0 ${width} ${height}`}>
            {size === 'large' && (
                <>
                    <defs>
                        <linearGradient
                            id={gradientId}
                            x1="0"
                            x2="0"
                            y1="0"
                            y2="1">
                            <stop
                                offset="0"
                                stopColor="currentColor"
                                stopOpacity="0.2"
                            />
                            <stop
                                offset="1"
                                stopColor="currentColor"
                                stopOpacity="0"
                            />
                        </linearGradient>
                    </defs>
                    <path
                        d={`${path} L${width} ${height} L0 ${height} Z`}
                        fill={`url(#${gradientId})`}
                    />
                </>
            )}
            <m.path
                animate={{ pathLength: 1 }}
                className="fill-none stroke-current stroke-[1.5]"
                d={path}
                initial={{ pathLength: 0 }}
                {...(shouldReduceMotion ? {} : { transition: DRAW })}
                vectorEffect="non-scaling-stroke"
            />
        </svg>
    )
}
