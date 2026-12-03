import { MigrationInterface, QueryRunner } from "typeorm";

// Padroniza o nome da coluna para "createdAt" (minúsculo), como no diagrama
export class RenameCreatedAtInUsersAndSituations1796400000001 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            "ALTER TABLE `situations` CHANGE `CreatedAt` `createdAt` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP"
        );
        await queryRunner.query(
            "ALTER TABLE `users` CHANGE `CreatedAt` `createdAt` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP"
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            "ALTER TABLE `users` CHANGE `createdAt` `CreatedAt` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP"
        );
        await queryRunner.query(
            "ALTER TABLE `situations` CHANGE `createdAt` `CreatedAt` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP"
        );
    }
}
