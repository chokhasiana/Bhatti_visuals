import express from "express";
import { createServer as createViteServer } from "vite";
import { WebSocketServer, WebSocket } from "ws";
import { createServer } from "http";

async function startServer() {
  const app = express();
  const server = createServer(app);
  const PORT = 3000;

  app.use(express.json());

  // Inquiry form data collection
  const inquiries: any[] = [];
  app.post("/api/inquiry", async (req, res) => {
    const { name, brand, email, message } = req.body;
    const newInquiry = { id: Date.now(), name, brand, email, message, timestamp: new Date() };
    inquiries.push(newInquiry);
    console.log("New Inquiry Received:", newInquiry);
    
    // Forward to webhook (Google Apps Script)
    const webhookUrl = process.env.INQUIRY_WEBHOOK_URL || "https://script.google.com/macros/s/AKfycbyQ42_sS5ARwbbNJ1KuJaCnVGan1qYhcGrD6NTEt10HISrudHWec7WoR27-zcMYBfubKA/exec";
    if (webhookUrl) {
      try {
        await fetch(webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newInquiry)
        });
        console.log("Inquiry forwarded to webhook successfully.");
      } catch (e) {
        console.error("Failed to forward inquiry to webhook:", e);
      }
    }

    res.json({ success: true, message: "Inquiry received" });
  });

  app.get("/api/inquiries", (req, res) => {
    res.json(inquiries);
  });

  // WebSocket for Live Chat
  const wss = new WebSocketServer({ server });
  const clients = new Set<WebSocket>();

  wss.on("connection", (ws) => {
    clients.add(ws);
    console.log("New chat client connected");

    ws.on("message", (data) => {
      // Broadcast to all clients
      const message = data.toString();
      clients.forEach((client) => {
        if (client.readyState === WebSocket.OPEN) {
          client.send(message);
        }
      });
    });

    ws.on("close", () => {
      clients.delete(ws);
      console.log("Chat client disconnected");
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static("dist"));
    app.get("*", (req, res) => res.sendFile("dist/index.html"));
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
