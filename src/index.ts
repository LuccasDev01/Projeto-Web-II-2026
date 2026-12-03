// Importar biblioteca express
import express from "express";

//Importar variáveis de ambiente
import dotenv from "dotenv";

//importar a biblioteca para permitir conexões externas
import cors from "cors";

import { verifyToken } from "./middlewares/authMiddleware";

//Carregar as variáveis de ambiente do arquivo .env
dotenv.config();

// Importar a conexão com o banco de dados
import { AppDataSource } from "./data-source";

// Criar a Aplicação Express 
const app = express();

// Criar um middleware para receber os dados no corpo da requisição
app.use(express.json());

//Criar um middleware para receber os dados no corpo da requisição
app.use(cors());

//Incluir os controllers
import AuthController from "./controllers/AuthController";
import SituationsController from "./controllers/SituationsController";
import UsersController from "./controllers/UsersController";
import ProductCategoriesController from "./controllers/ProductCategoriesController";
import ProductSituationsController from "./controllers/ProductSituationsController";
import ProductsController from "./controllers/ProductsController";
import TestConnectionController from "./controllers/TestConnectionController";

//Criar as rotas

// Rotas públicas (não precisam de token)
app.use("/", TestConnectionController); // /test-connection
app.use("/", AuthController);           // /login, /register, /recover-password...

// Rotas protegidas: daqui pra baixo, toda requisição precisa do header
// "Authorization: Bearer <token>"
app.use("/", verifyToken, UsersController);              // /users
app.use("/", verifyToken, SituationsController);         // /situations
app.use("/", verifyToken, ProductCategoriesController);  // /product-categories
app.use("/", verifyToken, ProductSituationsController);  // /product-situations
app.use("/", verifyToken, ProductsController);           // /products

//Inicializar a conexão com o banco de dados
AppDataSource.initialize().then(() => {
    console.log("Conexão com o banco de dados estabelecida com sucesso!");

    //Iniciar o servidor só depois que o banco conectar
    app.listen(process.env.PORT, () => {
        console.log(`Servidor iniciado na porta ${process.env.PORT}:http://localhost:${process.env.PORT}`);
    });
}).catch((error) => {
    console.error("Erro ao conectar com o banco de dados: ", error);
});