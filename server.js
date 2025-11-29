import { createServer } from "node:http";
import fs from "fs";
import next from "next";
import { Server } from "socket.io";
import { decode } from "next-auth/jwt";
import dotenv from "dotenv";
import { parse } from "url";
import express from "express";
import { ExpressPeerServer } from "peer";

dotenv.config();

const dev = process.env.NODE_ENV !== "production";
const hostname = "0.0.0.0";
const port = 3000;
const app = next({ dev, hostname, port, experimental: { turbo: true } });
const handler = app.getRequestHandler();
const secret = process.env.NEXTAUTH_SECRET || "";

// Load SSL certificate
// const options = {
//   key: fs.readFileSync("key.pem"),
//   cert: fs.readFileSync("cert.pem"),
// };

export const onlineUsers = new Map();

const authenticateRequest = async (req) => {
  try {
    const cookies = req.headers.cookie || "";
    const sessionToken = cookies.split("next-auth.session-token=")[1];

    if (!sessionToken) {
      return { error: "Authentication error: Token not found", status: 401 };
    }

    const decodedToken = await decode({ token: sessionToken, secret });

    if (!decodedToken) {
      return { error: "Authentication error: Invalid token", status: 401 };
    }

    return { user: decodedToken, status: 200 };
  } catch (error) {
    return { error: "Authentication error: " + error.message, status: 401 };
  }
};

app.prepare().then(() => {
  const expressApp = express();
  
  // const httpServer = createServer(options, expressApp);
  const httpServer = createServer(expressApp);

  // Create PeerJS server middleware
  const peerServer = ExpressPeerServer(httpServer, {
    debug: true,
    path: "/myapp",
  });

  // Use PeerJS middleware
  expressApp.use("/peerjs", peerServer);

  // Handle user status API
  expressApp.get("/api/user-status", async (req, res) => {
    const userId = req.query.userId;

    const authResult = await authenticateRequest(req);

    if (authResult.status !== 200) {
      return res.status(authResult.status).json({ error: authResult.error });
    }

    if (!userId) {
      return res.status(400).json({ error: "User ID is required" });
    }

    const isOnline = onlineUsers.has(userId);
    return res.json({ userId, online: isOnline });
  });

  // Handle all other requests with Next.js
  expressApp.all("*", (req, res) => {
    return handler(req, res);
  });

  // Initialize Socket.IO
  const io = new Server(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
    },
  });

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;

      let sessionToken = token;

      if (!sessionToken) {
        const cookies = socket.request.headers.cookie;
        sessionToken = cookies?.split("next-auth.session-token=")[1];
      }

      if (!sessionToken) {
        return next(
          new Error("Authentication error: Token not found or invalid")
        );
      }

      const decodedToken = await decode({ token: sessionToken, secret });

      if (!decodedToken) {
        return next(new Error("Authentication error: Invalid token"));
      }

      socket.data.user = decodedToken;
      next();
    } catch (error) {
      next(new Error("Authentication error: " + error));
    }
  });

  io.on("connection", (socket) => {
    console.log(`User connected: ${socket.id}`);

    const userId = socket.data.user?.user?.id;

    if (userId) {
      onlineUsers.set(userId, socket.id);
      socket.broadcast.emit("user-online", { userId });

      socket.on("joinChannel", ({ channel }) => {
        socket.join(`channel-${channel}`);
        console.log(`User ${socket.id} joined channel ${channel}`);
      });

      socket.on("new-message", (data) => {
        socket.to(`channel-${data.channel}`).emit("new-message", data.data);
      });

      socket.on("video-process", (data) => {
        console.log(`channel-${data.channel}`, data);
        socket.to(`channel-${data.channel}`).emit("video-process", data);
      });

      socket.on("short-process", (data) => {
        socket.to(`channel-${data.channel}`).emit("short-process", data);
      });

      socket.on("call", (data) => {
        socket.to(`channel-${data.channel}`).emit("call", data.caller);
      });

      socket.on("end-call", (data) => {
        socket.to(`channel-${data.channel}`).emit("end-call");
      });

      socket.on("answer-call", (data) => {
        socket.to(`channel-${data.channel}`).emit("answer-call");
      });

      socket.on("disconnect", () => {
        onlineUsers.delete(userId);
        socket.broadcast.emit("user-offline", { userId });
        console.log(`User disconnected: ${socket.id}`);
      });
    }
  });

  // Start the server
  httpServer
    .once("error", (err) => {
      console.error(err);
      process.exit(1);
    })
    .listen(port, () => {
      console.log(`> Next.js ready on https://${hostname}:${port}`);
      console.log(`> Socket.IO ready on https://${hostname}:${port}`);
      console.log(`> PeerJS server ready on https://${hostname}:${port}/peerjs/myapp`);
    });
});