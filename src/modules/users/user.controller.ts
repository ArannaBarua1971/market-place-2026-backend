import type { Request, Response } from "express";
import userService from "./user.service.js";
import {
  parseBanBody,
  parseUserId,
  validateSearchQuery,
} from "./user.validation.js";

// GET /users?search=&name=&email=
const getUsers = async (req: Request, res: Response) => {
  const error = validateSearchQuery(req.query);
  if (error) return res.status(400).json({ ok: false, message: error });

  const { search, name, email } = req.query as {
    search?: string | undefined;
    name?: string | undefined;
    email?: string | undefined;
  };
  const users = await userService.getUsers({ search, name, email });
  return res.status(200).json({ ok: true, data: users });
};

// GET /users/:userId
const getUserById = async (req: Request, res: Response) => {
  const parsed = parseUserId(req.params.userId);
  if ("error" in parsed) {
    return res.status(400).json({ ok: false, message: parsed.error });
  }

  const result = await userService.getUserById(parsed.userId);
  if (!result) {
    return res.status(404).json({ ok: false, message: "user not found" });
  }
  return res.status(200).json({ ok: true, data: result });
};

// PATCH /users/:userId/ban  body: { isBanned: boolean }
const setBanned = async (req: Request, res: Response) => {
  const parsedId = parseUserId(req.params.userId);
  if ("error" in parsedId) {
    return res.status(400).json({ ok: false, message: parsedId.error });
  }
  const parsedBody = parseBanBody(req.body);
  if ("error" in parsedBody) {
    return res.status(400).json({ ok: false, message: parsedBody.error });
  }

  const user = await userService.setBanned(parsedId.userId, parsedBody.isBanned);
  if (!user) {
    return res.status(404).json({ ok: false, message: "user not found" });
  }
  return res.status(200).json({
    ok: true,
    message: parsedBody.isBanned ? "user banned" : "user unbanned",
    data: user,
  });
};

// PATCH /users/:userId/promote
const promoteToSeller = async (req: Request, res: Response) => {
  const parsed = parseUserId(req.params.userId);
  if ("error" in parsed) {
    return res.status(400).json({ ok: false, message: parsed.error });
  }

  const result = await userService.promoteToSeller(parsed.userId);
  if (result.status === "not-found") {
    return res.status(404).json({ ok: false, message: "user not found" });
  }
  if (result.status === "conflict") {
    return res.status(409).json({ ok: false, message: result.message });
  }
  return res.status(200).json({
    ok: true,
    message: "user promoted to seller",
    data: result.user,
  });
};

export default {
  getUsers,
  getUserById,
  setBanned,
  promoteToSeller,
};
