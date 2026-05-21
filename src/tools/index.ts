import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { registerBoardTools } from "./boards.js";
import { registerItemTools } from "./items.js";
import { registerStickyNoteTools } from "./sticky-notes.js";
import { registerShapeTools } from "./shapes.js";
import { registerTextTools } from "./text.js";
import { registerFrameTools } from "./frames.js";
import { registerCardTools } from "./cards.js";
import { registerConnectorTools } from "./connectors.js";
import { registerTagTools } from "./tags.js";
import { registerImageTools } from "./images.js";
import { registerDocumentTools } from "./documents.js";
import { registerEmbedTools } from "./embeds.js";
import { registerMemberTools } from "./members.js";

export function registerAllTools(server: McpServer): void {
  registerBoardTools(server);
  registerItemTools(server);
  registerStickyNoteTools(server);
  registerShapeTools(server);
  registerTextTools(server);
  registerFrameTools(server);
  registerCardTools(server);
  registerConnectorTools(server);
  registerTagTools(server);
  registerImageTools(server);
  registerDocumentTools(server);
  registerEmbedTools(server);
  registerMemberTools(server);
}
