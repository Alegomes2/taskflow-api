# 🚀 Taskflow API (Backend)

API REST desenvolvida com Node.js, Express e MongoDB para gerenciamento de tarefas com autenticação JWT.

---

## 📌 Sobre o projeto

O **Taskflow API** é um backend completo que permite:

* Cadastro de usuários
* Login com autenticação JWT
* Criação de tarefas
* Listagem de tarefas por usuário
* Atualização e exclusão de tarefas
* Proteção de rotas

---

## 🛠️ Tecnologias utilizadas

* Node.js
* Express
* MongoDB (Mongoose)
* JWT (JSON Web Token)
* bcryptjs
* dotenv

---

## 📂 Estrutura do projeto

```
taskflow-api/
├── models/
│   ├── User.js
│   └── Task.js
├── routes/
│   ├── auth.js
│   └── task.js
├── middleware/
│   └── auth.js
├── app.js
├── index.js
├── package.json
├── tests/
│   ├── auth.middleware.test.js
│   ├── auth.routes.test.js
│   ├── models.test.js
│   └── tasks.routes.test.js
├── .env
├── .gitignore
```

---

## ⚙️ Instalação

```bash
# Clonar repositório
git clone https://github.com/SEU-USUARIO/taskflow-api.git

# Entrar na pasta
cd taskflow-api

# Instalar dependências
npm install
```

---

## 🔐 Variáveis de ambiente

Crie um arquivo `.env` na raiz:

```
MONGO_URI=sua_string_do_mongodb
JWT_SECRET=seu_segredo_jwt
```

---

## ▶️ Rodando o projeto

```bash
npm run dev
```

Servidor rodando em:

```
http://localhost:3000
```

---

## 🧪 Testes

Testes automatizados com [Vitest](https://vitest.dev/) + [Supertest](https://github.com/ladjs/supertest), sem precisar de MongoDB real: os models do Mongoose são mockados nas rotas, o JWT é validado com um segredo de teste e a validação dos schemas é testada direto no Mongoose.

```bash
# Instalar dependências (inclui as de teste)
npm install

# Rodar os testes
npm test
```

O que é coberto:

* `middleware/auth.js` — token ausente, formato inválido, token inválido, token de outro segredo e token válido.
* `routes/auth.js` — registro com e-mail duplicado, registro com senha criptografada, login com e-mail inexistente/senha errada e login com token JWT válido.
* `routes/task.js` — proteção das rotas sem token, listagem filtrada pelo usuário do token e criação de tarefa vinculada ao usuário.
* `models/Task.js` e `models/User.js` — campos obrigatórios (`title`, `user`) e valores padrão (`completed`, `favorite`).

> ⚠️ Os testes não cobrem persistência real no MongoDB nem a conexão (`index.js`): para isso seria preciso um banco de testes (ex.: `mongodb-memory-server`).

---

## 🔑 Autenticação

A API utiliza JWT para autenticação.

Após o login, envie o token no header:

```
Authorization: Bearer SEU_TOKEN
```

---

## 📌 Rotas da API

### 🟢 Auth

#### Cadastro

```
POST /api/auth/register
```

#### Login

```
POST /api/auth/login
```

---

### 📋 Tasks

#### Criar tarefa

```
POST /api/tasks
```

#### Listar tarefas

```
GET /api/tasks
```

#### Atualizar tarefa

```
PUT /api/tasks/:id
```

#### Deletar tarefa

```
DELETE /api/tasks/:id
```

---

## 🧠 Funcionalidades implementadas

* 🔐 Autenticação com JWT
* 🔒 Proteção de rotas com middleware
* 🔑 Criptografia de senha com bcrypt
* 📦 Organização em MVC
* 🌐 API RESTful

---

## 💼 Autor

Desenvolvido por Alexandre Gomes 🚀

---

## 📄 Licença

Este projeto está sob a licença ISC.
