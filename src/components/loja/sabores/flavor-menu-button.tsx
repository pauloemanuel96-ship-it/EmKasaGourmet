import {
  FLAVOR_MENUS,
  flavorMenuPath,
  type FlavorMenu,
} from "@/modules/sabores/menu-request";

/** Botão dos produtos com vários sabores: abre o WhatsApp pedindo o cardápio. */
export function FlavorMenuButton({
  kind,
  size = "md",
  className = "",
}: {
  kind: FlavorMenu;
  size?: "sm" | "md";
  className?: string;
}) {
  return (
    <a
      href={flavorMenuPath(kind)}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center justify-center gap-2 rounded-full bg-[#1f7a4a] font-semibold text-white hover:bg-[#17633b] ${size === "sm" ? "min-h-10 px-4 text-sm" : "min-h-12 px-6"} ${className}`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="size-4 fill-current"
      >
        <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.3.8 3.2.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z" />
      </svg>
      {FLAVOR_MENUS[kind].label}
    </a>
  );
}
