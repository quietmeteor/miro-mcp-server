import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { miroClient, handleMiroError } from "../miro-client.js";
import { boardIdParam } from "../schemas.js";

export function registerMemberTools(server: McpServer): void {
  server.registerTool("miro_list_board_members", {
    description: "List all members of a Miro board",
    inputSchema: {
      board_id: boardIdParam,
      limit: z.number().min(1).max(50).optional().describe("Max members to return (1-50)"),
      offset: z.number().optional().describe("Offset for pagination"),
    },
  }, async (args) => {
    try {
      const params: Record<string, string> = {};
      if (args.limit) params.limit = String(args.limit);
      if (args.offset) params.offset = String(args.offset);
      const result = await miroClient.get(`/boards/${args.board_id}/members`, params);
      return { content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }] };
    } catch (error) {
      return handleMiroError(error);
    }
  });

  server.registerTool("miro_share_board", {
    description: "Share a Miro board by inviting users via email",
    inputSchema: {
      board_id: boardIdParam,
      emails: z.array(z.string()).min(1).max(20).describe("Email addresses to invite (1-20)"),
      role: z.enum(["viewer", "commenter", "editor"]).optional().describe("Role for the invited users (default: viewer)"),
      message: z.string().optional().describe("Optional message to include in the invitation"),
    },
  }, async (args) => {
    try {
      const body: Record<string, unknown> = { emails: args.emails };
      if (args.role) body.role = args.role;
      if (args.message) body.message = args.message;
      const result = await miroClient.post(`/boards/${args.board_id}/members`, body);
      return { content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }] };
    } catch (error) {
      return handleMiroError(error);
    }
  });
}
