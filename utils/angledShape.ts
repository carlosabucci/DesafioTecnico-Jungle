// Shared geometry for the site's chamfered (bottom-left / top-right cut)
// shape used by buttons, panels, and glow layers. `offset` expands the
// shape outward (for glow halos) or leaves it at the exact edge (offset 0).
export function hexPoints(w: number, h: number, cut: number, offset: number) {
  const left = -offset;
  const top = -offset;
  const right = w + offset;
  const bottom = h + offset;
  const c = cut + offset * 1.4;
  return `${left},${top} ${right - c},${top} ${right},${top + c} ${right},${bottom} ${left + c},${bottom} ${left},${bottom - c}`;
}
