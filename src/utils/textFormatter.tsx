'use client';

import React from 'react';

/**
 * Formats WhatsApp text markup into proper HTML elements:
 * - **bold** or *bold* -> <strong>bold</strong>
 * - _italic_ -> <em>italic</em>
 * - ~strike~ -> <del>strike</del>
 * - ```code``` or `code` -> <code>code</code>
 * - Links (https://...) -> <a>...</a>
 * - Never leaves unparsed stars or raw markdown tags
 */
export function formatWhatsAppText(text: string): React.ReactNode {
  if (!text) return null;

  // Clean any stray em-dashes or en-dashes
  const sanitized = text.replace(/[—–]/g, ':');

  // Split lines to preserve line breaks
  const lines = sanitized.split('\n');

  return lines.map((rawLine, lineIdx) => {
    // Convert starting bullet asterisks "* item" to "• item" so it doesn't break bold regex
    let line = rawLine.replace(/^(\s*)\*\s+/, '$1• ');

    const elements: React.ReactNode[] = [];
    let keyIdx = 0;

    // Regex for:
    // 1. Multiline/inline code blocks: ```...``` or `...`
    // 2. Markdown double bold: **...**
    // 3. WhatsApp single bold: *...*
    // 4. Italic: _..._
    // 5. Strikethrough: ~...~
    // 6. URLs: http:// or https://
    const regex = /(```[\s\S]*?```|`([^`\n]+)`|\*\*([^*\n]+)\*\*|\*([^*\n]+)\*|_([^_ \n][^_ \n]*?)_|~([^~\n]+)~|(https?:\/\/[^\s]+))/g;
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = regex.exec(line)) !== null) {
      if (match.index > lastIndex) {
        elements.push(line.substring(lastIndex, match.index));
      }

      const fullMatch = match[0];

      if (fullMatch.startsWith('```') && fullMatch.endsWith('```')) {
        const codeText = fullMatch.slice(3, -3);
        elements.push(
          <pre
            key={`pre-${lineIdx}-${keyIdx++}`}
            style={{
              backgroundColor: 'rgba(0,0,0,0.06)',
              padding: '6px 8px',
              borderRadius: 6,
              fontFamily: 'monospace',
              fontSize: '0.85em',
              overflowX: 'auto',
              margin: '4px 0',
            }}
          >
            <code>{codeText}</code>
          </pre>
        );
      } else if (fullMatch.startsWith('`') && fullMatch.endsWith('`') && !fullMatch.startsWith('```')) {
        elements.push(
          <code
            key={`inline-code-${lineIdx}-${keyIdx++}`}
            style={{
              backgroundColor: 'rgba(0,0,0,0.06)',
              padding: '1px 5px',
              borderRadius: 4,
              fontFamily: 'monospace',
              fontSize: '0.88em',
            }}
          >
            {match[2]}
          </code>
        );
      } else if (fullMatch.startsWith('**') && fullMatch.endsWith('**')) {
        elements.push(
          <strong key={`bold2-${lineIdx}-${keyIdx++}`} style={{ fontWeight: 700 }}>
            {match[3]}
          </strong>
        );
      } else if (fullMatch.startsWith('*') && fullMatch.endsWith('*')) {
        elements.push(
          <strong key={`bold1-${lineIdx}-${keyIdx++}`} style={{ fontWeight: 700 }}>
            {match[4]}
          </strong>
        );
      } else if (fullMatch.startsWith('_') && fullMatch.endsWith('_')) {
        elements.push(
          <em key={`italic-${lineIdx}-${keyIdx++}`} style={{ fontStyle: 'italic' }}>
            {match[5]}
          </em>
        );
      } else if (fullMatch.startsWith('~') && fullMatch.endsWith('~')) {
        elements.push(
          <del key={`strike-${lineIdx}-${keyIdx++}`} style={{ textDecoration: 'line-through' }}>
            {match[6]}
          </del>
        );
      } else if (fullMatch.startsWith('http://') || fullMatch.startsWith('https://')) {
        elements.push(
          <a
            key={`link-${lineIdx}-${keyIdx++}`}
            href={fullMatch}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              color: '#027eb5',
              textDecoration: 'underline',
              wordBreak: 'break-all',
            }}
          >
            {fullMatch}
          </a>
        );
      }

      lastIndex = regex.lastIndex;
    }

    if (lastIndex < line.length) {
      elements.push(line.substring(lastIndex));
    }

    return (
      <React.Fragment key={`line-${lineIdx}`}>
        {elements}
        {lineIdx < lines.length - 1 && <br />}
      </React.Fragment>
    );
  });
}
