import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type RefObject } from "react"
import { Link } from "react-router"
import { ArrowUp, CircleAlert, MessageCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { ChatView } from "@/features/ask/chat-view"
import type { ChatMessage, ChatResponse, HistoryMessage } from "@/features/ask/types"

// How many earlier messages are sent so the backend can understand follow-up questions.
const HISTORY_LIMIT = 6

const suggestions = [
  {
    category: "Politics",
    question: "What are people saying about the cost of living and government policies?",
  },
  {
    category: "Education",
    question: "What challenges are students facing in Nigerian universities?",
  },
  {
    category: "Sports",
    question: "How do fans feel about the Super Eagles' recent performances?",
  },
  {
    category: "Technology",
    question: "What are people discussing about using fintech apps in Nigeria?",
  },
  {
    category: "Romance",
    question: "What do people say makes a relationship work in Nigeria?",
  },
  {
    category: "General discussions",
    question: "What everyday issues are Nigerians discussing lately?",
  },
]

function isChatResponse(value: unknown): value is ChatResponse {
  return (
    typeof value === "object" &&
    value !== null &&
    "answer" in value &&
    typeof value.answer === "string" &&
    "sources" in value &&
    Array.isArray(value.sources)
  )
}

// Reads the backend's explanation of what went wrong, or falls back to a general message.
async function readErrorMessage(response: Response) {
  if (response.status === 422) {
    return "Your question couldn't be sent. Please check it and try again."
  }

  try {
    const body: unknown = await response.json()
    if (typeof body === "object" && body !== null && "detail" in body && typeof body.detail === "string") {
      return body.detail
    }
  } catch {
    // The response was not JSON, so use the general message below.
  }

  return `Something went wrong while answering (error ${response.status}). Please try again.`
}

async function askBackend(message: string, history: HistoryMessage[]): Promise<ChatResponse> {
  const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000"
  const response = await fetch(`${apiBaseUrl}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, history }),
  })

  if (!response.ok) {
    throw new Error(await readErrorMessage(response))
  }

  const result: unknown = await response.json()
  if (!isChatResponse(result)) {
    throw new Error("The chat service returned an unexpected response.")
  }

  return result
}

function getErrorMessage(error: unknown) {
  if (error instanceof TypeError) {
    return "Could not reach YarnRAG. Check your internet connection and try again."
  }
  if (error instanceof Error) return error.message
  return "Your question could not be sent. Please try again."
}

function AskPage() {
  const [question, setQuestion] = useState("")
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const [isChatting, setIsChatting] = useState(false)
  const nextMessageId = useRef(0)

  useEffect(() => {
    if (isChatting) {
      window.scrollTo({ top: 0 })
      inputRef.current?.focus()
    }
  }, [isChatting])

  function addMessage(message: Omit<ChatMessage, "id" | "sentAt">) {
    const id = nextMessageId.current++
    setMessages((current) => [...current, { ...message, id, sentAt: new Date() }])
  }

  async function submitQuestion(value: string) {
    const message = value.trim()
    if (!message || isSubmitting) return

    setError(null)
    setQuestion("")
    setIsSubmitting(true)
    setIsChatting(true)
    addMessage({ role: "user", text: message, sources: [] })

    try {
      const history = messages
        .slice(-HISTORY_LIMIT)
        .map(({ role, text }) => ({ role, content: text }))
      const result = await askBackend(message, history)
      addMessage({ role: "assistant", text: result.answer, sources: result.sources })
    } catch (submissionError) {
      setError(getErrorMessage(submissionError))
      setQuestion((current) => current || message)
    } finally {
      setIsSubmitting(false)
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void submitQuestion(question)
  }

  function handleQuestionChange(value: string) {
    setQuestion(value)
    if (error) setError(null)
  }

  function chooseSuggestion(value: string) {
    void submitQuestion(value)
  }

  function clearChat() {
    setMessages([])
    setQuestion("")
    setError(null)
  }

  function startNewChat() {
    clearChat()
    inputRef.current?.focus()
  }

  function goBackHome() {
    clearChat()
    setIsChatting(false)
  }

  const composer = (
    <QuestionForm
      variant={isChatting ? "chat" : "landing"}
      inputRef={inputRef}
      question={question}
      isSubmitting={isSubmitting}
      onQuestionChange={handleQuestionChange}
      onSubmit={handleSubmit}
    />
  )

  if (isChatting) {
    return (
      <ChatView
        messages={messages}
        isWaiting={isSubmitting}
        error={error}
        composer={composer}
        onNewChat={startNewChat}
        onBack={goBackHome}
      />
    )
  }

  return (
    <div className="mx-auto w-full max-w-4xl py-10 sm:py-16">
      <section aria-labelledby="ask-title" className="text-center">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-white px-3 py-1.5 text-sm font-medium text-deep-green">
          <MessageCircle aria-hidden="true" className="size-4" />
          <span>Grounded in Nairaland conversations</span>
        </div>
        <h1
          id="ask-title"
          className="font-heading text-3xl font-semibold leading-[1.08] tracking-tight sm:text-5xl"
        >
          Ask a question.
          <span className="block text-primary">Hear the conversation.</span>
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
          YarnRAG finds relevant public discussions and brings their perspectives
          together, so you can explore what Nigerians are saying.
        </p>
      </section>

      <section aria-label="Ask a question" className="mx-auto mt-9 max-w-3xl">
        {composer}

        {error && (
          <div
            role="alert"
            className="mt-3 flex items-start gap-2.5 rounded-md border border-destructive/25 bg-white px-4 py-3 text-sm text-foreground"
          >
            <CircleAlert
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0 text-destructive"
            />
            <p>{error}</p>
          </div>
        )}
      </section>

      <section aria-labelledby="suggestions-title" className="mx-auto mt-10 max-w-3xl">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2
            id="suggestions-title"
            className="text-sm font-semibold text-foreground"
          >
            Try asking about
          </h2>
          <span className="text-xs text-muted-foreground">Pick a conversation starter</span>
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {suggestions.map(({ category, question: suggestedQuestion }) => (
            <button
              key={category}
              type="button"
              disabled={isSubmitting}
              onClick={() => chooseSuggestion(suggestedQuestion)}
              className="group min-h-20 rounded-md border border-border bg-white px-4 py-3 text-left transition-colors hover:border-primary/40 hover:bg-[#fbfdfb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-wait disabled:opacity-60"
            >
              <span className="mb-1 block text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-primary">
                {category}
              </span>
              <span className="text-sm leading-5 text-foreground group-hover:text-deep-green">
                {suggestedQuestion}
              </span>
            </button>
          ))}
        </div>
      </section>

      <UsageStatus />
    </div>
  )
}

type QuestionFormProps = {
  variant: "landing" | "chat"
  inputRef: RefObject<HTMLInputElement | null>
  question: string
  isSubmitting: boolean
  onQuestionChange: (value: string) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
}

function QuestionForm({
  variant,
  inputRef,
  question,
  isSubmitting,
  onQuestionChange,
  onSubmit,
}: QuestionFormProps) {
  const isChat = variant === "chat"
  const canSubmit = Boolean(question.trim()) && !isSubmitting

  function handleInputKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.preventDefault()
      event.currentTarget.form?.requestSubmit()
    }
  }

  return (
    <form onSubmit={onSubmit}>
      <label htmlFor="question" className="sr-only">
        {isChat ? "Ask a follow-up question" : "Your question"}
      </label>
      <div
        className={cn(
          "flex gap-2",
          isChat
            ? "items-center"
            : "flex-col rounded-xl border border-border bg-white p-2 shadow-[0_8px_28px_rgb(11_18_14/6%)] sm:flex-row sm:items-center sm:gap-3 sm:p-3",
        )}
      >
        <Input
          ref={inputRef}
          id="question"
          name="question"
          type="text"
          autoComplete="off"
          placeholder={isChat ? "Ask a follow-up question…" : "Ask about life, culture, sports, politics..."}
          value={question}
          onChange={(event) => onQuestionChange(event.target.value)}
          onKeyDown={handleInputKeyDown}
          className={cn(
            "ask-question-input text-base",
            isChat
              ? "h-11 rounded-full bg-muted px-4 focus-visible:border-input focus-visible:ring-0"
              : "h-9 border-0 bg-transparent shadow-none focus-visible:border-0 focus-visible:ring-0 sm:h-10",
          )}
        />
        {isChat ? (
          <Button
            type="submit"
            size="icon-lg"
            aria-label={isSubmitting ? "Asking" : "Send question"}
            className="size-11 shrink-0 rounded-full"
            disabled={!canSubmit}
          >
            <ArrowUp aria-hidden="true" className="size-5" />
          </Button>
        ) : (
          <Button
            type="submit"
            size="lg"
            className="h-11 w-full gap-2 rounded-lg px-5 sm:w-auto"
            disabled={!canSubmit}
          >
            {isSubmitting ? "Asking…" : "Ask"}
            {!isSubmitting && <ArrowUp aria-hidden="true" className="size-4" />}
          </Button>
        )}
      </div>
      {!isChat && (
        <p className="mt-2 px-1 text-left text-xs text-muted-foreground sm:text-right">
          Press Enter to ask
        </p>
      )}
    </form>
  )
}

function UsageStatus() {
  return (
    <aside
      aria-label="Free question usage"
      className="mx-auto mt-8 flex max-w-3xl flex-col gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between"
    >
      <div>
        <p className="text-sm font-semibold text-foreground">
          Free question balance unavailable
        </p>
        <p className="mt-1 max-w-xl text-sm leading-5 text-muted-foreground">
          Live usage will show here once backend tracking is available. The
          three-question limit and BYOK handoff are not connected yet.
        </p>
      </div>
      <Link
        to="/api-key"
        className="inline-flex min-h-11 shrink-0 items-center rounded-sm text-sm font-semibold text-primary underline-offset-4 hover:underline focus-visible:underline"
      >
        About API keys
        <ArrowUp aria-hidden="true" className="ml-1 size-3.5 rotate-45" />
      </Link>
    </aside>
  )
}

export { AskPage }
