# Lola Hub

Plataforma aberta de projetos e scripts com curadoria. Este repositório contém o site
institucional e o catálogo do Lola Hub (página inicial, biblioteca de projetos com busca e
filtros, visualização de código com realce de sintaxe, doações e página sobre) e, por cima
dele, os recursos de plataforma: **tema de Natal**, **contas de usuário**, **painel** e
**publicação de projetos por link**.

O site é uma aplicação de página única (SPA) com roteamento por hash. A navegação troca de
seção sem recarregar a página e funciona com os botões de voltar e avançar do navegador.

## O que foi adicionado (sem alterar o que já existia)

- **Tema de Natal** opcional: neve, luzinhas no menu, árvores e presentes nos cantos, brilho
  no logo, banner "Feliz Natal — Lola Hub" e loading screen decorada. Pode ser ligado ou
  desligado pelo botão de floco no menu, pelo painel móvel ou pelo rodapé; a preferência
  fica salva no navegador. Com o tema desligado, o site volta exatamente ao visual azul
  original.
- **Cadastro, login e sessão**: nome de usuário, e-mail, senha e confirmação; validação de
  todos os campos; bloqueio de contas duplicadas; login por e-mail **ou** nome de usuário;
  "permanecer conectado"; recuperação e redefinição de senha.
- **Painel do usuário**: foto, nome, projetos publicados, publicar projeto, meus projetos,
  editar perfil e sair.
- **Publicação por link**: nome, descrição, categoria, link da imagem de capa e link do
  projeto/script. O card entra automaticamente no catálogo público, com autor, data, botões
  "Copiar script", "Ver projeto" e "Abrir projeto".
- **Gerenciamento**: o dono edita ou exclui os próprios projetos, com confirmação antes de
  excluir. Outras contas não conseguem editar nem excluir o projeto de terceiros.

Nada do que existia foi removido: as quatro seções, o menu, as cores, as animações, as
proporções dos cards, o sistema de doações (que continua sem valores fictícios) e o loading
screen permanecem iguais. As páginas novas seguem a mesma linguagem visual (vidro fosco,
azul/ciano, bordas arredondadas) e o card de projeto é exatamente o mesmo para todos.

## Como rodar

Requisitos: Node.js 20 ou superior e npm.

```bash
npm install       # instala as dependências
npm run dev       # servidor de desenvolvimento (http://localhost:5173)
npm run build     # gera o site de produção em dist/
npm run preview   # serve o build de produção
```

O build gera um `dist/index.html` com CSS, JavaScript, imagens e fontes embutidos, mais o
`favicon.svg` e o pacote `lola-hub-source.zip`. Basta publicar a pasta `dist/` em qualquer
hospedagem estática (Cloudflare Pages, Netlify, Vercel, GitHub Pages, etc.).

Navegadores testados: Google Chrome e Microsoft Edge atuais (desktop e Android). O layout foi
validado em 390 px, 820 px, 1280 px e 1440 px de largura.

## Dois modos de funcionamento

| Modo | Quando é usado | Onde ficam os dados | Senhas |
| --- | --- | --- | --- |
| **Local (prévia)** | Sem as variáveis do Supabase | No IndexedDB **deste navegador** | Hash PBKDF2-SHA256 (210 mil iterações, sal aleatório) |
| **Supabase (produção)** | Com `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` | No Postgres do seu projeto Supabase | Gerenciadas pelo Supabase Auth (nunca ficam no site) |

O modo em uso aparece no painel e login ("Modo local" ou "Supabase"), e as telas de conta
explicam a diferença para quem está usando.

> **Importante:** o modo local serve para prévia e testes — cada conta existe só no
> navegador onde foi criada, e a senha em hash não é a mesma coisa que autenticação no
> servidor. Para uma plataforma de verdade, com dados em qualquer dispositivo e sessões
> verificadas pelo servidor, configure o Supabase. O site **não** tem servidor próprio: a
> segurança de produção vem do Supabase Auth + Row Level Security.

### Configurar o Supabase (passo a passo)

1. Crie um projeto em <https://supabase.com> (escolha a região mais próxima).
2. Abra **SQL Editor**, cole o conteúdo de `supabase/schema.sql` e clique em **Run**. O
   arquivo pode ser executado mais de uma vez (usa `if not exists` e recria políticas).
3. Em **Project Settings → API**, copie a **Project URL** e a chave **anon/public**.
4. Na raiz do site, crie `.env.local` a partir de `.env.example`:
   ```bash
   VITE_SUPABASE_URL=https://SEU-PROJETO.supabase.co
   VITE_SUPABASE_ANON_KEY=SUA_CHAVE_ANON_PUBLICA
   ```
5. Em **Authentication → URL Configuration**, defina **Site URL** com o endereço público do
   site e adicione-o em **Redirect URLs** (o link de redefinição de senha volta para essa
   URL).
