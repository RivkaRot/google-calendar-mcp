import express from "express";
import { z } from "zod";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { createEvent } from "./google-calendar";

const isoDateTimeSchema = z.string().refine(
  (value) => {
    const trimmed = value.trim();
    const validFormat = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,9})?)?(?:Z|[+-]\d{2}:\d{2})$/.test(trimmed);
    if (!validFormat) {
      return false;
    }

    const parsed = new Date(trimmed);
    return !Number.isNaN(parsed.getTime());
  },
  {
    message: "Must be a valid ISO 8601 datetime string",
  }
);

function createServer() {
  const server = new McpServer({
    name: "google-calendar-mcp",
    version: "1.0.0",
  });

  server.registerTool(
    "create_calendar_event",
    {
      title: "Create Calendar Event",
      description:
        "Create a Google Calendar learning deadline event for a recommendation topic. Use only for recommendation deadlines. Provide ISO datetime strings for startDateTime and endDateTime.",
      inputSchema: z.object({
        title: z.string().min(1),
        startDateTime: isoDateTimeSchema,
        endDateTime: isoDateTimeSchema,
        timeZone: z.string().min(1).default("Asia/Jerusalem"),
      }),
      outputSchema: z.object({
        eventId: z.string().optional(),
        htmlLink: z.string().optional(),
        status: z.string().optional(),
      }),
    },
    async ({ title, startDateTime, endDateTime, timeZone }) => {
      const event = await createEvent({
        title,
        startDateTime,
        endDateTime,
        timeZone,
      });

      const result = {
        eventId: event.id,
        htmlLink: event.htmlLink,
        status: event.status,
      };

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(result),
            mimeType: "application/json",
          },
        ],
        structuredContent: result,
      };
    }
  );

  return server;
}

export function startServer(port = 3001) {
  const app = express();
  app.use(express.json());

  app.post("/mcp", async (req, res) => {
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
    });
    const server = createServer();
    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);
  });

  return app.listen(port, () => {
    console.log(`Calendar MCP server listening on http://localhost:${port}/mcp`);
  });
}

startServer();
