import { Fragment, type ReactNode } from "react"

const boldPattern = /\*\*(.+?)\*\*|__(.+?)__/g

// Turns Markdown line markers into plain text: headings, quotes and rules are
// dropped, and bullet markers become a "•".
function cleanLine(line: string) {
  if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(line)) return ""

  return line
    .replace(/^\s{0,3}#{1,6}\s+/, "")
    .replace(/^\s{0,3}>\s?/, "")
    .replace(/^(\s*)[-*+]\s+/, "$1• ")
}

// Removes the remaining inline markers (italics, code, links) and any stray asterisks.
function cleanText(text: string) {
  return text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/(^|[^\w])_([^_\n]+)_(?=[^\w]|$)/g, "$1$2")
    .replace(/\*/g, "")
}

function formatLine(line: string, lineIndex: number): ReactNode[] {
  const nodes: ReactNode[] = []
  let lastIndex = 0

  for (const match of line.matchAll(boldPattern)) {
    const matchIndex = match.index ?? 0
    nodes.push(cleanText(line.slice(lastIndex, matchIndex)))
    nodes.push(
      <strong key={`${lineIndex}-${matchIndex}`} className="font-semibold">
        {cleanText(match[1] ?? match[2] ?? "")}
      </strong>,
    )
    lastIndex = matchIndex + match[0].length
  }

  nodes.push(cleanText(line.slice(lastIndex)))
  return nodes
}

/**
 * Shows an answer written in Markdown as plain text, with bold kept as real bold
 * and every other Markdown symbol removed. Render it inside `whitespace-pre-line`.
 */
function formatAnswer(text: string): ReactNode {
  const lines = text
    .trim()
    .replace(/\n{3,}/g, "\n\n")
    .split("\n")
    .map(cleanLine)

  return lines.map((line, index) => (
    <Fragment key={index}>
      {formatLine(line, index)}
      {index < lines.length - 1 && "\n"}
    </Fragment>
  ))
}

export { formatAnswer }
