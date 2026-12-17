import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  HeartHandshake,
  Home,
  Info,
  Layers,
  Menu,
  Snowflake,
  Sparkles,
  UserRound,
  X,
  type LucideIcon,
} from "lucide-react";
import { LogoMark } from "@/components/Logo";
import { StringLights } from "@/components/christmas/Decor";
import { useChristmas } from "@/context/ChristmasContext";
import { SECTION_LABELS, SECTIONS, type Section } from "@/lib/navigation";
import { cn } from "@/utils/cn";

const NAV_ICONS: Record<Section, LucideIcon> = {
  inicio: Home,
  projetos: Layers,
  doacoes: HeartHandshake,
  sobre: Info,
};

const NAV_ITEMS = SECTIONS.map((id) => ({ id, label: SECTION_LABELS[id], icon: NAV_ICONS[id] }));

type NavbarProps = {
  section: Section | null;
  accountActive: boolean;
  onNavigate: (section: Section) => void;
  onAccount: () => void;
};

const ITEM_BASE =
  "relative rounded-full px-3.5 py-2 text-[13px] font-medium transition-all duration-300 lg:px-4";
const ITEM_ACTIVE =
  "bg-cyan-400/10 text-white shadow-[inset_0_0_0_1px_rgba(103,232,249,0.22),0_0_24px_-8px_rgba(34,211,238,0.85)]";
const ITEM_IDLE = "text-slate-300/80 hover:bg-white/[0.05] hover:text-white";

/**
 * Menu flutuante em vidro fosco. Fica fixo no topo, marca a seção ativa,
 * mostra o progresso de leitura e, no celular, abre um painel recolhível.
 * Inclui o item "Login / Perfil" e o controle do tema de Natal.
 */
