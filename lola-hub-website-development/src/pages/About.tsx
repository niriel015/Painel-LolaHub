import {
  ArrowUpRight,
  Check,
  DoorOpen,
  Info,
  ReceiptText,
  SquareTerminal,
  Unlock,
  type LucideIcon,
} from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { SectionHeading } from "@/components/SectionHeading";
import { donationSettings } from "@/config/donations";
import { useProjects } from "@/context/ProjectsContext";
import type { Section } from "@/lib/navigation";

type AboutProps = {
  onNavigate: (section: Section) => void;
};

type Principle = {
  icon: LucideIcon;
  title: string;
  text: string;
};

const PRINCIPLES: Principle[] = [
  {
    icon: DoorOpen,
    title: "Acesso livre",
    text: "Navegue, leia e copie sem criar conta. Nenhuma seção do hub fica atrás de login.",
  },
  {
    icon: Unlock,
    title: "Sem paywall",
    text: "Todos os projetos publicados ficam disponíveis por inteiro. Não existe plano pago escondendo conteúdo.",
  },
  {
    icon: SquareTerminal,
    title: "Código é texto",
    text: "Os scripts aparecem com realce de sintaxe e nunca são executados pelo navegador. Você decide o que fazer com eles.",
  },
  {
    icon: ReceiptText,
    title: "Doações transparentes",
    text: "Nenhum valor é inventado. A lista de apoiadores e o total só existem quando há doações confirmadas.",
  },
];

const CURATION_CRITERIA = [
  "Funciona sem pedir dados pessoais de quem usa.",
  "Tem descrição objetiva e uma finalidade clara.",
  "O código é legível e faz apenas o que a descrição promete.",
  "A versão e a data de publicação são atualizadas a cada revisão.",
];

