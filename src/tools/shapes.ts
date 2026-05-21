import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { miroClient, handleMiroError } from "../miro-client.js";
import { boardIdParam, itemIdParam, positionSchema, geometrySchema, parentSchema } from "../schemas.js";

const shapeType = z.enum([
  "rectangle", "circle", "triangle", "wedge_round_rectangle_callout",
  "round_rectangle", "rhombus", "parallelogram", "trapezoid",
  "pentagon", "hexagon", "octagon", "star", "cloud", "cross",
  "can", "right_arrow", "left_arrow", "left_right_arrow",
  "left_brace", "right_brace",
  "flow_chart_predefined_process", "flow_chart_decision",
  "flow_chart_document", "flow_chart_terminator",
  "flow_chart_preparation", "flow_chart_manual_input",
  "flow_chart_manual_operation", "flow_chart_connector",
  "flow_chart_off_page", "flow_chart_note_curly_left",
  "flow_chart_note_curly_right", "flow_chart_note_square",
  "flow_chart_magnetic_disk", "flow_chart_display",
  "flow_chart_delay", "flow_chart_or", "flow_chart_summing_junction",
  "flow_chart_internal_storage", "flow_chart_data",
  "flow_chart_multidocument", "flow_chart_loop_limit",
  "flow_chart_online_storage",
]).describe("Shape type");

const borderStyle = z.enum(["normal", "dotted", "dashed"]).describe("Border style");

function buildShapeBody(args: Record<string, unknown>): Record<string, unknown> {
  const data: Record<string, unknown> = {};
  if (args.content) data.content = args.content;
  if (args.shape) data.shape = args.shape;

  const style: Record<string, unknown> = {};
  if (args.fill_color) style.fillColor = args.fill_color;
  if (args.fill_opacity !== undefined) style.fillOpacity = String(args.fill_opacity);
  if (args.font_family) style.fontFamily = args.font_family;
  if (args.font_size) style.fontSize = String(args.font_size);
  if (args.color) style.color = args.color;
  if (args.border_color) style.borderColor = args.border_color;
  if (args.border_width !== undefined) style.borderWidth = String(args.border_width);
  if (args.border_opacity !== undefined) style.borderOpacity = String(args.border_opacity);
  if (args.border_style) style.borderStyle = args.border_style;
  if (args.text_align) style.textAlign = args.text_align;
  if (args.text_align_vertical) style.textAlignVertical = args.text_align_vertical;

  const body: Record<string, unknown> = { data };
  if (Object.keys(style).length > 0) body.style = style;
  if (args.position) body.position = args.position;
  if (args.geometry) body.geometry = args.geometry;
  if (args.parent) body.parent = args.parent;
  return body;
}

const shapeInputFields = {
  content: z.string().optional().describe("Text content inside the shape (supports HTML)"),
  shape: shapeType.optional(),
  fill_color: z.string().optional().describe("Fill color as hex (#ffffff) or color name"),
  fill_opacity: z.number().min(0).max(1).optional().describe("Fill opacity (0.0 to 1.0)"),
  font_family: z.string().optional().describe("Font family (e.g., arial, open_sans)"),
  font_size: z.number().optional().describe("Font size in dp"),
  color: z.string().optional().describe("Text color as hex"),
  border_color: z.string().optional().describe("Border color as hex"),
  border_width: z.number().optional().describe("Border width in dp"),
  border_opacity: z.number().min(0).max(1).optional().describe("Border opacity (0.0 to 1.0)"),
  border_style: borderStyle.optional(),
  text_align: z.enum(["left", "center", "right"]).optional().describe("Horizontal text alignment"),
  text_align_vertical: z.enum(["top", "middle", "bottom"]).optional().describe("Vertical text alignment"),
  position: positionSchema,
  geometry: geometrySchema,
  parent: parentSchema,
};

export function registerShapeTools(server: McpServer): void {
  server.registerTool("miro_create_shape", {
    description: "Create a shape on a Miro board (rectangle, circle, flowchart shapes, etc.)",
    inputSchema: {
      board_id: boardIdParam,
      ...shapeInputFields,
    },
  }, async (args) => {
    try {
      const body = buildShapeBody(args);
      const result = await miroClient.post(`/boards/${args.board_id}/shapes`, body);
      return { content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }] };
    } catch (error) {
      return handleMiroError(error);
    }
  });

  server.registerTool("miro_update_shape", {
    description: "Update an existing shape's content, style, or position",
    inputSchema: {
      board_id: boardIdParam,
      item_id: itemIdParam,
      ...shapeInputFields,
    },
  }, async (args) => {
    try {
      const body = buildShapeBody(args);
      const result = await miroClient.patch(`/boards/${args.board_id}/shapes/${args.item_id}`, body);
      return { content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }] };
    } catch (error) {
      return handleMiroError(error);
    }
  });
}
