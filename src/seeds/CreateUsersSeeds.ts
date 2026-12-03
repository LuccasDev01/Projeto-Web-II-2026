import { DataSource } from "typeorm";
import { User } from "../entity/Users";
import { Situation } from "../entity/Situations";
import bcrypt from "bcryptjs";

export default class CreateUsersSeeds {
    public static async run(dataSource: DataSource): Promise<void> {
        const repository = dataSource.getRepository(User);

        if ((await repository.count()) > 0) {
            console.log("Usuários já cadastrados, seed ignorado.");
            return;
        }

        const situation = await dataSource.getRepository(Situation).findOne({ where: {}, order: { id: "ASC" } });

        if (!situation) {
            console.log("Rode antes o seed de situações.");
            return;
        }

        // A senha precisa ser salva criptografada, senão o login não reconhece
        const passwordHash = await bcrypt.hash("123456", 8);

        const users = [
            { name: "Maria Silva", email: "maria@email.com", password: passwordHash, situationId: situation.id },
            { name: "João Souza", email: "joao@email.com", password: passwordHash, situationId: situation.id },
        ];
        await repository.save(users);
        console.log("Seed de usuários executado com sucesso!");
    }
}