import { useEffect, useState } from "react";
import { LogoMark } from "@/components/Logo";
import { cn } from "@/utils/cn";

type CoverImageProps = {
  src: string;
  alt: string;
  className?: string;
  width?: number;
  height?: number;
  loading?: "lazy" | "eager";
};

/**
 * Capa de projeto que sempre preenche a mesma caixa 16:9.
 * Se o link da imagem falhar (ou não existir), mostra uma capa de reserva
 * com a marca do hub — o card não quebra e mantém as proporções.
 */
export function CoverImage({
  src,
  alt,
  className,
  width = 1200,
  height = 675,
  loading = "lazy",
}: CoverImageProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={cn(
          "flex h-full w-full items-center justify-center bg-[linear-gradient(135deg,#071523_0%,#0a2136_45%,#04070f_100%)]",
          className,
        )}
      >
        <span
          aria-hidden="true"
          className="flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-300/15 bg-white/[0.03]"
        >
          <LogoMark className="h-8 w-8 opacity-80" />
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading={loading}
      decoding="async"
      onError={() => setFailed(true)}
      className={cn("h-full w-full object-cover", className)}
    />
  );
}
