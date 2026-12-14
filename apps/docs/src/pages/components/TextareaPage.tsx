import { useState } from 'react'
import { Textarea } from '@awakr/awake-ui/textarea'
import { PageHeader } from '../../components/PageHeader'
import { ComponentPreview } from '../../components/ComponentPreview'

export function TextareaPage() {
  const [val, setVal] = useState('')
  return (
    <div>
      <PageHeader title="Textarea" description="A styled multi-line text input sharing the same visual tokens as Input." />

      <h2 className="text-lg font-semibold mb-4">Default</h2>
      <ComponentPreview code={`<Textarea placeholder="Enter your message…" />`}>
        <Textarea placeholder="Enter your message…" style={{ width: 280 }} />
      </ComponentPreview>

      <h2 className="text-lg font-semibold mb-4">Rows</h2>
      <ComponentPreview code={`<Textarea rows={6} placeholder="Taller textarea" />`}>
        <Textarea rows={6} placeholder="Taller textarea" style={{ width: 280 }} />
      </ComponentPreview>

      <h2 className="text-lg font-semibold mb-4">Disabled</h2>
      <ComponentPreview code={`<Textarea disabled placeholder="Disabled" />`}>
        <Textarea disabled placeholder="Disabled" style={{ width: 280 }} />
      </ComponentPreview>

      <h2 className="text-lg font-semibold mb-4">Controlled</h2>
      <ComponentPreview code={`const [val, setVal] = useState('')
<Textarea value={val} onChange={(e) => setVal(e.target.value)} placeholder="Type something…" />`}>
        <Textarea value={val} onChange={(e) => setVal(e.target.value)} placeholder="Type something…" style={{ width: 280 }} />
      </ComponentPreview>

      <h2 className="text-lg font-semibold mb-4">Props</h2>
      <table className="w-full text-sm border-collapse">
        <thead>
          <tr className="border-b docs-border">
            <th className="text-left py-2 pr-4 font-medium docs-text-muted">Prop</th>
            <th className="text-left py-2 font-medium docs-text-muted">Type</th>
            <th className="text-left py-2 font-medium docs-text-muted">Default</th>
            <th className="text-left py-2 font-medium docs-text-muted">Description</th>
          </tr>
        </thead>
        <tbody>
          <tr className="border-b docs-border">
            <td className="py-2 pr-4 font-mono text-xs">rows</td>
            <td className="py-2 pr-4 font-mono text-xs">number</td>
            <td className="py-2 pr-4 docs-text-muted">—</td>
            <td className="py-2 docs-text-muted">Number of visible text rows</td>
          </tr>
          <tr>
            <td className="py-2 pr-4 font-mono text-xs">…rest</td>
            <td className="py-2 pr-4 font-mono text-xs">TextareaHTMLAttributes</td>
            <td className="py-2 pr-4 docs-text-muted">—</td>
            <td className="py-2 docs-text-muted">All native textarea props are forwarded</td>
          </tr>
        </tbody>
      </table>
    </div>
  )
}
