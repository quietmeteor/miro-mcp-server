import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { miroClient, apiPath, safely, jsonResult, textResult, queryParams } from "../miro-client.js";
import { CHANGES_EXISTING, READ_ONLY } from "../annotations.js";
import { boardIdParam, itemIdParam } from "../schemas.js";

export function registerItemTools(server: McpServer): void {
  server.registerTool("miro_list_items", {
    description: "List all items on a Miro board, optionally filtered by type",
    annotations: READ_ONLY,
    inputSchema: {
      board_id: boardIdParam,
      type: z.enum([
        "text", "shape", "sticky_note", "image", "document",
        "card", "app_card", "preview", "frame", "embed",
      ]).optional().describe("Filter items by type"),
      limit: z.number().min(10).max(50).optional().describe("Max items to return (10-50, default 10)"),
      cursor: z.string().optional().describe("Cursor for pagination from previous response"),
    },
  }, safely(async (args) => {
    const params = queryParams({ type: args.type, limit: args.limit, cursor: args.cursor });
    const result = await miroClient.get(apiPath`/boards/${args.board_id}/items`, params);
    return jsonResult(result);
  }));

  server.registerTool("miro_get_item", {
    description: "Get details of a specific item on a Miro board",
    annotations: READ_ONLY,
    inputSchema: {
      board_id: boardIdParam,
      item_id: itemIdParam,
    },
  }, safely(async (args) => {
    const result = await miroClient.get(apiPath`/boards/${args.board_id}/items/${args.item_id}`);
    return jsonResult(result);
  }));

  server.registerTool("miro_delete_item", {
    description: "Delete any item from a Miro board by its ID",
    annotations: CHANGES_EXISTING,
    inputSchema: {
      board_id: boardIdParam,
      item_id: itemIdParam,
    },
  }, safely(async (args) => {
    await miroClient.delete(apiPath`/boards/${args.board_id}/items/${args.item_id}`);
    return textResult(`Item ${args.item_id} deleted successfully.`);
  }));
}
