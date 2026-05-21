import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { miroClient, handleMiroError } from "../miro-client.js";
import { boardIdParam, itemIdParam } from "../schemas.js";

const tagIdParam = z.string().describe("Unique identifier of the tag");
const tagColor = z.enum([
  "red", "light_green", "cyan", "yellow", "magenta", "green",
  "blue", "gray", "violet", "dark_green", "dark_blue", "black",
]).describe("Tag fill color");

export function registerTagTools(server: McpServer): void {
  server.registerTool("miro_create_tag", {
    description: "Create a tag on a Miro board for categorizing items",
    inputSchema: {
      board_id: boardIdParam,
      title: z.string().max(120).describe("Tag title (max 120 chars)"),
      fill_color: tagColor.optional(),
    },
  }, async (args) => {
    try {
      const body: Record<string, unknown> = { title: args.title };
      if (args.fill_color) body.fillColor = args.fill_color;
      const result = await miroClient.post(`/boards/${args.board_id}/tags`, body);
      return { content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }] };
    } catch (error) {
      return handleMiroError(error);
    }
  });

  server.registerTool("miro_list_tags", {
    description: "List all tags on a Miro board",
    inputSchema: {
      board_id: boardIdParam,
      limit: z.number().min(1).max(50).optional().describe("Max tags to return (1-50)"),
      offset: z.number().optional().describe("Offset for pagination"),
    },
  }, async (args) => {
    try {
      const params: Record<string, string> = {};
      if (args.limit) params.limit = String(args.limit);
      if (args.offset) params.offset = String(args.offset);
      const result = await miroClient.get(`/boards/${args.board_id}/tags`, params);
      return { content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }] };
    } catch (error) {
      return handleMiroError(error);
    }
  });

  server.registerTool("miro_get_tag", {
    description: "Get details of a specific tag",
    inputSchema: {
      board_id: boardIdParam,
      tag_id: tagIdParam,
    },
  }, async (args) => {
    try {
      const result = await miroClient.get(`/boards/${args.board_id}/tags/${args.tag_id}`);
      return { content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }] };
    } catch (error) {
      return handleMiroError(error);
    }
  });

  server.registerTool("miro_update_tag", {
    description: "Update a tag's title or color",
    inputSchema: {
      board_id: boardIdParam,
      tag_id: tagIdParam,
      title: z.string().max(120).optional().describe("New tag title"),
      fill_color: tagColor.optional(),
    },
  }, async (args) => {
    try {
      const body: Record<string, unknown> = {};
      if (args.title) body.title = args.title;
      if (args.fill_color) body.fillColor = args.fill_color;
      const result = await miroClient.patch(`/boards/${args.board_id}/tags/${args.tag_id}`, body);
      return { content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }] };
    } catch (error) {
      return handleMiroError(error);
    }
  });

  server.registerTool("miro_delete_tag", {
    description: "Delete a tag from a Miro board",
    inputSchema: {
      board_id: boardIdParam,
      tag_id: tagIdParam,
    },
  }, async (args) => {
    try {
      await miroClient.delete(`/boards/${args.board_id}/tags/${args.tag_id}`);
      return { content: [{ type: "text" as const, text: `Tag ${args.tag_id} deleted successfully.` }] };
    } catch (error) {
      return handleMiroError(error);
    }
  });

  server.registerTool("miro_attach_tag", {
    description: "Attach a tag to an item on a Miro board",
    inputSchema: {
      board_id: boardIdParam,
      item_id: itemIdParam,
      tag_id: tagIdParam,
    },
  }, async (args) => {
    try {
      await miroClient.post(
        `/boards/${args.board_id}/items/${args.item_id}`,
        undefined,
        { tag_id: args.tag_id },
      );
      return { content: [{ type: "text" as const, text: `Tag ${args.tag_id} attached to item ${args.item_id}.` }] };
    } catch (error) {
      return handleMiroError(error);
    }
  });

  server.registerTool("miro_detach_tag", {
    description: "Remove a tag from an item on a Miro board",
    inputSchema: {
      board_id: boardIdParam,
      item_id: itemIdParam,
      tag_id: tagIdParam,
    },
  }, async (args) => {
    try {
      await miroClient.delete(
        `/boards/${args.board_id}/items/${args.item_id}`,
        { tag_id: args.tag_id },
      );
      return { content: [{ type: "text" as const, text: `Tag ${args.tag_id} detached from item ${args.item_id}.` }] };
    } catch (error) {
      return handleMiroError(error);
    }
  });
}