6. Em **Authentication → Providers → Email**, escolha se novos cadastros precisam confirmar
   o e-mail. Com a confirmação ativa, o site mostra a tela "Confira o seu e-mail" e libera o
   login depois da confirmação.
7. Gere o build novamente (`npm run build`). O modo Supabase passa a valer automaticamente.

A chave **service_role** nunca deve ser usada no frontend. Só a chave anon/public entra no
build, e é o Row Level Security que limita o que ela pode fazer.

### O que o site oferece no modo Supabase

- Contas e sessões em qualquer navegador/dispositivo.
- Perfil criado automaticamente por trigger (`profiles`) e projeto `public.projects` para os
  cards da comunidade.
- Leitura pública de perfis e projetos; criação, edição e exclusão apenas pelo dono.
- Login com nome de usuário: o frontend resolve o e-mail por uma função SQL (`resolve_login_email`)
  e então autentica com e-mail + senha.

## Rotas

Seções públicas (sem cadastro):

| Rota | Tela |
| --- | --- |
| `#/inicio` | Página inicial |
| `#/projetos` | Biblioteca pública (projetos do hub + projetos publicados) |
| `#/doacoes` | Doações |
| `#/sobre` | Sobre |

Conta:

| Rota | Tela | Acesso |
| --- | --- | --- |
| `#/entrar` | Login | Pública |
| `#/cadastro` | Criar conta | Pública |
| `#/recuperar-senha` | Recuperar senha | Pública |
| `#/redefinir-senha` | Definir nova senha (link do e-mail) | Sessão de recuperação |
| `#/painel` | Painel do usuário | Requer login |
| `#/meus-projetos` | Meus projetos (editar/excluir) | Requer login |
| `#/publicar` | Publicar projeto | Requer login |
| `#/publicar?editar=ID` | Editar projeto | Requer login + ser o dono |
| `#/editar-perfil` | Editar perfil | Requer login |

As rotas da conta são protegidas no cliente (quem não tem sessão é levado a `#/entrar` e
volta ao destino depois do login) e, no modo Supabase, também no banco pelo RLS. Tentar abrir
`#/publicar?editar=ID` de um projeto alheio mostra a tela "Você não pode editar este projeto",
e a API recusa a alteração.

## Estrutura

```
index.html                     Documento base
public/favicon.svg             Ícone do site
public/lola-hub-source.zip     Código-fonte deste projeto (gerado a partir da raiz)
supabase/schema.sql            Banco: tabelas, trigger de perfil, função de login e RLS
.env.example                   Modelo das variáveis de ambiente
src/
  main.tsx                     Ponto de entrada
  App.tsx                      Provedores, rotas, loading, proteção de rotas, modal
  index.css                    Tema original + camada nova (Natal, formulários, botões)
  data/projects.ts             Catálogo fixo do hub
  config/donations.ts          Configuração de doações
  lib/                         Rotas, validação/segurança de links, formatos, clipboard
  hooks/                       Hooks utilitários
  services/
    types.ts                   Tipos de usuário e projeto do banco
    localBackend.ts            Modo local (IndexedDB + PBKDF2)
    supabaseBackend.ts         Supabase Auth + Postgres (REST)
  context/
    AuthContext.tsx            Sessão, cadastro, login, perfil, recuperação de senha
    ProjectsContext.tsx        Catálogo fixo + projetos publicados (CRUD)
    ChristmasContext.tsx       Tema de Natal ligado/desligado (persistente)
  components/
    Navbar.tsx, Footer.tsx, LoadingScreen.tsx   (itens novos: Login/Perfil, Natal)
    ProjectCard.tsx, ProjectModal.tsx           (autor, Abrir projeto, editar/excluir)
    CoverImage.tsx, UserAvatar.tsx, StatePanel.tsx, ConfirmDialog.tsx
    FormControls.tsx           Campos, senha com mostrar/ocultar, avisos, nota de modo
    christmas/                 Snowfall (canvas), Decor (SVG), camada e banner
  pages/
    Home.tsx, Projects.tsx, Donations.tsx, About.tsx
    auth/AuthPages.tsx         Login, cadastro, recuperação, redefinição
    account/                   Painel, Meus projetos, Publicar, Editar perfil
  assets/                      Capas dos projetos e fontes locais
```

## Tema de Natal

- Componentes em `src/components/christmas/` e estilos `holiday-*` no fim de
  `src/index.css`.
- O tema começa ligado. O botão de floco no menu (e o interruptor do menu móvel, e o link do
  rodapé) alterna; a escolha fica em `localStorage` (`lola-hub:christmas`).
- Neve e brilhos rodam em canvas próprio, atrás do conteúdo, sem capturar cliques. A animação
  pausa quando a aba fica oculta e é desligada com `prefers-reduced-motion`.
