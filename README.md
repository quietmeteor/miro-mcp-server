# Miro MCP Server

MCP (Model Context Protocol) server for Miro whiteboard operations. Connects Claude Code, Claude Desktop, or any MCP client to the Miro REST API.

## Setup

### 1. Get a Miro Access Token

1. Go to [https://miro.com/app/settings/user-profile/apps](https://miro.com/app/settings/user-profile/apps)
2. Create a new app (or use an existing one)
3. Install the app to your team
4. Copy the access token

Required scopes: `boards:read`, `boards:write`

### 2. Install and Build

```bash
cd miro-mcp-server
npm install
npm run build
```

### 3. Configure in Claude Code

Add to your project's `.mcp.json`:

```json
{
  "mcpServers": {
    "miro": {
      "command": "node",
      "args": ["C:\\path\\to\\miro-mcp-server\\build\\index.js"],
      "env": {
        "MIRO_ACCESS_TOKEN": "your-token-here"
      }
    }
  }
}
```

### 4. Configure in Claude Desktop

Add to `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "miro": {
      "command": "node",
      "args": ["C:\\path\\to\\miro-mcp-server\\build\\index.js"],
      "env": {
        "MIRO_ACCESS_TOKEN": "your-token-here"
      }
    }
  }
}
```

## Available Tools (37)

### Boards
| Tool | Description |
|------|-------------|
| `miro_list_boards` | List accessible boards |
| `miro_create_board` | Create a new board |
| `miro_get_board` | Get board details |
| `miro_update_board` | Update board name/description |
| `miro_delete_board` | Delete a board |

### Items (Generic)
| Tool | Description |
|------|-------------|
| `miro_list_items` | List all items on a board |
| `miro_get_item` | Get item details |
| `miro_delete_item` | Delete any item |

### Sticky Notes
| Tool | Description |
|------|-------------|
| `miro_create_sticky_note` | Create a sticky note |
| `miro_get_sticky_note` | Get sticky note details |
| `miro_update_sticky_note` | Update sticky note |
| `miro_delete_sticky_note` | Delete sticky note |

### Shapes
| Tool | Description |
|------|-------------|
| `miro_create_shape` | Create a shape (rectangle, circle, flowchart, etc.) |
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
| `miro_create_card` | Create a card with title, description, due date |
| `miro_update_card` | Update a card |

### Connectors
| Tool | Description |
|------|-------------|
| `miro_create_connector` | Create a connector between items |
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
| `miro_attach_tag` | Attach tag to an item |
| `miro_detach_tag` | Remove tag from an item |

### Images
| Tool | Description |
|------|-------------|
| `miro_create_image` | Add an image from URL |

### Documents
| Tool | Description |
|------|-------------|
| `miro_create_document` | Add a document from URL |

### Embeds
| Tool | Description |
|------|-------------|
| `miro_create_embed` | Embed a URL (YouTube, Figma, etc.) |

### Board Members
| Tool | Description |
|------|-------------|
| `miro_list_board_members` | List board members |
| `miro_share_board` | Invite users to a board |

## Tech Stack

- TypeScript + Node.js
- `@modelcontextprotocol/sdk` v1.29.0
- Miro REST API v2
- Stdio transport
