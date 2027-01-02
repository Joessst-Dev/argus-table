// Type-level checks, run by `typecheck` (and as an empty test by vitest).
import { test } from 'vitest';
import { createRef } from 'react';
import {
  ArgusColumn,
  ArgusTable,
  type ArgusPlugin,
  type ArgusTableElement,
  type ChildrenRequest,
  type ChildrenResponse,
  type ColumnDef,
  type ReactColumnDef,
  type RowClickDetail,
} from './index.js';

interface Order {
  id: string;
  total: number;
}

const orders: Order[] = [];
const columns: ColumnDef<Order>[] = [{ id: 'total', accessor: (o) => o.total }];

export const inferred = (
  <ArgusTable
    columns={columns}
    data={orders}
    onRowClick={(e) => {
      // The row type is inferred from `data` and `columns`.
      const row = e.detail.row satisfies Order;
      const detail = e.detail satisfies RowClickDetail<Order>;
      return [row, detail];
    }}
    onCellClick={(e) => e.detail.row.total.toFixed()}
    onSortingChange={(e) => e.detail.sorting.map((s) => s.id)}
    onColumnSizingChange={(e) => e.detail.columnSizing}
    onColumnOrderChange={(e) => e.detail.columnOrder}
    selectionMode="multi"
    selectionCheckboxes
    onSelectionChange={(e) => e.detail.selection.join()}
    onRangeChange={(e) => e.detail.first + e.detail.last}
    onLoadError={(e) => e.detail.error}
    onColumnResizeEnd={(e) => e.detail.columnIds.join()}
    onFormulaColumnAdd={(e) => {
      // The formula editor's proposals carry React columns.
      const next = e.detail.columns satisfies readonly ReactColumnDef<Order>[];
      return next;
    }}
    onFormulaColumnChange={(e) => e.detail.previous.id}
    onFormulaColumnRemove={(e) => e.detail.column.id}
  />
);

export const ref = createRef<ArgusTableElement<Order>>();
export const withRef = <ArgusTable<Order> ref={ref} data={orders} />;

export const wrongRows = (
  // @ts-expect-error: `data` must hold the row type given explicitly.
  <ArgusTable<Order> data={[{ id: 1 }]} />
);

// A plugin for the row type, kept outside the component so its identity is stable.
const logKeys: ArgusPlugin<Order> = {
  name: 'log-keys',
  keydown: (event, target, host) => {
    host.element.data.map((o) => o.total);
    return event.key === target.columnId;
  },
};
export const withPlugins = <ArgusTable data={orders} plugins={[logKeys]} />;

export const wrongPlugin = (
  // @ts-expect-error: a plugin needs a name.
  <ArgusTable data={orders} plugins={[{ keydown: () => true }]} />
);

// @ts-expect-error: not an event of the table.
export const unknownEvent = <ArgusTable onRowDoubleClick={() => undefined} />;

// @ts-expect-error: density is a keyword.
export const badDensity = <ArgusTable density="cozy" />;

export const column = (
  <ArgusColumn<Order>
    columnId="total"
    header="Total"
    accessor={(o) => o.total}
    width="auto"
    pin="end"
    align="end"
    sortable
  />
);

// @ts-expect-error: `pin` is 'start' or 'end'.
export const badPin = <ArgusColumn columnId="x" pin="left" />;

// JSX in cells and headers: the row type flows into `cell`.
const jsxColumns: ReactColumnDef<Order>[] = [
  { id: 'id', header: <b>Order</b>, cell: (o) => <a href={`/orders/${o.id}`}>{o.id}</a> },
  {
    id: 'total',
    header: () => <i>Total</i>,
    cell: (o, ctx) => <span title={ctx.rowId}>{o.total}</span>,
  },
];
export const withJsx = <ArgusTable data={orders} columns={jsxColumns} />;

export const jsxInline = (
  <ArgusTable<Order>
    data={orders}
    columns={[{ id: 'total', cell: (o) => <b>{o.total.toFixed(2)}</b> }]}
  />
);

export const wrongJsxRow = (
  <ArgusTable<Order>
    data={orders}
    // @ts-expect-error: an Order has no `name`.
    columns={[{ id: 'x', cell: (o) => <b>{o.name}</b> }]}
  />
);

export const jsxColumn = (
  <ArgusColumn<Order> columnId="total" header={<b>Total</b>} cell={(o) => <b>{o.total}</b>} />
);

// A tree from a `dataSource`: `hasChildren` and `getChildren` get the row type.
const loadChildren = (request: ChildrenRequest<Order>): Promise<ChildrenResponse<Order>> =>
  Promise.resolve({ rows: orders.filter((o) => o.id.startsWith(`${request.parentId}.`)) });
export const remoteTree = (
  <ArgusTable
    columns={columns}
    dataSource={{
      getRows: () => Promise.resolve({ rows: orders }),
      hasChildren: (o) => o.total > 0,
      getChildren: (request) => {
        const parent = request.parent satisfies Order;
        return parent.total > 0 ? loadChildren(request) : Promise.resolve({ rows: [] });
      },
    }}
    onLoadError={(e) => e.detail.parentId?.length}
  />
);

export const wrongChildren = (
  <ArgusTable<Order>
    dataSource={{
      getRows: () => Promise.resolve({ rows: orders }),
      // @ts-expect-error: an Order has no `name`.
      getChildren: ({ parent }) => Promise.resolve({ rows: parent.name ? orders : [] }),
    }}
  />
);

export const wrongChildRows = (
  <ArgusTable<Order>
    dataSource={{
      getRows: () => Promise.resolve({ rows: orders }),
      // @ts-expect-error: children are Orders too.
      getChildren: () => Promise.resolve({ rows: [{ id: 1 }] }),
    }}
  />
);

const noop = () => undefined;
// @ts-expect-error: `contentRenderer` is the wrapper's own.
export const noRenderer = <ArgusTable contentRenderer={{ render: noop, release: noop }} />;

test('types compile', () => {
  // Checked by `tsc`; nothing to run.
});
