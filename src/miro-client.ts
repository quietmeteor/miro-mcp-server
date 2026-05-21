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
