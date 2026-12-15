export function restaurantDisplayName(name: string | null | undefined): string | null | undefined {
  if (!name) return name;
  return name === "Himalayan Kitchen" ? "Mounoon" : name;
}
