import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { miroClient, apiPath, safely, jsonResult, textResult, queryParams } from "../miro-client.js";
import { ADDITIVE, CHANGES_EXISTING, READ_ONLY } from "../annotations.js";
import { boardIdParam, itemIdParam } from "../schemas.js";

const tagIdParam = z.string().describe("Unique identifier of the tag");
const tagColor = z.enum([
  "red", "light_green", "cyan", "yellow", "magenta", "green",
  "blue", "gray", "violet", "dark_green", "dark_blue", "black",
]).describe("Tag fill color");

export function registerTagTools(server: McpServer): void {
  server.registerTool("miro_create_tag", {
    description: "Create a tag on a Miro board for categorizing items",
    annotations: ADDITIVE,
    inputSchema: {
      board_id: boardIdParam,
      title: z.string().max(120).describe("Tag title (max 120 chars)"),
      fill_color: tagColor.optional(),
    },
  }, safely(async (args) => {
    const body: Record<string, unknown> = { title: args.title };
    if (args.fill_color) body.fillColor = args.fill_color;
    const result = await miroClient.post(apiPath`/boards/${args.board_id}/tags`, body);
    return jsonResult(result);
  }));

  server.registerTool("miro_list_tags", {
    description: "List all tags on a Miro board",
    annotations: READ_ONLY,
    inputSchema: {
      board_id: boardIdParam,
      limit: z.number().min(1).max(50).optional().describe("Max tags to return (1-50)"),
      offset: z.number().optional().describe("Offset for pagination"),
    },
  }, safely(async (args) => {
    const params = queryParams({ limit: args.limit, offset: args.offset });
    const result = await miroClient.get(apiPath`/boards/${args.board_id}/tags`, params);
    return jsonResult(result);
  }));

  server.registerTool("miro_get_tag", {
    description: "Get details of a specific tag",
    annotations: READ_ONLY,
    inputSchema: {
      board_id: boardIdParam,
      tag_id: tagIdParam,
    },
  }, safely(async (args) => {
    const result = await miroClient.get(apiPath`/boards/${args.board_id}/tags/${args.tag_id}`);
    return jsonResult(result);
  }));

  server.registerTool("miro_update_tag", {
    description: "Update a tag's title or color",
    annotations: CHANGES_EXISTING,
    inputSchema: {
      board_id: boardIdParam,
      tag_id: tagIdParam,
      title: z.string().max(120).optional().describe("New tag title"),
      fill_color: tagColor.optional(),
    },
  }, safely(async (args) => {
    const body: Record<string, unknown> = {};
    if (args.title) body.title = args.title;
    if (args.fill_color) body.fillColor = args.fill_color;
    const result = await miroClient.patch(apiPath`/boards/${args.board_id}/tags/${args.tag_id}`, body);
    return jsonResult(result);
  }));

  server.registerTool("miro_delete_tag", {
    description: "Delete a tag from a Miro board",
    annotations: CHANGES_EXISTING,
    inputSchema: {
      board_id: boardIdParam,
      tag_id: tagIdParam,
    },
  }, safely(async (args) => {
    await miroClient.delete(apiPath`/boards/${args.board_id}/tags/${args.tag_id}`);
    return textResult(`Tag ${args.tag_id} deleted successfully.`);
  }));

  server.registerTool("miro_attach_tag", {
    description: "Attach a tag to an item on a Miro board",
    annotations: ADDITIVE,
    inputSchema: {
      board_id: boardIdParam,
      item_id: itemIdParam,
      tag_id: tagIdParam,
    },
  }, safely(async (args) => {
    await miroClient.post(
      apiPath`/boards/${args.board_id}/items/${args.item_id}`,
      undefined,
      { tag_id: args.tag_id },
    );
    return textResult(`Tag ${args.tag_id} attached to item ${args.item_id}.`);
  }));

  server.registerTool("miro_detach_tag", {
    description: "Remove a tag from an item on a Miro board",
    annotations: CHANGES_EXISTING,
    inputSchema: {
      board_id: boardIdParam,
      item_id: itemIdParam,
      tag_id: tagIdParam,
    },
  }, safely(async (args) => {
    await miroClient.delete(
      apiPath`/boards/${args.board_id}/items/${args.item_id}`,
      { tag_id: args.tag_id },
    );
    return textResult(`Tag ${args.tag_id} detached from item ${args.item_id}.`);
  }));
}
