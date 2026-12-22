'use client'

import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'

type CursorTooltipProps = {
  children: React.ReactNode
  content: React.ReactNode
  disabled?: boolean
  className?: string
  offset?: {
    x: number
    y: number
  }
}

export function CursorTooltip({
  children,
  content,
  disabled,
  className,
  offset = { x: 16, y: 16 }
}: CursorTooltipProps) {
  const [visible, setVisible] = useState(false)
  const tooltipRef = useRef<HTMLDivElement>(null)
  const position = useRef('')

  function setTooltipRef(node: HTMLDivElement | null) {
    tooltipRef.current = node
    if (node) node.style.transform = position.current
  }

  function onMouseMoveHandler(event: React.MouseEvent<HTMLDivElement>) {
    if (disabled) return
    const x = event.clientX + offset.x
    const y = event.clientY + offset.y
    position.current = `translate(${x}px, ${y}px)`
    if (tooltipRef.current) tooltipRef.current.style.transform = position.current
  }

  function onMouseEnterHandler(event: React.MouseEvent<HTMLDivElement>) {
    if (disabled) return
    onMouseMoveHandler(event)
    setVisible(true)
  }

  function onMouseLeaveHandler() {
    setVisible(false)
  }

  return (
    <div
      className={className}
      onMouseMove={onMouseMoveHandler}
      onMouseEnter={onMouseEnterHandler}
      onMouseLeave={onMouseLeaveHandler}
    >
      {children}
      {visible &&
        !disabled &&
        createPortal(
          <div
            ref={setTooltipRef}
            role='tooltip'
            className='pointer-events-none fixed top-0 left-0 z-50 w-max'
          >
            {content}
          </div>,
          document.body
        )}
    </div>
  )
}
