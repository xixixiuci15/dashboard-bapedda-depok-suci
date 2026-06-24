import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { MapPin, TrendingUp, AlertTriangle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  getRows,
  KECAMATAN,
  PERIODES,
  PROGRAM_META,
  PROGRAMS,
  type Periode,
  type Program,
  type Row,
} from "@/lib/dashboard-data";

type Search = {
  program?: Program;
  periode?: Periode;
  wilayah?: string;
};

export const Route = createFileRoute("/")({
  validateSearch: (s: Record<string, unknown>): Search => ({
    program: (PROGRAMS as readonly string[]).includes(s.program as string)
      ? (s.program as Program)
      : undefined,
    periode: (PERIODES as readonly string[]).includes(s.periode as string)
      ? (s.periode as Periode)
      : undefined,
    wilayah: typeof s.wilayah === "string" ? s.wilayah : undefined,
  }),
  component: Dashboard,
});

function StatusBadge({ status }: { status: Row["status"] }) {
  const map = {
    "On Track": { dot: "bg-[oklch(var(--status-ontrack))]", text: "text-[oklch(var(--status-ontrack))]", bg: "bg-[oklch(var(--status-ontrack)/0.12)]" },
    "At Risk": { dot: "bg-[oklch(var(--status-atrisk))]", text: "text-[oklch(var(--status-atrisk))]", bg: "bg-[oklch(var(--status-atrisk)/0.15)]" },
    "Below Target": { dot: "bg-[oklch(var(--status-below))]", text: "text-[oklch(var(--status-below))]", bg: "bg-[oklch(var(--status-below)/0.12)]" },
  } as const;
  const s = map[status];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${s.bg} ${s.text}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
      {status}
    </span>
  );
}

function Dashboard() {
  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/" });

  const program: Program = search.program ?? PROGRAMS[0];
  const periode: Periode = search.periode ?? PERIODES[0];
  const wilayah = search.wilayah ?? "Semua Wilayah";

  const meta = PROGRAM_META[program];
  const rows = useMemo(() => getRows(program, periode, wilayah), [program, periode, wilayah]);
  const allRows = useMemo(() => getRows(program, periode, "Semua Wilayah"), [program, periode]);

  const totalWilayah = allRows.length;
  const avgCapaian =
    Math.round((allRows.reduce((a, r) => a + r.capaian, 0) / allRows.length) * 10) / 10;
  const belowTarget = allRows.filter((r) => r.capaian < 70).length;

  const setSearch = (patch: Partial<Search>) =>
    navigate({ search: (prev: Search) => ({ ...prev, ...patch }) });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Dashboard Monitoring</h1>
        <p className="text-sm text-muted-foreground">
          Pantau capaian program prioritas per wilayah di Kota Depok.
        </p>
      </div>

      {/* Filter bar */}
      <Card>
        <CardContent className="flex flex-col gap-3 p-4 md:flex-row md:items-end">
          <div className="flex-1 min-w-0">
            <label className="mb-1 block text-xs font-medium text-muted-foreground">Program</label>
            <Select value={program} onValueChange={(v) => setSearch({ program: v as Program })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {PROGRAMS.map((p) => (
                  <SelectItem key={p} value={p}>{p}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="w-full md:w-48">
            <label className="mb-1 block text-xs font-medium text-muted-foreground">Periode</label>
            <Select value={periode} onValueChange={(v) => setSearch({ periode: v as Periode })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {PERIODES.map((p) => (
                  <SelectItem key={p} value={p}>{p}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="w-full md:w-56">
            <label className="mb-1 block text-xs font-medium text-muted-foreground">Wilayah</label>
            <Select value={wilayah} onValueChange={(v) => setSearch({ wilayah: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="Semua Wilayah">Semua Wilayah</SelectItem>
                {KECAMATAN.map((k) => (
                  <SelectItem key={k} value={k}>{k}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <SummaryCard
          icon={<MapPin className="h-4 w-4" />}
          label="Total Wilayah"
          value={totalWilayah.toString()}
          hint="Kecamatan di Kota Depok"
        />
        <SummaryCard
          icon={<TrendingUp className="h-4 w-4" />}
          label="Rata-rata Capaian"
          value={`${avgCapaian}%`}
          hint={`Periode ${periode}`}
        />
        <SummaryCard
          icon={<AlertTriangle className="h-4 w-4" />}
          label="Wilayah di Bawah Target"
          value={belowTarget.toString()}
          hint="Capaian < 70%"
          accent
        />
      </div>

      {/* Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Target vs Realisasi per Kecamatan
          </CardTitle>
          <p className="text-xs text-muted-foreground">
            Satuan: {meta.label} · {program} · {periode}
          </p>
        </CardHeader>
        <CardContent>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={allRows} margin={{ top: 10, right: 10, left: 0, bottom: 40 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.92 0.01 250)" />
                <XAxis
                  dataKey="wilayah"
                  angle={-30}
                  textAnchor="end"
                  height={60}
                  tick={{ fontSize: 11 }}
                />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="target" name="Target" fill="oklch(0.36 0.08 248)" radius={[3, 3, 0, 0]} />
                <Bar dataKey="realisasi" name="Realisasi" fill="oklch(0.7 0.18 45)" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Detail Capaian per Wilayah</CardTitle>
          <p className="text-xs text-muted-foreground">
            Klik baris untuk melihat detail kecamatan.
          </p>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Wilayah</TableHead>
                <TableHead className="text-right">Target ({meta.unit})</TableHead>
                <TableHead className="text-right">Realisasi ({meta.unit})</TableHead>
                <TableHead className="text-right">Gap</TableHead>
                <TableHead className="text-right">% Capaian</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((r) => (
                <TableRow
                  key={r.wilayah}
                  className="cursor-pointer"
                  onClick={() =>
                    navigate({
                      to: "/detail/$wilayah",
                      params: { wilayah: r.wilayah },
                      search: { program, periode },
                    })
                  }
                >
                  <TableCell className="font-medium">{r.wilayah}</TableCell>
                  <TableCell className="text-right">{r.target}</TableCell>
                  <TableCell className="text-right">{r.realisasi}</TableCell>
                  <TableCell className="text-right">{r.gap}</TableCell>
                  <TableCell className="text-right">{r.capaian}%</TableCell>
                  <TableCell><StatusBadge status={r.status} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

function SummaryCard({
  icon,
  label,
  value,
  hint,
  accent,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  hint: string;
  accent?: boolean;
}) {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-muted-foreground">{label}</span>
          <span
            className={`flex h-8 w-8 items-center justify-center rounded-md ${
              accent ? "bg-accent text-accent-foreground" : "bg-primary text-primary-foreground"
            }`}
          >
            {icon}
          </span>
        </div>
        <div className="mt-3 text-3xl font-semibold text-foreground">{value}</div>
        <div className="mt-1 text-xs text-muted-foreground">{hint}</div>
      </CardContent>
    </Card>
  );
}
