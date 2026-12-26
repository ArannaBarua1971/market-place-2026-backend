import "dotenv/config"
import { jwtVerify } from "jose"
import type { NextFunction, Request, Response } from "express"

declare global {
    namespace Express {
        interface Request {
            user?: { id: string; role: string }
        }
    }
}

// Verifies "Authorization: Bearer <jwt>". Pass roles to also restrict access
// (403 otherwise). On success sets req.user = { id, role }.
export default (...roles: string[]) =>
    async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        const token = req.headers.authorization?.split(" ")[1]
        if (!token) {
            res.status(401).json({ message: "unauthorized" })
            return
        }

        try {
            const { payload } = await jwtVerify(
                token,
                new TextEncoder().encode(process.env.JWT_SECRET as string),
            )
            const user = { id: String(payload.sub), role: String(payload.role) }
            if (roles.length > 0 && !roles.includes(user.role)) {
                res.status(403).json({ message: "forbidden" })
                return
            }
            req.user = user
            next()
        } catch {
            res.status(401).json({ message: "unauthorized" })
        }
    }