- As cores de Natal (azul-gelo, branco, dourado e vermelho) aparecem só nos enfeites; o azul
  continua sendo a cor dominante.

## Projetos e scripts

- **Catálogo fixo**: `src/data/projects.ts`. Cada entrada tem `id`, `title`, `category`,
  `tagline`, `description`, `cover`, `publishedAt`, `version`, `script`, `highlights`,
  `requirements`, `tags` e `featured`. Para adicionar um projeto fixo, acrescente uma entrada
  e a capa em `src/assets/covers/`.
- **Projetos da comunidade**: vêm do banco (`public.projects` ou IndexedDB). O script exibido
  é sempre `loadstring(game:HttpGet("LINK"))()`, montado a partir do link validado.
- **Cards**: todos usam o mesmo componente e a mesma caixa 16:9 com `object-fit: cover`. A
  capa de um projeto da comunidade é o link informado; se a imagem falhar ou não existir,
  aparece uma capa de reserva com a marca do hub, no mesmo tamanho.
- **Modal**: autor, data, categoria, descrição, código com realce de sintaxe e botões
  Copiar script / Fechar / (Abrir projeto) / (Editar e Excluir, somente para o dono).
- O código é exibido como texto e só vai para a área de transferência quando a pessoa copia.
  O navegador nunca o executa.

## Segurança

- **Senhas**: no modo Supabase, são tratadas pelo Supabase Auth (hash no servidor; o site
  nunca as armazena). No modo local, viram hash PBKDF2-SHA256 com sal aleatório por conta.
  Nenhuma senha é gravada em HTML, JavaScript ou no IndexedDB em texto.
- **Banco**: RLS ativo em `profiles` e `projects`. Leitura pública; `insert`, `update` e
  `delete` de projetos exigem `auth.uid() = user_id`; perfis só são alterados pelo próprio
  usuário. Um trigger impede trocar o dono de um projeto.
- **Validação**: os mesmos limites são conferidos no formulário, ao salvar e no banco
  (`check constraints`): título, descrição, categoria, e-mail, nome de usuário, senha etc.
- **Links**: somente `https://`, domínio público, sem credenciais embutidas e com tamanho
  máximo. São recusados `http://`, `javascript:`, `data:`, `file:` e endereços locais ou de
  rede privada (localhost, 127.0.0.1, 10.x, 192.168.x, 172.16–31.x, *.local…). O servidor
  nunca busca esses links.
- **Imagens**: a URL é usada diretamente em `<img>` (sem HTML cru) e, se falhar, é trocada
  pela capa de reserva. Não há `dangerouslySetInnerHTML` em nenhum ponto do código.
- **Conteúdo**: título, descrição, biografia e nome de exibição são texto simples (React
  escapa a saída). A descrição recusa trechos de marcação/`javascript:`; tags `<` e `>` são
  bloqueadas em nomes.
- **Fora do escopo desta versão**: moderação/report de conteúdo, limite de publicações por
  conta e painel administrativo. No Supabase, rate limits de login e de e-mail são os do
  próprio serviço.

## Doações

Continua sem simulações: os dados vêm de `src/config/donations.ts` e `supporters` começa
vazio. `pixEnabled`/`pixKey` preparam a integração futura; enquanto `pixEnabled` for
`false`, o botão "Doar com Pix" fica desativado e a página explica o motivo.

## Acessibilidade

Um `h1` por página, marcos de navegação, link "Pular para o conteúdo", foco visível,
`aria-expanded`/`aria-controls`/`inert` no menu móvel, `role="alert"` nos erros de formulário,
diálogos com foco preso e fechamento por Esc, `<label>` associado a todos os campos, senha
com botão de mostrar/ocultar e suporte a movimento reduzido.

## Testes realizados

- Navegador real (Chromium headless): home, menu, projetos, modal, busca, filtros, doações,
  sobre, tema de Natal (ligar/desligar/lembrar), cadastro com validações e duplicidade, login
  por usuário e e-mail, "permanecer conectado" em abas diferentes, recuperação de senha,
  publicação, edição, exclusão com confirmação, permissões entre duas contas, rotas
  protegidas e responsividade em 390 px / 820 px / 1440 px — sem erros de console.
- `supabase/schema.sql` executado em PostgreSQL 15 com um esquema `auth` simulado: trigger de
  perfil, username duplicado, login por username, RLS (leitura pública, escrita só do dono) e
  constraints de links/categoria passaram.
- O modo Supabase não foi exercitado contra um projeto Supabase real neste ambiente (não há
  credenciais); para ativá-lo, siga os passos acima.

## Créditos

- Fontes: Manrope, Space Grotesk e JetBrains Mono (SIL Open Font License 1.1).
- Ícones: Lucide (ISC License).
- O Lola Hub é um projeto independente, sem vínculo com a Roblox Corporation ou com outras
  plataformas citadas. Os nomes e marcas mencionados pertencem aos seus respectivos donos.
