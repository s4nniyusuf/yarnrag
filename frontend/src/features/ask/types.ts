type Source = {
  title: string | null
  category: string | null
  source: string | null
  link: string | null
  document_type: string | null
}

type ChatResponse = {
  answer: string
  sources: Source[]
}

type HistoryMessage = {
  role: "user" | "assistant"
  content: string
}

type ChatMessage = {
  id: number
  role: "user" | "assistant"
  text: string
  sources: Source[]
  sentAt: Date
}

export type { ChatMessage, ChatResponse, HistoryMessage, Source }
