export type AppointmentMode = "onsite" | "remote";
export type AppointmentSlots = Record<AppointmentMode, string[] | null>;
export function combineAppointmentSlots(slots: AppointmentSlots, now = Date.now()) {
  const byTime = new Map<number, AppointmentMode[]>();
  for (const mode of ["onsite", "remote"] as const) {
    for (const value of slots[mode] ?? []) {
      const time = Date.parse(value);
      if (!Number.isFinite(time) || time <= now) continue;
      const modes = byTime.get(time) ?? [];
      if (!modes.includes(mode)) modes.push(mode);
      byTime.set(time, modes);
    }
  }
  return [...byTime.entries()].sort(([a], [b]) => a - b).map(([time, modes]) => ({ time, modes }));
}
