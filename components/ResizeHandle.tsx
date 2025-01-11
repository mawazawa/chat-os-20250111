'use client'

import { cn } from "@/lib/utils"

interface ResizeHandleProps {
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'
  className?: string
}

export function ResizeHandle({ position, className }: ResizeHandleProps) {
  const baseClasses = "absolute w-4 h-4"
  const positionClasses = {
    'top-left': '-top-2 -left-2',
    'top-right': '-top-2 -right-2',
    'bottom-left': '-bottom-2 -left-2',
    'bottom-right': '-bottom-2 -right-2'
  }

  return (
    <div className={cn(baseClasses, positionClasses[position], className)}>
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M1 1V5M1 1H5M1 1L5 5M1 15V11M1 15H5M1 15L5 11M15 1H11M15 1V5M15 1L11 5M15 15H11M15 15V11M15 15L11 11"
          stroke="white"
          strokeOpacity="0.5"
          strokeWidth="0.5"
          strokeDasharray="2 2"
        />
      </svg>
    </div>
  )
}

