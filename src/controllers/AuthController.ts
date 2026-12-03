import express, { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { AppDataSource } from "../data-source";
import { User } from "../entity/Users";
import crypto from "crypto";
import { sendRecoverEmail } from "../services/mailService";
import { verifyToken } from "../middlewares/authMiddleware";

const router = express.Router();

router.post("/login", async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Informe e-mail e senha." });
    }

    const repository = AppDataSource.getRepository(User);

    // select: false na entity, então pedimos a senha explicitamente
    const user = await repository.findOne({
      where: { email },
      select: { id: true, name: true, email: true, password: true },
    });

    // mesma mensagem para os dois casos (não revela se o e-mail existe)
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: "E-mail ou senha inválidos." });
    }

    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET as string, {
      expiresIn: (process.env.JWT_EXPIRES_IN as any) || "7d",
    });

    return res.json({
      message: "Login realizado com sucesso.",
      user: { id: user.id, name: user.name, email: user.email },
      token,
    });
  } catch (error) {
    return res.status(500).json({ message: "Erro ao realizar login." });
  }
});

router.post("/recover-password", async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    const repository = AppDataSource.getRepository(User);

    const user = await repository.findOneBy({ email });

    // resposta igual exista ou não o e-mail
    const genericMessage = {
      message: "Se o e-mail estiver cadastrado, enviaremos as instruções.",
    };
    if (!user) return res.json(genericMessage);

    // chave de 6 dígitos; guardamos só o hash
    const key = crypto.randomInt(100000, 999999).toString();
    user.recoverPassword = await bcrypt.hash(key, 8);
    await repository.save(user);

    await sendRecoverEmail(user.email, user.name, key); // Aula 20

    return res.json(genericMessage);
  } catch {
    return res.status(500).json({ message: "Erro ao recuperar senha." });
  }
});

// Valida a chave recebida por e-mail
router.post("/validate-recover-code", async (req: Request, res: Response) => {
  try {
    const { email, key } = req.body;
    const repository = AppDataSource.getRepository(User);

    const user = await repository.findOne({
      where: { email },
      select: { id: true, recoverPassword: true },
    });

    if (!user || !user.recoverPassword || !(await bcrypt.compare(String(key), user.recoverPassword))) {
      return res.status(400).json({ message: "Código inválido." });
    }

    return res.json({ message: "Código válido." });
  } catch {
    return res.status(500).json({ message: "Erro ao validar código." });
  }
});

// Atualiza a senha
router.put("/update-password", async (req: Request, res: Response) => {
  try {
    const { email, key, password } = req.body;

    if (!password || password.length < 6) {
      return res.status(400).json({ message: "A senha deve ter no mínimo 6 caracteres." });
    }

    const repository = AppDataSource.getRepository(User);
    const user = await repository.findOne({
      where: { email },
      select: { id: true, recoverPassword: true },
    });

    if (!user || !user.recoverPassword || !(await bcrypt.compare(String(key), user.recoverPassword))) {
      return res.status(400).json({ message: "Código inválido." });
    }

    user.password = await bcrypt.hash(password, 8);
    user.recoverPassword = null; // a chave só pode ser usada uma vez
    await repository.save(user);

    return res.json({ message: "Senha atualizada com sucesso." });
  } catch {
    return res.status(500).json({ message: "Erro ao atualizar senha." });
  }
});

router.post("/register", async (req: Request, res: Response) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Preencha nome, e-mail e senha." });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: "A senha deve ter no mínimo 6 caracteres." });
    }

    const repository = AppDataSource.getRepository(User);

    if (await repository.findOneBy({ email })) {
      return res.status(409).json({ message: "E-mail já cadastrado." });
    }

    const user = repository.create({
      name,
      email,
      password: await bcrypt.hash(password, 8),
      situationId: 1, // situação padrão (ex.: Ativo). Ajuste ao seu seed
    });
    await repository.save(user);

    return res.status(201).json({ message: "Usuário cadastrado.", id: user.id });
  } catch {
    return res.status(500).json({ message: "Erro ao cadastrar usuário." });
  }
});
router.get("/validate-token", verifyToken, (req, res) => {
  return res.json({ valid: true });
});

export default router;