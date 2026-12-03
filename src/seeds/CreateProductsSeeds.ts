import { DataSource } from "typeorm";
import { Product } from "../entity/Products";
import { ProductCategory } from "../entity/ProductCategories";
import { ProductSituation } from "../entity/ProductSituations";

export default class CreateProductsSeeds {
    public static async run(dataSource: DataSource): Promise<void> {
        const repository = dataSource.getRepository(Product);

        if ((await repository.count()) > 0) {
            console.log("Produtos já cadastrados, seed ignorado.");
            return;
        }

        const category = await dataSource.getRepository(ProductCategory).findOne({ where: {}, order: { id: "ASC" } });
        const situation = await dataSource.getRepository(ProductSituation).findOne({ where: {}, order: { id: "ASC" } });

        if (!category || !situation) {
            console.log("Rode antes os seeds de categorias e situações de produto.");
            return;
        }

        await repository.save(repository.create([
            { name: "Notebook", productCategoryId: category.id, productSituationId: situation.id },
            { name: "Mouse", productCategoryId: category.id, productSituationId: situation.id },
        ]));
        console.log("Seed de produtos executado com sucesso!");
    }
}