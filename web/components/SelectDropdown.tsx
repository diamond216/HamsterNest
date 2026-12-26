"use client";

import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";

export type SelectOption = {
  id: string;
  label: string;
  badge?: string;
  dot?: string;
  icon?: ReactNode;
  fontFamily?: string;
};

export type SelectGroup = {
  label?: string;
  twoColumn?: boolean;
  items: SelectOption[];
};

type SelectDropdownProps = {
  id?: string;
  ariaLabel?: string;
  ariaLabelledBy?: string;
  value: string;
  placeholder: string;
  groups: SelectGroup[];
  error?: boolean;
  searchable?: boolean;
  searchPlaceholder?: string;
  noMatchText?: string;
  autoBadge?: string;
  showDot?: boolean;
  className?: string;
  onChange: (value: string) => void;
};

export default function SelectDropdown({
  id,
  ariaLabel,
  ariaLabelledBy,
  value,
  placeholder,
  groups,
  error = false,
  searchable = false,
  searchPlaceholder = "",
  noMatchText = "No match",
  autoBadge,
  showDot = false,
  className = "",
  onChange,
}: SelectDropdownProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIdx, setActiveIdx] = useState(0);

  const instanceId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const trigRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const filteredGroups = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!searchable || !q) return groups;
    return groups
      .map((g) => ({
        ...g,
        items: g.items.filter((it) => it.label.toLowerCase().includes(q)),
      }))
      .filter((g) => g.items.length > 0);
  }, [groups, query, searchable]);

  const flatItems = useMemo(
    () => filteredGroups.flatMap((g) => g.items),
    [filteredGroups],
  );

  const selectedOption = useMemo(() => {
    for (const g of groups) {
      const hit = g.items.find((it) => it.id === value);
      if (hit) return hit;
    }
    return null;
  }, [groups, value]);

  useEffect(() => {
    const onOtherOpen = (ev: Event) => {
      const ce = ev as CustomEvent<string>;
      if (ce.detail !== instanceId) {
        setOpen(false);
        setQuery("");
      }
    };
    window.addEventListener("hn:dropdown-open", onOtherOpen);
    return () => window.removeEventListener("hn:dropdown-open", onOtherOpen);
  }, [instanceId]);

  useEffect(() => {
    if (!open) return;
    const onDocDown = (ev: Event) => {
      if (rootRef.current && !rootRef.current.contains(ev.target as Node)) {
        setOpen(false);
        setQuery("");
      }
    };
    document.addEventListener("pointerdown", onDocDown, true);
    return () => document.removeEventListener("pointerdown", onDocDown, true);
  }, [open]);

  useEffect(() => {
    if (open && searchable) {
      searchRef.current?.focus();
    }
  }, [open, searchable]);

  const commit = (nextVal: string) => {
    onChange(nextVal);
    setOpen(false);
    setQuery("");
    trigRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape" && open) {
      e.preventDefault();
      setOpen(false);
      setQuery("");
      trigRef.current?.focus();
      return;
    }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) {
        const idx = flatItems.findIndex((it) => it.id === value);
        setActiveIdx(Math.max(0, idx));
        setOpen(true);
        return;
      }
      if (!flatItems.length) return;
      const d = e.key === "ArrowDown" ? 1 : -1;
      setActiveIdx((cur) => (cur + d + flatItems.length) % flatItems.length);
      return;
    }
    if (e.key === "Enter" && open) {
      e.preventDefault();
      const chosen = flatItems[activeIdx];
      if (chosen) commit(chosen.id);
    }
  };

  return (
    <div ref={rootRef} className={`up-org-field${className ? ` ${className}` : ""}`} onKeyDown={handleKeyDown}>
      <button
        ref={trigRef}
        type="button"
        id={id}
        className={`up-org-trig${error ? " is-err" : ""}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        onClick={() => {
          const nextOpen = !open;
          if (nextOpen) {
            window.dispatchEvent(new CustomEvent("hn:dropdown-open", { detail: instanceId }));
            const idx = flatItems.findIndex((it) => it.id === value);
            setActiveIdx(Math.max(0, idx));
            setQuery("");
          }
          setOpen(nextOpen);
        }}
      >
        <span className="up-org-trig__val">
          {selectedOption ? (
            <>
              {selectedOption.icon ? (
                selectedOption.icon
              ) : (showDot || selectedOption.dot) ? (
                <span
                  className="up-org-trig__dot"
                  style={selectedOption.dot ? { background: selectedOption.dot } : undefined}
                  aria-hidden="true"
                />
              ) : null}
              <span>{selectedOption.label}</span>
              {autoBadge && <em className="up-org-trig__auto">{autoBadge}</em>}
            </>
          ) : (
            <span className="up-org-trig__ph">{placeholder}</span>
          )}
        </span>
        <svg
          className="up-org-trig__chev"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {open && (
        <div className="up-org-pop" role="listbox" aria-label={ariaLabel} aria-labelledby={ariaLabelledBy}>
          {searchable && (
            <div style={{ padding: "2px 2px 6px" }}>
              <input
                ref={searchRef}
                type="text"
                className="up-well"
                value={query}
                placeholder={searchPlaceholder || placeholder}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIdx(0);
                }}
              />
            </div>
          )}
          {filteredGroups.length === 0 ? (
            <div style={{ padding: "10px 12px", fontSize: 13, color: "var(--t3)" }}>{noMatchText}</div>
          ) : (
            filteredGroups.map((grp, gi) => {
              const offset = filteredGroups.slice(0, gi).reduce((acc, g) => acc + g.items.length, 0);
              return (
                <div key={grp.label || gi} className={`up-org-grp${grp.twoColumn ? " up-org-grp--std" : ""}`}>
                  {grp.label && <div className="up-org-grp__t">{grp.label}</div>}
                  <div className="up-org-grp__items">
                    {grp.items.map((it, ii) => {
                      const flatIndex = offset + ii;
                      const selected = value === it.id;
                      return (
                        <button
                          key={it.id}
                          type="button"
                          role="option"
                          aria-selected={selected}
                          className={`up-org-opt${flatIndex === activeIdx ? " is-act" : ""}`}
                          onMouseEnter={() => setActiveIdx(flatIndex)}
                          onClick={() => commit(it.id)}
                        >
                          <span className="up-org-opt__l">
                            {it.icon ? (
                              it.icon
                            ) : it.dot ? (
                              <span className="up-rdot" style={{ background: it.dot }} aria-hidden="true" />
                            ) : null}
                            <span style={it.fontFamily ? { fontFamily: it.fontFamily } : undefined}>{it.label}</span>
                            {it.badge && <span className="up-org-opt__now">{it.badge}</span>}
                          </span>
                          {selected && (
                            <svg
                              className="up-org-opt__chk"
                              width="15"
                              height="15"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                            >
                              <path d="M20 6 9 17l-5-5" />
                            </svg>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
