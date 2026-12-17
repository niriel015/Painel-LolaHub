import auroraCover from "@/assets/covers/aurora.jpg";
import fluxoCover from "@/assets/covers/fluxo.jpg";
import loaderCover from "@/assets/covers/loader.jpg";
import nexusCover from "@/assets/covers/nexus.jpg";
import pixelCover from "@/assets/covers/pixel.jpg";
import skylineCover from "@/assets/covers/skyline.jpg";

export const CATEGORIES = [
  "Carregadores",
  "Interface",
  "Desempenho",
  "Mundo",
  "Framework",
  "Automação",
] as const;

export type Category = (typeof CATEGORIES)[number];

export type Project = {
  id: string;
  title: string;
  category: Category;
  /** Frase curta exibida no card e no topo do projeto. */
  tagline: string;
  /** Descrição completa exibida ao visualizar o projeto. */
  description: string;
  cover: string;
  /** Data de publicação no formato AAAA-MM-DD. */
  publishedAt: string;
  version: string;
  /** Código exibido como texto: nunca é executado pelo navegador. */
  script: string;
  highlights: string[];
  requirements: string[];
  tags: string[];
  featured?: boolean;
  /* ---- Campos opcionais usados pelos projetos publicados pela comunidade ---- */
  /** Id do autor (conta que publicou). Ausente nos projetos fixos do hub. */
  authorId?: string;
  authorName?: string;
  authorUsername?: string;
  authorAvatarUrl?: string | null;
  /** Link externo do script/projeto. Ausente nos projetos fixos do hub. */
  url?: string;
  isUserProject?: boolean;
};

