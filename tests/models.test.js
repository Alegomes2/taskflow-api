import { describe, it, expect } from "vitest";
import mongoose from "mongoose";
import Task from "../models/Task.js";
import User from "../models/User.js";

// Validação real do Mongoose, sem conexão com banco:
// `validate()` roda só as regras do schema, em memória.

describe("models/Task", () => {
  it("exige title", async () => {
    const task = new Task({
      description: "sem título",
      user: new mongoose.Types.ObjectId(),
    });

    await expect(task.validate()).rejects.toThrow("title");
  });

  it("exige user", async () => {
    const task = new Task({ title: "Estudar" });

    await expect(task.validate()).rejects.toThrow("user");
  });

  it("cria tarefa válida com completed=false e favorite=false por padrão", async () => {
    const task = new Task({
      title: "Estudar",
      description: "Vitest",
      user: new mongoose.Types.ObjectId(),
    });

    await expect(task.validate()).resolves.toBeUndefined();
    expect(task.completed).toBe(false);
    expect(task.favorite).toBe(false);
    expect(task.createdAt).toBeInstanceOf(Date);
  });
});

describe("models/User", () => {
  it("tem os campos name, email e password", () => {
    const paths = Object.keys(User.schema.paths);

    expect(paths).toEqual(expect.arrayContaining(["name", "email", "password"]));
  });
});
