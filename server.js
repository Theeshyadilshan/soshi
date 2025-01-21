import { createServer } from "node:http";
import next from "next";
import { Server } from "socket.io";
import { decode } from "next-auth/jwt";
import dotenv from "dotenv";

dotenv.config();
const dev = process.env.NODE_ENV !== "production";
const hostname = "localhost";
const port = 3000;
const app = next({ dev, hostname, port });
const handler = app.getRequestHandler();

const secret = process.env.NEXTAUTH_SECRET;
app.prepare().then(() => {
  const httpServer = createServer(handler);

  const io = new Server(httpServer);

  io.use(async (socket, next) => {
    try {
      const cookies = socket.request.headers.cookie

      const sessionToken = cookies.split('next-auth.session-token=')[1];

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
      next(new Error("Authentication error: " + error.message));
    }
  });

  io.on("connection", (socket) => {
    console.log(`User connected: ${socket.id}`);

    socket.on("joinChannel", ({ channel }) => {
      socket.join(channel);
      console.log(`User ${socket.id} joined channel ${channel}`);
    });

    socket.on("messageToUser", ({ userId, message }) => {
      io.to(userId).emit("message", { message, sender: socket.id });
      console.log(`Message sent to user ${userId}: ${message}`);
    });

    socket.on("disconnect", () => {
      console.log(`User disconnected: ${socket.id}`);
    });
  });

  httpServer
    .once("error", (err) => {
      console.error(err);
      process.exit(1);
    })
    .listen(port, () => {
      console.log(`> Ready on http://${hostname}:${port}`);
    });
});
