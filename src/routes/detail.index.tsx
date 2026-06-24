import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { KECAMATAN } from "@/lib/dashboard-data";

export const Route = createFileRoute("/detail/")({
  component: DetailIndex,
});

function DetailIndex() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Detail Wilayah</h1>
        <p className="text-sm text-muted-foreground">
          Pilih kecamatan untuk melihat tren capaian per periode.
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Kecamatan di Kota Depok</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {KECAMATAN.map((k) => (
            <Link
              key={k}
              to="/detail/$wilayah"
              params={{ wilayah: k }}
              className="flex items-center justify-between rounded-md border border-border bg-background px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent/10 hover:border-accent"
            >
              <span>{k}</span>
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </Link>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}