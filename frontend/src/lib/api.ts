type Access = {
  free_limit: number
  free_remaining: number
  user_model: { provider: string; model: string } | null
  key_expired: boolean
  providers: { id: string; label: string }[]
}

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000"

// An error from the backend, with its status code so pages can tell what kind it is.
class ApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

// Reads the backend's explanation of what went wrong, or falls back to a general message.
async function readErrorMessage(response: Response) {
  if (response.status === 422) {
    return "Some of what you entered isn't valid. Please check it and try again."
  }

  try {
    const body: unknown = await response.json()
    if (typeof body === "object" && body !== null && "detail" in body && typeof body.detail === "string") {
      return body.detail
    }
  } catch {
    // The response was not JSON, so use the general message below.
  }

  return `Something went wrong (error ${response.status}). Please try again.`
}

// Sends a request to the backend, including the cookie that identifies the user's saved key.
async function callBackend(path: string, method = "GET", body?: object): Promise<unknown> {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    method,
    credentials: "include",
    headers: body && { "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
  })

  if (!response.ok) {
    throw new ApiError(await readErrorMessage(response), response.status)
  }

  return response.json()
}

function getAccess() {
  return callBackend("/access") as Promise<Access>
}

function saveApiKey(provider: string, model: string, apiKey: string) {
  return callBackend("/api-key", "PUT", { provider, model, api_key: apiKey }) as Promise<Access>
}

function deleteApiKey() {
  return callBackend("/api-key", "DELETE") as Promise<Access>
}

function getErrorMessage(error: unknown) {
  if (error instanceof TypeError) {
    return "Could not reach YarnRAG. Check your internet connection and try again."
  }
  if (error instanceof Error) return error.message
  return "Your request could not be sent. Please try again."
}

export { ApiError, callBackend, deleteApiKey, getAccess, getErrorMessage, saveApiKey }
export type { Access }
