import type { ReactNode } from 'react'

interface EmptyStateProps {
  title: string
  description: string
  action?: ReactNode
}

function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="rounded border border-dashed border-line bg-white px-6 py-12 text-center">
      <h2 className="mb-2 font-display text-2xl font-medium">{title}</h2>
      <p className="mx-auto mb-0 max-w-lg text-sm leading-6 text-muted">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

export default EmptyState
