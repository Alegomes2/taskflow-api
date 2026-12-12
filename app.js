import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.js";
import authMiddleware from "./middleware/auth.js";
import taskRoutes from "./routes/task.js";

const app = express();

// Libera acesso do frontend
app.use(cors({
  origin: "*"
}));

// Permite JSON
app.use(express.json());

// Conectando no servidor
app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);

app.get("/api/dashboard", authMiddleware, (req, res) => {
  res.json({
    message: "Acesso autorizado 🎉",
    user: req.user
  });
});

// Rota teste
app.get("/", (req, res) => {
  res.send("API funcionando 🚀");
});

export default app;
