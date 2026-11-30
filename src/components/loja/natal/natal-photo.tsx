import Image from "next/image";

/** Foto do prato de Natal, ou um quadro elegante enquanto a foto não chega. */
export function NatalPhoto({
  src,
  alt,
  name,
  sizes,
  priority = false,
  className = "",
}: {
  src: string | null;
  alt: string;
  name: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  if (src) {
    return (
      <Image
        src={src}
        alt={alt}
        fill
        priority={priority}
        sizes={sizes}
        className={`object-cover ${className}`}
      />
    );
  }
  return (
    <div
      role="img"
      aria-label={`${name}: foto em breve`}
      className="absolute inset-0 grid place-items-center"
      style={{
        background:
          "radial-gradient(80% 70% at 50% 35%, #5a1d24 0%, #2a0f12 55%, #12090a 100%)",
      }}
    >
      <div className="flex flex-col items-center gap-3 px-6 text-center">
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="size-8"
          fill="#f3dfa2"
        >
          <path d="M12 0c.9 6.6 4.5 10.2 12 12-7.5 1.8-11.1 5.4-12 12-.9-6.6-4.5-10.2-12-12C7.5 10.2 11.1 6.6 12 0z" />
        </svg>
        <span className="text-[11px] font-semibold tracking-widest text-[#f3dfa2]/80 uppercase">
          Foto em breve
        </span>
      </div>
    </div>
  );
}
