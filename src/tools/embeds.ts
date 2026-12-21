import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { miroClient, apiPath, safely, jsonResult } from "../miro-client.js";
import { ADDITIVE } from "../annotations.js";
import { boardIdParam, positionSchema, geometrySchema, parentSchema } from "../schemas.js";

export function registerEmbedTools(server: McpServer): void {
  server.registerTool("miro_create_embed", {
    description: "Create an embed item on a Miro board from a URL (YouTube, Figma, etc.)",
    annotations: ADDITIVE,
    inputSchema: {
      board_id: boardIdParam,
      url: z.string().describe("URL to embed"),
      mode: z.enum(["inline", "modal"]).optional().describe("Display mode: inline (on the board) or modal (opens in overlay)"),
      preview_url: z.string().optional().describe("Custom preview image URL"),
      position: positionSchema,
      geometry: geometrySchema,
      parent: parentSchema,
    },
  }, safely(async (args) => {
    const body: Record<string, unknown> = {
      data: {
        url: args.url,
        ...(args.mode && { mode: args.mode }),
        ...(args.preview_url && { previewUrl: args.preview_url }),
      },
    };
    if (args.position) body.position = args.position;
    if (args.geometry) body.geometry = args.geometry;
    if (args.parent) body.parent = args.parent;
    const result = await miroClient.post(apiPath`/boards/${args.board_id}/embeds`, body);
    return jsonResult(result);
  }));
}