export function Navbar({ section, accountActive, onNavigate, onAccount }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const { enabled: christmas, toggle: toggleChristmas } = useChristmas();

  const headerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  // Progresso de rolagem e sombra ao rolar.
  useEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScrolled(window.scrollY > 16);
      setProgress(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);
    };

    const onScroll = () => {
      if (frame === 0) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [section]);

  // Fecha o menu ao trocar de seção.
  useEffect(() => {
    setMenuOpen(false);
  }, [section]);

  // Esc fecha, clique fora fecha e telas grandes fecham o painel móvel.
  useEffect(() => {
    if (!menuOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (headerRef.current && target instanceof Node && !headerRef.current.contains(target)) {
        setMenuOpen(false);
      }
    };

    const desktop = window.matchMedia("(min-width: 768px)");
    const onBreakpoint = () => {
      if (desktop.matches) setMenuOpen(false);
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    desktop.addEventListener("change", onBreakpoint);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
      desktop.removeEventListener("change", onBreakpoint);
    };
  }, [menuOpen]);

  return (
    <header ref={headerRef} className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
      <div className="relative mx-auto max-w-6xl">
        <nav
          aria-label="Navegação principal"
          className={cn(
            "glass relative flex items-center justify-between gap-3 rounded-[22px] px-3 py-2.5 transition-shadow duration-500 sm:px-4",
            scrolled
              ? "shadow-[0_24px_60px_-26px_rgba(6,80,180,0.9)]"
              : "shadow-[0_18px_50px_-30px_rgba(6,80,180,0.7)]",
          )}
        >
          {/* Luzinhas de Natal penduradas na borda superior (tema de Natal). */}
          {christmas ? <StringLights /> : null}

          <button
            type="button"
            onClick={() => onNavigate("inicio")}
            aria-label="Lola Hub — ir para o início"
            className="group flex shrink-0 items-center gap-2.5 rounded-xl px-1 py-1 transition-opacity duration-300 hover:opacity-90"
          >
            <span className="relative inline-flex">
              {christmas ? (
                <span
                  aria-hidden="true"
                  className="holiday-logo-glow pointer-events-none absolute -inset-2 rounded-2xl bg-[radial-gradient(circle,rgba(255,214,120,0.35),rgba(103,232,249,0.2)_45%,transparent_72%)] blur-[5px]"
                />
              ) : null}
              <LogoMark className="relative h-8 w-8 transition-transform duration-500 group-hover:scale-105 sm:h-9 sm:w-9" />
              {christmas ? (
                <Sparkles
                  aria-hidden="true"
                  className="absolute -top-1 -right-1.5 h-3.5 w-3.5 text-amber-200 motion-safe:animate-[holiday-twinkle_2.8s_ease-in-out_infinite]"
                />
              ) : null}
            </span>
            <span className="font-display text-[1rem] leading-none font-semibold tracking-[-0.02em] text-white sm:text-[1.05rem]">
              LOLA
              <span className="ml-1.5 bg-gradient-to-r from-cyan-300 to-blue-400 bg-clip-text text-transparent">
                HUB
              </span>
            </span>
          </button>

          <ul className="hidden items-center gap-0.5 md:flex">
            {NAV_ITEMS.map((item) => {
              const active = section === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => onNavigate(item.id)}
                    aria-current={active ? "page" : undefined}
                    className={cn(ITEM_BASE, active ? ITEM_ACTIVE : ITEM_IDLE)}
                  >
                    {item.label}
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute -bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-cyan-300 shadow-[0_0_10px_2px_rgba(103,232,249,0.8)] transition-opacity duration-300",
                        active ? "opacity-100" : "opacity-0",
                      )}
                    />
                  </button>
                </li>
              );
            })}

            {/* Novo item: Login / Perfil */}
            <li>
              <button
                type="button"
                onClick={onAccount}
                aria-current={accountActive ? "page" : undefined}
                className={cn(ITEM_BASE, accountActive ? ITEM_ACTIVE : ITEM_IDLE)}
              >
                Login / Perfil
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute -bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-cyan-300 shadow-[0_0_10px_2px_rgba(103,232,249,0.8)] transition-opacity duration-300",
                    accountActive ? "opacity-100" : "opacity-0",
                  )}
                />
              </button>
            </li>
          </ul>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate("projetos")}
              className="btn-primary btn-sm hidden lg:inline-flex"
            >
              Abrir projetos
              <ArrowUpRight size={15} strokeWidth={2.2} aria-hidden="true" />
            </button>

            {/* Ligar/desligar os efeitos de Natal (preferência salva no navegador). */}
            <button
              type="button"
              onClick={toggleChristmas}
              aria-pressed={christmas}
              aria-label={christmas ? "Desativar efeitos de Natal" : "Ativar efeitos de Natal"}
              title={christmas ? "Desativar efeitos de Natal" : "Ativar efeitos de Natal"}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-100 transition-colors duration-300 hover:border-cyan-300/35 hover:bg-cyan-400/10"
            >
              <Snowflake
                size={18}
                aria-hidden="true"
                className={cn(
                  "transition-all duration-500",
                  christmas
                    ? "rotate-0 text-cyan-200 drop-shadow-[0_0_8px_rgba(103,232,249,0.75)]"
                    : "-rotate-45 text-slate-400",
                )}
              />
            </button>

            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-expanded={menuOpen}
              aria-controls="menu-mobile"
              aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-100 transition-colors duration-300 hover:border-cyan-300/35 hover:bg-cyan-400/10 md:hidden"
            >
              {menuOpen ? (
                <X size={19} aria-hidden="true" />
              ) : (
                <Menu size={19} aria-hidden="true" />
              )}
            </button>
          </div>

          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-6 bottom-0 h-px origin-left bg-gradient-to-r from-transparent via-cyan-300/80 to-blue-400/20 transition-[transform,opacity] duration-200 ease-out"
            style={{ transform: `scaleX(${progress})`, opacity: progress > 0.01 ? 1 : 0 }}
          />
        </nav>

        {/* Painel de navegação móvel */}
        <div
          id="menu-mobile"
          aria-hidden={!menuOpen}
          inert={menuOpen ? undefined : true}
          className={cn(
            "grid overflow-hidden transition-all duration-500 ease-out md:hidden",
            menuOpen ? "mt-2 grid-rows-[1fr] opacity-100" : "mt-0 grid-rows-[0fr] opacity-0",
          )}
        >
          <div className="min-h-0">
            <div className="glass rounded-[22px] bg-[#050c17]/95 p-3">
              <ul className="flex flex-col gap-1">
                {NAV_ITEMS.map((item) => {
                  const active = section === item.id;
                  const Icon = item.icon;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => {
                          onNavigate(item.id);
                          setMenuOpen(false);
                        }}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-[15px] font-medium transition-colors duration-300",
                          active
                            ? "bg-cyan-400/10 text-white shadow-[inset_0_0_0_1px_rgba(103,232,249,0.2)]"
                            : "text-slate-300 hover:bg-white/[0.05] hover:text-white",
                        )}
                      >
                        <Icon
                          size={17}
                          aria-hidden="true"
                          className={active ? "text-cyan-300" : "text-slate-400"}
                        />
                        <span>{item.label}</span>
                        {active ? (
                          <span
                            aria-hidden="true"
                            className="ml-auto h-1.5 w-1.5 rounded-full bg-cyan-300 shadow-[0_0_10px_2px_rgba(103,232,249,0.7)]"
                          />
                        ) : null}
                      </button>
                    </li>
                  );
                })}

                {/* Novo item no menu móvel: Login / Perfil */}
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      onAccount();
                      setMenuOpen(false);
                    }}
                    aria-current={accountActive ? "page" : undefined}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-[15px] font-medium transition-colors duration-300",
                      accountActive
                        ? "bg-cyan-400/10 text-white shadow-[inset_0_0_0_1px_rgba(103,232,249,0.2)]"
                        : "text-slate-300 hover:bg-white/[0.05] hover:text-white",
                    )}
                  >
                    <UserRound
                      size={17}
                      aria-hidden="true"
                      className={accountActive ? "text-cyan-300" : "text-slate-400"}
                    />
                    <span>Login / Perfil</span>
                    {accountActive ? (
                      <span
                        aria-hidden="true"
                        className="ml-auto h-1.5 w-1.5 rounded-full bg-cyan-300 shadow-[0_0_10px_2px_rgba(103,232,249,0.7)]"
                      />
                    ) : null}
                  </button>
                </li>
              </ul>

              {/* Controle do tema de Natal no celular */}
              <div className="mt-2 flex items-center justify-between gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.02] px-4 py-3">
                <span className="inline-flex items-center gap-2.5 text-[13px] text-slate-200">
                  <Snowflake
                    size={16}
                    aria-hidden="true"
                    className={christmas ? "text-cyan-200" : "text-slate-500"}
                  />
                  Efeitos de Natal
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={christmas}
                  aria-label="Efeitos de Natal"
                  onClick={toggleChristmas}
                  className={cn(
                    "relative h-6 w-11 flex-none rounded-full border transition-colors duration-300",
                    christmas
                      ? "border-cyan-300/40 bg-cyan-400/25"
                      : "border-white/10 bg-white/[0.05]",
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute top-1/2 h-4 w-4 -translate-y-1/2 rounded-full bg-white shadow-[0_0_10px_rgba(103,232,249,0.8)] transition-all duration-300",
                      christmas ? "left-[calc(100%-1.125rem)]" : "left-1",
                    )}
                  />
                </button>
              </div>

              <div className="mt-2 flex items-center justify-between gap-3 border-t border-white/[0.06] px-2 pt-3">
                <p className="text-[11.5px] text-slate-400">Sem cadastro. Sem custo.</p>
                <button
                  type="button"
                  className="btn-primary btn-sm"
                  onClick={() => {
                    onNavigate("projetos");
                    setMenuOpen(false);
                  }}
                >
                  Explorar
                  <ArrowUpRight size={14} strokeWidth={2.2} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
