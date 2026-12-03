// importar a biblioteca express
import express, { Request, Response } from 'express';
// importar a conexão com o banco de dados
import { AppDataSource } from '../data-source';
// importar a entidade
import { User } from '../entity/Users';
// Importar o serviço de paginação
import { PaginationServices } from '../services/PaginationServices';
// importar a biblioteca para validar os dados para cadastrar e editar
import * as yup from 'yup';
import { Situation } from '../entity/Situations';
// importar a biblioteca para criptografar a senha
import bcrypt from "bcryptjs";


// Criar a aplicação express
const router = express.Router();

// Validar os dados enviados para CADASTRAR um usuário (senha obrigatória)
const userSchema = yup.object().shape({
    name: yup.string().required("O nome é obrigatório!").min(3, "O nome deve ter no mínimo 3 caracteres!"),
    email: yup.string().email("E-mail inválido!").required("O e-mail é obrigatório!"),
    password: yup.string().required("A senha é obrigatória!").min(6, "A senha deve ter no mínimo 6 caracteres!"),
    situationId: yup.number().integer("A situação informada é inválida!").required("A situação é obrigatória!")
});

// Validar os dados enviados para EDITAR um usuário (senha opcional)
const userUpdateSchema = yup.object().shape({
    name: yup.string().required("O nome é obrigatório!").min(3, "O nome deve ter no mínimo 3 caracteres!"),
    email: yup.string().email("E-mail inválido!").required("O e-mail é obrigatório!"),
    // Se a senha vier vazia, ignora (mantém a senha atual)
    password: yup.string().transform((value) => (value === "" ? undefined : value)).min(6, "A senha deve ter no mínimo 6 caracteres!").optional(),
    situationId: yup.number().integer("A situação informada é inválida!").required("A situação é obrigatória!")
});

// Remover a senha do objeto antes de enviar na resposta
function removePassword(user: User) {
    const { password, ...userWithoutPassword } = user as any;
    return userWithoutPassword;
}

// Criar a rota para listar os usuários
//  Endereço para acessar a api através da aplicação externa com o verbo GET: http://localhost:8080/users?page=1&limit=10
router.get('/users', async (req: Request, res: Response) => {
    try {

        // Obter o repositório da entidade User
        const repository = AppDataSource.getRepository(User);

        // Receber o número da página e definir página 1 como padrão
        const page = Number(req.query.page) || 1;

        // Definir o limite de registros por página
        const limit = Number(req.query.limit) || 10;

        // Usar o serviço de paginação
        const result = await PaginationServices.paginate(repository, page, limit, { id: 'DESC' });

        // Retornar a resposta com os dados e informações da paginação
        res.status(200).json(result);
        return;

    } catch (error) {
        console.error(error);
        // Retornar erro em caso de falha
        res.status(500).json({
            messagem: 'Erro ao listar os usuários!'
        });
        return;
    }
});

// Rota para visualizar um usuário específico
// Endereço para acessar a api através de aplicação externa com o verbo GET: http://localhost:8080/users/:id
router.get('/users/:id', async (req: Request, res: Response) => {
    try {

        // Obter o ID do usuário a partir dos parâmetros da requisição
        const { id } = req.params;

        // Obter o repositório da entidade User
        const userRepository = AppDataSource.getRepository(User);

        // Buscar o usuário no banco de dados pelo ID
        const user = await userRepository.findOneBy({ id: parseInt(id as string) });

        // Verificar se o usuário foi encontrado
        if (!user) {
            // Retornar erro se o usuário não for encontrado
            res.status(404).json({
                messagem: 'Usuário não encontrado!'
            });
            return;
        }

        // Retornar o usuário encontrado (sem a senha)
        res.status(200).json(removePassword(user));
        return;

    } catch (error) {
        console.error(error);
        // Retornar erro em caso de falha
        res.status(500).json({
            messagem: 'Erro ao visualizar o usuário!'
        });
        return;
    }
});

