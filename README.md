# Ges-Far — Sistema de Gestão de Clínica

![React](https://img.shields.io/badge/React-19-61dafb)
![Node.js](https://img.shields.io/badge/Node.js-Express-green)
![Vite](https://img.shields.io/badge/Vite-8-646cff)
![License](https://img.shields.io/badge/licença-MIT-green)

Sistema de gestão de clínica com controle de estoque de medicamentos, dispensação, pacientes e relatórios. Interface bilíngue (PT-BR / EN), temas claro e escuro, controle de acesso por perfil.

---

## Estrutura do Projeto

```
ges-far/
├── frontend/          # React + Vite (porta 5173)
├── backend/           # Node.js + Express (porta 3001)
└── package.json       # Scripts raiz para rodar ambos juntos
```

### Branches

| Branch     | Propósito |
|---|---|
| `main`     | Código estável do frontend + backend |
| `backend`  | Branch de trabalho do backend (Express + cache in-memory) |
| `database` | Branch reservada para integração com banco de dados real |

---

## Instalação e Uso

### Pré-requisitos

- Node.js 18 ou superior
- npm 9 ou superior

### Instalação

```bash
git clone https://github.com/alper-0/ges-far.git
cd ges-far

# Instalar dependências de ambos
npm run install:all
```

### Desenvolvimento (frontend + backend juntos)

```bash
npm run dev
```

Isso inicia o frontend em `http://localhost:5173` e o backend em `http://localhost:3001`.

### Separado

```bash
# Só o frontend (modo mock — sem backend necessário)
npm run dev:frontend

# Só o backend
npm run dev:backend
```

### Modo mock vs. backend real

O frontend pode rodar **sem nenhum servidor** usando dados simulados em memória (padrão):

```
# frontend/.env
VITE_USE_MOCK_API=true     # dados simulados (padrão)
VITE_USE_MOCK_API=false    # aponta para o Express em localhost:3001
```

---

## Credenciais de Acesso

| Perfil | E-mail | Senha |
|---|---|---|
| Admin | admin@clinic.com | 123456 |
| Médico | doctor@clinic.com | 123456 |
| Equipe | staff@clinic.com | 123456 |

> Todos os dados resetam quando o servidor (ou página, no modo mock) é reiniciado.

---

## Perfis de Acesso

| Módulo | Admin | Médico | Equipe |
|---|---|---|---|
| Pacientes | ✅ | ✅ | ❌ |
| Estoque | ✅ | ❌ | ✅ |
| Dispensação | ✅ | ✅ | ✅ |
| Relatório Diário | ✅ | ✅ | ✅ |
| Usuários | ✅ | ❌ | ❌ |
| Configurações | ✅ | ✅ | ✅ |

---

## Funcionalidades

### Estoque de Medicamentos

Tabela completa com 20 medicamentos registrados. Campos por produto:

| Campo | Descrição |
|---|---|
| Nome comercial | Ex.: NISULID, Cartigen HA |
| Nome do ativo/fármaco | Ex.: nimesulida, colágeno+MSM |
| Indicação | Finalidade clínica do medicamento |
| Dosagem | Ex.: 100mg, 300mg |
| Forma terapêutica | Comprimido, Cápsula, Gotas, Xarope, etc. |
| Quantidade por caixa | Unidades por embalagem |
| Lote | Número de rastreabilidade do lote |
| Validade | Formato MM/AAAA, com alertas de vencimento |
| Estoque | Unidades disponíveis + caixas informativas |
| Laboratório | Fabricante (ACHE, FQM, EMS, GROSS, etc.) |

**Filtros:** nome / ativo / laboratório / indicação / categoria / forma terapêutica / nível de estoque

**Alertas de validade:**
- Vencido → vermelho
- ≤ 30 dias → vermelho com aviso ⚠
- ≤ 90 dias → laranja
- \> 90 dias → cinza

**Ações por perfil:**
- Admin e Equipe: adicionar, editar medicamentos
- Admin: excluir medicamentos
- Modal de detalhes (somente leitura) disponível para todos

### Dispensação

- Seleção de paciente com busca por nome, condição ou médico
- Seleção de medicamento com busca por nome, ativo ou indicação
- **Indicação clínica exibida** ao selecionar o medicamento
- Controle de quantidade com validação de estoque
- Fila de dispensação com nota por item
- Submit registra estoque debitado + número de lote na ficha

### Relatório Diário

- Seletor de data com todos os dias com registros
- KPIs: total de dispensações, unidades, pacientes atendidos, equipe
- Tabela por colaborador com colunas: hora, paciente, medicamento, **lote**, quantidade, nota
- Impressão via `window.print()` com CSS dedicado

### Pacientes

- Cadastro completo: nome, nascimento, telefone, e-mail, condição, médico, notas
- Cálculo automático de idade
- Filtros por médico, condição, status
- CRUD com modais e confirmação de exclusão

### Usuários (Admin)

- Tabela com avatar, perfil e status
- Criação com seleção de perfil e validação de e-mail único
- Toggle ativo/inativo e exclusão (bloqueado para o próprio usuário)

### Configurações

- Edição de perfil e senha (com indicador de força)
- Seleção de tema: Claro / Escuro / Sistema
- Toggles de preferências de notificação

### Outros

- **Busca global (Ctrl+K):** produtos, pacientes e comandos de navegação
- **Notificações de estoque:** sino com alertas de estoque baixo e sem estoque
- **Bilíngue:** Português Brasileiro (padrão) e Inglês
- **Temas:** Claro e Escuro com variáveis CSS

---

## Backend

### Stack

- Node.js + Express
- JWT (jsonwebtoken + bcryptjs)
- Banco in-memory com Maps JavaScript (sem dependência de banco externo)
- CORS configurado para portas 5173 e 4173

### Rotas

```
POST   /api/auth/login
GET    /api/auth/me

GET    /api/inventory
GET    /api/inventory/filters
GET    /api/inventory/low-stock
GET    /api/inventory/:id
POST   /api/inventory
PUT    /api/inventory/:id
DELETE /api/inventory/:id
POST   /api/inventory/:id/dispense

GET    /api/patients
GET    /api/patients/:id
POST   /api/patients
PUT    /api/patients/:id
DELETE /api/patients/:id

POST   /api/dispensing/session

GET    /api/reports/daily
GET    /api/reports/daily/dates

GET    /api/users
POST   /api/users
PATCH  /api/users/:id/toggle
DELETE /api/users/:id

GET    /api/settings
PUT    /api/settings/profile
PUT    /api/settings/password
PUT    /api/settings/preferences

GET    /api/search

GET    /api/notifications/low-stock

GET    /api/health
```

### Variáveis de ambiente do backend

Copie `backend/.env.example` para `backend/.env` e ajuste:

```
PORT=3001
JWT_SECRET=troque-esta-chave
JWT_EXPIRES_IN=8h
NODE_ENV=development
```

---

## Estrutura de Pastas

```
frontend/
├── public/
│   ├── _redirects         # SPA fallback para Netlify
│   └── ...
├── src/
│   ├── api/
│   │   ├── client.js      # Fetch wrapper com JWT
│   │   ├── index.js       # Barrel: seleciona mock ou real via env var
│   │   └── real.js        # Chamadas reais ao Express
│   ├── mock/
│   │   ├── api.js         # Simulação completa das APIs
│   │   └── seeds/         # Dados iniciais (20 medicamentos, 10 pacientes, ...)
│   ├── components/
│   ├── context/           # Auth, Language, Theme, Toast
│   ├── layouts/           # AppLayout, Navbar, Sidebar
│   ├── pages/
│   │   ├── Inventory/
│   │   ├── Dispense/
│   │   ├── DailyReport/
│   │   ├── Patients/
│   │   ├── Users/
│   │   └── Settings/
│   └── styles/            # theme.css com variáveis CSS

backend/
├── server.js
└── src/
    ├── app.js
    ├── cache/
    │   ├── db.js          # Maps in-memory + helpers CRUD
    │   └── seeds.js       # Dados iniciais seeded na inicialização
    ├── controllers/
    ├── middleware/        # auth JWT, role guard, error handler
    └── routes/
```

---

## Medicamentos Registrados

| Nome | Fármaco | Laboratório |
|---|---|---|
| NISULID | nimesulida | ACHE |
| Cartigen HA | colágeno+MSM+ácido hialurônico | FQM |
| Vynaxa | rivaroxabana | EMS |
| Dolamin | cloridrato de lisina | FQM |
| PRODYGO | cetoprofeno | GROSS |
| + 15 outros | — | — |

---

## Tecnologias

| Camada | Tecnologia |
|---|---|
| Frontend | React 19, Vite 8, React Router 6 |
| Ícones | Lucide React |
| Animações | Framer Motion |
| Backend | Node.js, Express |
| Auth | JWT + bcryptjs |
| Database | In-memory (Maps) — substituível por qualquer ORM |

---

## Licença

MIT © 2024 Ges-Far
