import { createElement } from 'react'
import { iconData } from './icon-data'

export function Icon({ name, size = 24, color = 'currentColor', strokeWidth = 2 }: { name: string, size?: number, color?: string, strokeWidth?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
      {iconData[name].map(([tag, attrs], i) => createElement(tag, { key: i, ...attrs }))}
    </svg>
  )
}
