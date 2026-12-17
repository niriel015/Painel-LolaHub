import {
  ArrowRight,
  ArrowUpRight,
  Braces,
  Copy,
  HeartHandshake,
  Info,
  MousePointerClick,
  ShieldCheck,
  Sparkles,
  SquareTerminal,
  type LucideIcon,
} from "lucide-react";
import loaderCover from "@/assets/covers/loader.jpg";
import { ChristmasBanner } from "@/components/christmas/ChristmasBanner";
import { useChristmas } from "@/context/ChristmasContext";
import { useProjects } from "@/context/ProjectsContext";
import { cn } from "@/utils/cn";
import { AnimatedNumber } from "@/components/AnimatedNumber";
import { LogoMark } from "@/components/Logo";
import { ProjectCard } from "@/components/ProjectCard";
import { Reveal } from "@/components/Reveal";
import { SectionHeading } from "@/components/SectionHeading";
import { featuredProjects, type Project } from "@/data/projects";
import type { Section } from "@/lib/navigation";

type HomeProps = {
  onNavigate: (section: Section) => void;
  onOpenProject: (project: Project) => void;
};

type Step = {
  icon: LucideIcon;
  title: string;
  text: string;
};

const STEPS: Step[] = [
  {
    icon: MousePointerClick,
    title: "Escolha um projeto",
    text: "Navegue pelo catálogo, use a busca e filtre por categoria para encontrar o que você precisa.",
  },
  {
    icon: Copy,
    title: "Copie o script",
    text: "Abra o projeto, confira a descrição e copie o código com um clique. Nada é executado no navegador.",
  },
  {
    icon: SquareTerminal,
    title: "Use no seu ambiente",
    text: "Cole o código no seu executor e acompanhe o resultado. Sem cadastro e sem instalação extra no site.",
  },
];

