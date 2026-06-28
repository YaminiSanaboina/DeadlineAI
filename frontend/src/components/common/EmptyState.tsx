import React from 'react'
import Card from '../ui/Card'

export default function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <Card className="text-center py-10">
      <h3 className="font-semibold">{title}</h3>
      <p className="mt-2 text-sm text-white/60">{description}</p>
    </Card>
  )
}
