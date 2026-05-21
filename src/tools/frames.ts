import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { miroClient, handleMiroError } from "../miro-client.js";
import { boardIdParam, itemIdParam, positionSchema, geometrySchema, parentSchema } from "../schemas.js";

function buildFrameBody(args: Record<string, unknown>): Record<string, unknown> {
  const data: Record<string, unknown> = {};
  if (args.title) data.title = args.title;
  if (args.format) data.format = args.format;
  if (args.frame_type) data.type = args.frame_type;

  const style: Record<string, unknown> = {};
  if (args.fill_color) style.fillColor = args.fill_color;

  const body: Record<string, unknown> = { data };
  if (Object.keys(style).length > 0) body.style = style;
  if (args.position) body.position = args.position;
  if (args.geometry) body.geometry = args.geometry;
  if (args.parent) body.parent = args.parent;
  return body;
}

const frameInputFields = {
  title: z.string().optional().describe("Title displayed on the frame"),
  format: z.enum(["custom", "desktop", "phone", "a4", "letter", "square"]).optional().describe("Preset format for the frame size"),
  frame_type: z.enum(["freeform", "heap_map", "kanban", "table", "flow_chart"]).optional().describe("Frame type / layout"),
  fill_color: z.string().optional().describe("Background fill color as hex"),
  position: positionSchema,
  geometry: geometrySchema,
  parent: parentSchema,
};

export function registerFrameTools(server: McpServer): void {
  server.registerTool("miro_create_frame", {
    description: "Create a frame (container) on a Miro board to group items together",
    inputSchema: {
      board_id: boardIdParam,
      ...frameInputFields,
    },
  }, async (args) => {
    try {
      const body = buildFrameBody(args);
      const result = await miroClient.post(`/boards/${args.board_id}/frames`, body);
      return { content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }] };
    } catch (error) {
      return handleMiroError(error);
    }
  });

  server.registerTool("miro_update_frame", {
    description: "Update an existing frame's title, style, or position",
    inputSchema: {
      board_id: boardIdParam,
      item_id: itemIdParam,
      ...frameInputFields,
    },
  }, async (args) => {
    try {
      const body = buildFrameBody(args);
      const result = await miroClient.patch(`/boards/${args.board_id}/frames/${args.item_id}`, body);
      return { content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }] };
    } catch (error) {
      return handleMiroError(error);
    }
  });
}
