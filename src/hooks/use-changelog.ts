import { useMemo } from 'react'
import type { ChangelogItem } from '@/contracts'

import changelogRaw from '../../CHANGELOG.md?raw'

export function useChangelog(): ChangelogItem[] {
  return useMemo(() => {
    const blocks = changelogRaw.split(/(?=^## \[\d)/m)
    const entries: ChangelogItem[] = []

    for (const block of blocks) {
      const header = block.match(/^## \[(\d+\.\d+\.\d+)\]\s*-\s*(\d{4}-\d{2}-\d{2})/m)
      if (!header) continue

      const version = header[1]
      const date = header[2]

      const titleMatch = block.match(/-\s+\*\*Title:\*\*\s*(.+)/)
      const title = titleMatch ? titleMatch[1].trim() : ''

      const changes: string[] = []
      const lines = block.split('\n')
      let inAdded = false

      for (const line of lines) {
        if (/^###\s+Added/.test(line)) {
          inAdded = true
          continue
        }
        if (inAdded && /^###\s/.test(line)) {
          inAdded = false
          continue
        }
        if (inAdded) {
          const match = line.match(/^-\s*\[User\]\s+(.+)/)
          if (match) {
            changes.push(match[1].trim())
          }
        }
      }

      if (changes.length > 0) {
        entries.push({ version, date, title, changes })
      }
    }

    return entries
  }, [])
}
