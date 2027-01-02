# @argus-table/formulas

## 1.4.1

### Patch Changes

- Updated dependencies [fe32b96]
  - argus-table@1.4.1

## 1.4.0

### Minor Changes

- c3f6611: Formula columns can sort and filter with a `dataSource`: turn it on with `formulas({ server: true })`, and send each formula's syntax tree from `getRows` with `formulaTrees(table)`, so your server sorts and filters by it. The Formulas page documents the tree format and what the browser computes. When a formula the current sort or filters use changes, the table loads its rows again. Formula columns now also stop or start sorting as soon as a `dataSource` is set or removed, without setting `columns` again. The plugin grows by 0.50 kB min+gzip.

### Patch Changes

- ae76b1f: Row grouping with a `dataSource`: the server groups. `getRows` now gets `grouping` and `groupPath` (the group a request fills: `[]` for the top-level groups); answer a level of groups with `groups` (each `{ value, count, totals }`, and `rows: []`) and a group's rows with `rows`, as before. Top-level groups, the groups inside an open group and an open group's rows all load page by page as they scroll into view, with Retry on a failed page and `groupPath` in `argus-load-error`. New types `GroupData` and `GroupPathItem`. The column menu's Group by this column is offered with a `dataSource` too (not with `hasChildren` and `getChildren`). With a `dataSource`, formula columns can be grouped by only with `formulas({ server: true })`, like sorting and filtering, and changing such a column's formula while the rows are grouped by it reloads them.
- c2a7b25: Whole columns (`[[name]]`) include the child rows of a tree (`getSubRows` or `getParentId`), whether their parents are expanded or not, and are computed again when `getSubRows` or `getParentId` changes.
- Updated dependencies [8b2eae8]
- Updated dependencies [cae43e9]
- Updated dependencies [2579957]
- Updated dependencies [24e1c42]
- Updated dependencies [e221ebc]
- Updated dependencies [471c332]
- Updated dependencies [6c95cdc]
- Updated dependencies [8379a67]
- Updated dependencies [013cd4b]
- Updated dependencies [ae76b1f]
- Updated dependencies [6d8f676]
- Updated dependencies [1c85328]
- Updated dependencies [97b07e5]
- Updated dependencies [c2a7b25]
- Updated dependencies [de99bdf]
- Updated dependencies [b99de54]
- Updated dependencies [9b43ccd]
- Updated dependencies [2e5bf03]
- Updated dependencies [8714311]
- Updated dependencies [8e8cec0]
- Updated dependencies [8523ab5]
- Updated dependencies [7cbe470]
- Updated dependencies [c2a7b25]
- Updated dependencies [5f230e2]
  - argus-table@1.4.0

## 1.3.0

### Patch Changes

- Updated dependencies [39d2808]
- Updated dependencies [afb3792]
- Updated dependencies [71eb419]
- Updated dependencies [077fbf6]
- Updated dependencies [9350927]
  - argus-table@1.3.0

## 1.2.0

### Minor Changes

- 3cdbe9c: Formulas can name a column whose header is a template, JSX or a slot by its header's plain text (`header: ({ text }) => (text ? 'Unit price' : …)`), so `[Unit price]` works for it. Ids and text headers still come first, so existing formulas keep reading the same columns. The editor suggests that name where it leads to the column, and the `ƒx` header passes the column's text on to other plugins.

### Patch Changes

- Updated dependencies [3cdbe9c]
  - argus-table@1.2.0

## 1.1.0

### Minor Changes

- 806fc7d: The built-in text can be translated. Set `labels` on the table, and pass a `labels` option to `headerMenu()` and `formulas()`. Keys you leave out stay English.

  ```js
  table.labels = {
    selectRow: 'Zeile auswählen',
    rowCount: ({ count }) => (count === 1 ? '1 Zeile' : `${count} Zeilen`),
  };
  table.plugins = [
    formulas({ labels: { editFormula: 'Formel bearbeiten…' } }),
    headerMenu({ labels: { sortAscending: 'Aufsteigend sortieren' } }),
  ];
  ```

  - The table's labels cover the checkbox, resize handle and Retry button labels, the "No rows" text, the `aria-description` of filtered headers, and the announcements: the row count after filtering, and a column or group moved from the keyboard.
  - The column menu's labels cover its items, the filter form with its operators, and its announcements.
  - The formulas labels cover the menu items, the announcements and the editor. Function names, error codes, error messages and function descriptions stay English.
  - Text with values in it is a function of an object, such as `({ count }) => …`, so it can pick a plural form with `Intl.PluralRules`. Numbers are passed unformatted.
  - The types are `TableLabels` (also exported by the React, Vue and Angular wrappers, which get a `labels` prop), `HeaderMenuLabels` and `FormulasLabels`.

  The formula editor's preview of a single row now reads "Preview, first row" instead of "first 1 rows".

