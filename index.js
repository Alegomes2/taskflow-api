import dotenv from "dotenv";
import mongoose from "mongoose";
import app from "./app.js";

// ⚠️ PRIMEIRO carregar o .env
dotenv.config();

// 🔌 DEPOIS conectar ao banco
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB conectado 🚀"))
  .catch((err) => console.log(err));

// Rodar servidor
app.listen(3000, () => {
  console.log("Servidor rodando na porta 3000");
});
