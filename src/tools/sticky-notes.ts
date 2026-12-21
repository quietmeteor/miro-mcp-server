import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { miroClient, apiPath, safely, jsonResult, textResult } from "../miro-client.js";
import { ADDITIVE, CHANGES_EXISTING, READ_ONLY } from "../annotations.js";
import { boardIdParam, itemIdParam, positionSchema, geometrySchema, parentSchema } from "../schemas.js";

const stickyNoteColor = z.enum([
  "gray", "light_yellow", "yellow", "orange", "light_green", "green",
  "dark_green", "cyan", "light_pink", "pink", "violet", "red",
  "light_blue", "blue", "dark_blue", "black",
]).describe("Fill color of the sticky note");

function buildStickyNoteBody(args: Record<string, unknown>): Record<string, unknown> {
  const data: Record<string, unknown> = { content: args.content };
  if (args.shape) data.shape = args.shape;
  const body: Record<string, unknown> = { data };
  const style: Record<string, unknown> = {};
  if (args.fill_color) style.fillColor = args.fill_color;
  if (args.text_align) style.textAlign = args.text_align;
  if (args.text_align_vertical) style.textAlignVertical = args.text_align_vertical;
  if (Object.keys(style).length > 0) body.style = style;
  if (args.position) body.position = args.position;
  if (args.geometry) body.geometry = args.geometry;
  if (args.parent) body.parent = args.parent;
  return body;
}

export function registerStickyNoteTools(server: McpServer): void {
  server.registerTool("miro_create_sticky_note", {
    description: "Create a sticky note on a Miro board",
    annotations: ADDITIVE,
    inputSchema: {
      board_id: boardIdParam,
      content: z.string().describe("Text content of the sticky note (supports basic HTML)"),
      shape: z.enum(["square", "rectangle"]).optional().describe("Shape of the sticky note"),
      fill_color: stickyNoteColor.optional(),
      text_align: z.enum(["left", "center", "right"]).optional().describe("Horizontal text alignment"),
      text_align_vertical: z.enum(["top", "middle", "bottom"]).optional().describe("Vertical text alignment"),
      position: positionSchema,
      geometry: geometrySchema,
      parent: parentSchema,
    },
  }, safely(async (args) => {
    const body = buildStickyNoteBody(args);
    const result = await miroClient.post(apiPath`/boards/${args.board_id}/sticky_notes`, body);
    return jsonResult(result);
  }));

  server.registerTool("miro_get_sticky_note", {
    description: "Get details of a specific sticky note",
    annotations: READ_ONLY,
    inputSchema: {
      board_id: boardIdParam,
      item_id: itemIdParam,
    },
  }, safely(async (args) => {
    const result = await miroClient.get(apiPath`/boards/${args.board_id}/sticky_notes/${args.item_id}`);
    return jsonResult(result);
  }));

  server.registerTool("miro_update_sticky_note", {
    description: "Update an existing sticky note's content, color, or position",
    annotations: CHANGES_EXISTING,
    inputSchema: {
      board_id: boardIdParam,
      item_id: itemIdParam,
      content: z.string().optional().describe("New text content"),
      shape: z.enum(["square", "rectangle"]).optional().describe("Shape of the sticky note"),
      fill_color: stickyNoteColor.optional(),
      text_align: z.enum(["left", "center", "right"]).optional().describe("Horizontal text alignment"),
      text_align_vertical: z.enum(["top", "middle", "bottom"]).optional().describe("Vertical text alignment"),
      position: positionSchema,
      geometry: geometrySchema,
      parent: parentSchema,
    },
  }, safely(async (args) => {
    const body = buildStickyNoteBody(args);
    const result = await miroClient.patch(apiPath`/boards/${args.board_id}/sticky_notes/${args.item_id}`, body);
    return jsonResult(result);
  }));

  server.registerTool("miro_delete_sticky_note", {
    description: "Delete a sticky note from a Miro board",
    annotations: CHANGES_EXISTING,
    inputSchema: {
      board_id: boardIdParam,
      item_id: itemIdParam,
    },
  }, safely(async (args) => {
    await miroClient.delete(apiPath`/boards/${args.board_id}/sticky_notes/${args.item_id}`);
    return textResult(`Sticky note ${args.item_id} deleted successfully.`);
  }));
}
