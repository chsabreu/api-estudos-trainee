const app = express();
app.use(express.json()); // permite ler JSON no body das requisições

// ---------------------------

express().use(express.json())