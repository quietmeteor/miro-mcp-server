import { CallToolResult } from "@modelcontextprotocol/sdk/types.js";

export class MiroApiError extends Error {
  constructor(
    public statusCode: number,
    public responseBody: unknown,
  ) {
    const msg =
      typeof responseBody === "object" && responseBody !== null
        ? ((responseBody as Record<string, unknown>).message as string) ??
          JSON.stringify(responseBody)
        : String(responseBody);
    super(`Miro API error (${statusCode}): ${msg}`);
    this.name = "MiroApiError";
  }
}

/**
 * Build an API path, URL-encoding every interpolated value.
 * IDs come from the model, so a malformed one must not be able to change
 * which endpoint is called (e.g. an ID containing "/" or "?").
 */
export function apiPath(
  strings: TemplateStringsArray,
  ...values: Array<string | number>
): string {
  return strings.reduce(
    (out, part, i) =>
      out + part + (i < values.length ? encodeURIComponent(String(values[i])) : ""),
    "",
  );
}

export class MiroClient {
  private readonly baseUrl = "https://api.miro.com/v2";
  private readonly token: string;

  constructor() {
    const token = process.env.MIRO_ACCESS_TOKEN;
    if (!token) {
      console.error("MIRO_ACCESS_TOKEN environment variable is required");
      process.exit(1);
    }
    this.token = token;
  }

  async request<T>(
    method: string,
    path: string,
    body?: unknown,
    queryParams?: Record<string, string>,
  ): Promise<T> {
    let url = `${this.baseUrl}${path}`;
    if (queryParams && Object.keys(queryParams).length > 0) {
      url += "?" + new URLSearchParams(queryParams).toString();
    }

    const headers: Record<string, string> = {
      Authorization: `Bearer ${this.token}`,
    };
    if (body) {
      headers["Content-Type"] = "application/json";
    }

    const response = await fetch(url, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });

    if (!response.ok) {
      const errorBody = await response.json().catch(() => response.statusText);
      throw new MiroApiError(response.status, errorBody);
    }

    if (response.status === 204) return undefined as T;
    return response.json() as Promise<T>;
  }

  get<T>(path: string, params?: Record<string, string>) {
    return this.request<T>("GET", path, undefined, params);
  }

  post<T>(path: string, body?: unknown, params?: Record<string, string>) {
    return this.request<T>("POST", path, body, params);
  }

  patch<T>(path: string, body?: unknown) {
    return this.request<T>("PATCH", path, body);
  }

  delete<T>(path: string, params?: Record<string, string>) {
    return this.request<T>("DELETE", path, undefined, params);
  }
}

export const miroClient = new MiroClient();

export function handleMiroError(error: unknown): CallToolResult {
  if (error instanceof MiroApiError) {
    return {
      content: [
        {
          type: "text",
          text: `Miro API Error (${error.statusCode}): ${error.message}\n\nDetails: ${JSON.stringify(error.responseBody, null, 2)}`,
        },
      ],
      isError: true,
    };
  }
  const msg = error instanceof Error ? error.message : String(error);
  return {
    content: [{ type: "text", text: `Unexpected error: ${msg}` }],
    isError: true,
  };
}


/** Return a Miro response to the model as pretty-printed JSON. */
export function jsonResult(data: unknown): CallToolResult {
  return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
}

/** Return a short confirmation message to the model. */
export function textResult(text: string): CallToolResult {
  return { content: [{ type: "text", text }] };
}

/**
 * Wrap a tool handler so any failure comes back as an MCP error result the
 * model can read, instead of an exception. Every tool goes through this, so
 * error handling lives in one place.
 */
export function safely<A>(
  handler: (args: A) => Promise<CallToolResult>,
): (args: A) => Promise<CallToolResult> {
  return async (args: A) => {
    try {
      return await handler(args);
    } catch (error) {
      return handleMiroError(error);
    }
  };
}

/** Build query parameters from optional values, skipping the ones not set. */
export function queryParams(
  values: Record<string, string | number | undefined>,
): Record<string, string> {
  const params: Record<string, string> = {};
  for (const [key, value] of Object.entries(values)) {
    if (value !== undefined && value !== "") params[key] = String(value);
  }
  return params;
}
