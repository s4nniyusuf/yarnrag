import { useEffect, useState, type FormEvent } from "react"
import { CircleAlert, CircleCheck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { deleteApiKey, getAccess, getErrorMessage, saveApiKey, type Access } from "@/lib/api"

const modelExamples: Record<string, string> = {
  openrouter: "e.g. openai/gpt-4o-mini",
}

function ApiKeyPage() {
  const [access, setAccess] = useState<Access | null>(null)
  const [provider, setProvider] = useState("")
  const [model, setModel] = useState("")
  const [apiKey, setApiKey] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    getAccess()
      .then((result) => {
        setAccess(result)
        setProvider(result.user_model?.provider ?? result.providers[0]?.id ?? "")
        setModel(result.user_model?.model ?? "")
      })
      .catch((loadError) => setError(getErrorMessage(loadError)))
  }, [])

  async function updateAccess(request: Promise<Access>) {
    setError(null)
    setIsSaving(true)
    try {
      setAccess(await request)
      setApiKey("")
    } catch (saveError) {
      setError(getErrorMessage(saveError))
    } finally {
      setIsSaving(false)
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void updateAccess(saveApiKey(provider, model.trim(), apiKey.trim()))
  }

  const canSave = Boolean(provider && model.trim() && apiKey.trim()) && !isSaving

  return (
    <div className="mx-auto w-full max-w-xl py-10 sm:py-16">
      <h1 className="font-heading text-3xl font-semibold tracking-tight sm:text-4xl">Use your own API key</h1>
      <p className="mt-4 leading-7 text-muted-foreground">
        {access ? `You have ${access.free_remaining} of ${access.free_limit} free questions left. ` : ""}
        Add a key from your AI provider to keep asking. Your provider may charge you for usage.
      </p>

      {access?.user_model && (
        <div role="status" className="mt-6 flex items-start gap-2.5 rounded-md border border-primary/30 bg-white px-4 py-3 text-sm">
          <CircleCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
          <p className="min-w-0 break-words">
            Your key is in use with <strong>{access.user_model.model}</strong>.
          </p>
        </div>
      )}
      {access?.key_expired && (
        <p role="status" className="mt-6 rounded-md border border-border bg-white px-4 py-3 text-sm">
          Your API key session has ended. Please add your key again.
        </p>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-5 rounded-xl border border-border bg-white p-5">
        <div>
          <label htmlFor="provider" className="mb-1.5 block text-sm font-semibold">Provider</label>
          <select
            id="provider"
            value={provider}
            onChange={(event) => setProvider(event.target.value)}
            className="ask-question-input h-10 w-full rounded-md border border-input bg-transparent px-3 text-base transition-colors focus-visible:border-primary/50 md:text-sm"
          >
            {access?.providers.map(({ id, label }) => (
              <option key={id} value={id}>{label}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="model" className="mb-1.5 block text-sm font-semibold">Model</label>
          <Input
            id="model"
            className="ask-question-input focus-visible:border-primary/50 focus-visible:ring-0"
            autoComplete="off"
            maxLength={200}
            placeholder={modelExamples[provider] ?? "The model name from your provider"}
            value={model}
            onChange={(event) => setModel(event.target.value)}
          />
          <p className="mt-1.5 text-xs text-muted-foreground">Choose a model that supports tool calling.</p>
        </div>
        <div>
          <label htmlFor="api-key" className="mb-1.5 block text-sm font-semibold">API key</label>
          <Input
            id="api-key"
            className="ask-question-input focus-visible:border-primary/50 focus-visible:ring-0"
            type="password"
            autoComplete="off"
            maxLength={500}
            value={apiKey}
            onChange={(event) => setApiKey(event.target.value)}
          />
          <p className="mt-1.5 text-xs leading-5 text-muted-foreground">
            We test your key with one small request. It is kept in the server&apos;s memory for up to 12 hours and never saved in your browser.
          </p>
        </div>

        {error && (
          <div role="alert" className="flex items-start gap-2.5 text-sm">
            <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-destructive" />
            <p>{error}</p>
          </div>
        )}

        <div className="flex flex-wrap gap-3">
          <Button type="submit" size="lg" className="h-11 px-5" disabled={!canSave}>
            {isSaving ? "Please wait…" : "Check and use key"}
          </Button>
          {(access?.user_model || access?.key_expired) && (
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="h-11 px-5"
              disabled={isSaving}
              onClick={() => void updateAccess(deleteApiKey())}
            >
              Stop using my key
            </Button>
          )}
        </div>
      </form>
    </div>
  )
}

export { ApiKeyPage }
