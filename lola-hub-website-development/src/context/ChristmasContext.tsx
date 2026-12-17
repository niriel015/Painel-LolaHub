import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

type ChristmasContextValue = {
  /** Efeitos de Natal ligados ou desligados. */
  enabled: boolean;
  toggle: () => void;
  setEnabled: (value: boolean) => void;
};

const STORAGE_KEY = "lola-hub:christmas";

const ChristmasContext = createContext<ChristmasContextValue | null>(null);

export function useChristmas(): ChristmasContextValue {
  const context = useContext(ChristmasContext);
  if (!context) throw new Error("useChristmas deve ser usado dentro de ChristmasProvider.");
  return context;
}

function readInitialPreference(): boolean {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored === null ? true : stored === "1";
  } catch {
    return true;
  }
}

/**
 * Tema de Natal do Lola Hub. Os enfeites são uma camada adicional: quando
 * desligados, o site volta exatamente ao visual azul original. A preferência
 * fica salva no navegador.
 */
export function ChristmasProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabled] = useState<boolean>(readInitialPreference);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, enabled ? "1" : "0");
    } catch {
      // Sem armazenamento: a preferência vale só para esta visita.
    }
    document.documentElement.dataset.christmas = enabled ? "on" : "off";
  }, [enabled]);

  const toggle = useCallback(() => setEnabled((current) => !current), []);

  const value = useMemo<ChristmasContextValue>(
    () => ({ enabled, toggle, setEnabled }),
    [enabled, toggle],
  );

  return <ChristmasContext.Provider value={value}>{children}</ChristmasContext.Provider>;
}
