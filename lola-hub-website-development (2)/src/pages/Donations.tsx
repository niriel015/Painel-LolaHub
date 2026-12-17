import {
  Check,
  CircleDollarSign,
  HeartHandshake,
  Lock,
  QrCode,
  ReceiptText,
  ShieldCheck,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react";
import { AnimatedNumber } from "@/components/AnimatedNumber";
import { CopyButton } from "@/components/CopyButton";
import { Reveal } from "@/components/Reveal";
import { SectionHeading } from "@/components/SectionHeading";
import { donationSettings, getSupporters, getTotalRaised } from "@/config/donations";
import { formatBRL, formatDate, initials } from "@/lib/format";
import { cn } from "@/utils/cn";

type DonationStep = {
  icon: LucideIcon;
  title: string;
  text: string;
};

const DONATION_STEPS: DonationStep[] = [
  {
    icon: UserRound,
    title: "Sem cadastro",
    text: "Ninguém precisa criar conta para doar nem para acompanhar o painel. O acesso ao hub continua livre para todos.",
  },
  {
    icon: ReceiptText,
    title: "Só entra o que foi confirmado",
    text: "A lista de apoiadores e o total arrecadado são calculados a partir de doações confirmadas. Nenhum valor é estimado ou inventado.",
  },
  {
    icon: CircleDollarSign,
    title: "Transparência total",
    text: "O total é a soma dos registros e a meta aparece ao lado do quanto já foi arrecadado. Não há pagamentos simulados.",
  },
];

const PIX_PREPARATION = [
  "Painel com total e meta de arrecadação",
  "Lista de apoiadores com nome e valor",
  "Chave Pix configurável, sem cadastro",
];

/**
 * Página de doações. Todos os números vêm de `src/config/donations.ts`.
 * Enquanto a integração Pix não estiver ativa, o site não gera cobranças:
 * o botão fica desativado e a lista de apoiadores permanece vazia.
 */
export function Donations() {
  const supporters = getSupporters(donationSettings);
  const totalRaised = getTotalRaised(donationSettings);
  const goal = donationSettings.goal > 0 ? donationSettings.goal : 0;
  const progress = goal > 0 ? Math.min(100, (totalRaised / goal) * 100) : 0;
  const remaining = Math.max(goal - totalRaised, 0);
  const goalReached = goal > 0 && totalRaised >= goal;
  const pixReady = donationSettings.pixEnabled && Boolean(donationSettings.pixKey);

  return (
    <div className="mx-auto max-w-6xl px-5 pt-28 pb-24 sm:px-8 sm:pt-36 lg:pt-40">
      <SectionHeading
        eyebrow="Apoio ao projeto"
        title={
          <>
            Doações <span className="text-gradient">do hub</span>
          </>
        }
        lead="O Lola Hub é gratuito e continua assim. Se o projeto ajuda você, pode retribuir com uma doação — sem cadastro, sem burocracia e com total transparência."
      />

      <div className="mt-10 grid gap-5 lg:grid-cols-[1.08fr_0.92fr] lg:gap-6">
        {/* ------------------------------------------------ PAINEL DE DOAÇÕES */}
        <Reveal className="h-full">
          <section
            aria-labelledby="painel-doacoes"
            className="panel flex h-full flex-col overflow-hidden p-6 sm:p-8"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -left-20 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(37,99,235,0.16),transparent_70%)]"
            />

            <div className="relative flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="eyebrow">Painel de doações</p>
                <h2
                  id="painel-doacoes"
                  className="mt-3 font-display text-[1.45rem] leading-tight font-semibold tracking-[-0.02em] text-white"
                >
                  Total arrecadado
                </h2>
              </div>
              <span
                className={cn(
                  "chip",
                  pixReady
                    ? "border-cyan-300/30 bg-cyan-400/10 text-cyan-100"
                    : "border-white/10 bg-white/[0.03] text-slate-300",
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "h-1.5 w-1.5 rounded-full",
                    pixReady
                      ? "bg-cyan-300 shadow-[0_0_10px_2px_rgba(103,232,249,0.85)]"
                      : "bg-slate-400",
                  )}
                />
                Pix {pixReady ? "disponível" : "em preparação"}
              </span>
            </div>

            <div className="relative mt-7">
              <p className="font-display text-[2.4rem] leading-none font-semibold tracking-[-0.035em] text-white sm:text-[3.1rem]">
                <AnimatedNumber value={totalRaised} decimals={2} prefix="R$ " duration={1300} />
              </p>
              <p className="mt-3 text-[13px] leading-relaxed text-slate-400">
                {supporters.length === 0
                  ? "Nenhuma doação foi registrada até agora."
                  : `${supporters.length} ${supporters.length === 1 ? "apoio registrado" : "apoios registrados"} até agora.`}
              </p>
            </div>

            {goal > 0 ? (
              <div className="relative mt-7">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                  <span className="font-mono text-[10.5px] tracking-[0.18em] text-slate-400 uppercase">
                    Meta de arrecadação
                  </span>
                  <span className="text-[13px] font-semibold text-cyan-100 tabular-nums">
                    {formatBRL(totalRaised)}{" "}
                    <span className="font-normal text-slate-400">de</span> {formatBRL(goal)}
                  </span>
                </div>

                <div
                  role="progressbar"
                  aria-label="Progresso da meta de doações"
                  aria-valuemin={0}
                  aria-valuemax={goal}
                  aria-valuenow={Math.min(totalRaised, goal)}
                  aria-valuetext={`${formatBRL(totalRaised)} de ${formatBRL(goal)}`}
                  className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/[0.06]"
                >
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-blue-500 via-cyan-300 to-blue-300 shadow-[0_0_18px_rgba(34,211,238,0.7)] transition-[width] duration-1000 ease-out"
                    style={{ width: `${progress}%` }}
                  />
                </div>

                <p className="mt-2.5 text-[12px] leading-relaxed text-slate-400">
                  {goalReached ? (
                    "Meta atingida. Obrigado por apoiar o hub."
                  ) : (
                    <>
                      Faltam{" "}
                      <span className="font-semibold text-slate-200 tabular-nums">
                        {formatBRL(remaining)}
                      </span>{" "}
                      para a meta.
                    </>
                  )}
                </p>
              </div>
            ) : null}

            <div className="relative mt-8 border-t border-white/[0.07] pt-6">
              <div className="flex items-center justify-between gap-3">
                <h3 className="flex items-center gap-2.5 font-display text-[1.05rem] font-semibold text-white">
                  <Users size={17} aria-hidden="true" className="text-cyan-300/80" />
                  Apoiadores
                </h3>
                <span className="chip font-mono">{supporters.length}</span>
              </div>

              {supporters.length === 0 ? (
                <div className="mt-5 flex flex-col items-center rounded-2xl border border-dashed border-white/[0.1] bg-white/[0.015] px-5 py-9 text-center">
                  <span className="icon-tile h-11 w-11">
                    <Users size={19} aria-hidden="true" />
                  </span>
                  <p className="mt-4 font-display text-[1.05rem] font-semibold text-white">
                    Ainda não há apoiadores.
                  </p>
                  <p className="mt-1.5 max-w-sm text-[13px] leading-relaxed text-slate-400">
                    Quando a primeira doação for confirmada, o nome e o valor aparecerão aqui, em
                    ordem de contribuição.
                  </p>
                </div>
              ) : (
                <ol className="mt-5 space-y-2.5">
                  {supporters.map((supporter, index) => {
                    const displayName = supporter.name.trim() || "Apoiador anônimo";
                    return (
                      <li
                        key={supporter.id}
                        className="flex items-center gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.02] px-4 py-3"
                      >
                        <span className="w-5 flex-none font-mono text-[11px] text-cyan-300/60">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <span
                          aria-hidden="true"
                          className="flex h-9 w-9 flex-none items-center justify-center rounded-full border border-cyan-300/20 bg-cyan-400/10 font-display text-[12px] font-semibold text-cyan-100"
                        >
                          {initials(displayName)}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13.5px] font-semibold text-white">
                            {displayName}
                          </span>
                          <span className="mt-0.5 block truncate text-[11.5px] text-slate-400">
                            {supporter.message?.trim()
                              ? supporter.message
                              : formatDate(supporter.date, "short")}
                          </span>
                        </span>
                        <span className="flex-none text-right">
                          <span className="block font-display text-[15px] font-semibold text-cyan-100 tabular-nums">
                            {formatBRL(supporter.amount)}
                          </span>
                          <span className="mt-0.5 block text-[10px] tracking-[0.14em] text-slate-400 uppercase">
                            doado
                          </span>
                        </span>
                      </li>
                    );
                  })}
                </ol>
              )}
            </div>
          </section>
        </Reveal>

        {/* ------------------------------------------------------ APOIE O HUB */}
        <Reveal delay={100} className="h-full">
          <section
            aria-labelledby="pix-title"
            className="panel flex h-full flex-col overflow-hidden p-6 sm:p-8"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 -right-20 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(56,189,248,0.16),transparent_70%)]"
            />

            <div className="relative flex items-start justify-between gap-3">
              <span className="icon-tile h-12 w-12">
                <HeartHandshake size={22} aria-hidden="true" />
              </span>
              <span
                className={cn(
                  "chip",
                  pixReady
                    ? "border-cyan-300/30 bg-cyan-400/10 text-cyan-100"
                    : "border-white/10 bg-white/[0.03] text-slate-300",
                )}
              >
                {pixReady ? "Pix ativo" : "Integração pendente"}
              </span>
            </div>

            <h2
              id="pix-title"
              className="relative mt-5 font-display text-[1.45rem] leading-tight font-semibold tracking-[-0.02em] text-white"
            >
              Apoie o hub
            </h2>

            {pixReady ? (
              <>
                <p className="relative mt-3 text-[13.5px] leading-relaxed text-slate-300/80">
                  As doações são feitas via Pix, direto pelo app do seu banco. Não há cadastro e o
                  valor é escolhido por você.
                </p>

                {donationSettings.pixKey ? (
                  <div className="relative mt-6">
                    <p className="font-mono text-[10.5px] tracking-[0.18em] text-slate-400 uppercase">
                      Chave Pix
                    </p>
                    <div className="mt-2 flex flex-col gap-2.5 sm:flex-row sm:items-center">
                      <code className="min-w-0 flex-1 rounded-2xl border border-cyan-300/15 bg-[#03080f]/80 px-4 py-3 font-mono text-[12.5px] break-all text-cyan-100">
                        {donationSettings.pixKey}
                      </code>
                      <CopyButton
                        code={donationSettings.pixKey}
                        label="Copiar chave"
                        variant="soft"
                      />
                    </div>
                    <p className="mt-3 text-[12px] leading-relaxed text-slate-400">
                      Assim que a doação for confirmada, o registro aparece na lista de apoiadores.
                    </p>
                  </div>
                ) : null}
              </>
            ) : (
              <>
                <p
                  id="pix-status"
                  className="relative mt-3 text-[13.5px] leading-relaxed text-slate-300/80"
                >
                  O Pix foi escolhido como meio de doação: rápido, sem cadastro e disponível para
                  qualquer pessoa com conta em banco. A integração ainda não foi ativada, então{" "}
                  <span className="text-slate-100">nenhuma cobrança é gerada</span> e nenhum valor é
                  arrecadado por aqui.
                </p>

                <div className="relative mt-6">
                  <button
                    type="button"
                    disabled
                    aria-describedby="pix-status"
                    className="btn-primary w-full"
                  >
                    <QrCode size={16} aria-hidden="true" />
                    Doar com Pix
                  </button>
                  <p className="mt-2.5 flex items-start gap-2 text-[12px] leading-relaxed text-slate-400">
                    <Lock size={13} aria-hidden="true" className="mt-0.5 flex-none" />
                    Botão desativado enquanto a integração Pix não está disponível. Nenhum pagamento
                    é simulado.
                  </p>
                </div>
              </>
            )}

            <ul className="relative mt-8 space-y-3 border-t border-white/[0.07] pt-6">
              {PIX_PREPARATION.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-[13px] leading-relaxed text-slate-200/90"
                >
                  <span className="mt-0.5 inline-flex h-5 w-5 flex-none items-center justify-center rounded-full border border-cyan-300/25 bg-cyan-400/10 text-cyan-200">
                    <Check size={12} strokeWidth={2.6} aria-hidden="true" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </section>
        </Reveal>
      </div>

      <Reveal delay={80} className="mt-5">
        <div className="panel flex items-start gap-3 px-5 py-4 text-[12.5px] leading-relaxed text-slate-400 sm:px-6">
          <ShieldCheck size={16} aria-hidden="true" className="mt-0.5 flex-none text-cyan-300/80" />
          <p>
            {pixReady
              ? "As doações via Pix são feitas por você, no app do seu banco, usando a chave exibida acima. O Lola Hub não processa pagamentos nem armazena dados bancários."
              : "O Lola Hub não processa pagamentos neste momento. Nenhum dado de pagamento é solicitado ou armazenado, e nenhum valor entra no painel sem confirmação."}
          </p>
        </div>
      </Reveal>

      {/* ------------------------------------------- COMO AS DOAÇÕES FUNCIONAM */}
      <section aria-labelledby="como-doacoes" className="mt-16">
        <Reveal>
          <p className="eyebrow">Como funciona</p>
          <h2
            id="como-doacoes"
            className="mt-4 font-display text-[1.7rem] leading-[1.1] font-semibold tracking-[-0.025em] text-white sm:text-[2.1rem]"
          >
            Doações claras do início ao fim.
          </h2>
        </Reveal>

        <div className="mt-7 grid gap-4 md:grid-cols-3 md:gap-5">
          {DONATION_STEPS.map((step, index) => {
            const Icon = step.icon;
            return (
              <Reveal key={step.title} delay={index * 80} className="h-full">
                <article className="panel h-full p-6">
                  <span className="icon-tile h-10 w-10">
                    <Icon size={18} aria-hidden="true" />
                  </span>
                  <p className="mt-4 font-mono text-[10.5px] tracking-[0.2em] text-cyan-200/60 uppercase">
                    Passo 0{index + 1}
                  </p>
                  <h3 className="mt-2 font-display text-[1.08rem] leading-tight font-semibold text-white">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-slate-300/75">{step.text}</p>
                </article>
              </Reveal>
            );
          })}
        </div>
      </section>
    </div>
  );
}
