import { useState, useEffect, useMemo, useRef } from "react";
import {
    ColumnDef,
    flexRender,
    getCoreRowModel,
    getPaginationRowModel,
    getSortedRowModel,
    SortingState,
    useReactTable,
} from "@tanstack/react-table";
import {
    CalendarBlank,
    CaretDown,
    CaretLeft,
    CaretRight,
    CaretUp,
    CaretUpDown,
    Drop,
    Stack,
    Tag,
    DownloadSimple,
    Plus,
    GitPullRequestIcon,
} from "@phosphor-icons/react";

import { FetchMaterials_Vone } from '../Actions/Database/VoneMaterials'
import PageHeader from "../Global/PageHeader";
import SidePanel from "../Global/SidePanel";
import Form from "../Vone/forms/mainForm";
import { Ink } from "@volterainc/utils-ink";
import defaultValue from "../Vone/defaultValue";
import { inkTemplates } from "../V-One/templates";

import "./index.scss";
import PageButton from "../Global/PageButton";
import ContextMenu, { type ContextMenuItem } from "../Global/ContextMenu";
import ConfirmDialog from "../Global/ConfirmDialog";

import { formatCalendarDate, isExpired } from "../../utils/calendarDate"; // adjust path

// Defined outside the component so the reference stays stable between renders.
const columns: ColumnDef<Ink>[] = [
    {
        id: "category",
        header: () => null,
        cell: ({ row }) => (
            <span
                className="ink-database__strip"
                style={{ border: `2px solid ${row.original.label?.color}`, background: `${row.original.label?.color}50` }}
            />
        ),
        enableSorting: false,
        size: 12,
    },
    {
        accessorKey: "name",
        header: () => (
            <>
                <Drop size={16} weight="bold" /> Name
            </>
        ),
    },
    {
        accessorKey: "type",
        header: () => (
            <>
                <Tag size={16} weight="bold" /> Ink type
            </>
        ),
    },
    {
        accessorKey: "material",
        header: () => (
            <>
                <Stack size={16} weight="bold" /> Material
            </>
        ),
    },
    {
        accessorKey: "useBy",
        header: () => (
            <>
                <CalendarBlank size={16} weight="bold" /> Expiry date
            </>
        ),
        // ISO strings sort correctly as text; this just formats for display.
        cell: ({ getValue }) => {
            const value = getValue<string>();
            return (
                <span className={isExpired(value) ? "is-expired" : ""}>
                    {formatCalendarDate(value)}
                </span>
            );
        },
    },
];

