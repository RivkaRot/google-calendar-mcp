# Google Calendar MCP

Small MCP server that creates Google Calendar events through a local HTTP endpoint.

## Requirements

- Node.js 18+
- A Google OAuth client for the Calendar API

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy [credentials.test.example.json](./credentials.test.example.json) to `credentials.test.json`.

3. Fill in your Google OAuth client values in `credentials.test.json`.

4. Start the server:

   ```bash
   npm start
   ```

The server listens on `http://localhost:3001/mcp`.

## Notes

- `credentials.test.json` and `token.test.json` are intentionally ignored by git.
- The first authenticated run may create `token.test.json` locally.
