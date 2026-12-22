import { tiers, type Work } from "./data/works";
import { draw } from "./art";
import { icHtml } from "./icons";
import { hasThai } from "./i18n";
import { Paths, BASE, asset } from "./paths";

type T = (s: string) => string;
export type CardOpts = { noRank?: boolean; upd?: string; href?: string | null; room?: string };

export const esc = (s: unknown) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
export const th = (s: string) => (hasThai(s) ? ' lang="th"' : "");
const rankIcon = (id: string, size = 16) => `<img class="rki" data-tier="${id}" src="${asset(`/img/rank-${id}.png`)}" srcset="${asset(`/img/rank-${id}@2x.png`)} 2x" width="${size}" height="${size}" alt="" decoding="async">`;

let seq = 0;

export function cardHtml(w: Work, i: number, t: T, o: CardOpts = {}) {
  const tier = tiers.find((x) => x.id === w.tier)!.name;
  const rank = o.noRank ? "new, not ranked yet" : tier;
  const rk = o.noRank ? "" : `<span class="pc__rk" title="${esc(t(tier))}">${rankIcon(w.tier, 18)}</span>`;
  const href = o.href === null ? "" : ` href="${esc(o.href ?? BASE + Paths.project(w.id))}"`;
  const did = `pcd-${w.id}-${++seq}`;
  const vtag = w.video ? `<span class="pc__vtag">${icHtml("play")}${esc(t("Video"))}</span>` : "";
  return `<div class="pc" data-id="${esc(w.id)}"><span class="pc__hl" aria-hidden="true"><span class="sp"></span><span class="pc__more"></span></span><a class="pc__link"${href} aria-describedby="${did}"${o.href === null ? ' aria-disabled="true"' : ""}><span class="pc__pic" aria-hidden="true">${draw(w, i % 7)}${vtag}</span><span class="pc__row"><h3 class="pc__name"${th(w.name)}>${esc(w.name)}<span class="vh">${esc(t(`, ${rank}`))}</span></h3>${rk}<span class="tag" data-room="${esc(o.room || w.room)}">${esc(t(o.room || w.room))}</span></span><span class="pc__meta"><span class="pc__by"${th(w.maker)}>${esc(w.maker)}</span><span class="pc__upd">${esc(t(o.upd || `Updated ${w.update.when}`))}</span></span></a><span class="vh" id="${did}">${esc(t(w.blurb))}</span></div>`;
}
