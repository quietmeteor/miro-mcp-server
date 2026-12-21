import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { miroClient, apiPath, safely, jsonResult, queryParams } from "../miro-client.js";
import { ADDITIVE, READ_ONLY } from "../annotations.js";
import { boardIdParam } from "../schemas.js";

export function registerMemberTools(server: McpServer): void {
  server.registerTool("miro_list_board_members", {
    description: "List all members of a Miro board",
    annotations: READ_ONLY,
    inputSchema: {
      board_id: boardIdParam,
      limit: z.number().min(1).max(50).optional().describe("Max members to return (1-50)"),
      offset: z.number().optional().describe("Offset for pagination"),
    },
  }, safely(async (args) => {
    const params = queryParams({ limit: args.limit, offset: args.offset });
    const result = await miroClient.get(apiPath`/boards/${args.board_id}/members`, params);
    return jsonResult(result);
  }));

  server.registerTool("miro_share_board", {
    description: "Share a Miro board by inviting users via email",
    annotations: ADDITIVE,
    inputSchema: {
      board_id: boardIdParam,
      emails: z.array(z.string()).min(1).max(20).describe("Email addresses to invite (1-20)"),
      role: z.enum(["viewer", "commenter", "editor"]).optional().describe("Role for the invited users (default: viewer)"),
      message: z.string().optional().describe("Optional message to include in the invitation"),
    },
  }, safely(async (args) => {
    const body: Record<string, unknown> = { emails: args.emails };
    if (args.role) body.role = args.role;
    if (args.message) body.message = args.message;
    const result = await miroClient.post(apiPath`/boards/${args.board_id}/members`, body);
    return jsonResult(result);
  }));
}