export const projects: Project[] = [
  {
    id: "lola-loader",
    title: "Lola Loader",
    category: "Carregadores",
    tagline: "O carregador oficial. Uma linha para abrir qualquer projeto do hub.",
    description:
      "Ponto de entrada do Lola Hub. O carregador entrega o catálogo atualizado e executa o projeto escolhido no seu ambiente, sem pedir cadastro e sem instalar nada além do executor que você já usa. Mantenha o código exatamente como está: ele é a única parte que você precisa copiar.",
    cover: loaderCover,
    publishedAt: "2026-11-28",
    version: "2.4.1",
    script: `-- Lola Hub · carregador oficial
-- Mantenha esta linha como esta: ela abre todos os projetos do hub.
loadstring(game:HttpGet("https://lolahub.pages.dev/Lola.txt"))()`,
    highlights: [
      "Um único código abre todos os projetos do hub",
      "Atualizações do catálogo chegam sem trocar a linha",
      "Nada é executado no navegador: o script é só texto",
    ],
    requirements: ["Executor com suporte a HttpGet e loadstring"],
    tags: ["Oficial", "Loader", "HttpGet"],
    featured: true,
  },
  {
    id: "aurora-ui",
    title: "Aurora UI",
    category: "Interface",
    tagline: "Componentes de interface prontos para os seus universos.",
    description:
      "Kit de interface para montar painéis e menus dentro dos seus universos. Traz janela arrastável com abas e busca, botões, alternadores e notificações já estilizados com o tema azul do hub. O layout se adapta a telas pequenas e mantém a leitura confortável em qualquer resolução.",
    cover: auroraCover,
    publishedAt: "2026-12-08",
    version: "1.8.0",
    script: `-- Lola Hub · Aurora UI
-- Componentes de interface para os seus universos.
local URL = "https://lolahub.pages.dev/Lola.txt?projeto=aurora-ui"

local resposta = game:HttpGet(URL)
if type(resposta) ~= "string" or #resposta == 0 then
    warn("[Lola Hub] O servidor nao retornou o Aurora UI.")
    return
end

local carregar, erro = loadstring(resposta, "LolaHub.AuroraUI")
if not carregar then
    warn("[Lola Hub] Falha ao carregar: " .. tostring(erro))
    return
end

carregar()`,
    highlights: [
      "Janela arrastável com abas e busca",
      "Botões, alternadores e notificações estilizados",
      "Tema azul e ciano com modo escuro por padrão",
    ],
    requirements: ["Executor compatível com o Lola Loader"],
    tags: ["UI", "Componentes", "Painéis"],
    featured: true,
  },
  {
    id: "skyline-city",
    title: "Skyline City",
    category: "Mundo",
    tagline: "Uma cidade aberta para explorar, fotografar e reinventar.",
    description:
      "Cenário urbano completo para explorar, fotografar e usar como base nos seus próprios projetos. São avenidas iluminadas, praças e mirantes, com ciclo de dia e noite configurável e espaço de sobra para novas construções.",
    cover: skylineCover,
    publishedAt: "2026-09-30",
    version: "2.0.0",
    script: `-- Lola Hub · Skyline City
-- Carrega o cenario urbano completo pelo hub.
local URL = "https://lolahub.pages.dev/Lola.txt?projeto=skyline-city"

local pacote = game:HttpGet(URL)
if type(pacote) ~= "string" or #pacote == 0 then
    warn("[Lola Hub] O servidor retornou um pacote vazio.")
    return
end

local carregar, erro = loadstring(pacote, "LolaHub.Skyline")
if not carregar then
    warn("[Lola Hub] Pacote invalido: " .. tostring(erro))
    return
end

carregar()`,
    highlights: [
      "Ciclo de dia e noite configurável",
      "Pontos de interesse espalhados pelo mapa",
      "Estrutura pronta para receber novas construções",
    ],
    requirements: ["Executor compatível com o Lola Loader"],
    tags: ["Cidade", "Cenário", "Mapa"],
    featured: true,
  },
  {
    id: "nexo-engine",
    title: "Nexo Engine",
    category: "Desempenho",
    tagline: "Otimização em segundo plano para universos leves.",
    description:
      "Camada de desempenho que organiza atualizações e libera recursos sem uso. Roda em segundo plano e expõe um painel simples para acompanhar o que está ativo, sem interferir na jogabilidade. Foi desenhada para funcionar junto com o Aurora UI.",
    cover: nexusCover,
    publishedAt: "2026-10-19",
    version: "3.1.2",
    script: `-- Lola Hub · Nexo Engine
-- Desempenho em segundo plano para universos leves.
local URL = "https://lolahub.pages.dev/Lola.txt?projeto=nexo-engine"

local pacote = game:HttpGet(URL)
if type(pacote) ~= "string" or #pacote == 0 then
    warn("[Lola Hub] Pacote vazio para o Nexo Engine.")
    return
end

local carregar = loadstring(pacote, "LolaHub.Nexo")
if not carregar then
    warn("[Lola Hub] Nao foi possivel abrir o Nexo Engine.")
    return
end

local ok, motivo = pcall(carregar)
if not ok then
    warn("[Lola Hub] O Nexo Engine parou: " .. tostring(motivo))
end`,
    highlights: [
      "Agrupa atualizações em ciclos fixos",
      "Descarta conexões e objetos sem uso",
      "Funciona em conjunto com o Aurora UI",
    ],
    requirements: ["Executor compatível com o Lola Loader"],
    tags: ["Performance", "Otimização", "Segundo plano"],
  },
  {
    id: "pixelforge",
    title: "PixelForge",
    category: "Framework",
    tagline: "Da grade em branco ao cenário pronto, peça por peça.",
    description:
      "Utilitários para montar cenários em grade com encaixe automático e pré-visualização em tempo real. Exporte o layout e reutilize a mesma estrutura em outros mapas, sem refazer o trabalho do zero.",
    cover: pixelCover,
    publishedAt: "2026-11-12",
    version: "1.4.0",
    script: `-- Lola Hub · PixelForge
-- Monte cenarios em grade com pre-visualizacao.
local URL = "https://lolahub.pages.dev/Lola.txt?projeto=pixelforge"

local codigo = game:HttpGet(URL)
if type(codigo) ~= "string" or #codigo == 0 then
    warn("[Lola Hub] Nao foi possivel baixar o PixelForge.")
    return
end

local executar = loadstring(codigo, "LolaHub.PixelForge")
if not executar then
    warn("[Lola Hub] Codigo invalido recebido do servidor.")
    return
end

pcall(executar)`,
    highlights: [
      "Encaixe automático na grade",
      "Pré-visualização antes de confirmar",
      "Exportação de layouts reutilizáveis",
    ],
    requirements: ["Executor compatível com o Lola Loader"],
    tags: ["Criação", "Grade", "Layouts"],
  },
  {
    id: "fluxo-automator",
    title: "Fluxo Automator",
    category: "Automação",
    tagline: "Rotinas repetitivas viram fluxos de um clique.",
    description:
      "Editor de automações em blocos, com gatilhos por tempo, evento ou comando. Ideal para lojas, eventos e qualquer rotina que se repete. As ações podem ser encadeadas e as rotinas ficam salvas automaticamente.",
    cover: fluxoCover,
    publishedAt: "2026-12-02",
    version: "0.9.3",
    script: `-- Lola Hub · Fluxo Automator
-- Rotinas repetitivas viram fluxos de um clique.
local URL = "https://lolahub.pages.dev/Lola.txt?projeto=fluxo-automator"

local codigo = game:HttpGet(URL)
if type(codigo) ~= "string" or #codigo == 0 then
    warn("[Lola Hub] Nao foi possivel baixar o Fluxo Automator.")
    return
end

local executar, erro = loadstring(codigo, "LolaHub.Fluxo")
if not executar then
    warn("[Lola Hub] Falha ao abrir o Fluxo Automator: " .. tostring(erro))
    return
end

local ok, motivo = pcall(executar)
if not ok then
    warn("[Lola Hub] Erro em tempo de execucao: " .. tostring(motivo))
end`,
    highlights: [
      "Gatilhos por tempo, comando ou evento",
      "Blocos de ação encadeáveis",
      "Rotinas salvas automaticamente",
    ],
    requirements: ["Executor compatível com o Lola Loader"],
    tags: ["Automação", "Rotinas", "Eventos"],
  },
];

export const featuredProjects = projects.filter((project) => project.featured);