// Rota para cadastrar um usuário
// Endereço para acessar a api através de aplicação externa com o verbo POST: http://localhost:8080/users
router.post("/users", async (req: Request, res: Response) => {
    try {
        const userRepository = AppDataSource.getRepository(User);

        // Validar os dados e descartar campos que não estão no schema
        const data = await userSchema.validate(req.body, { abortEarly: false, stripUnknown: true });

        // Verificar se a situação existe
        const situation = await AppDataSource.getRepository(Situation).findOneBy({ id: data.situationId });
        if (!situation) {
            res.status(400).json({ messagem: "A situação informada não existe!" });
            return;
        }

        // Verificar se o e-mail já está cadastrado
        const existingUser = await userRepository
            .createQueryBuilder('user')
            .where('user.email = :email', { email: data.email })
            .getOne();
        if (existingUser) {
            res.status(400).json({ messagem: "Já existe um usuário cadastrado com esse e-mail!" });
            return;
        }

        // Criptografar a senha (só depois de todas as validações)
        const passwordHash = await bcrypt.hash(data.password, 8);

        // Criar e salvar o usuário com a senha criptografada
        const newUser = userRepository.create({ ...data, password: passwordHash });
        await userRepository.save(newUser);

        res.status(201).json({
            messagem: "Usuário criado com sucesso!",
            user: removePassword(newUser),
        });
        return;

    } catch (error: any) {
        console.error(error);

        if (error instanceof yup.ValidationError) {
            res.status(400).json({
                messagem: "Dados inválidos!",
                errors: error.errors,
            });
            return;
        }

        res.status(500).json({ messagem: "Erro ao cadastrar usuário!" });
        return;
    }
});

// Rota para editar um usuário
// Endereço para acessar a api através de aplicação externa com o verbo PUT: http://localhost:8080/users/:id
router.put("/users/:id", async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        // Validar os dados e descartar campos que não estão no schema
        const data = await userUpdateSchema.validate(req.body, { abortEarly: false, stripUnknown: true });

        const userRepository = AppDataSource.getRepository(User);

        // Verificar se o usuário existe
        const user = await userRepository.findOneBy({ id: parseInt(id as string) });
        if (!user) {
            res.status(404).json({ messagem: "Usuário não encontrado!" });
            return;
        }

        // Verificar se a situação existe
        const situation = await AppDataSource.getRepository(Situation).findOneBy({ id: data.situationId });
        if (!situation) {
            res.status(400).json({ messagem: "A situação informada não existe!" });
            return;
        }

        // Ignorar o próprio id na checagem de e-mail repetido
        const emailInUse = await userRepository
            .createQueryBuilder('user')
            .where('user.email = :email', { email: data.email })
            .andWhere('user.id != :id', { id: parseInt(id as string) })
            .getOne();
        if (emailInUse) {
            res.status(400).json({ messagem: "Já existe um usuário cadastrado com esse e-mail!" });
            return;
        }

        // Montar os dados a atualizar
        const { password, ...otherData } = data;
        const dataToUpdate: any = { ...otherData };

        // Só criptografa e atualiza a senha se ela foi enviada
        if (password) {
            dataToUpdate.password = await bcrypt.hash(password, 8);
        }

        userRepository.merge(user, dataToUpdate);
        const updatedUser = await userRepository.save(user);

        res.status(200).json({
            messagem: "Usuário atualizado com sucesso!",
            user: removePassword(updatedUser),
        });
        return;

    } catch (error: any) {
        console.error(error);

        if (error instanceof yup.ValidationError) {
            res.status(400).json({
                messagem: "Dados inválidos!",
                errors: error.errors,
            });
            return;
        }

        res.status(500).json({ messagem: "Erro ao atualizar usuário!" });
        return;
    }
});

// Rota para apagar um usuário
// Endereço para acessar a api através de aplicação externa com o verbo DELETE: http://localhost:8080/users/:id
router.delete("/users/:id", async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        const userRepository = AppDataSource.getRepository(User);
        const user = await userRepository.findOneBy({ id: parseInt(id as string) });

        if (!user) {
            res.status(404).json({
                messagem: "Usuário não encontrado!",
            });
            return;
        }

        // Remove os dados no banco de dados
        await userRepository.remove(user);

        res.status(200).json({
            messagem: "Usuário removido com sucesso!",
        });
        return;

    } catch (error) {
        console.error(error);
        res.status(500).json({
            messagem: "Erro ao remover usuário!",
        });
        return;
    }
});

// Exportar a instrução da rota
export default router;