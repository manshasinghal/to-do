import { Response } from "express";
import prisma from "../prisma/client";
import { AuthRequest } from "../middleware/auth.middleware";

export const getTasks = async (req: AuthRequest, res: Response) => {
  const { page = 1, status, search } = req.query;

  const tasks = await prisma.task.findMany({
    where: {
      userId: req.userId,
      ...(status && { completed: status === "true" }),
      ...(search && {
        title: { contains: String(search) },
      }),
    },
    skip: (Number(page) - 1) * 10,
    take: 10,
  });

  res.json(tasks);
};

export const createTask = async (req: AuthRequest, res: Response) => {
  const task = await prisma.task.create({
    data: {
      title: req.body.title,
      userId: req.userId!,
    },
  });

  res.json(task);
};

export const updateTask = async (req: AuthRequest, res: Response) => {
  const task = await prisma.task.update({
    where: { id: Number(req.params.id) },
    data: req.body,
  });

  res.json(task);
};

export const deleteTask = async (req: AuthRequest, res: Response) => {
  await prisma.task.delete({
    where: { id: Number(req.params.id) },
  });

  res.json({ message: "Deleted" });
};

export const toggleTask = async (req: AuthRequest, res: Response) => {
  const task = await prisma.task.findUnique({
    where: { id: Number(req.params.id) },
  });

  const updated = await prisma.task.update({
    where: { id: task!.id },
    data: { completed: !task!.completed },
  });

  res.json(updated);
};