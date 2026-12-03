import { MigrationInterface, QueryRunner, TableColumn } from "typeorm";

// Adiciona em "products" as colunas do diagrama: slug, description e price
export class AddSlugDescriptionPriceToProducts1796400000000 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.addColumns("products", [
            new TableColumn({ name: "slug", type: "varchar", length: "255", isNullable: false }),
            new TableColumn({ name: "description", type: "longtext", isNullable: false }),
            // Preço com 2 casas decimais (até 99.999.999,99)
            new TableColumn({ name: "price", type: "decimal", precision: 10, scale: 2, isNullable: false }),
        ]);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropColumn("products", "price");
        await queryRunner.dropColumn("products", "description");
        await queryRunner.dropColumn("products", "slug");
    }
}
