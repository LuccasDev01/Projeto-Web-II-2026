import { MigrationInterface, QueryRunner, TableColumn } from "typeorm";

export class AddPasswordToUsers1796316646133 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn(
      "users",
      new TableColumn({ name: "password", type: "varchar", length: "255", isNullable: false })
    );
    await queryRunner.addColumn(
      "users",
      new TableColumn({ name: "recoverPassword", type: "varchar", length: "255", isNullable: true })
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumn("users", "recoverPassword");
    await queryRunner.dropColumn("users", "password");
  }
}