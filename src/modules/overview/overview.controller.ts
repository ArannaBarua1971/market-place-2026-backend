import type { Request, Response } from "express";
import overviewService from "./overview.service.js";

// GET /overview/userOverview?userId=<id>
const userOverview = async (req: Request, res: Response) => {
  try {
    const userId = req.query.userId;

    if (typeof userId !== "string" || userId.length === 0) {
      return res.status(400).json({ ok: false, message: "userId is required" });
    }

    const result = await overviewService.userOverview(userId);
    if (!result.ok) {
      const status = result.message === "User not found" ? 404 : 500;
      return res.status(status).json({ ok: false, message: result.message });
    }

    return res.status(200).json({ ok: true, data: result.data });
  } catch (error: any) {
    console.error("User overview error:", error);
    return res.status(500).json({ ok: false, message: "Server error" });
  }
};

export default {
  userOverview,
};
