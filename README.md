# Ges-Far — Sistema de Gestão Farmacêutica

![Version](https://img.shields.io/badge/versão-1.0.0-blue)
![React](https://img.shields.io/badge/React-19-61dafb)
![Vite](https://img.shields.io/badge/Vite-8-646cff)
![License](https://img.shields.io/badge/licença-MIT-green)

> Sistema de gestão farmacêutica moderno, responsivo e pronto para investidores.
> Frontend-only com dados simulados — sem backend necessário.

---

## 📋 Índice

- [Sobre o Projeto](#sobre-o-projeto)
- [Funcionalidades](#funcionalidades)
- [Tecnologias](#tecnologias)
- [Estrutura do Projeto](#estrutura-do-projeto)
- [Instalação e Uso](#instalação-e-uso)
- [Credenciais de Acesso](#credenciais-de-acesso)
- [Perfis de Acesso](#perfis-de-acesso)
- [Páginas e Módulos](#páginas-e-módulos)
- [Arquitetura de Dados](#arquitetura-de-dados)
- [Sistema de Temas](#sistema-de-temas)
- [Internacionalização](#internacionalização)
- [Componentes Reutilizáveis](#componentes-reutilizáveis)
- [Deploy](#deploy)
- [Roadmap](#roadmap)

---

## Sobre o Projeto

O **Ges-Far** é um sistema de gestão farmacêutica desenvolvido como demonstração frontend de alta qualidade para apresentação a investidores. O sistema simula um ambiente completo de gestão de farmácia clínica, incluindo controle de estoque, ponto de venda, gestão de pacientes, relatórios analíticos e administração de usuários.

### Características Principais

- ✅ 100% frontend — sem necessidade de backend ou banco de dados
- ✅ Dados simulados com comportamento assíncrono realista
- ✅ Suporte completo a tema claro e escuro
- ✅ Interface bilíngue: Português Brasileiro e Inglês
- ✅ Controle de acesso por perfil (Admin, Médico, Equipe)
- ✅ Design moderno estilo SaaS pronto para produção
- ✅ Palette de comandos global (Ctrl+K)
- ✅ Sistema de notificações de estoque baixo
- ✅ Animações e transições suaves entre páginas

---

## Funcionalidades

### Autenticação e Acesso
- Login simulado com validação de credenciais
- Três perfis de acesso com permissões distintas
- Rotas protegidas com redirecionamento automático
- Persistência de sessão durante a navegação

### Painel (Dashboard)
- Cards de KPIs em tempo real (receita, vendas, estoque, usuários)
- Gráfico de receita vs despesas (área com gradiente)
- Gráfico de estoque por categoria (barras horizontais)
- Tabela de vendas recentes com badges de método de pagamento
- Painel de alertas de estoque baixo com barra de progresso

### Estoque
- Tabela completa com 15 produtos e múltiplas dosagens
- Filtros por nome, categoria, dosagem e nível de estoque
- Ordenação clicável por qualquer coluna
- Badges de status (Em Estoque, Estoque Baixo, Sem Estoque)
- Badges de validade com alertas para produtos próximos ao vencimento
- Banner de alerta para produtos abaixo do estoque mínimo
- Cálculo automático do valor total em estoque

### Vendas / PDV
- Grade de produtos filtráveis por nome, categoria e dosagem
- Carrinho interativo com controle de quantidade
- Seleção de forma de pagamento (Cartão, Dinheiro, PIX)
- Processamento de venda com toast de confirmação
- Histórico completo de transações com badges

### Relatório Diário
- Seletor de data com todas as datas disponíveis
- KPIs do dia: receita, unidades vendidas, transações, top vendedor
- Gráfico de vendas por colaborador com barras coloridas
- Detalhamento por forma de pagamento com porcentagem
- Ranking de produtos mais vendidos com barras de progresso
- Tabela completa de todas as transações do dia
- EmptyState para dias sem movimentação

### Relatórios e Análises
- Receita ao longo do tempo (gráfico de área)
- Receita por forma de pagamento (pizza)
- Receita por categoria (barras horizontais coloridas)
- Top produtos mais vendidos com ranking e barras
- Volume de vendas por data (barras alternadas)
- Botão de exportação CSV

### Pacientes
- Cadastro completo com nome, data de nascimento, telefone, e-mail
- Cálculo automático de idade a partir da data de nascimento
- Vinculação com médico responsável e condição clínica
- Filtros por médico, condição e status
- Modal de adição e edição com autocomplete de condições
- Toggle de ativo/inativo com confirmação
- Exclusão com modal de confirmação
- EmptyState para resultados vazios

### Gestão de Usuários (Admin)
- Tabela de todos os usuários com avatar, role e status
- Filtros por perfil, status e busca por nome/e-mail
- Toggle de ativo/inativo (exceto o próprio usuário)
- Exclusão com confirmação (exceto o próprio usuário)
- Modal de criação com seleção de perfil e validação
- Badge "Você" no usuário logado

### Configurações
- Edição de perfil (nome e e-mail)
- Alteração de senha com indicador de força
- Seleção de tema (Claro / Escuro / Sistema)
- Preferências de notificação com toggles
- Zona de perigo para reset de dados

### Busca Global (Ctrl+K)
- Busca em tempo real em produtos, pacientes e vendas
- Resultados agrupados por categoria com ícones
- Navegação por teclado (↑↓ Enter ESC)
- Atalho de teclado Ctrl+K de qualquer página
- Comandos de navegação, toggle de tema e logout

### Notificações de Estoque
- Ícone de sino no navbar com contador de alertas não lidos
- Painel dropdown com lista de produtos em estoque baixo
- Distinção visual entre estoque baixo (laranja) e sem estoque (vermelho)
- Marcar notificações individualmente ou todas como lidas
- Atualização automática ao navegar entre páginas

---

## Tecnologias

| Tecnologia | Versão | Uso |
|---|---|---|
| React | 19 | Framework principal |
| Vite | 8 | Build tool e dev server |
| React Router DOM | 6 | Roteamento SPA |
| Recharts | Latest | Gráficos e visualizações |
| Framer Motion | Latest | Animações de página |
| Lucide React | Latest | Ícones |

---

## Estrutura do Projeto
```
src/
├── components/
│   ├── ui/                    # Componentes primitivos de UI
│   │   ├── Badge.jsx          # Badges coloridos por variante
│   │   ├── Button.jsx         # Botão com hover e variantes
│   │   ├── Modal.jsx          # Modal com backdrop e ESC
│   │   └── Skeleton.jsx       # Loading skeletons com shimmer
│   ├── forms/                 # Componentes de formulário
│   │   ├── FormField.jsx      # Label + input + erro
│   │   ├── SearchInput.jsx    # Input com ícone de busca
│   │   └── SelectFilter.jsx   # Select estilizado
│   ├── layout/                # Componentes de layout
│   │   ├── PageHeader.jsx     # Cabeçalho de página com ações
│   │   ├── PageWrapper.jsx    # Wrapper com animação de entrada
│   │   └── StatCard.jsx       # Card de KPI com hover
│   ├── feedback/              # Componentes de feedback
│   │   ├── DemoBanner.jsx     # Banner de modo demo
│   │   └── EmptyState.jsx     # Estado vazio com ilustração
│   ├── CommandPalette.jsx     # Busca global com Ctrl+K
│   └── LanguageToggle.jsx     # Alternador PT/EN
│
├── context/
│   ├── AuthContext.jsx        # Autenticação e perfis
│   ├── LanguageContext.jsx    # Traduções PT/EN
│   ├── ThemeContext.jsx       # Tema claro/escuro
│   └── ToastContext.jsx       # Sistema de notificações toast
│
├── hooks/
│   ├── useApi.js              # Hook para chamadas de API
│   ├── useDebounce.js         # Debounce para buscas
│   └── useLocalStorage.js     # Persistência local
│
├── layouts/
│   ├── AppLayout.jsx          # Layout principal com sidebar
│   ├── Navbar.jsx             # Barra superior com notificações
│   ├── Sidebar.jsx            # Menu lateral colapsável
│   └── navConfig.js           # Configuração de navegação
│
├── mock/
│   ├── api.js                 # Camada de API simulada
│   ├── db.js                  # Re-exportação dos seeds
│   └── seeds/
│       ├── inventory.js       # 15 produtos com dosagens
│       ├── patients.js        # 10 pacientes de exemplo
│       ├── sales.js           # 10 transações de exemplo
│       └── users.js           # 4 usuários de exemplo
│
├── pages/
│   ├── Dashboard/             # Painel principal
│   ├── DailyReport/           # Relatório diário
│   ├── Inventory/             # Gestão de estoque
│   ├── Login/                 # Página de login
│   ├── NotFound/              # Página 404
│   ├── Patients/              # Gestão de pacientes
│   ├── Reports/               # Relatórios e análises
│   ├── Sales/                 # PDV e histórico
│   ├── Settings/              # Configurações
│   └── Users/                 # Gestão de usuários
│
├── routes/
│   ├── AppRoutes.jsx          # Definição de todas as rotas
│   └── ProtectedRoute.jsx     # Guarda de rota por perfil
│
├── styles/
│   ├── global.css             # Reset e estilos globais
│   ├── inputStyle.js          # Estilo padrão de inputs
│   └── theme.css              # Variáveis CSS de tema
│
├── utils/
│   ├── exportCSV.js           # Exportação de dados CSV
│   ├── formatCurrency.js      # Formatação de moeda
│   └── formatDate.js          # Formatação de data BR
│
├── App.jsx                    # Componente raiz
└── main.jsx                   # Ponto de entrada
```

---

## Instalação e Uso

### Pré-requisitos
- Node.js 18 ou superior
- npm 9 ou superior

### Instalação
```bash
# Clonar o repositório
git clone https://github.com/seu-usuario/ges-far.git

# Entrar na pasta
cd ges-far

# Instalar dependências
npm install

# Iniciar servidor de desenvolvimento
npm run dev
```

Acesse `http://localhost:5173` no navegador.

### Build de Produção
```bash
# Gerar build
npm run build

# Testar build localmente
npm run preview
```

---

## Credenciais de Acesso

| Perfil | E-mail | Senha |
|---|---|---|
| Admin | admin@clinic.com | 123456 |
| Médico | doctor@clinic.com | 123456 |
| Equipe | staff@clinic.com | 123456 |

> **Nota:** Todos os dados são resetados ao atualizar a página.

---

## Perfis de Acesso

| Módulo | Admin | Médico | Equipe |
|---|---|---|---|
| Painel | ✅ | ✅ | ✅ |
| Pacientes | ✅ | ✅ | ❌ |
| Estoque | ✅ | ❌ | ✅ |
| Vendas / PDV | ✅ | ❌ | ✅ |
| Relatório Diário | ✅ | ✅ | ✅ |
| Relatórios | ✅ | ✅ | ❌ |
| Usuários | ✅ | ❌ | ❌ |
| Configurações | ✅ | ✅ | ✅ |

---

## Páginas e Módulos

### `/dashboard`
Visão geral do sistema com KPIs, gráficos de receita e estoque,
vendas recentes e alertas de estoque baixo em tempo real.

### `/patients`
Gestão completa de fichas de pacientes com CRUD, cálculo de idade,
vinculação com médico e filtros avançados.

### `/inventory`
Controle de estoque com filtros por nome, categoria, dosagem e
nível de estoque. Ordenação por qualquer coluna. Alertas de vencimento.

### `/sales`
Ponto de venda com grade de produtos, carrinho interativo, seleção
de forma de pagamento e histórico de transações.

### `/daily-report`
Relatório diário por data com breakdown por colaborador, forma de
pagamento, produtos vendidos e tabela completa de transações.

### `/reports`
Análises avançadas com gráficos de receita ao longo do tempo,
por categoria, forma de pagamento e top produtos.

### `/users`
Administração de usuários com criação, ativação/desativação e
exclusão. Exclusivo para perfil Admin.

### `/settings`
Configurações de perfil, senha, aparência e preferências de
notificação.

---

## Arquitetura de Dados

### Camada Fake API (`src/mock/api.js`)

Todas as chamadas simulam comportamento assíncrono com delay
configurável. Os dados vivem em variáveis mutáveis de runtime
que resetam ao recarregar a página.
```js
// Exemplo de chamada
const produtos = await inventoryApi.getAll()
const resultado = await salesApi.addSale(cart, method, user)
const relatorio = await dailyReportApi.getReport('2024-06-05')
```

### APIs Disponíveis

| API | Métodos |
|---|---|
| `authApi` | `login` |
| `inventoryApi` | `getAll`, `getById`, `getLowStock`, `getCategories`, `getDosages`, `filter` |
| `salesApi` | `getAll`, `getRecent`, `getTotal`, `addSale` |
| `usersApi` | `getAll`, `addUser`, `toggleActive`, `deleteUser` |
| `patientsApi` | `getAll`, `getById`, `add`, `update`, `toggleActive`, `delete`, `search` |
| `dashboardApi` | `getStats` |
| `reportsApi` | `getSummary`, `getRevenueByDate`, `getRevenueByMethod`, `getTopProducts`, `getRevenueByCategory` |
| `dailyReportApi` | `getReport`, `getAvailableDates` |
| `settingsApi` | `getPreferences`, `updatePreferences`, `updateProfile`, `changePassword` |
| `searchApi` | `search` |
| `notificationsApi` | `getLowStock` |

---

## Sistema de Temas

O sistema de temas usa variáveis CSS centralizadas em
`src/styles/theme.css`. Para alterar as cores do sistema,
basta editar as variáveis no arquivo.
```css
:root {
  --color-primary:   #2563eb;   /* Cor principal */
  --color-accent:    #7c3aed;   /* Cor de destaque */
  --color-success:   #16a34a;   /* Verde */
  --color-warning:   #d97706;   /* Amarelo */
  --color-danger:    #dc2626;   /* Vermelho */
  --color-bg:        #f0f4f8;   /* Fundo */
  --color-surface:   #ffffff;   /* Superfície */
  --color-text:      #0f172a;   /* Texto */
}
```

---

## Internacionalização

O sistema suporta Português Brasileiro e Inglês. Todas as
strings de UI vivem em `src/context/LanguageContext.jsx`.
```jsx
const { t } = useLanguage()

// Uso
{t.dashboardTitle}
{t.addProduct}
```

Para adicionar um novo idioma, adicione um novo objeto de
traduções no `LanguageContext.jsx` e atualize o `LanguageProvider`.

---

## Componentes Reutilizáveis

### `<Badge label="Texto" variant="success" />`
Variantes: `success`, `warning`, `danger`, `primary`, `muted`

### `<Button variant="primary" icon={Plus} onClick={fn}>Texto</Button>`
Variantes: `primary`, `secondary`, `danger`, `ghost`
Tamanhos: `sm`, `md`

### `<Modal open={bool} onClose={fn} title="Título">...</Modal>`
Fecha com ESC ou clique fora. Largura configurável.

### `<StatCard title="" value="" subtitle="" icon={Icon} color="" trend={12} />`
Card de KPI com hover effect e indicador de tendência opcional.

### `<EmptyState type="patients" title="" subtitle="" action={<Button />} />`
Tipos: `inventory`, `patients`, `sales`, `reports`, `search`, `generic`

### `<PageWrapper>...</PageWrapper>`
Anima a entrada da página com fade + slide.

---

## Deploy

### Vercel (Recomendado)
```bash
npm install -g vercel
vercel
```

### Netlify (Drag & Drop)

1. Execute `npm run build`
2. Arraste a pasta `dist/` para [app.netlify.com/drop](https://app.netlify.com/drop)

### Configuração de Roteamento SPA

- **Netlify:** arquivo `public/_redirects` com `/* /index.html 200`
- **Vercel:** arquivo `vercel.json` com rewrites configurados

---

## Roadmap

### Próximas Funcionalidades
- [ ] Backend real com Supabase ou Firebase
- [ ] Gestão de fornecedores
- [ ] Sistema de pedidos de reposição
- [ ] Módulo de prescrições médicas
- [ ] Agendamento de consultas
- [ ] Notificações push em tempo real
- [ ] Relatórios em PDF
- [ ] Modo offline com PWA
- [ ] Integração com sistemas de saúde (TISS/TUSS)
- [ ] Responsividade mobile completa

### Melhorias Técnicas
- [ ] Testes unitários com Vitest
- [ ] Testes E2E com Playwright
- [ ] Storybook para componentes
- [ ] CI/CD com GitHub Actions
- [ ] Monitoramento com Sentry

---

## Licença

MIT © 2024 Ges-Far

TESTING_SHEET.md
markdown# Ges-Far — Planilha de Testes

> Versão: 1.0.0
> Ambiente: Produção / Local
> Testado em: _______________
> Testado por: _______________

---

## Legenda

| Símbolo | Significado |
|---|---|
| ✅ | Aprovado |
| ❌ | Reprovado |
| ⚠️ | Aprovado com ressalvas |
| ⬜ | Não testado |

---

## 1. AUTENTICAÇÃO

### 1.1 Login

| # | Teste | Resultado | Observação |
|---|---|---|---|
| 1.1.1 | Página de login carrega corretamente | ⬜ | |
| 1.1.2 | Logo e nome "Ges-Far" visíveis | ⬜ | |
| 1.1.3 | Toggle de tema (claro/escuro) funciona na tela de login | ⬜ | |
| 1.1.4 | Toggle de idioma (PT/EN) funciona na tela de login | ⬜ | |
| 1.1.5 | Campo de e-mail aceita apenas formato válido | ⬜ | |
| 1.1.6 | Botão de mostrar/ocultar senha funciona | ⬜ | |
| 1.1.7 | Credenciais inválidas exibem mensagem de erro | ⬜ | |
| 1.1.8 | Login com Admin (admin@clinic.com / 123456) funciona | ⬜ | |
| 1.1.9 | Login com Médico (doctor@clinic.com / 123456) funciona | ⬜ | |
| 1.1.10 | Login com Equipe (staff@clinic.com / 123456) funciona | ⬜ | |
| 1.1.11 | Botões de acesso rápido (Admin / Doctor / Staff) funcionam | ⬜ | |
| 1.1.12 | Após login bem-sucedido redireciona para /dashboard | ⬜ | |
| 1.1.13 | Usuário já logado não pode acessar /login (redireciona) | ⬜ | |

### 1.2 Logout

| # | Teste | Resultado | Observação |
|---|---|---|---|
| 1.2.1 | Botão de logout na sidebar funciona | ⬜ | |
| 1.2.2 | Após logout redireciona para /login | ⬜ | |
| 1.2.3 | Sessão é limpa após logout (não volta com voltar do browser) | ⬜ | |

---

## 2. LAYOUT E NAVEGAÇÃO

### 2.1 Sidebar

| # | Teste | Resultado | Observação |
|---|---|---|---|
| 2.1.1 | Sidebar carrega com logo Ges-Far | ⬜ | |
| 2.1.2 | Sidebar colapsa ao clicar no botão de menu | ⬜ | |
| 2.1.3 | Sidebar expande ao clicar novamente | ⬜ | |
| 2.1.4 | Animação de colapso é suave | ⬜ | |
| 2.1.5 | Item ativo tem destaque visual (fundo azul + barra branca) | ⬜ | |
| 2.1.6 | Hover nos itens tem efeito visual | ⬜ | |
| 2.1.7 | Tooltip aparece ao passar o mouse no modo colapsado | ⬜ | |
| 2.1.8 | Nome e perfil do usuário aparecem no rodapé da sidebar | ⬜ | |
| 2.1.9 | Botão de logout fica vermelho no hover | ⬜ | |
| 2.1.10 | Admin vê todos os 8 itens de menu | ⬜ | |
| 2.1.11 | Médico não vê Estoque, Vendas, Usuários | ⬜ | |
| 2.1.12 | Equipe não vê Pacientes, Relatórios, Usuários | ⬜ | |

### 2.2 Navbar

| # | Teste | Resultado | Observação |
|---|---|---|---|
| 2.2.1 | Breadcrumb atualiza ao navegar (ex: Ges-Far › Estoque) | ⬜ | |
| 2.2.2 | Botão de busca (Ctrl K) abre a palette | ⬜ | |
| 2.2.3 | Toggle de tema funciona | ⬜ | |
| 2.2.4 | Toggle de idioma funciona | ⬜ | |
| 2.2.5 | Badge com contador de notificações aparece no sino | ⬜ | |
| 2.2.6 | Nome e perfil do usuário aparecem no canto direito | ⬜ | |

### 2.3 Roteamento

| # | Teste | Resultado | Observação |
|---|---|---|---|
| 2.3.1 | Acessar rota inexistente mostra página 404 | ⬜ | |
| 2.3.2 | Botão "Voltar ao Painel" na 404 funciona | ⬜ | |
| 2.3.3 | Atualizar página em /dashboard não dá erro 404 | ⬜ | |
| 2.3.4 | Atualizar página em /inventory não dá erro 404 | ⬜ | |
| 2.3.5 | Médico tentando acessar /users é redirecionado | ⬜ | |
| 2.3.6 | Equipe tentando acessar /patients é redirecionada | ⬜ | |
| 2.3.7 | Transições de página são suaves (fade + slide) | ⬜ | |

### 2.4 Tema

| # | Teste | Resultado | Observação |
|---|---|---|---|
| 2.4.1 | Tema claro carrega por padrão | ⬜ | |
| 2.4.2 | Tema escuro aplica em todas as superfícies | ⬜ | |
| 2.4.3 | Sidebar mantém aparência correta em modo escuro | ⬜ | |
| 2.4.4 | Gráficos são legíveis em modo escuro | ⬜ | |
| 2.4.5 | Modais são legíveis em modo escuro | ⬜ | |
| 2.4.6 | Toasts são legíveis em modo escuro | ⬜ | |

### 2.5 Idioma

| # | Teste | Resultado | Observação |
|---|---|---|---|
| 2.5.1 | App carrega em Português por padrão | ⬜ | |
| 2.5.2 | Alternar para Inglês muda toda a UI | ⬜ | |
| 2.5.3 | Alternar de volta para Português funciona | ⬜ | |
| 2.5.4 | Itens da sidebar traduzem corretamente | ⬜ | |
| 2.5.5 | Cabeçalhos de tabelas traduzem corretamente | ⬜ | |
| 2.5.6 | Botões e labels traduzem corretamente | ⬜ | |
| 2.5.7 | Mensagens de erro traduzem corretamente | ⬜ | |

---

## 3. BANNER DEMO E PALETTE DE COMANDOS

### 3.1 Banner Demo

| # | Teste | Resultado | Observação |
|---|---|---|---|
| 3.1.1 | Banner aparece no topo com gradiente azul/roxo | ⬜ | |
| 3.1.2 | Banner mostra credenciais de acesso | ⬜ | |
| 3.1.3 | Botão X fecha o banner | ⬜ | |

### 3.2 Command Palette (Ctrl+K)

| # | Teste | Resultado | Observação |
|---|---|---|---|
| 3.2.1 | Ctrl+K abre a palette de qualquer página | ⬜ | |
| 3.2.2 | Clique no botão "Buscar" na navbar abre a palette | ⬜ | |
| 3.2.3 | ESC fecha a palette | ⬜ | |
| 3.2.4 | Clique fora fecha a palette | ⬜ | |
| 3.2.5 | Comandos de navegação aparecem sem texto | ⬜ | |
| 3.2.6 | Digitar filtra os comandos em tempo real | ⬜ | |
| 3.2.7 | Buscar produto mostra resultados agrupados em "Produtos" | ⬜ | |
| 3.2.8 | Buscar paciente mostra resultados agrupados em "Pacientes" | ⬜ | |
| 3.2.9 | Buscar operador mostra resultados agrupados em "Vendas" | ⬜ | |
| 3.2.10 | Teclas ↑↓ navegam entre itens | ⬜ | |
| 3.2.11 | Enter executa o item selecionado | ⬜ | |
| 3.2.12 | Navegar para página funciona ao selecionar comando | ⬜ | |
| 3.2.13 | "Alternar Tema" muda o tema ao ser selecionado | ⬜ | |
| 3.2.14 | "Sair" faz logout ao ser selecionado | ⬜ | |
| 3.2.15 | Médico não vê comandos de Estoque e Vendas | ⬜ | |
| 3.2.16 | Nenhum resultado exibe mensagem adequada | ⬜ | |

---

## 4. NOTIFICAÇÕES DE ESTOQUE

| # | Teste | Resultado | Observação |
|---|---|---|---|
| 4.1 | Sino no navbar mostra badge vermelho com número | ⬜ | |
| 4.2 | Clicar no sino abre painel dropdown | ⬜ | |
| 4.3 | Painel mostra lista de produtos com estoque baixo | ⬜ | |
| 4.4 | Produtos sem estoque têm ícone vermelho (X) | ⬜ | |
| 4.5 | Produtos com estoque baixo têm ícone laranja (triângulo) | ⬜ | |
| 4.6 | Notificações não lidas têm ponto colorido | ⬜ | |
| 4.7 | Clicar em uma notificação a marca como lida | ⬜ | |
| 4.8 | "Marcar todas" remove todos os pontos | ⬜ | |
| 4.9 | Contador no sino diminui ao marcar como lidas | ⬜ | |
| 4.10 | Clicar fora do painel fecha o dropdown | ⬜ | |
| 4.11 | Rodapé mostra total de alertas | ⬜ | |

---

## 5. PAINEL (DASHBOARD)

| # | Teste | Resultado | Observação |
|---|---|---|---|
| 5.1 | Skeleton de loading aparece antes dos dados | ⬜ | |
| 5.2 | Shimmer animation nos skeletons funciona | ⬜ | |
| 5.3 | 4 cards de KPI carregam com dados corretos | ⬜ | |
| 5.4 | Hover nos cards de KPI tem efeito visual | ⬜ | |
| 5.5 | Gráfico de Receita vs Despesas renderiza | ⬜ | |
| 5.6 | Tooltip do gráfico funciona ao passar o mouse | ⬜ | |
| 5.7 | Gráfico de Estoque por Categoria renderiza | ⬜ | |
| 5.8 | Tabela de Vendas Recentes mostra 6 registros | ⬜ | |
| 5.9 | Badges de método de pagamento têm cores corretas | ⬜ | |
| 5.10 | Painel de Alertas mostra produtos com estoque baixo | ⬜ | |
| 5.11 | Barras de progresso nos alertas têm cores corretas | ⬜ | |
| 5.12 | Badge de contagem de alertas aparece no painel | ⬜ | |

---

## 6. ESTOQUE

| # | Teste | Resultado | Observação |
|---|---|---|---|
| 6.1 | Tabela carrega com 15 produtos | ⬜ | |
| 6.2 | Banner de alerta aparece (há produtos com estoque baixo) | ⬜ | |
| 6.3 | "Ver todos" no banner aplica filtro de estoque baixo | ⬜ | |
| 6.4 | Busca por nome filtra em tempo real | ⬜ | |
| 6.5 | Busca por fornecedor filtra em tempo real | ⬜ | |
| 6.6 | Filtro de categoria funciona | ⬜ | |
| 6.7 | Filtro de dosagem (mg) funciona | ⬜ | |
| 6.8 | Filtro de nível de estoque funciona | ⬜ | |
| 6.9 | Combinação de múltiplos filtros funciona | ⬜ | |
| 6.10 | "Limpar filtros" remove todos os filtros | ⬜ | |
| 6.11 | Contador "X de Y resultados" atualiza corretamente | ⬜ | |
| 6.12 | Clicar em coluna ordena ascendente | ⬜ | |
| 6.13 | Clicar novamente na coluna ordena descendente | ⬜ | |
| 6.14 | Badge de dosagem aparece em todas as linhas | ⬜ | |
| 6.15 | Badge "Em Estoque" aparece em verde | ⬜ | |
| 6.16 | Badge "Estoque Baixo" aparece em laranja | ⬜ | |
| 6.17 | Badge "Sem Estoque" aparece em vermelho | ⬜ | |
| 6.18 | Estoque abaixo do mínimo aparece em vermelho na coluna | ⬜ | |
| 6.19 | Badge de validade vencida aparece em vermelho | ⬜ | |
| 6.20 | Badge de validade próxima (< 90 dias) aparece em laranja | ⬜ | |
| 6.21 | Rodapé mostra valor total em estoque calculado | ⬜ | |
| 6.22 | EmptyState aparece quando filtros não retornam resultados | ⬜ | |
| 6.23 | Hover nas linhas da tabela tem efeito visual | ⬜ | |

---

## 7. VENDAS / PDV

| # | Teste | Resultado | Observação |
|---|---|---|---|
| 7.1 | Grade de produtos carrega apenas itens em estoque | ⬜ | |
| 7.2 | Filtro de busca na grade funciona | ⬜ | |
| 7.3 | Filtro de categoria na grade funciona | ⬜ | |
| 7.4 | Filtro de dosagem na grade funciona | ⬜ | |
| 7.5 | Clicar em produto adiciona ao carrinho | ⬜ | |
| 7.6 | Badge com quantidade aparece no card do produto | ⬜ | |
| 7.7 | Borda do card fica azul quando produto está no carrinho | ⬜ | |
| 7.8 | Clicar no mesmo produto aumenta a quantidade | ⬜ | |
| 7.9 | Botão + no carrinho aumenta quantidade | ⬜ | |
| 7.10 | Botão - no carrinho diminui quantidade | ⬜ | |
| 7.11 | Botão + é desabilitado quando quantidade = estoque | ⬜ | |
| 7.12 | Botão de lixeira remove item do carrinho | ⬜ | |
| 7.13 | "Limpar" remove todos os itens do carrinho | ⬜ | |
| 7.14 | Total do carrinho atualiza em tempo real | ⬜ | |
| 7.15 | Seleção de Cartão funciona | ⬜ | |
| 7.16 | Seleção de Dinheiro funciona | ⬜ | |
| 7.17 | Seleção de PIX funciona | ⬜ | |
| 7.18 | Botão de confirmar mostra valor total | ⬜ | |
| 7.19 | Confirmar venda com carrinho vazio não funciona | ⬜ | |
| 7.20 | Confirmar venda exibe toast de sucesso | ⬜ | |
| 7.21 | Carrinho é limpo após confirmação | ⬜ | |
| 7.22 | Nova venda aparece no topo do histórico | ⬜ | |
| 7.23 | Histórico de transações carrega com dados de exemplo | ⬜ | |
| 7.24 | Badge de método no histórico tem cor correta | ⬜ | |
| 7.25 | Carrinho sticky fica visível ao rolar a página | ⬜ | |

---

## 8. RELATÓRIO DIÁRIO

| # | Teste | Resultado | Observação |
|---|---|---|---|
| 8.1 | Página carrega com data mais recente selecionada | ⬜ | |
| 8.2 | Dropdown de datas mostra todas as datas com vendas | ⬜ | |
| 8.3 | Selecionar data diferente recarrega o relatório | ⬜ | |
| 8.4 | Banner mostra data formatada (DD/MM/AAAA) e total de transações | ⬜ | |
| 8.5 | 4 cards de KPI (receita, unidades, transações, top vendedor) | ⬜ | |
| 8.6 | Gráfico de vendas por colaborador renderiza | ⬜ | |
| 8.7 | Linhas de detalhe por colaborador aparecem abaixo do gráfico | ⬜ | |
| 8.8 | Seção de formas de pagamento mostra barras de progresso | ⬜ | |
| 8.9 | Porcentagem por método é calculada corretamente | ⬜ | |
| 8.10 | Box de receita total do dia aparece | ⬜ | |
| 8.11 | Ranking de produtos com barras de progresso aparece | ⬜ | |
| 8.12 | Tabela completa de transações do dia aparece | ⬜ | |
| 8.13 | EmptyState aparece para data sem vendas | ⬜ | |
| 8.14 | Após processar venda no PDV, data de hoje aparece no seletor | ⬜ | |

---

## 9. RELATÓRIOS E ANÁLISES

| # | Teste | Resultado | Observação |
|---|---|---|---|
| 9.1 | Página carrega com todos os gráficos | ⬜ | |
| 9.2 | 5 cards de KPI carregam corretamente | ⬜ | |
| 9.3 | Gráfico de Receita ao Longo do Tempo renderiza | ⬜ | |
| 9.4 | Gráfico de Receita por Método de Pagamento (pizza) renderiza | ⬜ | |
| 9.5 | Legenda do gráfico de pizza aparece abaixo | ⬜ | |
| 9.6 | Gráfico de Receita por Categoria renderiza | ⬜ | |
| 9.7 | Top Produtos aparece com barras de progresso e ranking | ⬜ | |
| 9.8 | Gráfico de Volume de Vendas por Data renderiza | ⬜ | |
| 9.9 | Tooltips em todos os gráficos funcionam | ⬜ | |
| 9.10 | Dados refletem vendas feitas na sessão atual | ⬜ | |

---

## 10. PACIENTES

| # | Teste | Resultado | Observação |
|---|---|---|---|
| 10.1 | Tabela carrega com 10 pacientes de exemplo | ⬜ | |
| 10.2 | 4 cards de KPI aparecem corretamente | ⬜ | |
| 10.3 | Busca por nome funciona | ⬜ | |
| 10.4 | Busca por condição funciona | ⬜ | |
| 10.5 | Busca por médico funciona | ⬜ | |
| 10.6 | Filtro por médico funciona | ⬜ | |
| 10.7 | Filtro por condição funciona | ⬜ | |
| 10.8 | Filtro por status (ativo/inativo) funciona | ⬜ | |
| 10.9 | "Limpar filtros" funciona | ⬜ | |
| 10.10 | Avatar colorido aparece para cada paciente | ⬜ | |
| 10.11 | Idade é calculada corretamente a partir da data de nascimento | ⬜ | |
| 10.12 | Telefone aparece com ícone | ⬜ | |
| 10.13 | Condição aparece como badge azul | ⬜ | |
| 10.14 | Médico aparece com ícone de estetoscópio | ⬜ | |
| 10.15 | Última consulta é formatada como DD/MM/AAAA | ⬜ | |
| 10.16 | Pacientes inativos são exibidos com opacidade reduzida | ⬜ | |
| 10.17 | Botão de editar fica azul no hover | ⬜ | |
| 10.18 | Clicar em editar abre modal com dados preenchidos | ⬜ | |
| 10.19 | Editar e salvar atualiza o registro na tabela | ⬜ | |
| 10.20 | Toast de sucesso aparece após edição | ⬜ | |
| 10.21 | Toggle ativa/desativa paciente com toast | ⬜ | |
| 10.22 | Botão de excluir abre modal de confirmação | ⬜ | |
| 10.23 | Modal de confirmação mostra card com dados do paciente | ⬜ | |
| 10.24 | Confirmar exclusão remove o paciente da tabela | ⬜ | |
| 10.25 | Toast de sucesso aparece após exclusão | ⬜ | |
| 10.26 | "Adicionar Paciente" abre modal vazio | ⬜ | |
| 10.27 | Validação de campos obrigatórios funciona | ⬜ | |
| 10.28 | Seletor de médico é preenchido com médicos do sistema | ⬜ | |
| 10.29 | Campo de condição tem autocomplete com condições existentes | ⬜ | |
| 10.30 | Preview de idade aparece ao digitar data de nascimento | ⬜ | |
| 10.31 | Novo paciente aparece na tabela após criação | ⬜ | |
| 10.32 | EmptyState aparece com ação quando filtros não retornam nada | ⬜ | |
| 10.33 | Rodapé mostra contagem e média de idade | ⬜ | |
| 10.34 | Staff não consegue acessar a página de pacientes | ⬜ | |

---

## 11. GESTÃO DE USUÁRIOS

| # | Teste | Resultado | Observação |
|---|---|---|---|
| 11.1 | Página acessível apenas para Admin | ⬜ | |
| 11.2 | Médico é redirecionado ao tentar acessar /users | ⬜ | |
| 11.3 | Tabela carrega com 4 usuários | ⬜ | |
| 11.4 | 5 cards de KPI aparecem corretamente | ⬜ | |
| 11.5 | Busca por nome funciona | ⬜ | |
| 11.6 | Busca por e-mail funciona | ⬜ | |
| 11.7 | Filtro por perfil funciona | ⬜ | |
| 11.8 | Filtro por status funciona | ⬜ | |
| 11.9 | Badge "Você" aparece no usuário logado | ⬜ | |
| 11.10 | Toggle desabilitado para o próprio usuário | ⬜ | |
| 11.11 | Botão de excluir desabilitado para o próprio usuário | ⬜ | |
| 11.12 | Toggle ativa/desativa usuário com toast | ⬜ | |
| 11.13 | Usuário inativo fica com opacidade reduzida | ⬜ | |
| 11.14 | Confirmar exclusão remove o usuário | ⬜ | |
| 11.15 | Toast de sucesso após exclusão | ⬜ | |
| 11.16 | Modal de adicionar usuário abre corretamente | ⬜ | |
| 11.17 | Validação de campos obrigatórios funciona | ⬜ | |
| 11.18 | Validação de formato de e-mail funciona | ⬜ | |
| 11.19 | Tentar adicionar e-mail duplicado mostra erro | ⬜ | |
| 11.20 | Descrição do perfil atualiza ao mudar o select | ⬜ | |
| 11.21 | Novo usuário aparece na tabela após criação | ⬜ | |
| 11.22 | Toast de sucesso após criação | ⬜ | |
| 11.23 | Rodapé mostra senha padrão | ⬜ | |

---

## 12. CONFIGURAÇÕES

| # | Teste | Resultado | Observação |
|---|---|---|---|
| 12.1 | Card de visão geral mostra nome, e-mail e perfil | ⬜ | |
| 12.2 | Ícone de perfil corresponde ao role (escudo, estetoscópio, etc) | ⬜ | |
| 12.3 | Editar nome e salvar mostra toast de sucesso | ⬜ | |
| 12.4 | Campo de senha atual com toggle mostrar/ocultar | ⬜ | |
| 12.5 | Campo de nova senha com toggle mostrar/ocultar | ⬜ | |
| 12.6 | Barra de força da senha atualiza ao digitar | ⬜ | |
| 12.7 | Senhas que não coincidem mostram erro na borda | ⬜ | |
| 12.8 | Senha atual incorreta mostra mensagem de erro | ⬜ | |
| 12.9 | Senha atual correta (123456) e válida mostra toast de sucesso | ⬜ | |
| 12.10 | Botão de tema "Claro" ativa tema claro | ⬜ | |
| 12.11 | Botão de tema "Escuro" ativa tema escuro | ⬜ | |
| 12.12 | Botão ativo tem borda azul destacada | ⬜ | |
| 12.13 | Todos os 5 toggles de notificação funcionam | ⬜ | |
| 12.14 | Toggle salva automaticamente com toast | ⬜ | |
| 12.15 | Zona de perigo aparece com borda vermelha | ⬜ | |
| 12.16 | Botão de reset existe na zona de perigo | ⬜ | |

---

## 13. SISTEMA DE TOASTS

| # | Teste | Resultado | Observação |
|---|---|---|---|
| 13.1 | Toast de sucesso aparece no canto inferior direito | ⬜ | |
| 13.2 | Toast de erro aparece com borda esquerda vermelha | ⬜ | |
| 13.3 | Toast tem barra de progresso que diminui | ⬜ | |
| 13.4 | Toast desaparece automaticamente após 4 segundos | ⬜ | |
| 13.5 | Botão X fecha o toast imediatamente | ⬜ | |
| 13.6 | Múltiplos toasts empilham corretamente | ⬜ | |
| 13.7 | Animação de entrada (slide from right) funciona | ⬜ | |
| 13.8 | Toast funciona em modo escuro | ⬜ | |

---

## 14. EMPTY STATES

| # | Teste | Resultado | Observação |
|---|---|---|---|
| 14.1 | EmptyState aparece no estoque com filtros sem resultado | ⬜ | |
| 14.2 | EmptyState aparece em pacientes com filtros sem resultado | ⬜ | |
| 14.3 | EmptyState aparece no relatório diário para data sem vendas | ⬜ | |
| 14.4 | Ilustração com ícone e círculos decorativos aparece | ⬜ | |
| 14.5 | Botão de ação no EmptyState funciona | ⬜ | |
| 14.6 | Cores do ícone correspondem ao tipo (azul=estoque, roxo=pacientes) | ⬜ | |

---

## 15. BUILD E DEPLOY

| # | Teste | Resultado | Observação |
|---|---|---|---|
| 15.1 | `npm run build` completa sem erros | ⬜ | |
| 15.2 | `npm run preview` carrega o app corretamente | ⬜ | |
| 15.3 | URL de produção carrega sem erro | ⬜ | |
| 15.4 | Atualizar página em /dashboard não dá 404 em produção | ⬜ | |
| 15.5 | Atualizar página em /inventory não dá 404 em produção | ⬜ | |
| 15.6 | Login funciona em produção | ⬜ | |
| 15.7 | Todos os gráficos carregam em produção | ⬜ | |
| 15.8 | Tema escuro funciona em produção | ⬜ | |
| 15.9 | Toggle de idioma funciona em produção | ⬜ | |
| 15.10 | Ctrl+K funciona em produção | ⬜ | |

---

## Resumo Final

| Módulo | Total | Aprovados | Reprovados | % |
|---|---|---|---|---|
| 1. Autenticação | 16 | | | |
| 2. Layout e Navegação | 32 | | | |
| 3. Banner e Palette | 19 | | | |
| 4. Notificações | 11 | | | |
| 5. Painel | 12 | | | |
| 6. Estoque | 23 | | | |
| 7. Vendas / PDV | 25 | | | |
| 8. Relatório Diário | 14 | | | |
| 9. Relatórios | 10 | | | |
| 10. Pacientes | 34 | | | |
| 11. Usuários | 23 | | | |
| 12. Configurações | 16 | | | |
| 13. Toasts | 8 | | | |
| 14. Empty States | 6 | | | |
| 15. Build e Deploy | 10 | | | |
| **TOTAL** | **259** | | | |

---

*Documento gerado para Ges-Far v1.0.0*