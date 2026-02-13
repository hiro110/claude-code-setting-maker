import type { ReactNode } from 'react'

interface SplitPaneProps {
  left: ReactNode
  right: ReactNode
}

export function SplitPane({ left, right }: SplitPaneProps) {
  return (
    <div className="grid h-[calc(100vh-4rem)] grid-cols-1 gap-4 p-4 lg:grid-cols-2">
      <div className="flex flex-col overflow-hidden rounded-lg border bg-card">
        {left}
      </div>
      <div className="flex flex-col overflow-hidden rounded-lg border bg-card">
        {right}
      </div>
    </div>
  )
}
