# DevJobs — Mural de Vagas de TI

Plataforma web de vagas de tecnologia, desenvolvida como projeto acadêmico e de portfólio. O projeto reúne um front-end em React para listagem e busca de vagas e uma API em Node.js/Express com autenticação JWT, banco SQLite e consulta de CEP.

> **Status:** em desenvolvimento. O front-end e a API já existem; a integração HTTP entre os dois é o próximo passo. Hoje a Home usa dados locais de exemplo e o login do front-end é simulado, enquanto a API já possui login real com JWT.

## Tecnologias

**Front-end**
- React 19
- Vite
- React Router DOM

**Back-end**
- Node.js (ES modules)
- Express 5
- SQLite com better-sqlite3
- JSON Web Token (jsonwebtoken)
- bcryptjs para hash de senha
- CORS e dotenv

**Integração externa**
- ViaCEP, para consulta de CEP

## Funcionalidades

### Front-end
- Listagem de vagas de TI
- Busca de vagas
- Páginas de Home, Login e Dashboard
- Navegação com React Router

### API
- Listagem de vagas, com busca opcional por título ou empresa
- Detalhe de uma vaga
- Criação de vaga protegida por autenticação
- Exclusão de vaga apenas pela empresa dona da vaga
- Login de empresa com JWT (expiração de 8 horas) e senha com hash bcrypt
- Consulta de CEP pela API pública do ViaCEP
- Rota de saúde da API em `GET /api/health`
- Seed com empresa e vaga de demonstração

## Estrutura do projeto

```text
DevJobs/
├── api/
│   ├── src/
│   │   ├── database/     # conexão SQLite e seed
│   │   ├── middleware/   # autenticação JWT
│   │   ├── routes/       # vagas, autenticação e CEP
│   │   └── server.js
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── data/
│   │   └── pages/        # Home, Login e Dashboard
│   └── package.json
├── index.html            # versão estática inicial
├── css/
└── js/
```

## Como rodar

Pré-requisitos: Node.js e npm instalados.

### 1. API

```bash
cd api
npm install
cp .env.example .env
node src/database/seed.js
npm run dev
```

A API sobe por padrão em `http://localhost:3001`. As variáveis de ambiente são `PORT` e `JWT_SECRET`; defina um `JWT_SECRET` próprio no seu `.env` e nunca publique esse arquivo.

Para conferir se a API está no ar:

```text
GET http://localhost:3001/api/health
```

### 2. Front-end

Em outro terminal:

```bash
cd frontend
npm install
npm run dev
```

O Vite mostrará no terminal o endereço local do front-end.

## Usuário de demonstração da API

Depois de rodar o seed, a API cria uma empresa de demonstração:

```text
E-mail: contato@technova.com
Senha: 123456
```

É uma credencial apenas de demonstração acadêmica. Não use essa senha em nenhum ambiente real.

## Endpoints principais

| Método | Rota | Descrição | Autenticação |
|---|---|---|---|
| GET | `/api/health` | Verifica se a API está funcionando | Não |
| GET | `/api/vagas?busca=` | Lista vagas, com busca opcional | Não |
| GET | `/api/vagas/:id` | Detalha uma vaga | Não |
| POST | `/api/vagas` | Cria uma vaga | Sim, JWT |
| PUT | `/api/vagas/:id` | Atualiza uma vaga | — |
| DELETE | `/api/vagas/:id` | Exclui vaga da própria empresa | Sim, JWT |
| POST | `/api/auth/login` | Login da empresa, retorna JWT | Não |
| GET | `/api/cep/:cep` | Consulta um CEP no ViaCEP | Não |

## Próximos passos

- Integrar o front-end React com a API, removendo os dados mockados
- Proteger também a rota de atualização de vaga e validar a empresa dona
- Cadastro de empresa e de candidato
- Candidatura a vagas
- Testes automatizados da API e do front-end
- Deploy público do front-end e da API

## Autor

**Pedro Abilio Nascimento Monteiro** — estudante de Análise e Desenvolvimento de Sistemas na Uniube, Uberlândia/MG.

- GitHub: https://github.com/pedroab03
- LinkedIn: https://www.linkedin.com/in/pedroabilionm/
