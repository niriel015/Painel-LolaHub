import { useEffect, useState } from "react";
import { initials } from "@/lib/format";
import { cn } from "@/utils/cn";

type UserAvatarProps = {
  name: string;
  src?: string | null;
  /** Classes de tamanho e tipografia; o formato arredondado é sempre aplicado. */
  className?: string;
};

/**
 * Foto de perfil com fallback de iniciais. A imagem vem de um link https
 * validado no cadastro/edição; se falhar, as iniciais continuam visíveis.
 */
export function UserAvatar({ name, src, className }: UserAvatarProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const showImage = Boolean(src) && !failed;

  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative inline-flex flex-none items-center justify-center overflow-hidden rounded-full border border-cyan-300/25 bg-[linear-gradient(135deg,rgba(56,189,248,0.35),rgba(37,99,235,0.25))] font-display leading-none font-semibold text-cyan-50 shadow-[inset_0_1px_0_rgba(255,255,255,0.15),0_0_24px_-8px_rgba(34,211,238,0.8)]",
        className ?? "h-10 w-10 text-[13px]",
      )}
    >
      <span>{initials(name)}</span>
      {showImage ? (
        <img
          src={src ?? undefined}
          alt=""
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : null}
    </span>
  );
}
