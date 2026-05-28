import "server-only";

const DEFAULT_TIMEOUT_MS = 15_000;

type GroqResponseError = {
  message?: string;
};

type GroqResponseOutputContent = {
  text?: string;
  json?: string;
};

type GroqResponseOutputItem = {
  text?: string;
  content?: GroqResponseOutputContent[];
};

type GroqResponsePayload = {
  output?: Array<string | GroqResponseOutputItem>;
  error?: GroqResponseError;
};

function createTimeoutSignal(timeoutMs: number) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => {
    controller.abort(new Error("The AI request timed out."));
  }, timeoutMs);

  return {
    signal: controller.signal,
    clear() {
      clearTimeout(timeoutId);
    },
  };
}

export function sanitizeJsonPayload(value: string) {
  return value
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();
}

export function extractGroqResponseText(data: GroqResponsePayload) {
  if (!Array.isArray(data.output)) {
    return "";
  }

  return data.output
    .flatMap((item) => {
      if (typeof item === "string") {
        return item;
      }

      if (typeof item.text === "string") {
        return item.text;
      }

      if (Array.isArray(item.content)) {
        return item.content.map((content) => {
          if (typeof content.text === "string") {
            return content.text;
          }

          if (typeof content.json === "string") {
            return content.json;
          }

          return "";
        });
      }

      return "";
    })
    .filter(Boolean)
    .join("\n")
    .trim();
}

export function parseGroqJsonObject(
  data: GroqResponsePayload,
  emptyMessage: string,
  invalidMessage: string,
) {
  const outputText = extractGroqResponseText(data);

  if (!outputText) {
    throw new Error(emptyMessage);
  }

  try {
    const parsed = JSON.parse(sanitizeJsonPayload(outputText));

    if (!parsed || typeof parsed !== "object") {
      throw new Error(invalidMessage);
    }

    return parsed as Record<string, unknown>;
  } catch {
    throw new Error(invalidMessage);
  }
}

export async function requestGroqJsonObject(
  body: Record<string, unknown>,
  failureMessage: string,
  timeoutMs = DEFAULT_TIMEOUT_MS,
) {
  const apiKey = process.env.GROQ_API_KEY;

  if (!apiKey) {
    throw new Error("Missing GROQ_API_KEY environment variable.");
  }

  const timeout = createTimeoutSignal(timeoutMs);

  try {
    const response = await fetch("https://api.groq.com/openai/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(body),
      signal: timeout.signal,
    });

    if (!response.ok) {
      const errorData = (await response.json().catch(() => null)) as
        | { error?: GroqResponseError }
        | null;
      const errorMessage =
        errorData?.error?.message?.trim() || failureMessage;

      throw new Error(errorMessage);
    }

    return (await response.json()) as GroqResponsePayload;
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw new Error("The AI request timed out.");
    }

    throw error;
  } finally {
    timeout.clear();
  }
}
