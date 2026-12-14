import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";

// O banco é mockado: nada aqui toca no MongoDB real.
vi.mock("../models/Task.js", () => {
  const MockTask = vi.fn();
  MockTask.find = vi.fn();
  MockTask.findOneAndUpdate = vi.fn();
  MockTask.findOneAndDelete = vi.fn();
  return { default: MockTask };
});

import app from "../app.js";
import Task from "../models/Task.js";

const JWT_SECRET = "segredo-de-teste";
process.env.JWT_SECRET = JWT_SECRET;

// Silencia o console.error das rotas no caminho de erro 500
vi.spyOn(console, "error").mockImplementation(() => {});

const USER_ID = "507f1f77bcf86cd799439011";

function authHeader() {
  return `Bearer ${jwt.sign({ id: USER_ID }, JWT_SECRET)}`;
}

function mockTaskInstance(overrides = {}) {
  // Simula `new Task(dados)` com save() em memória
  Task.mockImplementation(function (payload) {
    this.title = payload.title;
    this.description = payload.description;
    this.user = payload.user;
    this.completed = false;
    this.save = overrides.saveError
      ? vi.fn().mockRejectedValue(overrides.saveError)
      : vi.fn().mockResolvedValue(this);
  });
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("GET /api/tasks", () => {
  it("rejeita sem token (401)", async () => {
    const res = await request(app).get("/api/tasks");

    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: "Token não fornecido" });
    expect(Task.find).not.toHaveBeenCalled();
  });

  it("rejeita token inválido (401)", async () => {
    const res = await request(app)
      .get("/api/tasks")
      .set("Authorization", "Bearer token-invalido");

    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: "Token inválido" });
    expect(Task.find).not.toHaveBeenCalled();
  });

  it("lista só as tarefas do usuário do token (200)", async () => {
    const fakeTasks = [
      { _id: "1", title: "Estudar", user: USER_ID },
      { _id: "2", title: "Treinar", user: USER_ID },
    ];
    Task.find.mockResolvedValue(fakeTasks);

    const res = await request(app)
      .get("/api/tasks")
      .set("Authorization", authHeader());

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
    // Regra de isolamento: a busca é filtrada pelo usuário do token
    expect(Task.find).toHaveBeenCalledWith({ user: USER_ID });
  });
});

describe("POST /api/tasks", () => {
  it("cria a tarefa vinculada ao usuário do token (201)", async () => {
    mockTaskInstance();

    const res = await request(app)
      .post("/api/tasks")
      .set("Authorization", authHeader())
      .send({ title: "Estudar testes", description: "Vitest + Supertest" });

    expect(res.status).toBe(201);
    expect(Task.mock.calls[0][0]).toEqual({
      title: "Estudar testes",
      description: "Vitest + Supertest",
      user: USER_ID,
    });
  });

  it("sem título, rejeita com 400 (validação antes do save)", async () => {
    mockTaskInstance();

    const res = await request(app)
      .post("/api/tasks")
      .set("Authorization", authHeader())
      .send({ description: "sem título" });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Título é obrigatório" });
    // A validação acontece antes de criar o model: nada é salvo
    expect(Task.mock.calls).toHaveLength(0);
  });
});
