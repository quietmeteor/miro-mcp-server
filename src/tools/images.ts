import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { miroClient, handleMiroError } from "../miro-client.js";
import { boardIdParam, positionSchema, geometrySchema, parentSchema } from "../schemas.js";

export function registerImageTools(server: McpServer): void {
  server.registerTool("miro_create_image", {
    description: "Create an image on a Miro board from a URL",
    inputSchema: {
      board_id: boardIdParam,
      url: z.string().describe("URL of the image to add"),
      title: z.string().optional().describe("Alt text / title for the image"),
      position: positionSchema,
      geometry: geometrySchema,
      parent: parentSchema,
    },
  }, async (args) => {
    try {
      const body: Record<string, unknown> = {
        data: {
          url: args.url,
          ...(args.title && { title: args.title }),
        },
      };
      if (args.position) body.position = args.position;
      if (args.geometry) body.geometry = args.geometry;
      if (args.parent) body.parent = args.parent;
      const result = await miroClient.post(`/boards/${args.board_id}/images`, body);
      return { content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }] };
    } catch (error) {
      return handleMiroError(error);
    }
  });
}
