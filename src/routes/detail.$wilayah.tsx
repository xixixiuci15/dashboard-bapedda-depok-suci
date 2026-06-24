import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Legend,
} from "recharts";
import { Button } from "@/components/ui/button";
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
  getTrend,
  PERIODES,
  PROGRAM_META,
  PROGRAMS,
  statusOf,
  type Periode,
  type Program,
  type Row,
} from "@/lib/dashboard-data";

type Search = { program?: Program; periode?: Periode };

export const Route = createFileRoute("/detail/$wilayah")({
  validateSearch: (s: Record<string, unknown>): Search => ({
    program: (PROGRAMS as readonly string[]).includes(s.program as string)
      ? (s.program as Program)
      : undefined,
    periode: (PERIODES as readonly string[]).includes(s.periode as string)
      ? (s.periode as Periode)
      : undefined,
  }),
  component: DetailWilayah,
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

function DetailWilayah() {
  const { wilayah } = Route.useParams();
  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/detail/$wilayah" });
  const program: Program = search.program ?? PROGRAMS[0];
  const meta = PROGRAM_META[program];

  const trend = getTrend(program, wilayah);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Button asChild variant="ghost" size="sm" className="mb-2 -ml-2">
            <Link to="/" search={{ program, periode: search.periode }}>
              <ArrowLeft className="h-4 w-4" />
              Kembali ke Dashboard
            </Link>
          </Button>
          <h1 className="text-2xl font-semibold text-foreground">
            Kecamatan {wilayah}
          </h1>
          <p className="text-sm text-muted-foreground">{program}</p>
        </div>
        <div className="w-64">
          <label className="mb-1 block text-xs font-medium text-muted-foreground">Program</label>
          <Select
            value={program}
            onValueChange={(v) =>
              navigate({ search: (prev: Search) => ({ ...prev, program: v as Program }) })
            }
          >
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {PROGRAMS.map((p) => (
                <SelectItem key={p} value={p}>{p}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Tren Capaian Q1–Q3 2026</CardTitle>
          <p className="text-xs text-muted-foreground">Satuan: {meta.label}</p>
        </CardHeader>
        <CardContent>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trend} margin={{ top: 10, right: 20, left: 0, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.92 0.01 250)" />
                <XAxis dataKey="periode" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line type="monotone" dataKey="target" name="Target" stroke="oklch(0.36 0.08 248)" strokeWidth={2} />
                <Line type="monotone" dataKey="realisasi" name="Realisasi" stroke="oklch(0.7 0.18 45)" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Breakdown per Periode</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Periode</TableHead>
                <TableHead className="text-right">Target ({meta.unit})</TableHead>
                <TableHead className="text-right">Realisasi ({meta.unit})</TableHead>
                <TableHead className="text-right">Gap</TableHead>
                <TableHead className="text-right">% Capaian</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {trend.map((t) => (
                <TableRow key={t.periode}>
                  <TableCell className="font-medium">{t.periode}</TableCell>
                  <TableCell className="text-right">{t.target}</TableCell>
                  <TableCell className="text-right">{t.realisasi}</TableCell>
                  <TableCell className="text-right">{t.target - t.realisasi}</TableCell>
                  <TableCell className="text-right">{t.capaian}%</TableCell>
                  <TableCell><StatusBadge status={statusOf(t.capaian)} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}