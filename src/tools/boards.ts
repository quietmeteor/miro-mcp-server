import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { miroClient, apiPath, safely, jsonResult, textResult, queryParams } from "../miro-client.js";
import { ADDITIVE, CHANGES_EXISTING, READ_ONLY } from "../annotations.js";
import { boardIdParam } from "../schemas.js";

export function registerBoardTools(server: McpServer): void {
  server.registerTool("miro_list_boards", {
    description: "List all Miro boards accessible to the authenticated user",
    annotations: READ_ONLY,
    inputSchema: {
      query: z.string().optional().describe("Search query to filter boards by name (max 500 chars)"),
      limit: z.number().min(1).max(50).optional().describe("Max boards to return (1-50, default 20)"),
      offset: z.number().optional().describe("Offset for pagination"),
      sort: z.enum(["default", "last_modified", "last_opened", "last_created", "alphabetically"]).optional().describe("Sort order"),
    },
  }, safely(async (args) => {
    const params = queryParams({ query: args.query, limit: args.limit, offset: args.offset, sort: args.sort });
    const result = await miroClient.get("/boards", params);
    return jsonResult(result);
  }));

  server.registerTool("miro_create_board", {
    description: "Create a new Miro board",
    annotations: ADDITIVE,
    inputSchema: {
      name: z.string().describe("Name of the board"),
      description: z.string().optional().describe("Description of the board"),
      team_id: z.string().optional().describe("Team ID to create the board in"),
    },
  }, safely(async (args) => {
    const body: Record<string, unknown> = { name: args.name };
    if (args.description) body.description = args.description;
    if (args.team_id) body.teamId = args.team_id;
    const result = await miroClient.post("/boards", body);
    return jsonResult(result);
  }));

  server.registerTool("miro_get_board", {
    description: "Get details of a specific Miro board",
    annotations: READ_ONLY,
    inputSchema: {
      board_id: boardIdParam,
    },
  }, safely(async (args) => {
    const result = await miroClient.get(apiPath`/boards/${args.board_id}`);
    return jsonResult(result);
  }));

  server.registerTool("miro_update_board", {
    description: "Update an existing Miro board's name or description",
    annotations: CHANGES_EXISTING,
    inputSchema: {
      board_id: boardIdParam,
      name: z.string().optional().describe("New name for the board"),
      description: z.string().optional().describe("New description for the board"),
    },
  }, safely(async (args) => {
    const body: Record<string, unknown> = {};
    if (args.name) body.name = args.name;
    if (args.description) body.description = args.description;
    const result = await miroClient.patch(apiPath`/boards/${args.board_id}`, body);
    return jsonResult(result);
  }));

  server.registerTool("miro_delete_board", {
    description: "Permanently delete a Miro board. This action cannot be undone.",
    annotations: CHANGES_EXISTING,
    inputSchema: {
      board_id: boardIdParam,
    },
  }, safely(async (args) => {
    await miroClient.delete(apiPath`/boards/${args.board_id}`);
    return textResult(`Board ${args.board_id} deleted successfully.`);
  }));
}