export function Home({ onNavigate, onOpenProject }: HomeProps) {
  const { enabled: christmas } = useChristmas();
  const { allProjects } = useProjects();
  const totalProjects = allProjects.length;

  return (
    <>
      {/* Banner especial de Natal (só aparece com os efeitos de Natal ligados) */}
      <ChristmasBanner />

      {/* ---------------------------------------------------------------- HERO */}
      <section
        aria-labelledby="hero-title"
        className={cn(
          "relative mx-auto grid max-w-6xl gap-14 overflow-x-clip px-5 pb-16 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-10 lg:pb-24",
          christmas ? "pt-4 sm:pt-6 lg:pt-8" : "pt-28 sm:pt-36 lg:pt-40",
        )}
      >
        <div className="relative z-10 max-w-2xl">
          <Reveal>
            <span className="chip px-3 py-1.5 text-[11px] tracking-wide">
              <Sparkles size={13} aria-hidden="true" className="text-cyan-300" />
              Plataforma de projetos e scripts
            </span>
          </Reveal>

          <Reveal delay={70}>
            <h1
              id="hero-title"
              className="mt-6 font-display text-[2.65rem] leading-[1.02] font-semibold tracking-[-0.035em] text-white sm:text-6xl lg:text-[4.15rem]"
            >
              Scripts que abrem <span className="text-gradient">novos mundos.</span>
            </h1>
          </Reveal>

          <Reveal delay={140}>
            <p className="mt-6 max-w-xl text-[15.5px] leading-relaxed text-slate-300/80 sm:text-base">
              Bem-vindo ao <strong className="font-semibold text-white">Lola Hub</strong>, a
              plataforma onde criadores compartilham projetos e scripts com a comunidade. Explore o
              catálogo, copie o código e leve a sua ideia para o próximo nível —{" "}
              <span className="text-slate-200">sem cadastro e sem custo</span>.
            </p>
          </Reveal>

          <Reveal delay={190}>
            <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-400/[0.06] py-2 pr-4 pl-3 text-[13px] font-semibold text-cyan-100 sm:text-[14px]">
              <Sparkles size={15} aria-hidden="true" className="text-cyan-300" />
              Obrigado por usar o Lola Hub
            </p>
          </Reveal>

          <Reveal delay={240}>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <button type="button" onClick={() => onNavigate("projetos")} className="btn-primary group">
                Explorar projetos
                <ArrowRight
                  size={16}
                  strokeWidth={2.3}
                  aria-hidden="true"
                  className="transition-transform duration-300 group-hover:translate-x-0.5"
                />
              </button>
              <button type="button" onClick={() => onNavigate("doacoes")} className="btn-ghost">
                <HeartHandshake size={16} aria-hidden="true" />
                Apoiar o hub
              </button>
            </div>
          </Reveal>

          <Reveal delay={300}>
            <ul className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-white/[0.08] pt-6 sm:gap-6">
              <li>
                <span className="block font-display text-[1.7rem] leading-none font-semibold text-white sm:text-[2rem]">
                  <AnimatedNumber value={totalProjects} padStart={2} />
                </span>
                <span className="mt-1.5 block text-[11.5px] leading-snug text-slate-400">
                  Projetos publicados
                </span>
              </li>
              <li>
                <span className="block font-display text-[1.7rem] leading-none font-semibold text-white sm:text-[2rem]">
                  <AnimatedNumber value={100} suffix="%" />
                </span>
                <span className="mt-1.5 block text-[11.5px] leading-snug text-slate-400">
                  Gratuito, sem planos
                </span>
              </li>
              <li>
                <span className="block font-display text-[1.7rem] leading-none font-semibold text-white sm:text-[2rem]">
                  <AnimatedNumber value={0} />
                </span>
                <span className="mt-1.5 block text-[11.5px] leading-snug text-slate-400">
                  Cadastros necessários
                </span>
              </li>
            </ul>
          </Reveal>
        </div>

        {/* Composição visual do núcleo */}
        <Reveal delay={180} className="relative">
          <div className="relative mx-auto w-full max-w-[540px]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -z-10 flex items-center justify-center"
            >
              <div className="aspect-square w-[128%] rounded-full bg-[radial-gradient(closest-side,rgba(37,99,235,0.32),rgba(37,99,235,0)_72%)]" />
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -z-10 m-auto aspect-square w-[112%] rounded-full border border-cyan-300/10"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -z-10 m-auto aspect-square w-[92%] rounded-full border border-dashed border-blue-400/15 motion-safe:animate-[orbit_46s_linear_infinite]"
            />

            <div className="relative -rotate-[1.2deg] rounded-[28px] bg-gradient-to-br from-cyan-300/45 via-blue-500/20 to-transparent p-px shadow-[0_40px_110px_-34px_rgba(14,116,233,0.8)] transition-transform duration-700 ease-out hover:rotate-0 motion-reduce:rotate-0">
              <div className="relative overflow-hidden rounded-[27px] bg-[#050a14] p-2.5">
                <div className="relative aspect-video overflow-hidden rounded-[19px]">
                  <img
                    src={loaderCover}
                    alt="Núcleo luminoso do Lola Hub"
                    width={1200}
                    height={675}
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                  <div aria-hidden="true" className="scan-line" />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#04070f]/85 via-transparent to-transparent"
                  />

                  <span className="chip absolute top-4 right-4 bg-[#04070f]/55">
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full bg-cyan-300 shadow-[0_0_10px_2px_rgba(103,232,249,0.9)]"
                    />
                    Núcleo em execução
                  </span>

                  <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3">
                    <div>
                      <p className="font-mono text-[9.5px] tracking-[0.24em] text-cyan-200/70 uppercase">
                        Lola Hub · núcleo
                      </p>
                      <p className="mt-1.5 font-display text-[1.05rem] leading-tight font-semibold text-white sm:text-[1.2rem]">
                        Um hub, todos os projetos.
                      </p>
                    </div>
                    <LogoMark className="h-9 w-9 shrink-0 opacity-90 sm:h-10 sm:w-10" />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 px-2 pt-2.5 pb-2 text-[11px] text-slate-400">
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full bg-cyan-300 shadow-[0_0_8px_rgba(103,232,249,0.9)]"
                    />
                    Catálogo sincronizado
                  </span>
                  <span className="font-mono text-[10px] text-cyan-200/60">v2.4.1</span>
                </div>
              </div>
            </div>

            <div className="glass float absolute -top-5 -left-3 hidden items-center gap-2.5 rounded-2xl px-3.5 py-3 sm:flex lg:-left-6">
              <span className="icon-tile h-9 w-9">
                <ShieldCheck size={16} aria-hidden="true" />
              </span>
              <span className="leading-tight">
                <span className="block text-[12px] font-semibold text-white">Código revisado</span>
                <span className="block text-[11px] text-slate-400">antes de publicar</span>
              </span>
            </div>

            <div className="glass float-delayed absolute -right-3 -bottom-6 hidden items-center gap-2.5 rounded-2xl px-3.5 py-3 sm:flex lg:-right-6">
              <span className="icon-tile h-9 w-9">
                <Braces size={16} aria-hidden="true" />
              </span>
              <span className="leading-tight">
                <span className="block text-[12px] font-semibold text-white">Pronto para copiar</span>
                <span className="block text-[11px] text-slate-400">em qualquer projeto</span>
              </span>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ------------------------------------------------------ EM DESTAQUE */}
      <section
        aria-labelledby="destaques-title"
        className="relative mx-auto max-w-6xl px-5 pb-20 sm:px-8 lg:pb-24"
      >
        <SectionHeading
          as="h2"
          id="destaques-title"
          eyebrow="Em destaque"
          title="Projetos que a comunidade está usando"
          lead="Uma seleção do catálogo para começar rápido. Todos estão disponíveis por inteiro para consulta e cópia, sem cadastro."
          align="between"
          action={
            <button
              type="button"
              onClick={() => onNavigate("projetos")}
              className="link-quiet group"
            >
              Ver todos os {totalProjects} projetos
              <ArrowUpRight
                size={15}
                strokeWidth={2.2}
                aria-hidden="true"
                className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </button>
          }
        />

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:gap-6 xl:grid-cols-3">
          {featuredProjects.map((project, index) => (
            <Reveal key={project.id} delay={index * 80} className="h-full">
              <ProjectCard project={project} onOpen={onOpenProject} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* --------------------------------------------------------- COMO FUNCIONA */}
      <section aria-labelledby="passos-title" className="relative mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal>
          <div className="panel overflow-hidden p-6 sm:p-9 lg:p-11">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(56,189,248,0.18),transparent_70%)]"
            />

            <div className="relative max-w-2xl">
              <p className="eyebrow">Como funciona</p>
              <h2
                id="passos-title"
                className="mt-4 font-display text-[1.7rem] leading-[1.1] font-semibold tracking-[-0.025em] text-white sm:text-[2.1rem]"
              >
                Do hub para o seu projeto, em três passos.
              </h2>
              <p className="mt-3 text-[14.5px] leading-relaxed text-slate-300/80">
                Sem instalação, sem cadastro e sem etapa escondida. O caminho é sempre o mesmo.
              </p>
            </div>

            <ol className="relative mt-9 grid gap-8 md:grid-cols-3 md:gap-6">
              {STEPS.map((step, index) => {
                const Icon = step.icon;
                return (
                  <li key={step.title} className="relative md:border-l md:border-white/[0.08] md:pl-6">
                    <span className="font-mono text-[11px] tracking-[0.2em] text-cyan-300/70">
                      0{index + 1}
                    </span>
                    <div className="mt-3 flex items-center gap-3">
                      <span className="icon-tile h-10 w-10">
                        <Icon size={18} aria-hidden="true" />
                      </span>
                      <h3 className="font-display text-[1.15rem] leading-tight font-semibold text-white">
                        {step.title}
                      </h3>
                    </div>
                    <p className="mt-3 text-[13.5px] leading-relaxed text-slate-300/75">{step.text}</p>
                  </li>
                );
              })}
            </ol>

            <div className="relative mt-9 flex items-start gap-3 rounded-2xl border border-cyan-300/[0.12] bg-cyan-400/[0.05] px-4 py-3.5">
              <Info size={16} aria-hidden="true" className="mt-0.5 flex-none text-cyan-300/80" />
              <p className="text-[12.5px] leading-relaxed text-slate-300/80">
                Os scripts são exibidos como texto para consulta e cópia. O Lola Hub não executa
                código no seu navegador.
              </p>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ------------------------------------------------------------------ CTA */}
      <section
        aria-labelledby="cta-title"
        className="relative mx-auto max-w-6xl px-5 pt-12 pb-20 sm:px-8 lg:pt-16 lg:pb-28"
      >
        <Reveal>
          <div className="panel overflow-hidden px-6 py-12 text-center sm:px-10 sm:py-14">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0">
              <div className="absolute -top-32 left-1/2 h-80 w-[38rem] max-w-full -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(37,99,235,0.35),rgba(37,99,235,0)_75%)]" />
              <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-cyan-300/40 to-transparent" />
            </div>

            <div className="relative mx-auto max-w-2xl">
              <p className="eyebrow">Comece agora</p>
              <h2
                id="cta-title"
                className="mt-4 font-display text-[1.9rem] leading-[1.08] font-semibold tracking-[-0.03em] text-white sm:text-[2.5rem]"
              >
                O próximo projeto pode ser o seu ponto de partida.
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-[14.5px] leading-relaxed text-slate-300/80">
                Navegue pelo catálogo, copie o script e veja o resultado. Se o hub for útil para
                você, considere apoiar o projeto.
              </p>

              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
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
                  <HeartHandshake size={16} aria-hidden="true" />
                  Apoiar o hub
                </button>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
