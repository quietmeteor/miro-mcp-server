import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { miroClient, handleMiroError } from "../miro-client.js";
import { boardIdParam } from "../schemas.js";

export function registerBoardTools(server: McpServer): void {
  server.registerTool("miro_list_boards", {
    description: "List all Miro boards accessible to the authenticated user",
    inputSchema: {
      query: z.string().optional().describe("Search query to filter boards by name (max 500 chars)"),
      limit: z.number().min(1).max(50).optional().describe("Max boards to return (1-50, default 20)"),
      offset: z.number().optional().describe("Offset for pagination"),
      sort: z.enum(["default", "last_modified", "last_opened", "last_created", "alphabetically"]).optional().describe("Sort order"),
    },
  }, async (args) => {
    try {
      const params: Record<string, string> = {};
      if (args.query) params.query = args.query;
      if (args.limit) params.limit = String(args.limit);
      if (args.offset) params.offset = String(args.offset);
      if (args.sort) params.sort = args.sort;
      const result = await miroClient.get("/boards", params);
      return { content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }] };
    } catch (error) {
      return handleMiroError(error);
    }
  });

  server.registerTool("miro_create_board", {
    description: "Create a new Miro board",
    inputSchema: {
      name: z.string().describe("Name of the board"),
      description: z.string().optional().describe("Description of the board"),
      team_id: z.string().optional().describe("Team ID to create the board in"),
    },
  }, async (args) => {
    try {
      const body: Record<string, unknown> = { name: args.name };
      if (args.description) body.description = args.description;
      if (args.team_id) body.teamId = args.team_id;
      const result = await miroClient.post("/boards", body);
      return { content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }] };
    } catch (error) {
      return handleMiroError(error);
    }
  });

  server.registerTool("miro_get_board", {
    description: "Get details of a specific Miro board",
    inputSchema: {
      board_id: boardIdParam,
    },
  }, async (args) => {
    try {
      const result = await miroClient.get(`/boards/${args.board_id}`);
      return { content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }] };
    } catch (error) {
      return handleMiroError(error);
    }
  });

  server.registerTool("miro_update_board", {
    description: "Update an existing Miro board's name or description",
    inputSchema: {
      board_id: boardIdParam,
      name: z.string().optional().describe("New name for the board"),
      description: z.string().optional().describe("New description for the board"),
    },
  }, async (args) => {
    try {
      const body: Record<string, unknown> = {};
      if (args.name) body.name = args.name;
      if (args.description) body.description = args.description;
      const result = await miroClient.patch(`/boards/${args.board_id}`, body);
      return { content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }] };
    } catch (error) {
      return handleMiroError(error);
    }
  });

  server.registerTool("miro_delete_board", {
    description: "Permanently delete a Miro board. This action cannot be undone.",
    inputSchema: {
      board_id: boardIdParam,
    },
  }, async (args) => {
    try {
      await miroClient.delete(`/boards/${args.board_id}`);
      return { content: [{ type: "text" as const, text: `Board ${args.board_id} deleted successfully.` }] };
    } catch (error) {
      return handleMiroError(error);
    }
  });
}
