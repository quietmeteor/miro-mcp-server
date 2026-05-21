import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { miroClient, handleMiroError } from "../miro-client.js";
import { boardIdParam, itemIdParam } from "../schemas.js";

export function registerItemTools(server: McpServer): void {
  server.registerTool("miro_list_items", {
    description: "List all items on a Miro board, optionally filtered by type",
    inputSchema: {
      board_id: boardIdParam,
      type: z.enum([
        "text", "shape", "sticky_note", "image", "document",
        "card", "app_card", "preview", "frame", "embed",
      ]).optional().describe("Filter items by type"),
      limit: z.number().min(10).max(50).optional().describe("Max items to return (10-50, default 10)"),
      cursor: z.string().optional().describe("Cursor for pagination from previous response"),
    },
  }, async (args) => {
    try {
      const params: Record<string, string> = {};
      if (args.type) params.type = args.type;
      if (args.limit) params.limit = String(args.limit);
      if (args.cursor) params.cursor = args.cursor;
      const result = await miroClient.get(`/boards/${args.board_id}/items`, params);
      return { content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }] };
    } catch (error) {
      return handleMiroError(error);
    }
  });

  server.registerTool("miro_get_item", {
    description: "Get details of a specific item on a Miro board",
    inputSchema: {
      board_id: boardIdParam,
      item_id: itemIdParam,
    },
  }, async (args) => {
    try {
      const result = await miroClient.get(`/boards/${args.board_id}/items/${args.item_id}`);
      return { content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }] };
    } catch (error) {
      return handleMiroError(error);
    }
  });

  server.registerTool("miro_delete_item", {
    description: "Delete any item from a Miro board by its ID",
    inputSchema: {
      board_id: boardIdParam,
      item_id: itemIdParam,
    },
  }, async (args) => {
    try {
      await miroClient.delete(`/boards/${args.board_id}/items/${args.item_id}`);
      return { content: [{ type: "text" as const, text: `Item ${args.item_id} deleted successfully.` }] };
    } catch (error) {
      return handleMiroError(error);
    }
  });
}
