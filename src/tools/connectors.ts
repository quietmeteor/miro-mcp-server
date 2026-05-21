import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { miroClient, handleMiroError } from "../miro-client.js";
import { boardIdParam } from "../schemas.js";

const connectorIdParam = z.string().describe("Unique identifier of the connector");

const connectorPosition = z.object({
  x: z.number().describe("X position (0.0 to 1.0, relative to item)"),
  y: z.number().describe("Y position (0.0 to 1.0, relative to item)"),
}).optional();

function buildConnectorBody(args: Record<string, unknown>): Record<string, unknown> {
  const body: Record<string, unknown> = {};

  if (args.start_item_id) {
    const startItem: Record<string, unknown> = { id: args.start_item_id };
    if (args.start_position) startItem.position = args.start_position;
    body.startItem = startItem;
  }

  if (args.end_item_id) {
    const endItem: Record<string, unknown> = { id: args.end_item_id };
    if (args.end_position) endItem.position = args.end_position;
    body.endItem = endItem;
  }

  if (args.shape) body.shape = args.shape;

  if (args.caption_text) {
    body.captions = [{ content: args.caption_text }];
  }

  const style: Record<string, unknown> = {};
  if (args.stroke_color) style.strokeColor = args.stroke_color;
  if (args.stroke_width !== undefined) style.strokeWidth = String(args.stroke_width);
  if (args.stroke_style) style.strokeStyle = args.stroke_style;
  if (args.start_stroke_cap) style.startStrokeCap = args.start_stroke_cap;
  if (args.end_stroke_cap) style.endStrokeCap = args.end_stroke_cap;
  if (Object.keys(style).length > 0) body.style = style;

  return body;
}

export function registerConnectorTools(server: McpServer): void {
  server.registerTool("miro_create_connector", {
    description: "Create a connector (line/arrow) between two items on a Miro board",
    inputSchema: {
      board_id: boardIdParam,
      start_item_id: z.string().describe("ID of the item where the connector starts"),
      end_item_id: z.string().describe("ID of the item where the connector ends"),
      start_position: connectorPosition.describe("Start point relative to the start item (0-1 range)"),
      end_position: connectorPosition.describe("End point relative to the end item (0-1 range)"),
      shape: z.enum(["straight", "elbowed", "curved"]).optional().describe("Connector line shape"),
      caption_text: z.string().optional().describe("Text label on the connector"),
      stroke_color: z.string().optional().describe("Line color as hex"),
      stroke_width: z.number().optional().describe("Line width in dp"),
      stroke_style: z.enum(["normal", "dotted", "dashed"]).optional().describe("Line style"),
      start_stroke_cap: z.enum(["none", "stealth", "diamond", "diamond_filled", "oval", "oval_filled", "arrow", "triangle", "triangle_filled", "erd_one", "erd_many", "erd_one_or_many", "erd_only_one", "erd_zero_or_many", "erd_zero_or_one"]).optional().describe("Start cap (arrowhead) style"),
      end_stroke_cap: z.enum(["none", "stealth", "diamond", "diamond_filled", "oval", "oval_filled", "arrow", "triangle", "triangle_filled", "erd_one", "erd_many", "erd_one_or_many", "erd_only_one", "erd_zero_or_many", "erd_zero_or_one"]).optional().describe("End cap (arrowhead) style"),
    },
  }, async (args) => {
    try {
      const body = buildConnectorBody(args);
      const result = await miroClient.post(`/boards/${args.board_id}/connectors`, body);
      return { content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }] };
    } catch (error) {
      return handleMiroError(error);
    }
  });

  server.registerTool("miro_list_connectors", {
    description: "List all connectors on a Miro board",
    inputSchema: {
      board_id: boardIdParam,
      limit: z.number().min(10).max(50).optional().describe("Max connectors to return (10-50)"),
      cursor: z.string().optional().describe("Cursor for pagination"),
    },
  }, async (args) => {
    try {
      const params: Record<string, string> = {};
      if (args.limit) params.limit = String(args.limit);
      if (args.cursor) params.cursor = args.cursor;
      const result = await miroClient.get(`/boards/${args.board_id}/connectors`, params);
      return { content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }] };
    } catch (error) {
      return handleMiroError(error);
    }
  });

  server.registerTool("miro_get_connector", {
    description: "Get details of a specific connector",
    inputSchema: {
      board_id: boardIdParam,
      connector_id: connectorIdParam,
    },
  }, async (args) => {
    try {
      const result = await miroClient.get(`/boards/${args.board_id}/connectors/${args.connector_id}`);
      return { content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }] };
    } catch (error) {
      return handleMiroError(error);
    }
  });

  server.registerTool("miro_update_connector", {
    description: "Update an existing connector's endpoints, style, or caption",
    inputSchema: {
      board_id: boardIdParam,
      connector_id: connectorIdParam,
      start_item_id: z.string().optional().describe("New start item ID"),
      end_item_id: z.string().optional().describe("New end item ID"),
      start_position: connectorPosition.describe("Start point relative to item"),
      end_position: connectorPosition.describe("End point relative to item"),
      shape: z.enum(["straight", "elbowed", "curved"]).optional().describe("Connector line shape"),
      caption_text: z.string().optional().describe("Text label on the connector"),
      stroke_color: z.string().optional().describe("Line color as hex"),
      stroke_width: z.number().optional().describe("Line width in dp"),
      stroke_style: z.enum(["normal", "dotted", "dashed"]).optional().describe("Line style"),
      start_stroke_cap: z.enum(["none", "stealth", "diamond", "diamond_filled", "oval", "oval_filled", "arrow", "triangle", "triangle_filled", "erd_one", "erd_many", "erd_one_or_many", "erd_only_one", "erd_zero_or_many", "erd_zero_or_one"]).optional().describe("Start cap style"),
      end_stroke_cap: z.enum(["none", "stealth", "diamond", "diamond_filled", "oval", "oval_filled", "arrow", "triangle", "triangle_filled", "erd_one", "erd_many", "erd_one_or_many", "erd_only_one", "erd_zero_or_many", "erd_zero_or_one"]).optional().describe("End cap style"),
    },
  }, async (args) => {
    try {
      const body = buildConnectorBody(args);
      const result = await miroClient.patch(`/boards/${args.board_id}/connectors/${args.connector_id}`, body);
      return { content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }] };
    } catch (error) {
      return handleMiroError(error);
    }
  });

  server.registerTool("miro_delete_connector", {
    description: "Delete a connector from a Miro board",
    inputSchema: {
      board_id: boardIdParam,
      connector_id: connectorIdParam,
    },
  }, async (args) => {
    try {
      await miroClient.delete(`/boards/${args.board_id}/connectors/${args.connector_id}`);
      return { content: [{ type: "text" as const, text: `Connector ${args.connector_id} deleted successfully.` }] };
    } catch (error) {
      return handleMiroError(error);
    }
  });
}
