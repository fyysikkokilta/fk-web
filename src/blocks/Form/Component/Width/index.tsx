import React from 'react'

const widthClasses = new Map([
  [25, 'w-1/4'],
  [33, 'w-1/3'],
  [50, 'w-1/2'],
  [66, 'w-2/3'],
  [75, 'w-3/4'],
  [100, 'w-full']
])

export const Width: React.FC<{
  children: React.ReactNode
  width?: number
}> = ({ children, width }) => {
  return <div className={widthClasses.get(width ?? 100)}>{children}</div>
}
