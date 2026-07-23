import type { ReactNode } from 'react';
import { Table } from 'react-bootstrap';

export interface DataTableColumn<T> {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
}

interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  rows: T[];
  getRowId: (row: T) => string;
  selectedId: string | null;
  onSelectRow: (id: string) => void;
  emptyMessage?: string;
}

// One generic table used for both Positions and CV lists (req #39) — selecting a
// row is how the accompanying Toolbar knows what to act on, instead of per-row buttons.
export function DataTable<T>({ columns, rows, getRowId, selectedId, onSelectRow, emptyMessage }: DataTableProps<T>) {
  if (rows.length === 0) {
    return <p className="text-muted">{emptyMessage ?? 'No data yet.'}</p>;
  }

  return (
    <Table hover responsive>
      <thead>
        <tr>
          {columns.map((column) => (
            <th key={column.key}>{column.header}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => {
          const id = getRowId(row);
          return (
            <tr
              key={id}
              onClick={() => onSelectRow(id)}
              className={id === selectedId ? 'table-active' : undefined}
              style={{ cursor: 'pointer' }}
            >
              {columns.map((column) => (
                <td key={column.key}>{column.render(row)}</td>
              ))}
            </tr>
          );
        })}
      </tbody>
    </Table>
  );
}
