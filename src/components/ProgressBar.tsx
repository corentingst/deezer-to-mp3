import React from 'react'

interface Props {
  value: number
  total: number
  label?: string
}

export default function ProgressBar({ value, total, label }: Props) {
  const pct = total === 0 ? 0 : Math.round((value / total) * 100)
  return (
    <div className="w-full">
      {label && (
        <div className="flex justify-between text-sm text-muted mb-1">
          <span>{label}</span>
          <span>{value} / {total}</span>
        </div>
      )}
      <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
        <div
          className="h-full bg-accent rounded-full transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}
