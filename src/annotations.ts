import type { ToolAnnotations } from "@modelcontextprotocol/sdk/types.js";

// MCP tool annotations tell the client what a tool can do to the board, so it
// can run reads freely and ask before anything that changes or removes content.
// They are hints, not enforcement: the Miro token's scopes are the real limit.

/** Only reads. */
export const READ_ONLY: ToolAnnotations = {
  readOnlyHint: true,
  openWorldHint: true,
};

/** Adds something new; never changes or removes existing content. */
export const ADDITIVE: ToolAnnotations = {
  readOnlyHint: false,
  destructiveHint: false,
  openWorldHint: true,
};

/** Changes or removes existing content. Repeating the same call has no further effect. */
export const CHANGES_EXISTING: ToolAnnotations = {
  readOnlyHint: false,
  destructiveHint: true,
  idempotentHint: true,
  openWorldHint: true,
};
