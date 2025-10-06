import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { setupMinimalResource } from "./minimal/resource.js";
import { setupMinimalTool } from "./minimal/tool.js";
import { setupMinimalPrompt } from "./minimal/prompt.js";

/**
 * Creates and configures the directory task MCP server instance
 */
export function createMCPServer(): McpServer {
  const serverName = "directory-task-mcp";
  const serverVersion = "1.0.0";
  
  // ... keep existing console.log ...
  
  // Create the MCP server instance
  const server = new McpServer({
    name: serverName,
    version: serverVersion
  });

  // ... keep existing console.log ...
  
  // Register the single resource
  setupMinimalResource(server);
  // ... keep existing console.log ...
  
  // Register tools (echo and directory task status)
  setupMinimalTool(server);
  console.log("✅ Tools registered: echo, check_directory_task_status");
  
  // Register the single prompt
  setupMinimalPrompt(server);
  // ... keep existing console.log ...
  
  // ... keep existing console.log ...
  
  return server;
}