### Patch Changes

- Updated dependencies [696a67b]
- Updated dependencies [806fc7d]
- Updated dependencies [7397d32]
- Updated dependencies [94353ae]
- Updated dependencies [696a67b]
- Updated dependencies [3a96001]
  - argus-table@1.1.0

## 1.0.0

### Patch Changes

- Updated dependencies [d41bfcd]
  - argus-table@1.0.0

## 0.5.0

### Patch Changes

- 29fdb31: New plugin host member `header(def)`. It returns a column's or column group's own header as the table shows it, ready to nest in a plugin's template: ``html`<b>${host.header(def)}</b>` ``.

  - It calls a function `header`, and a group without a header shows its id.
  - It wraps the result like `content()`, so React and Vue content still renders.
  - Since plugin hooks see content as `unknown`, this replaces the `(def.header as () => unknown)()` assertion that nesting a header used to need.

  The column menu and formula columns now use it.

- Updated dependencies [29fdb31]
- Updated dependencies [22b625b]
  - argus-table@0.5.0

## 0.4.0

### Minor Changes

- 333ad32: Follow the 1.0 plugin API (ADR 0004).

  - **Formulas:**
    - Exports `FORMULA_COLUMN_ADD`, `FORMULA_COLUMN_CHANGE` and `FORMULA_COLUMN_REMOVE` for its event names, and `FormulaMenuGroup` and `FormulaMenuItem` for its menu items.
    - `FormulaColumnDetail` and `FormulaColumnChangeDetail` take the columns' content type as a second parameter, which defaults to the table's own. `detail.columns` is a readonly array.
  - **Wrappers:** they re-export the new `SortDirection` type, and a check keeps their type re-exports in step with `argus-table`.

- ed14d91: Whole columns in formulas. `[[amount]]` is every value of a column in the rows the table's filters keep (as Excel's `SUBTOTAL` counts them), while `[amount]` stays the row's own value:

  ```text
  Share    = [amount] / SUM([[amount]])
  Orders   = COUNTIF([[customer]], [customer])
  Manager  = XLOOKUP([manager_id], [[id]], [[name]], "—")
  Position = RANK([amount], [[amount]])
  ```

  - `SUM`, `MIN`, `MAX` and `AVERAGE` take whole columns, and the new Columns functions are `COUNT`, `COUNTA`, `COUNTBLANK`, `SUMIF`, `COUNTIF`, `AVERAGEIF` (criteria such as `">10"`, `"<>done"` or wildcards), `XLOOKUP`, `MATCH`, `INDEX` and `RANK`.
  - Totals follow the filters, the quick filter and new `data`. Filters on a column that uses whole columns hide rows without changing its totals.
  - A total such as `SUM([[amount]])` is computed once per set of rows, and criteria and lookups that change from row to row use an index of the column, so they stay fast on large tables.
  - With a `dataSource`, whole columns are `#N/A`.
  - The editor suggests columns after `[[`, highlights whole columns, and notes `SUM([amount])` (one value of the row) without blocking the save.

  The plugin's size budget grows from 9 to 12.3 kB min+gzip.

- 08c5fcf: **Breaking (formulas):** the formula editor's text-colour tokens end in `-fg`, like every other text colour:

  - `--argus-formula-error-color` → `--argus-formula-error-fg`
  - `--argus-formula-function-color` → `--argus-formula-function-fg`
  - `--argus-formula-ref-color` → `--argus-formula-ref-fg`
  - `--argus-formula-number-color` → `--argus-formula-number-fg`
  - `--argus-formula-text-color` → `--argus-formula-text-fg`

  **Fallbacks (column menu and formula editor):** each token now has one fallback per role:

  - Lines and popup edges fall back to 20% of the text colour.
  - Form controls fall back to 30% of the text colour.
  - The hovered item falls back to 10% of the text colour.

  **Themes:** all five themes set the add-on tokens (`--argus-menu-*`, `--argus-dialog-*`, `--argus-formula-*`), so the column menu and the formula editor take on each theme. They also follow the renamed table tokens (`--argus-border`, `--argus-border-radius`, `--argus-row-odd-bg`, `--argus-row-pinned-bg`).

### Patch Changes

