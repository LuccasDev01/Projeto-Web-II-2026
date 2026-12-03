import { DataSource } from "typeorm";
import { ProductSituation } from "../entity/ProductSituations";

export default class CreateProductSituationsSeeds {
    public static async run(dataSource: DataSource): Promise<void> {
        const repository = dataSource.getRepository(ProductSituation);

        if ((await repository.count()) > 0) {
            console.log("Situações de produto já cadastradas, seed ignorado.");
            return;
        }

        await repository.save(repository.create([
            { name: "Disponível" },
            { name: "Indisponível" },
        ]));
        console.log("Seed de situações de produto executado com sucesso!");
    }
}