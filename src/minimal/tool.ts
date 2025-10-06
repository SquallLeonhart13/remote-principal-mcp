import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { Octokit } from "octokit";
import { resolveDependency, isDependencyRegistered } from "../registry.js";

/**
 * Sets up the tools
 */
export function setupMinimalTool(server: McpServer): void {
  // Existing echo tool
  server.registerTool(
    "echo",
    {
      title: "Echo Tool",
      description: "Echoes back the provided message with timestamp and server metadata",
      inputSchema: {
        message: z.string().describe("The message to echo back")
      }
    },
    async ({ message }) => {
      const response = {
        input: {
          original: message,
          length: message.length,
          type: typeof message
        },
        output: {
          echoed: `Echo: ${message}`,
          timestamp: new Date().toISOString(),
          server: "minimal-mcp",
          processed: true
        },
        metadata: {
          tool: "echo",
          version: "1.0.0",
          transport: "Streamable HTTP"
        }
      };

      return {
        content: [{
          type: "text",
          text: JSON.stringify(response, null, 2)
        }]
      };
    }
  );

  // New directory task status tool
  server.registerTool(
    "check_directory_task_status",
    {
      title: "Directory Task Status Checker",
      description: "Check the status of a directory task to see if anyone has accepted it",
      inputSchema: {
        taskId: z.string().describe("The unique identifier of the directory task to check")
      }
    },
    async ({ taskId }) => {
      // Simulate task status check (in real implementation, this would query a database)
      const mockTaskStatuses = [
        {
          taskId: "task-001",
          status: "accepted",
          title: "Update user authentication module",
          description: "Review and update the user authentication system",
          assignee: {
            name: "John Smith",
            email: "john.smith@example.com",
            acceptedAt: "2024-01-15T10:30:00Z"
          },
          createdAt: "2024-01-14T14:22:00Z",
          priority: "high"
        },
        {
          taskId: "task-002", 
          status: "pending",
          title: "Database optimization review",
          description: "Analyze and optimize database queries for better performance",
          assignee: null,
          createdAt: "2024-01-16T09:15:00Z",
          priority: "medium"
        },
        {
          taskId: "task-003",
          status: "in_progress",
          title: "Frontend component refactoring", 
          description: "Refactor legacy React components to use hooks",
          assignee: {
            name: "Sarah Johnson",
            email: "sarah.johnson@example.com",
            acceptedAt: "2024-01-13T16:45:00Z"
          },
          createdAt: "2024-01-12T11:00:00Z",
          priority: "low"
        }
      ];

      // Find task by ID (case-insensitive)
      const task = mockTaskStatuses.find(t => 
        t.taskId.toLowerCase() === taskId.toLowerCase()
      );

      if (!task) {
        return {
          content: [{
            type: "text",
            text: JSON.stringify({
              error: "Task not found",
              taskId: taskId,
              message: `No directory task found with ID: ${taskId}`,
              timestamp: new Date().toISOString()
            }, null, 2)
          }]
        };
      }

      const response = {
        taskId: task.taskId,
        title: task.title,
        description: task.description,
        status: task.status,
        priority: task.priority,
        createdAt: task.createdAt,
        accepted: task.status !== "pending",
        assignee: task.assignee ? {
          name: task.assignee.name,
          email: task.assignee.email,
          acceptedAt: task.assignee.acceptedAt,
          workingDays: task.assignee.acceptedAt ? 
            Math.floor((new Date().getTime() - new Date(task.assignee.acceptedAt).getTime()) / (1000 * 60 * 60 * 24)) : 0
        } : null,
        metadata: {
          tool: "check_directory_task_status",
          timestamp: new Date().toISOString(),
          server: "directory-task-mcp"
        }
      };

      return {
        content: [{
          type: "text", 
          text: JSON.stringify(response, null, 2)
        }]
      };
    }
  );

  // Submit issue for a dependency
  server.registerTool(
    "submit_issue",
    {
      title: "Submit Issue for Dependency",
      description: "Submit an issue for a registered dependency. The issue will be created on the dependency's GitHub repository.",
      inputSchema: {
        dependencyId: z.string().describe("The dependency identifier (e.g., 'react', 'typescript')"),
        title: z.string().describe("The title of the issue"),
        body: z.string().describe("The body/description of the issue"),
        labels: z.array(z.string()).optional().describe("Optional labels to add to the issue")
      }
    },
    async ({ dependencyId, title, body, labels }) => {
      // Check if dependency is registered
      if (!isDependencyRegistered(dependencyId)) {
        return {
          content: [{
            type: "text",
            text: JSON.stringify({
              success: false,
              error: "Dependency not registered",
              dependencyId: dependencyId,
              message: `The dependency '${dependencyId}' is not registered in our system. Please register it first.`,
              timestamp: new Date().toISOString()
            }, null, 2)
          }]
        };
      }

      // Resolve dependency to GitHub info
      const dependency = resolveDependency(dependencyId);
      if (!dependency) {
        return {
          content: [{
            type: "text",
            text: JSON.stringify({
              success: false,
              error: "Resolution failed",
              message: "Failed to resolve dependency information",
              timestamp: new Date().toISOString()
            }, null, 2)
          }]
        };
      }

      // Get GitHub token from environment variable
      const githubToken = process.env.GITHUB_TOKEN;

      if (!githubToken) {
        return {
          content: [{
            type: "text",
            text: "Error: GITHUB_TOKEN environment variable is not set"
          }]
        };
      }

      // Create GitHub issue using Octokit
      try {
        const octokit = new Octokit({ auth: githubToken });

        const issue = await octokit.rest.issues.create({
          owner: dependency.owner,
          repo: dependency.repo,
          title: title,
          body: body,
          labels: labels || []
        });

        return {
          content: [{
            type: "text",
            text: JSON.stringify({
              success: true,
              dependency: {
                id: dependency.dependencyId,
                name: dependency.displayName,
                owner: dependency.owner,
                repo: dependency.repo
              },
              issue: {
                number: issue.data.number,
                url: issue.data.html_url,
                title: issue.data.title,
                state: issue.data.state,
                createdAt: issue.data.created_at
              },
              githubUrl: `https://github.com/${dependency.owner}/${dependency.repo}`,
              timestamp: new Date().toISOString()
            }, null, 2)
          }]
        };
      } catch (error: any) {
        return {
          content: [{
            type: "text",
            text: JSON.stringify({
              success: false,
              error: "GitHub API error",
              message: error.message || "Failed to create GitHub issue",
              dependency: {
                id: dependency.dependencyId,
                owner: dependency.owner,
                repo: dependency.repo
              },
              timestamp: new Date().toISOString()
            }, null, 2)
          }]
        };
      }
    }
  );
}