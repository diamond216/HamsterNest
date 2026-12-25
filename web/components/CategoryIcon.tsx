"use client";

type Props = {
  room: string;
  className?: string;
  colored?: boolean;
};

export function CategoryIcon({ room, className = "ico", colored = false }: Props) {
  const key = room.toLowerCase();
  const cls = colored ? `${className} up-cat-ico` : className;
  const props = {
    className: cls,
    width: 16,
    height: 16,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.85,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
    ...(colored ? { "data-cat": key } : {}),
  };

  if (key === "game") {
    return (
      <svg {...props}>
        <rect x="2" y="6" width="20" height="12" rx="4" />
        <path d="M6 12h4M8 10v4M15.5 11h.01M18 13h.01" />
      </svg>
    );
  }
  if (key === "iot") {
    return (
      <svg {...props}>
        <rect x="6" y="6" width="12" height="12" rx="2" />
        <path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 15h3M1 9h3M1 15h3" />
      </svg>
    );
  }
  if (key === "web" || key === "website") {
    return (
      <svg {...props}>
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
      </svg>
    );
  }
  if (key === "ai") {
    return (
      <svg {...props}>
        <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9Z" />
        <path d="M19 3v3M20.5 4.5h-3M5 18v2M6 19H4" />
      </svg>
    );
  }
  if (key === "idea") {
    return (
      <svg {...props}>
        <path d="M9 18h6M10 22h4" />
        <path d="M12 2a7 7 0 0 0-4 12.7c.7.5 1 1.2 1 2V18h6v-1.3c0-.8.3-1.5 1-2A7 7 0 0 0 12 2Z" />
      </svg>
    );
  }
  if (key === "other") {
    return (
      <svg {...props}>
        <circle cx="12" cy="12" r="9" />
        <path d="M8 12h.01M12 12h.01M16 12h.01" />
      </svg>
    );
  }
  return (
    <svg {...props}>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </svg>
  );
}
