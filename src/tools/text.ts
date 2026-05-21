import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { miroClient, handleMiroError } from "../miro-client.js";
import { boardIdParam, itemIdParam, positionSchema, geometrySchema, parentSchema } from "../schemas.js";

function buildTextBody(args: Record<string, unknown>): Record<string, unknown> {
  const data: Record<string, unknown> = {};
  if (args.content) data.content = args.content;

  const style: Record<string, unknown> = {};
  if (args.fill_color) style.fillColor = args.fill_color;
  if (args.fill_opacity !== undefined) style.fillOpacity = String(args.fill_opacity);
  if (args.font_family) style.fontFamily = args.font_family;
  if (args.font_size) style.fontSize = String(args.font_size);
  if (args.color) style.color = args.color;
  if (args.text_align) style.textAlign = args.text_align;

  const body: Record<string, unknown> = { data };
  if (Object.keys(style).length > 0) body.style = style;
  if (args.position) body.position = args.position;
  if (args.geometry) body.geometry = args.geometry;
  if (args.parent) body.parent = args.parent;
  return body;
}

const textInputFields = {
  content: z.string().describe("Text content (supports HTML tags like <p>, <b>, <i>, <a>)"),
  fill_color: z.string().optional().describe("Background fill color as hex (#ffffff)"),
  fill_opacity: z.number().min(0).max(1).optional().describe("Fill opacity (0.0 to 1.0)"),
  font_family: z.string().optional().describe("Font family (e.g., arial, open_sans)"),
  font_size: z.number().optional().describe("Font size in dp"),
  color: z.string().optional().describe("Text color as hex"),
  text_align: z.enum(["left", "center", "right"]).optional().describe("Text alignment"),
  position: positionSchema,
  geometry: geometrySchema,
  parent: parentSchema,
};

export function registerTextTools(server: McpServer): void {
  server.registerTool("miro_create_text", {
    description: "Create a text item on a Miro board",
    inputSchema: {
      board_id: boardIdParam,
      ...textInputFields,
    },
  }, async (args) => {
    try {
      const body = buildTextBody(args);
      const result = await miroClient.post(`/boards/${args.board_id}/texts`, body);
      return { content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }] };
    } catch (error) {
      return handleMiroError(error);
    }
  });

  server.registerTool("miro_update_text", {
    description: "Update an existing text item's content, style, or position",
    inputSchema: {
      board_id: boardIdParam,
      item_id: itemIdParam,
      ...{ ...textInputFields, content: z.string().optional().describe("New text content (supports HTML)") },
    },
  }, async (args) => {
    try {
      const body = buildTextBody(args);
      const result = await miroClient.patch(`/boards/${args.board_id}/texts/${args.item_id}`, body);
      return { content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }] };
    } catch (error) {
      return handleMiroError(error);
    }
  });
}
