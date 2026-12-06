import React from 'react'
import { RichText as LexicalRichText, type JSXConvertersFunction } from '@payloadcms/richtext-lexical/react'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import { Img, type MediaDoc } from './Media'

const converters: JSXConvertersFunction = ({ defaultConverters }) => ({
  ...defaultConverters,
  upload: ({ node }) => {
    const value = (node as { value?: MediaDoc & { mimeType?: string; filename?: string } }).value
    if (!value || typeof value !== 'object') return null
    if (value.mimeType === 'application/pdf') {
      return (
        <p>
          <a href={value.url || '#'} target="_blank" rel="noopener">
            {value.alt || value.filename} (PDF)
          </a>
        </p>
      )
    }
    return (
      <figure>
        <Img media={value} sizes="(max-width: 900px) 100vw, 760px" />
      </figure>
    )
  },
})

export function RichText({ data, className = 'prose' }: { data: unknown; className?: string }) {
  if (!data || typeof data !== 'object' || !(data as { root?: unknown }).root) return null
  return <LexicalRichText data={data as SerializedEditorState} converters={converters} className={className} />
}
