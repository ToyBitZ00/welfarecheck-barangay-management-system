import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@/components/ui/primitives";
import type {
  BlotterSummarySnapshot,
  CertificatesSummarySnapshot,
  PopulationSummarySnapshot,
  ReportSnapshotTablesProps,
} from "./types";

export default function ReportSnapshotTables({
  typeCode,
  snapshot,
}: ReportSnapshotTablesProps) {
  if (!snapshot) {
    return <p className="text-sm text-gray-600">No snapshot generated yet.</p>;
  }

  if (typeCode === "blotter_summary") {
    const data = snapshot as BlotterSummarySnapshot;
    return (
      <div className="grid gap-6">
        <KeyValueTable
          title="Overview"
          rows={[
            ["Total entries", data.total],
            ["Formal complaint", data.by_type.formal_complaint],
            ["Record only", data.by_type.record_only],
          ]}
        />
        <KeyValueTable
          title="Formal complaints by status"
          rows={[
            ["Open", data.formal_by_status.open],
            ["Under mediation", data.formal_by_status.under_mediation],
            ["Settled", data.formal_by_status.settled],
            ["Endorsed", data.formal_by_status.endorsed],
            ["Dismissed", data.formal_by_status.dismissed],
          ]}
        />
        <NamedCountTable
          title="By category"
          headers={["Category", "Code", "Count"]}
          rows={data.by_category.map((row) => [row.name, row.code, row.count])}
        />
      </div>
    );
  }

  if (typeCode === "certificates_summary") {
    const data = snapshot as CertificatesSummarySnapshot;
    return (
      <div className="grid gap-6">
        <KeyValueTable
          title="Overview"
          rows={[
            ["Total issued/released", data.total],
            ["Fees total", formatFee(data.fees_total)],
          ]}
        />
        <NamedCountTable
          title="By type"
          headers={["Type", "Code", "Count", "Fees"]}
          rows={data.by_type.map((row) => [
            row.name,
            row.code,
            row.count,
            formatFee(row.fees),
          ])}
        />
        <NamedCountTable
          title="By purpose"
          headers={["Purpose", "Count"]}
          rows={data.by_purpose.map((row) => [row.purpose, row.count])}
        />
      </div>
    );
  }

  const data = snapshot as PopulationSummarySnapshot;
  return (
    <div className="grid gap-6">
      <KeyValueTable
        title="Overview"
        rows={[
          ["As of", data.as_of],
          ["Total residents", data.total],
          ["Households", data.households],
        ]}
      />
      <KeyValueTable
        title="By sex"
        rows={[
          ["Male", data.by_sex.male],
          ["Female", data.by_sex.female],
          ["Unspecified", data.by_sex.unspecified],
        ]}
      />
      <KeyValueTable
        title="By civil status"
        rows={Object.entries(data.by_civil_status).map(([key, value]) => [
          key,
          value,
        ])}
      />
      <KeyValueTable
        title="By age group"
        rows={[
          ["0-14", data.by_age_group["0-14"]],
          ["15-17", data.by_age_group["15-17"]],
          ["18-59", data.by_age_group["18-59"]],
          ["60+", data.by_age_group["60+"]],
        ]}
      />
      <KeyValueTable
        title="Sectors"
        rows={[
          ["Voters", data.sectors.voters],
          ["PWD", data.sectors.pwd],
          ["Solo parent", data.sectors.solo_parent],
          ["Senior", data.sectors.senior],
          ["4Ps", data.sectors.four_ps],
        ]}
      />
      <NamedCountTable
        title="By purok"
        headers={["Purok", "Count"]}
        rows={data.by_purok.map((row) => [row.purok, row.count])}
      />
    </div>
  );
}

function KeyValueTable({
  title,
  rows,
}: {
  title: string;
  rows: Array<[string, string | number]>;
}) {
  return (
    <section>
      <h3 className="mb-2 text-sm font-semibold">{title}</h3>
      <Table className="w-full border-collapse text-sm">
        <TableHead>
          <TableRow className="border-b text-left">
            <TableHeaderCell className="py-2 pr-4 font-medium">
              Item
            </TableHeaderCell>
            <TableHeaderCell className="py-2 font-medium">
              Count
            </TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map(([label, value]) => (
            <TableRow key={label} className="border-b">
              <TableCell className="py-2 pr-4">{label}</TableCell>
              <TableCell className="py-2">{value}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </section>
  );
}

function NamedCountTable({
  title,
  headers,
  rows,
}: {
  title: string;
  headers: string[];
  rows: Array<Array<string | number>>;
}) {
  return (
    <section>
      <h3 className="mb-2 text-sm font-semibold">{title}</h3>
      {rows.length === 0 ? (
        <p className="text-sm text-gray-600">No rows.</p>
      ) : (
        <Table className="w-full border-collapse text-sm">
          <TableHead>
            <TableRow className="border-b text-left">
              {headers.map((header) => (
                <TableHeaderCell key={header} className="py-2 pr-4 font-medium">
                  {header}
                </TableHeaderCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((row, index) => (
              <TableRow key={index} className="border-b">
                {row.map((cell, cellIndex) => (
                  <TableCell key={cellIndex} className="py-2 pr-4">
                    {cell}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </section>
  );
}

function formatFee(value: number) {
  return Number(value).toLocaleString("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}
