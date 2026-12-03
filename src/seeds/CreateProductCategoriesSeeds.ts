import { DataSource } from "typeorm";
import { ProductCategory } from "../entity/ProductCategories";

export default class CreateProductCategoriesSeeds {
    public static async run(dataSource: DataSource): Promise<void> {
        const repository = dataSource.getRepository(ProductCategory);

        if ((await repository.count()) > 0) {
            console.log("Categorias de produto já cadastradas, seed ignorado.");
            return;
        }

        await repository.save(repository.create([
            { name: "Eletrônicos" },
            { name: "Livros" },
            { name: "Vestuário" },
        ]));
        console.log("Seed de categorias de produto executado com sucesso!");
    }
}