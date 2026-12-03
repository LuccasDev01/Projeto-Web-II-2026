import { AppDataSource } from "./data-source";
import CreateSituationsSeeds from "./seeds/CreateSituationsSeeds";
import CreateUsersSeeds from "./seeds/CreateUsersSeeds";
import CreateProductCategoriesSeeds from "./seeds/CreateProductCategoriesSeeds";
import CreateProductSituationsSeeds from "./seeds/CreateProductSituationsSeeds";
import CreateProductsSeeds from "./seeds/CreateProductsSeeds";

const runSeeds = async () => {

    console.log("Iniciando o processo de execução dos seeds...");

    await AppDataSource.initialize();

    console.log("Conexão com o banco de dados estabelecida com sucesso!");

    try {
        // A ordem importa por causa das chaves estrangeiras
        await CreateSituationsSeeds.run(AppDataSource);
        await CreateUsersSeeds.run(AppDataSource);
        await CreateProductCategoriesSeeds.run(AppDataSource);
        await CreateProductSituationsSeeds.run(AppDataSource);
        await CreateProductsSeeds.run(AppDataSource);

    } catch (error) {
        console.error("Erro ao executar os seeds:", error);

    } finally {
        await AppDataSource.destroy();
        console.log("Conexão com o banco de dados encerrada.");
    }
};

runSeeds();