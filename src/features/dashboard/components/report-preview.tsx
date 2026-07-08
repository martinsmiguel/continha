'use client'

import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import type { ExportFormat } from '../utils/report-generator'

interface ReportPreviewProps {
  content: string
  format: ExportFormat
}

export const markdownComponents = {
  table({ children }: any) {
    return <div className="overflow-x-auto"><table className="w-full text-sm border-collapse">{children}</table></div>
  },
  th({ children }: any) {
    return <th className="border border-border bg-muted px-3 py-2 text-left font-medium text-muted-foreground">{children}</th>
  },
  td({ children }: any) {
    return <td className="border border-border px-3 py-2">{children}</td>
  },
  code({ children, ...props }: any) {
    return <code className="font-mono text-foreground bg-transparent px-0" {...props}>{children}</code>
  },
  h2({ children, ...props }: any) {
    return <h2 className="text-sm font-semibold text-foreground mt-4 mb-2 pb-1 border-b border-border" {...props}>{children}</h2>
  },
}

export function ReportPreview({ content, format }: ReportPreviewProps) {
  if (!content.trim()) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground text-sm">
        Selecione ao menos uma seccao para exportar
      </div>
    )
  }

  if (format === 'csv') {
    return (
      <pre className="text-xs font-mono leading-relaxed whitespace-pre-wrap break-all text-foreground bg-muted/30 rounded-lg p-4 h-full overflow-auto">
        {content}
      </pre>
    )
  }

  return (
    <div className="prose-custom text-sm h-full overflow-auto">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
        {content}
      </ReactMarkdown>
    </div>
  )
}
