import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { miroClient, handleMiroError } from "../miro-client.js";
import { boardIdParam, positionSchema, geometrySchema, parentSchema } from "../schemas.js";

export function registerDocumentTools(server: McpServer): void {
  server.registerTool("miro_create_document", {
    description: "Create a document item on a Miro board from a URL (PDF, Google Docs, etc.)",
    inputSchema: {
      board_id: boardIdParam,
      url: z.string().describe("URL of the document to embed"),
      title: z.string().optional().describe("Title for the document"),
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
      const result = await miroClient.post(`/boards/${args.board_id}/documents`, body);
      return { content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }] };
    } catch (error) {
      return handleMiroError(error);
    }
  });
}
