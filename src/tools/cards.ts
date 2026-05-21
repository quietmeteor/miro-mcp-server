import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { miroClient, handleMiroError } from "../miro-client.js";
import { boardIdParam, itemIdParam, positionSchema, geometrySchema, parentSchema } from "../schemas.js";

function buildCardBody(args: Record<string, unknown>): Record<string, unknown> {
  const data: Record<string, unknown> = {};
  if (args.title) data.title = args.title;
  if (args.description) data.description = args.description;
  if (args.due_date) data.dueDate = args.due_date;
  if (args.assignee_id) data.assigneeId = args.assignee_id;

  const style: Record<string, unknown> = {};
  if (args.fill_color) style.fillColor = args.fill_color;

  const body: Record<string, unknown> = { data };
  if (Object.keys(style).length > 0) body.style = style;
  if (args.position) body.position = args.position;
  if (args.geometry) body.geometry = args.geometry;
  if (args.parent) body.parent = args.parent;
  return body;
}

const cardInputFields = {
  title: z.string().optional().describe("Card title"),
  description: z.string().optional().describe("Card description (supports HTML)"),
  due_date: z.string().optional().describe("Due date in ISO 8601 format (e.g., 2024-12-31T23:59:59Z)"),
  assignee_id: z.string().optional().describe("User ID of the assignee"),
  fill_color: z.string().optional().describe("Card background color as hex"),
  position: positionSchema,
  geometry: geometrySchema,
  parent: parentSchema,
};

export function registerCardTools(server: McpServer): void {
  server.registerTool("miro_create_card", {
    description: "Create a card on a Miro board with optional title, description, due date, and assignee",
    inputSchema: {
      board_id: boardIdParam,
      ...cardInputFields,
    },
  }, async (args) => {
    try {
      const body = buildCardBody(args);
      const result = await miroClient.post(`/boards/${args.board_id}/cards`, body);
      return { content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }] };
    } catch (error) {
      return handleMiroError(error);
    }
  });

  server.registerTool("miro_update_card", {
    description: "Update an existing card's title, description, due date, or style",
    inputSchema: {
      board_id: boardIdParam,
      item_id: itemIdParam,
      ...cardInputFields,
    },
  }, async (args) => {
    try {
      const body = buildCardBody(args);
      const result = await miroClient.patch(`/boards/${args.board_id}/cards/${args.item_id}`, body);
      return { content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }] };
    } catch (error) {
      return handleMiroError(error);
    }
  });
}
