import { Download, HeartHandshake, Layers, Snowflake, Sparkles, Unlock } from "lucide-react";
import { Logo } from "@/components/Logo";
import { donationSettings } from "@/config/donations";
import { useChristmas } from "@/context/ChristmasContext";
import { useProjects } from "@/context/ProjectsContext";
import { SECTIONS, SECTION_LABELS, type Section } from "@/lib/navigation";
import { cn } from "@/utils/cn";

type FooterProps = {
  onNavigate: (section: Section) => void;
};

export function Footer({ onNavigate }: FooterProps) {
  const year = new Date().getFullYear();
  const { allProjects } = useProjects();
  const { enabled: christmas, toggle: toggleChristmas } = useChristmas();

  return (
    <footer className="relative mt-auto border-t border-white/[0.06] bg-[#03070e]/55 backdrop-blur-xl">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 sm:px-8 md:grid-cols-[1.5fr_1fr_1fr] lg:py-14">
        <div className="max-w-sm">
          <Logo />
          <p className="mt-4 text-[13.5px] leading-relaxed text-slate-400">
            Projetos e scripts com curadoria, reunidos em um só lugar. Gratuito, aberto e sem
            cadastro.
          </p>
          <p className="mt-5 inline-flex items-center gap-2 text-[12.5px] font-medium text-cyan-200/85">
            <Sparkles size={14} aria-hidden="true" className="text-cyan-300" />
            Obrigado por usar o Lola Hub.
          </p>
        </div>

        <nav aria-label="Navegação do rodapé">
          <h2 className="footer-title">Navegar</h2>
          <ul className="mt-4 space-y-2.5">
            {SECTIONS.map((item) => (
              <li key={item}>
                <button
                  type="button"
                  onClick={() => onNavigate(item)}
                  className="rounded-lg text-[13.5px] text-slate-300/80 transition-colors duration-300 hover:text-cyan-200"
                >
                  {SECTION_LABELS[item]}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="footer-title">Estado do hub</h2>
          <ul className="mt-4 space-y-2.5 text-[13.5px] text-slate-300/80">
            <li className="flex items-center gap-2.5">
              <Layers size={15} aria-hidden="true" className="flex-none text-cyan-300/80" />
              {allProjects.length} projetos publicados
            </li>
            <li className="flex items-center gap-2.5">
              <HeartHandshake size={15} aria-hidden="true" className="flex-none text-cyan-300/80" />
              Doações via Pix {donationSettings.pixEnabled ? "ativas" : "em preparação"}
            </li>
            <li className="flex items-center gap-2.5">
              <Unlock size={15} aria-hidden="true" className="flex-none text-cyan-300/80" />
              Acesso livre, sem cadastro
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/[0.05]">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-5 text-[11.5px] leading-relaxed text-slate-400 sm:px-8 md:flex-row md:items-center md:justify-between">
          <p>
            © {year} Lola Hub. Projeto independente, sem vínculo com a Roblox Corporation.
          </p>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <button
              type="button"
              onClick={toggleChristmas}
              aria-pressed={christmas}
              className="inline-flex w-fit items-center gap-2 rounded-full border border-white/10 px-3 py-1.5 font-medium text-slate-300 transition-colors duration-300 hover:border-cyan-300/35 hover:text-cyan-100"
            >
              <Snowflake
                size={13}
                aria-hidden="true"
                className={cn(
                  "transition-colors duration-300",
                  christmas ? "text-cyan-200" : "text-slate-500",
                )}
              />
              Efeitos de Natal: {christmas ? "ligados" : "desligados"}
            </button>

            <a
              href="./lola-hub-source.zip"
              download
              aria-label="Baixar o código-fonte do site em um arquivo ZIP"
              className="inline-flex w-fit items-center gap-2 rounded-full border border-white/10 px-3 py-1.5 font-medium text-slate-300 transition-colors duration-300 hover:border-cyan-300/35 hover:text-cyan-100"
            >
              <Download size={13} aria-hidden="true" />
              Código-fonte (.zip)
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
