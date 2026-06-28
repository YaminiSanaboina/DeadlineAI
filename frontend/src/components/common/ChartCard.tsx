import React from 'react'
import Card from '../ui/Card'

export default function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card>
      <h4 className="font-semibold">{title}</h4>
      <div className="mt-4">{children}</div>
    </Card>
  )
}
