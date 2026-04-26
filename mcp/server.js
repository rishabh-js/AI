import express from "express";
import cors from "cors";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import z from "zod";

const app = express();
app.use(cors());
app.use(express.json());

const API_BASE = 'http://locahost:3000' 

function createMCPServer() {
    const server = new McpServer(
        {
            name: "TEST MCP Server",
            version: "1.0.0",
            description: "A test MCP server",
        },
    );

    server.registerTool('create_post', {
        description: 'Create a new post for blog',
        inputSchema: {
            title: z.string().min(5).describe("Post Title, min 5 characters"),
            author: z.string().min(3).describe("Author Name, min 3 characters"),
            category: z.enum(["technology", "science", "health", "business", "entertainment", "other"]).describe("Category, select one of the following: technology, science, health, business, entertainment, other"),
            body: z.string().min(10).describe("Post Body, min 50 characters"),
        }
    }, async(args) => {
        const response = await fetch(`${API_BASE}/posts`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(args),
        });
        if(!response.ok) {
            const errorText = await response.text();
            throw new Error(`Failed to create post: ${errorText}`);
        }
        const post = await response.json();
        return {"content": [{type: "text", text: JSON.stringify(post, null, 2)}]}
    });

    return server;
}

app.post("/mcp", async (req, res) => {
    const server = createMCPServer();
    const transport = new StreamableHTTPServerTransport({
        sessionIdGenerator: undefined,
    });

    try{ 
        await server.connect(transport);
        await transport.handleRequest(req, res, req.body);
    } catch (error) {
     
    } finally {
        req.on('finish', () => {
            transport.close().catch(() => {});
        });
    }
});

app.get("/mcp", (req, res) => {
    res.send("Successfull");
})

app.listen(5000, () => {
  console.log("Server is running on port 5000");
});