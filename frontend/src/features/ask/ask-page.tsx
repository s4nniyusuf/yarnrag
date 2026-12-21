import { useRef, useState, type FormEvent, type KeyboardEvent } from "react"
import { Link } from "react-router"
import { ArrowUp, CircleAlert, MessageCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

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

function AskPage() {
  const [question, setQuestion] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [answer, setAnswer] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const message = question.trim()
    if (!message || isSubmitting) return

    setError(null)
    setAnswer(null)
    setIsSubmitting(true)

    try {
      const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000"
      const response = await fetch(`${apiBaseUrl}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      })

      if (!response.ok) {
        throw new Error(`The chat service returned an error (${response.status}).`)
      }

      const result: unknown = await response.json()
      if (
        typeof result !== "object" ||
        result === null ||
        !("message" in result) ||
        typeof result.message !== "string"
      ) {
        throw new Error("The chat service returned an unexpected response.")
      }

      setAnswer(result.message)
    } catch (submissionError) {
      setError(
        submissionError instanceof TypeError
          ? "Could not reach the chat service. Check that the backend is running."
          : submissionError instanceof Error
            ? submissionError.message
            : "Your question could not be sent. Please try again.",
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  function handleInputKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.preventDefault()
      event.currentTarget.form?.requestSubmit()
    }
  }

  function chooseSuggestion(value: string) {
    setQuestion(value)
    setError(null)
    inputRef.current?.focus()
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
        <form onSubmit={handleSubmit}>
          <label htmlFor="question" className="sr-only">
            Your question
          </label>
          <div className="flex flex-col gap-2 rounded-xl border border-border bg-white p-2 shadow-[0_8px_28px_rgb(11_18_14/6%)] sm:flex-row sm:items-center sm:gap-3 sm:p-3">
            <Input
              ref={inputRef}
              id="question"
              name="question"
              type="text"
              autoComplete="off"
              placeholder="Ask about life, culture, sports, politics..."
              value={question}
              onChange={(event) => {
                setQuestion(event.target.value)
                if (error) setError(null)
                if (answer) setAnswer(null)
              }}
              onKeyDown={handleInputKeyDown}
              className="ask-question-input h-9 border-0 bg-transparent text-base shadow-none focus-visible:border-0 focus-visible:ring-0 sm:h-10"
            />
            <Button
              type="submit"
              size="lg"
              className="h-11 w-full gap-2 rounded-lg px-5 sm:w-auto"
              disabled={!question.trim() || isSubmitting}
            >
              {isSubmitting ? "Asking…" : "Ask"}
              {!isSubmitting && <ArrowUp aria-hidden="true" className="size-4" />}
            </Button>
          </div>
          <p className="mt-2 px-1 text-left text-xs text-muted-foreground sm:text-right">
            Press Enter to ask
          </p>
        </form>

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

        {answer && (
          <div className="mt-4 rounded-md border border-border bg-white px-4 py-4 text-sm leading-6 text-foreground">
            <h2 className="mb-2 font-semibold">Response</h2>
            <p>{answer}</p>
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
              onClick={() => chooseSuggestion(suggestedQuestion)}
              className="group min-h-20 rounded-md border border-border bg-white px-4 py-3 text-left transition-colors hover:border-primary/40 hover:bg-[#fbfdfb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
