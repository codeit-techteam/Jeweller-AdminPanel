import { Card } from "@/components/ui/card";

interface Column<T> {
  key: keyof T;
  header: string;
}

interface DataTableProps<T extends object> {
  columns: Column<T>[];
  data: T[];
  getRowKey?: (row: T, index: number) => string;
  onRowClick?: (row: T) => void;
}

export function DataTable<T extends object>({
  columns,
  data,
  getRowKey,
  onRowClick,
}: DataTableProps<T>) {
  return (
    <Card className="overflow-x-auto p-0">
      <table className="w-full min-w-[780px] text-left text-sm">
        <thead className="border-b border-slate-800 bg-slate-900">
          <tr>
            {columns.map((column) => (
              <th key={String(column.key)} className="px-4 py-3 font-medium text-slate-300">
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, idx) => (
            <tr
              key={getRowKey ? getRowKey(row, idx) : idx}
              className={`border-b border-slate-800/80 ${onRowClick ? "cursor-pointer transition hover:bg-slate-800/60" : ""}`}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
            >
              {columns.map((column) => (
                <td key={String(column.key)} className="px-4 py-3 text-slate-200">
                  {String(row[column.key] ?? "-")}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}