export function About({ onNavigate }: AboutProps) {
  const pixReady = donationSettings.pixEnabled && Boolean(donationSettings.pixKey);
  const { allProjects } = useProjects();
  const totalProjects = allProjects.length;

  const profileRows = [
    { label: "Proposta", value: "Catálogo aberto de projetos e scripts" },
    { label: "Acesso", value: "Livre, sem cadastro" },
    { label: "Custo", value: "Gratuito" },
    { label: "Doações", value: pixReady ? "Via Pix" : "Pix em preparação" },
    { label: "Projetos publicados", value: String(totalProjects) },
    { label: "Idioma", value: "Português (Brasil)" },
    { label: "Versão do hub", value: "2.4.1" },
  ];

  return (
    <div className="mx-auto max-w-6xl px-5 pt-28 pb-24 sm:px-8 sm:pt-36 lg:pt-40">
      <SectionHeading
        eyebrow="Sobre"
        title={
          <>
            Sobre o <span className="text-gradient">Lola Hub</span>
          </>
        }
        lead="Um espaço independente para quem cria, testa e compartilha projetos e scripts."
      />

      <div className="mt-10 grid gap-5 lg:grid-cols-[1.12fr_0.88fr] lg:gap-6">
        <Reveal className="h-full">
          <section aria-labelledby="historia-title" className="panel h-full p-6 sm:p-8">
            <p className="eyebrow">A ideia</p>
            <h2
              id="historia-title"
              className="mt-4 font-display text-[1.55rem] leading-[1.12] font-semibold tracking-[-0.025em] text-white sm:text-[1.8rem]"
            >
              Projetos bem organizados, código à vista.
            </h2>

            <div className="mt-5 space-y-4 text-[14px] leading-relaxed text-slate-300/80">
              <p>
                O Lola Hub nasceu de uma ideia simples: reunir, em um só lugar, projetos e scripts
                que normalmente ficam espalhados em conversas e arquivos soltos. Aqui cada projeto
                tem capa, descrição, categoria, data de publicação e um código pronto para copiar.
              </p>
              <p>
                A plataforma é aberta. Não pede cadastro para navegar, não esconde projetos atrás de
                planos e não executa nada no seu navegador: o código aparece como texto, para você
                ler com calma antes de decidir o que fazer com ele.
              </p>
              <p>
                O hub é mantido de forma independente. As doações são opcionais e existem para
                custear a estrutura do projeto — e você pode acompanhar cada número na página de
                doações.
              </p>
            </div>
          </section>
        </Reveal>

        <Reveal delay={100} className="h-full">
          <section aria-labelledby="ficha-title" className="panel h-full p-6 sm:p-8">
            <p className="eyebrow">Ficha do hub</p>
            <h2
              id="ficha-title"
              className="mt-4 font-display text-[1.55rem] leading-[1.12] font-semibold tracking-[-0.025em] text-white sm:text-[1.8rem]"
            >
              Informações essenciais
            </h2>

            <dl className="mt-6 divide-y divide-white/[0.06] border-t border-white/[0.06]">
              {profileRows.map((row) => (
                <div
                  key={row.label}
                  className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
                >
                  <dt className="font-mono text-[10px] tracking-[0.18em] text-slate-400 uppercase">
                    {row.label}
                  </dt>
                  <dd className="text-[13.5px] font-medium text-slate-100 sm:text-right">
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        </Reveal>
      </div>

      {/* ------------------------------------------------------------ PRINCÍPIOS */}
      <section aria-labelledby="principios-title" className="mt-16">
        <Reveal>
          <p className="eyebrow">Princípios</p>
          <h2
            id="principios-title"
            className="mt-4 font-display text-[1.7rem] leading-[1.1] font-semibold tracking-[-0.025em] text-white sm:text-[2.1rem]"
          >
            O que o hub não abre mão.
          </h2>
        </Reveal>

        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {PRINCIPLES.map((principle, index) => {
            const Icon = principle.icon;
            return (
              <Reveal key={principle.title} delay={index * 70} className="h-full">
                <article className="panel h-full p-6">
                  <span className="icon-tile h-10 w-10">
                    <Icon size={18} aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 font-display text-[1.08rem] leading-tight font-semibold text-white">
                    {principle.title}
                  </h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-slate-300/75">
                    {principle.text}
                  </p>
                </article>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* --------------------------------------------------- CURADORIA / AVISOS */}
      <div className="mt-6 grid gap-5 lg:grid-cols-[1.05fr_0.95fr] lg:gap-6">
        <Reveal className="h-full">
          <section aria-labelledby="criterios-title" className="panel h-full p-6 sm:p-8">
            <p className="eyebrow">Curadoria</p>
            <h2
              id="criterios-title"
              className="mt-4 font-display text-[1.55rem] leading-[1.12] font-semibold tracking-[-0.025em] text-white sm:text-[1.8rem]"
            >
              O que olhamos antes de publicar
            </h2>

            <ul className="mt-5 space-y-3.5">
              {CURATION_CRITERIA.map((criterion) => (
                <li
                  key={criterion}
                  className="flex items-start gap-2.5 text-[13.5px] leading-relaxed text-slate-200/90"
                >
                  <span className="mt-0.5 inline-flex h-5 w-5 flex-none items-center justify-center rounded-full border border-cyan-300/25 bg-cyan-400/10 text-cyan-200">
                    <Check size={12} strokeWidth={2.6} aria-hidden="true" />
                  </span>
                  {criterion}
                </li>
              ))}
            </ul>
          </section>
        </Reveal>

        <Reveal delay={90} className="h-full">
          <section aria-labelledby="independencia-title" className="panel h-full p-6 sm:p-8">
            <p className="eyebrow">Transparência</p>
            <h2
              id="independencia-title"
              className="mt-4 font-display text-[1.55rem] leading-[1.12] font-semibold tracking-[-0.025em] text-white sm:text-[1.8rem]"
            >
              Um projeto independente
            </h2>

            <p className="mt-4 text-[14px] leading-relaxed text-slate-300/80">
              O Lola Hub não tem vínculo com a Roblox Corporation, com criadores de executores ou
              com outras plataformas citadas. Os nomes e marcas mencionados pertencem aos seus
              respectivos donos.
            </p>

            <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-cyan-300/[0.12] bg-cyan-400/[0.05] px-4 py-3.5">
              <Info size={15} aria-hidden="true" className="mt-0.5 flex-none text-cyan-300/80" />
              <p className="text-[12.5px] leading-relaxed text-slate-300/80">
                Use os scripts apenas em universos próprios ou com autorização de quem administra o
                lugar. O Lola Hub não executa código: apenas exibe e copia o texto.
              </p>
            </div>
          </section>
        </Reveal>
      </div>

      {/* ------------------------------------------------------------------ CTA */}
      <Reveal className="mt-12 flex flex-col items-start gap-5 rounded-[24px] border border-white/[0.08] bg-white/[0.02] px-6 py-7 backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div>
          <p className="font-display text-[1.25rem] leading-tight font-semibold tracking-[-0.02em] text-white">
            Comece pelos projetos.
          </p>
          <p className="mt-1.5 text-[13px] leading-relaxed text-slate-400">
            Todos os {totalProjects} projetos estão abertos e prontos para copiar.
          </p>
        </div>
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={() => onNavigate("projetos")}
            className="btn-primary group"
          >
            Explorar projetos
            <ArrowUpRight
              size={16}
              strokeWidth={2.3}
              aria-hidden="true"
              className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </button>
          <button type="button" onClick={() => onNavigate("doacoes")} className="btn-ghost">
            Ver doações
          </button>
        </div>
      </Reveal>
    </div>
  );
}
