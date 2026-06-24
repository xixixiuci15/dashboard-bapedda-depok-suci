export const KECAMATAN = [
  "Beji",
  "Bojongsari",
  "Cilodong",
  "Cimanggis",
  "Cinere",
  "Cipayung",
  "Limo",
  "Pancoran Mas",
  "Sawangan",
  "Sukmajaya",
  "Tapos",
];

export const PROGRAMS = [
  "Peningkatan Transportasi Publik",
  "Pembangunan Infrastruktur Jalan",
  "Program Kesehatan Masyarakat",
] as const;

export const PERIODES = ["Q1 2026", "Q2 2026", "Q3 2026"] as const;

export type Program = (typeof PROGRAMS)[number];
export type Periode = (typeof PERIODES)[number];

export const PROGRAM_META: Record<Program, { unit: string; label: string }> = {
  "Peningkatan Transportasi Publik": { unit: "armada", label: "Armada" },
  "Pembangunan Infrastruktur Jalan": { unit: "km", label: "Km Jalan" },
  "Program Kesehatan Masyarakat": { unit: "posyandu", label: "Posyandu" },
};

// Deterministic pseudo-random based on string seed
function seeded(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 10000) / 10000;
}

function baseTarget(program: Program, kec: string): number {
  const r = seeded(program + kec);
  switch (program) {
    case "Peningkatan Transportasi Publik":
      return Math.round(20 + r * 40); // 20-60 armada
    case "Pembangunan Infrastruktur Jalan":
      return Math.round(10 + r * 25); // 10-35 km
    case "Program Kesehatan Masyarakat":
      return Math.round(15 + r * 30); // 15-45 posyandu
  }
}

function realisasi(program: Program, kec: string, periode: Periode): number {
  const target = baseTarget(program, kec);
  const r = seeded(program + kec + periode);
  // ratio 0.55 - 1.05
  const ratio = 0.55 + r * 0.5;
  return Math.round(target * ratio);
}

export type Row = {
  wilayah: string;
  target: number;
  realisasi: number;
  gap: number;
  capaian: number;
  status: "On Track" | "At Risk" | "Below Target";
};

export function statusOf(capaian: number): Row["status"] {
  if (capaian >= 90) return "On Track";
  if (capaian >= 70) return "At Risk";
  return "Below Target";
}

export function getRows(program: Program, periode: Periode, wilayah: string): Row[] {
  const list = wilayah === "Semua Wilayah" ? KECAMATAN : KECAMATAN.filter((k) => k === wilayah);
  return list.map((k) => {
    const t = baseTarget(program, k);
    const r = realisasi(program, k, periode);
    const capaian = Math.round((r / t) * 1000) / 10;
    return {
      wilayah: k,
      target: t,
      realisasi: r,
      gap: t - r,
      capaian,
      status: statusOf(capaian),
    };
  });
}

export function getTrend(program: Program, kec: string) {
  return PERIODES.map((p) => {
    const t = baseTarget(program, kec);
    const r = realisasi(program, kec, p);
    return {
      periode: p,
      target: t,
      realisasi: r,
      capaian: Math.round((r / t) * 1000) / 10,
    };
  });
}