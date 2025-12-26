import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "supersecretkey";

export function getUserIdFromToken(req: Request): number {
  const authHeader = req.headers.get("authorization");

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new Error("Unauthorized");
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { id?: number };

    if (!decoded.id) {
      throw new Error("Invalid token: no id found");
    }

    return decoded.id;
  } catch (err) {
    throw new Error("Unauthorized");
  }
}