export default function InkDatabase() {
    const { data, loading, error } = FetchMaterials_Vone();
    const [sorting, setSorting] = useState<SortingState>([{ id: "useBy", desc: true },]);
    const [busy, setBusy] = useState(false);
    const [panelOpen, setPanelOpen] = useState(false);
    const [selectedInk, setSelectedInk] = useState<Ink>(new Ink(defaultValue));
    const [menuAnchor, setMenuAnchor] = useState<{ x: number; y: number } | null>(null);
    const [formKey, setFormKey] = useState(0);

    const [isNew, setIsNew] = useState(false);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const resetTimer = useRef<number | undefined>(undefined);

    const inks = useMemo(() => (data ?? []).map((d) => new Ink(d)), [data]);

    const table = useReactTable({
        data: inks,
        columns,
        state: { sorting },
        onSortingChange: setSorting,
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        initialState: { pagination: { pageSize: 25 } },
    });

    const { pageIndex, pageSize } = table.getState().pagination;
    const totalRows = table.getRowCount();
    const firstRow = totalRows === 0 ? 0 : pageIndex * pageSize + 1;
    const lastRow = Math.min((pageIndex + 1) * pageSize, totalRows);

    function handleAdd(e: React.MouseEvent<HTMLButtonElement>) {
        const rect = e.currentTarget.getBoundingClientRect();
        setMenuAnchor({ x: rect.left, y: rect.bottom + 4 });
    }

    function handleTemplate(data?: object) {
        window.clearTimeout(resetTimer.current);
        const source = data ? JSON.parse(JSON.stringify(data)) : defaultValue;
        setSelectedInk(new Ink(source));
        setIsNew(true);
        setFormKey((k) => k + 1);
        setPanelOpen(true);
    }

    function handleOpen(ink: Ink) {
        window.clearTimeout(resetTimer.current);
        setSelectedInk(ink);
        setIsNew(false);
        setFormKey((k) => k + 1);
        setPanelOpen(true);
    }

    const menuItems: ContextMenuItem[] = [...inkTemplates.map((t) => ({ label: t.label, onClick: () => handleTemplate(t.data) }))];

    useEffect(() => () => window.clearTimeout(resetTimer.current), []);

    function closePanel() {
        setPanelOpen(false);
        window.clearTimeout(resetTimer.current);
        resetTimer.current = window.setTimeout(() => setFormKey((k) => k + 1), 300);
    }

    function requestClose() {
        if (busy || confirmOpen) return;
        if (isNew) setConfirmOpen(true);
        else closePanel();
    }

    return (
        <div className="ink-database">
            <PageHeader
                title="Ink Database"
                actions={
                    <PageButton
                        title="New Ink"
                        icon={<Plus size={20} />}
                        onClick={(e) => handleAdd(e)}
                    />
                }
            />
            <ContextMenu
                open={menuAnchor !== null}
                anchor={menuAnchor}
                items={menuItems}
                title="Create from template"
                onClose={() => setMenuAnchor(null)}
            />
            <div className="ink-database__table-wrap">
                <table className="ink-database__table">
                    <thead>
                        {table.getHeaderGroups().map((headerGroup) => (
                            <tr key={headerGroup.id}>
                                {headerGroup.headers.map((header) => {
                                    const sorted = header.column.getIsSorted();
                                    return (
                                        <th key={header.id}>
                                            <button
                                                type="button"
                                                className="ink-database__sort"
                                                onClick={header.column.getToggleSortingHandler()}
                                            >
                                                {flexRender(header.column.columnDef.header, header.getContext())}
                                                {sorted === "asc" ? (
                                                    <CaretUp size={12} weight="bold" />
                                                ) : sorted === "desc" ? (
                                                    <CaretDown size={12} weight="bold" />
                                                ) : (
                                                    <CaretUpDown size={12} className="is-idle" />
                                                )}
                                            </button>
                                        </th>
                                    );
                                })}
                            </tr>
                        ))}
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan={columns.length} className="ink-database__empty">Loading…</td></tr>
                        ) : error ? (
                            <tr><td colSpan={columns.length} className="ink-database__empty">{error}</td></tr>
                        ) : table.getRowModel().rows.length === 0 ? (
                            <tr><td colSpan={columns.length} className="ink-database__empty">No inks found</td></tr>
                        ) : (
                            table.getRowModel().rows.length === 0 ? (
                                <tr>
                                    <td colSpan={columns.length} className="ink-database__empty">
                                        No inks found
                                    </td>
                                </tr>
                            ) : (
                                table.getRowModel().rows.map((row) => (
                                    <tr key={row.id} onClick={() => handleOpen(row.original)}>
                                        {row.getVisibleCells().map((cell) => (
                                            <td key={cell.id}>
                                                {cell.column.id === "name" ? (
                                                    <PageButton
                                                        title={row.original.name}
                                                        variant="tertiary"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleOpen(row.original);
                                                        }}
                                                    />
                                                ) : (
                                                    flexRender(cell.column.columnDef.cell, cell.getContext())
                                                )}
                                            </td>
                                        ))}
                                    </tr>
                                ))
                            )
                        )}
                    </tbody>
                </table>
            </div>

            <div className="ink-database__pagination">
                <span>
                    {firstRow}–{lastRow} of {totalRows}
                </span>
                <div className="ink-database__pagination-controls">
                    <select
                        value={pageSize}
                        onChange={(e) => table.setPageSize(Number(e.target.value))}
                        aria-label="Rows per page"
                    >
                        {[10, 25, 50, 100].map((size) => (
                            <option key={size} value={size}>
                                {size} / page
                            </option>
                        ))}
                    </select>
                    <button
                        type="button"
                        onClick={() => table.previousPage()}
                        disabled={!table.getCanPreviousPage()}
                        aria-label="Previous page"
                    >
                        <CaretLeft size={16} weight="bold" />
                    </button>
                    <button
                        type="button"
                        onClick={() => table.nextPage()}
                        disabled={!table.getCanNextPage()}
                        aria-label="Next page"
                    >
                        <CaretRight size={16} weight="bold" />
                    </button>
                </div>
            </div>
            {selectedInk && (
                <SidePanel
                    open={panelOpen}
                    onClose={requestClose}
                    title={isNew ? "New Material" : "Details"}
                    width={600}
                    footer={
                        <>
                            <PageButton
                                title="Download JSON"
                                variant="secondary"
                                icon={<DownloadSimple size={20} />}
                                type="submit" form="ink-form" name="action" value="download"
                                disabled={busy}
                            />
                            <PageButton
                                title="Create pull request"
                                icon={<GitPullRequestIcon size={20} />}
                                type="submit" form="ink-form" name="action" value="pr"
                                disabled={busy}
                            />
                        </>
                    }
                    borderColor={selectedInk.label.color}
                >
                    <Form key={formKey} ink={selectedInk} onBusyChange={setBusy} />
                </SidePanel>
            )}

            <ConfirmDialog
                open={confirmOpen}
                title="Discard new ink?"
                message="This ink hasn't been saved. If you close the panel, your progress will be lost."
                confirmLabel="Discard"
                cancelLabel="Keep editing"
                onCancel={() => setConfirmOpen(false)}
                onConfirm={() => { setConfirmOpen(false); closePanel(); }}
            />
        </div>
    );
}
