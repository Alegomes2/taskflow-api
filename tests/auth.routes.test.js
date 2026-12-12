import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// O banco é mockado: nada aqui toca no MongoDB real.
vi.mock("../models/User.js", () => {
  const MockUser = vi.fn();
  MockUser.findOne = vi.fn();
  return { default: MockUser };
});

import app from "../app.js";
import User from "../models/User.js";

const JWT_SECRET = "segredo-de-teste";
process.env.JWT_SECRET = JWT_SECRET;

// Silencia o console.error das rotas no caminho de erro 500
vi.spyOn(console, "error").mockImplementation(() => {});

function mockUserInstance() {
  // Simula `new User(dados)` com save() em memória
  User.mockImplementation(function (payload) {
    this.name = payload.name;
    this.email = payload.email;
    this.password = payload.password;
    this.save = vi.fn().mockResolvedValue(this);
  });
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("POST /api/auth/register", () => {
  it("rejeita e-mail já cadastrado (400)", async () => {
    User.findOne.mockResolvedValue({ email: "alexandre@email.com" });

    const res = await request(app)
      .post("/api/auth/register")
      .send({ name: "Alexandre", email: "alexandre@email.com", password: "senha123" });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Usuário já existe" });
    expect(User.findOne).toHaveBeenCalledWith({ email: "alexandre@email.com" });
  });

  it("cria o usuário com a senha criptografada (201)", async () => {
    User.findOne.mockResolvedValue(null);
    mockUserInstance();

    const res = await request(app)
      .post("/api/auth/register")
      .send({ name: "Alexandre", email: "alexandre@email.com", password: "senha123" });

    expect(res.status).toBe(201);
    expect(res.body).toEqual({ message: "Usuário criado com sucesso" });

    // A senha que chega ao model NÃO pode ser a senha em texto puro
    const savedPassword = User.mock.calls[0][0].password;
    expect(savedPassword).not.toBe("senha123");
    expect(savedPassword.startsWith("$2")).toBe(true);
  });

  it("sem senha, falha com erro 500 (não há validação de payload)", async () => {
    User.findOne.mockResolvedValue(null);
    mockUserInstance();

    const res = await request(app)
      .post("/api/auth/register")
      .send({ name: "Alexandre", email: "alexandre@email.com" });

    expect(res.status).toBe(500);
    expect(res.body).toEqual({ error: "Erro no servidor" });
  });
});

describe("POST /api/auth/login", () => {
  it("rejeita e-mail não cadastrado (400)", async () => {
    User.findOne.mockResolvedValue(null);

    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "naoexiste@email.com", password: "senha123" });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Usuário não encontrado" });
  });

  it("rejeita senha errada (400)", async () => {
    User.findOne.mockResolvedValue({
      _id: "507f1f77bcf86cd799439011",
      name: "Alexandre",
      email: "alexandre@email.com",
      password: bcrypt.hashSync("senha-correta", 10),
    });

    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "alexandre@email.com", password: "senha-errada" });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Senha inválida" });
  });

  it("retorna token JWT válido com o id do usuário (200)", async () => {
    User.findOne.mockResolvedValue({
      _id: "507f1f77bcf86cd799439011",
      name: "Alexandre",
      email: "alexandre@email.com",
      password: bcrypt.hashSync("senha123", 10),
    });

    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "alexandre@email.com", password: "senha123" });

    expect(res.status).toBe(200);
    expect(res.body.message).toBe("Login realizado com sucesso");
    expect(res.body.user).toEqual({
      id: "507f1f77bcf86cd799439011",
      name: "Alexandre",
      email: "alexandre@email.com",
    });

    const decoded = jwt.verify(res.body.token, JWT_SECRET);
    expect(decoded.id).toBe("507f1f77bcf86cd799439011");
  });
});