- 50ad445: The README documents `--argus-formula-input-bg`, the background behind a formula as you type in the editor (default: `--argus-bg`).
- Updated dependencies [6edb3cd]
- Updated dependencies [333ad32]
- Updated dependencies [443f4be]
- Updated dependencies [bb8194e]
- Updated dependencies [ed14d91]
- Updated dependencies [218350c]
- Updated dependencies [08c5fcf]
  - argus-table@0.4.0

## 0.3.0

### Minor Changes

- d1716be: Users can now view, add, edit, rename and delete formula columns from the column menu of `@argus-table/header-menu`. Set how far with `editing`:

  ```js
  table.plugins = [formulas({ editing: 'edit' }), headerMenu()];
  const apply = (event) => (table.columns = event.detail.columns);
  table.addEventListener('argus-formula-column-add', apply);
  table.addEventListener('argus-formula-column-change', apply);
  table.addEventListener('argus-formula-column-remove', apply);
  ```

  - `'view'` (the default) shows a formula column's formula in its menu and opens it read-only. `'edit'` adds "Edit formula…", "Rename…" and "Delete column" to formula columns and "Add formula column…" to every column. `'none'` adds nothing.
  - The editor is a modal dialog, loaded the first time it opens. It colours the formula, suggests columns after `[` and functions by name, shows the arguments of the function you're in, inserts columns and functions from buttons, previews the result on the first five rows, and explains problems before you save.
  - Your app owns the columns: the plugin proposes each change through `argus-formula-column-add`, `-change` and `-remove`, with `detail.columns` ready to set. A rename also updates the formulas that used the old name.
  - The editor takes the table's tokens, and `--argus-dialog-*` and `--argus-formula-*` tokens style it. Custom functions can describe themselves for its hints with `params` and `description`.

- 090fcba: New package: formula columns for `<argus-table>`. Add the plugin, and a column with a `formula` computes its value per row from other columns, as in a spreadsheet:

  ```js
  import { formulas } from '@argus-table/formulas';
  table.plugins = [formulas()];
  table.columns = [
    { id: 'price', header: 'Unit price', accessor: 'price' },
    { id: 'qty', header: 'Quantity', accessor: 'qty' },
    { id: 'total', header: 'Total', formula: '[Unit price] * [qty]', sortable: true },
    { id: 'gross', header: 'Gross', formula: 'ROUND([Total] * 1.19, 2)' },
  ];
  ```

  - Columns are named in brackets by id or header, and a formula can use other formula columns. Operators `+ - * / ^ %`, `&` for text and comparisons work as in spreadsheets, and so do 34 functions: math (`SUM`, `ROUND`, `MOD`…), logic (`IF`, `IFS`, `IFERROR`…), text (`CONCAT`, `LEFT`, `TEXT`…) and dates (`TODAY`, `DAYS`, `DATEDIF`…). Add your own with `formulas({ functions: { VAT: { fn: (n) => Number(n) * 0.19, args: [1, 1] } } })`.
  - Formula columns sort, resize, pin, move and virtualize like any other column. Numbers and dates align to the end, and an `ƒx` mark goes before the header (`marker: false` turns it off).
  - Errors are cell values, never crashes: `#DIV/0!`, `#VALUE!`, `#REF!`, `#NAME?`, `#NUM!`, `#N/A`, `#CYCLE!`, and `#ERROR!` for a formula that can't be read. Each has a tooltip that explains it, and they sort last. Colour them with `--argus-formula-error-color` or the `argus-formula-error` class.
  - Formulas are compiled once and never run as code. Results are cached per row, so replace `data` to update.
  - With a `dataSource`, formula columns can't be sorted: the server doesn't know the formulas.
  - With the column menu, list it first: `plugins = [formulas(), headerMenu()]`.

### Patch Changes

- d052e1d: Formula columns can be filtered like other columns (an error counts as an empty value), and the table's quick filter finds their results. With a `dataSource` they can't be filtered, as they can't be sorted: the server doesn't know the formulas.
- 55b84a3: Column headers with framework content (such as JSX from `@argus-table/react`) keep it when the column menu or a formula mark wraps them.
- Updated dependencies [1d1a6f0]
- Updated dependencies [d052e1d]
- Updated dependencies [090fcba]
- Updated dependencies [9a28979]
- Updated dependencies [282b5eb]
- Updated dependencies [e611a9e]
- Updated dependencies [b48284b]
- Updated dependencies [ad09697]
- Updated dependencies [55b84a3]
- Updated dependencies [d1716be]
- Updated dependencies [fc539da]
- Updated dependencies [5c08bb1]
- Updated dependencies [cfbc794]
- Updated dependencies [a691e9d]
  - argus-table@0.3.0
