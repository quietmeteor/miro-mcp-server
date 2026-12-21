# Miro MCP Server

[![ci](https://github.com/quietmeteor/miro-mcp-server/actions/workflows/ci.yml/badge.svg)](https://github.com/quietmeteor/miro-mcp-server/actions/workflows/ci.yml)

A [Model Context Protocol](https://modelcontextprotocol.io) server that gives an AI client (Claude Code, Claude Desktop, or any MCP client) full read and write access to Miro boards through the Miro REST API v2. It exposes 37 tools covering boards, items, sticky notes, shapes, text, frames, cards, connectors, tags, images, documents, embeds and board members.

Useful for turning a conversation into a board: architecture sketches, flowcharts with real connectors, retro boards, planning cards. It runs locally over stdio, so the access token stays on your machine.

## Design

- **Small dependency surface.** Two runtime dependencies: the official MCP SDK and `zod`. Miro calls go through one thin client built on `fetch`, with no third-party Miro SDK.
- **Typed inputs.** Every tool declares its parameters with `zod`. Shared shapes (board and item IDs, position, geometry, parent frame) live in one `schemas.ts`, so the model sees the same parameter names and descriptions on every tool.
- **Errors the model can act on.** A Miro API failure comes back as an MCP error result with the HTTP status and Miro's own error body, instead of crashing the server. The agent sees what went wrong (a bad ID, a missing scope) and can correct its next call.
- **Tools say what they do to the board.** Every tool carries MCP annotations: reads are marked read-only, creates are marked additive, and updates and deletes are marked as changing existing content. A client can run reads freely and ask before anything else.
- **IDs are URL-encoded.** Board and item IDs come from the model, so every path is built through one helper that encodes each value. A malformed ID can't change which endpoint gets called.
- **One file per resource family** under `src/tools/`, registered in one place. Handlers share small helpers for results, query parameters and error handling, so a new Miro endpoint is a schema plus a few lines.

## Setup

### 1. Get a Miro access token

1. Go to <https://miro.com/app/settings/user-profile/apps> and create an app (or reuse one).
2. Install the app to your team and copy the access token.

Required scopes: `boards:read`, `boards:write`.

### 2. Install and build

```bash
git clone https://github.com/quietmeteor/miro-mcp-server.git
cd miro-mcp-server
npm install
npm run build
```

### 3. Register the server

For Claude Code, add it to your project's `.mcp.json`. For Claude Desktop, add the same block to `claude_desktop_config.json`.

```json
{
  "mcpServers": {
    "miro": {
      "command": "node",
      "args": ["/absolute/path/to/miro-mcp-server/build/index.js"],
      "env": {
        "MIRO_ACCESS_TOKEN": "your-token-here"
      }
    }
  }
}
```

On Windows use a path like `C:\\path\\to\\miro-mcp-server\\build\\index.js`.

## Example prompts

- "Create a board called Q3 planning and add a frame for each month."
- "Draw the request flow of our API as a flowchart with connectors between the steps."
- "List the sticky notes on board X and tag the ones about onboarding."

## Tools (37)

### Boards
| Tool | Description |
|------|-------------|
| `miro_list_boards` | List accessible boards (search, sort, pagination) |
| `miro_create_board` | Create a new board |
| `miro_get_board` | Get board details |
| `miro_update_board` | Update board name or description |
| `miro_delete_board` | Delete a board |

### Items (generic)
| Tool | Description |
|------|-------------|
| `miro_list_items` | List all items on a board |
| `miro_get_item` | Get item details |
| `miro_delete_item` | Delete any item |

### Sticky notes
| Tool | Description |
|------|-------------|
| `miro_create_sticky_note` | Create a sticky note |
| `miro_get_sticky_note` | Get sticky note details |
| `miro_update_sticky_note` | Update a sticky note |
| `miro_delete_sticky_note` | Delete a sticky note |

### Shapes
| Tool | Description |
|------|-------------|
| `miro_create_shape` | Create a shape (rectangle, circle, flowchart shapes and more) |
| `miro_update_shape` | Update a shape |

### Text
| Tool | Description |
|------|-------------|
| `miro_create_text` | Create a text item |
| `miro_update_text` | Update a text item |

### Frames
| Tool | Description |
|------|-------------|
| `miro_create_frame` | Create a frame (container) |
| `miro_update_frame` | Update a frame |

### Cards
| Tool | Description |
|------|-------------|
| `miro_create_card` | Create a card with title, description and due date |
| `miro_update_card` | Update a card |

### Connectors
| Tool | Description |
|------|-------------|
| `miro_create_connector` | Connect two items |
| `miro_list_connectors` | List connectors on a board |
| `miro_get_connector` | Get connector details |
| `miro_update_connector` | Update a connector |
| `miro_delete_connector` | Delete a connector |

### Tags
| Tool | Description |
|------|-------------|
| `miro_create_tag` | Create a tag |
| `miro_list_tags` | List tags on a board |
| `miro_get_tag` | Get tag details |
| `miro_update_tag` | Update a tag |
| `miro_delete_tag` | Delete a tag |
| `miro_attach_tag` | Attach a tag to an item |
| `miro_detach_tag` | Remove a tag from an item |

### Images, documents, embeds
| Tool | Description |
|------|-------------|
| `miro_create_image` | Add an image from a URL |
| `miro_create_document` | Add a document from a URL |
| `miro_create_embed` | Embed a URL (YouTube, Figma and others) |

### Board members
| Tool | Description |
|------|-------------|
| `miro_list_board_members` | List board members |
| `miro_share_board` | Invite users to a board |

## Tech stack

TypeScript (strict) on Node.js 20+, `@modelcontextprotocol/sdk` 1.29, `zod`, Miro REST API v2, stdio transport, Node's built-in test runner.

## Limitations

Tests run against the compiled server with a mocked Miro API: tool registration and annotations, path encoding, auth header, error handling and empty responses (`npm test`, also in CI). There is no end-to-end test against a live Miro account. Annotations are hints to the client, not enforcement, and delete tools act immediately, so give the agent a token for a team you are happy to experiment in.

## License

MIT. See [LICENSE](LICENSE).
