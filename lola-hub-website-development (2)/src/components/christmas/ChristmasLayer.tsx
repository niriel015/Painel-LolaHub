import { ChristmasTree, GiftBox } from "@/components/christmas/Decor";
import { Snowfall } from "@/components/christmas/Snowfall";
import { useChristmas } from "@/context/ChristmasContext";

/**
 * Camada fixa de Natal exibida atrás do conteúdo: neve caindo e enfeites nos
 * cantos. Como fica atrás dos painéis e não recebe cliques, não atrapalha a
 * leitura nem o funcionamento de nada.
 */
export function ChristmasLayer() {
  const { enabled } = useChristmas();
  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-[1] overflow-hidden"
    >
      <Snowfall className="absolute inset-0 h-full w-full" />

      <div className="absolute -bottom-1 left-2 hidden opacity-80 xl:block">
        <ChristmasTree className="holiday-cycle h-44" />
      </div>
      <div className="absolute right-3 -bottom-2 hidden rotate-[3deg] opacity-90 lg:block">
        <GiftBox className="h-24" tone="blue" />
      </div>
      <div className="absolute top-44 right-5 hidden opacity-60 xl:block">
        <ChristmasTree className="holiday-cycle h-24" />
      </div>
      <div className="absolute top-44 left-6 hidden rotate-[-4deg] opacity-50 lg:block">
        <GiftBox className="h-14" tone="red" />
      </div>
    </div>
  );
}
