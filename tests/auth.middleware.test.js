import { describe, it, expect, vi, beforeEach } from "vitest";
import jwt from "jsonwebtoken";
import authMiddleware from "../middleware/auth.js";

const JWT_SECRET = "segredo-de-teste";
process.env.JWT_SECRET = JWT_SECRET;

function mockRes() {
  const res = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
}

describe("middleware/auth", () => {
  beforeEach(() => {
    // Silencia o console.error do middleware no caminho de token inválido
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("rejeita requisição sem header Authorization (401)", () => {
    const req = { headers: {} };
    const res = mockRes();
    const next = vi.fn();

    authMiddleware(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ error: "Token não fornecido" });
    expect(next).not.toHaveBeenCalled();
  });

  it("rejeita header sem o prefixo Bearer (401)", () => {
    const req = { headers: { authorization: "Token abc.def.ghi" } };
    const res = mockRes();
    const next = vi.fn();

    authMiddleware(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ error: "Formato inválido" });
    expect(next).not.toHaveBeenCalled();
  });

  it("rejeita token inválido (401)", () => {
    const req = { headers: { authorization: "Bearer token-invalido" } };
    const res = mockRes();
    const next = vi.fn();

    authMiddleware(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ error: "Token inválido" });
    expect(next).not.toHaveBeenCalled();
  });

  it("rejeita token assinado com outro segredo (401)", () => {
    const token = jwt.sign({ id: "user123" }, "outro-segredo");
    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = mockRes();
    const next = vi.fn();

    authMiddleware(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ error: "Token inválido" });
    expect(next).not.toHaveBeenCalled();
  });

  it("aceita token válido, expõe o usuário e chama next()", () => {
    const token = jwt.sign({ id: "user123" }, JWT_SECRET);
    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = mockRes();
    const next = vi.fn();

    authMiddleware(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(req.user.id).toBe("user123");
    expect(res.status).not.toHaveBeenCalled();
  });
});
