"use client";

/**
 * Client Component preview wrappers for Brief #5 primitives.
 *
 * Next 16+ in RSC mode cannot serialize function props to Client
 * Components during prerender. These wrappers internalize state and
 * callbacks so the MDX preview blocks can render without "Event
 * handlers cannot be passed to Client Component props" errors.
 *
 * Pattern: each wrapper accepts only serializable props (data
 * arrays, strings, booleans) and instantiates the underlying
 * loopzero-ui component with internally-managed state.
 */

import type { ReactNode } from "react";
import { useState } from "react";
import {
  Alert,
  Button,
  Pagination,
  StatTile,
  Table,
  useToast,
} from "loopzero-ui";
import { ActionBar as RawActionBar } from "loopzero-ui/action-bar";
import {
  DataTable as RawDataTable,
  type DataTableColumn,
} from "loopzero-ui/data-table";
import { PageShell as RawPageShell } from "loopzero-ui/page-shell";
import { PinInput as RawPinInput } from "loopzero-ui/pin-input";

interface PreviewActionBarProps {
  searchPlaceholder?: string;
  primaryLabel?: string;
  loading?: boolean;
  showFilter?: boolean;
}

export function PreviewActionBar({
  searchPlaceholder,
  primaryLabel,
  loading,
  showFilter,
}: PreviewActionBarProps) {
  const [q, setQ] = useState("");
  return (
    <RawActionBar
      search={
        searchPlaceholder
          ? { placeholder: searchPlaceholder, value: q, onChange: setQ }
          : undefined
      }
      onFilterClick={showFilter ? () => undefined : undefined}
      primaryAction={
        primaryLabel
          ? { label: primaryLabel, onClick: () => undefined, loading }
          : undefined
      }
    />
  );
}

interface PreviewPinInputProps {
  length?: number;
  initialValue?: string;
  mask?: boolean;
  error?: boolean;
  ariaLabel?: string;
}

export function PreviewPinInput({
  length = 6,
  initialValue = "",
  mask,
  error,
  ariaLabel = "Preview PIN",
}: PreviewPinInputProps) {
  const [v, setV] = useState(initialValue);
  return (
    <RawPinInput
      length={length}
      value={v}
      onChange={setV}
      mask={mask}
      error={error}
      aria-label={ariaLabel}
    />
  );
}

interface DomainRow {
  id: string;
  name: string;
  status: string;
  lastVerified: string;
}

interface PreviewDataTableProps {
  rows?: DomainRow[];
  loading?: boolean;
  emptyState?: "default" | "no-render";
}

const DEFAULT_DOMAINS: DomainRow[] = [
  { id: "1", name: "getloopscale.com", status: "active", lastVerified: "2026-05-20" },
  { id: "2", name: "docs.getloopscale.com", status: "active", lastVerified: "2026-05-18" },
  { id: "3", name: "blog.getloopscale.com", status: "pending", lastVerified: "—" },
  { id: "4", name: "old.getloopscale.com", status: "failed", lastVerified: "2026-05-10" },
];

const DOMAIN_COLUMNS: DataTableColumn<DomainRow>[] = [
  { key: "name", label: "Domain", sortable: true },
  { key: "status", label: "Status", sortable: true },
  { key: "lastVerified", label: "Last verified", align: "right" },
];

export function PreviewDataTable({
  rows = DEFAULT_DOMAINS,
  loading,
  emptyState,
}: PreviewDataTableProps) {
  const data = emptyState === "no-render" ? [] : rows;
  return (
    <RawDataTable
      columns={DOMAIN_COLUMNS}
      data={data}
      rowKey={(d) => d.id}
      loading={loading}
    />
  );
}

interface PreviewPageShellProps {
  title: string;
  description?: string;
  searchPlaceholder?: string;
  primaryLabel?: string;
  loading?: boolean;
  errorMessage?: string;
  errorRetry?: boolean;
  errorDocsHref?: string;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyActionLabel?: string;
  children?: ReactNode;
}

export function PreviewPageShell({
  title,
  description,
  searchPlaceholder,
  primaryLabel,
  loading,
  errorMessage,
  errorRetry,
  errorDocsHref,
  emptyTitle,
  emptyDescription,
  emptyActionLabel,
  children,
}: PreviewPageShellProps) {
  const [q, setQ] = useState("");
  return (
    <RawPageShell
      title={title}
      description={description}
      search={
        searchPlaceholder
          ? { placeholder: searchPlaceholder, value: q, onChange: setQ }
          : undefined
      }
      primaryAction={
        primaryLabel ? { label: primaryLabel, onClick: () => undefined } : undefined
      }
      loading={loading}
      error={
        errorMessage
          ? {
              message: errorMessage,
              onRetry: errorRetry ? () => undefined : undefined,
              docsHref: errorDocsHref,
            }
          : undefined
      }
      empty={
        emptyTitle
          ? {
              title: emptyTitle,
              description: emptyDescription,
              action: emptyActionLabel
                ? { label: emptyActionLabel, onClick: () => undefined }
                : undefined,
            }
          : undefined
      }
    >
      {children}
    </RawPageShell>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
 * Toast trigger preview
 *
 * <Toaster /> is mounted once at the page root by <LoopZeroUIProviderIsland>
 * (see app/loopscaleui/layout.tsx). This client wrapper just fires the toast
 * when the button is clicked — exercising the live useToast() hook in
 * the docs preview pane instead of the static "live preview unavailable"
 * placeholder we used to ship.
 * ───────────────────────────────────────────────────────────────────── */

interface PreviewToastTriggerProps {
  label?: string;
  title: string;
  description?: string;
  variant?: "default" | "success" | "info" | "warning" | "destructive";
}

export function PreviewToastTrigger({
  label = "Fire toast",
  title,
  description,
  variant = "default",
}: PreviewToastTriggerProps) {
  const { toast } = useToast();
  return (
    <Button onClick={() => toast({ title, description, variant })}>
      {label}
    </Button>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
 * Alert dismissible preview — exercises onDismiss state
 * ───────────────────────────────────────────────────────────────────── */

interface PreviewAlertDismissibleProps {
  intent?: "info" | "success" | "warning" | "destructive";
  title: string;
  description?: string;
}

export function PreviewAlertDismissible({
  intent = "info",
  title,
  description,
}: PreviewAlertDismissibleProps) {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) {
    return (
      <button
        type="button"
        className="text-fd-muted-foreground text-sm underline"
        onClick={() => setDismissed(false)}
      >
        Reset preview
      </button>
    );
  }
  return (
    <Alert
      intent={intent}
      title={title}
      description={description}
      onDismiss={() => setDismissed(true)}
    />
  );
}

/* ─────────────────────────────────────────────────────────────────────────
 * Pagination preview — internal currentPage state
 * ───────────────────────────────────────────────────────────────────── */

interface PreviewPaginationProps {
  totalPages: number;
  initialPage?: number;
  siblingCount?: number;
  showJumpButtons?: boolean;
}

export function PreviewPagination({
  totalPages,
  initialPage = 1,
  siblingCount,
  showJumpButtons,
}: PreviewPaginationProps) {
  const [page, setPage] = useState(initialPage);
  return (
    <Pagination
      currentPage={page}
      totalPages={totalPages}
      onPageChange={setPage}
      siblingCount={siblingCount}
      showJumpButtons={showJumpButtons}
    />
  );
}

/* ─────────────────────────────────────────────────────────────────────────
 * StatTile interactive preview — onClick state
 * ───────────────────────────────────────────────────────────────────── */

interface PreviewStatTileInteractiveProps {
  value: string;
  label: string;
}

export function PreviewStatTileInteractive({
  value,
  label,
}: PreviewStatTileInteractiveProps) {
  const [clicks, setClicks] = useState(0);
  return (
    <div className="flex flex-col gap-2">
      <div className="w-64">
        <StatTile value={value} label={label} onClick={() => setClicks((c) => c + 1)} />
      </div>
      <p className="text-fd-muted-foreground text-xs">Clicked {clicks} time(s)</p>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
 * Table sortable preview — internal sortBy state
 * ───────────────────────────────────────────────────────────────────── */

interface PreviewTableSortableRow {
  date: string;
  amount: number;
}

export function PreviewTableSortable() {
  const initial: PreviewTableSortableRow[] = [
    { date: "2026-05-22", amount: 20 },
    { date: "2026-04-22", amount: 20 },
    { date: "2026-03-22", amount: 18 },
    { date: "2026-02-22", amount: 18 },
  ];
  const [sortKey, setSortKey] = useState<"date" | "amount">("date");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const sorted = [...initial].sort((a, b) => {
    const dir = sortDir === "asc" ? 1 : -1;
    if (sortKey === "amount") return (a.amount - b.amount) * dir;
    return a.date.localeCompare(b.date) * dir;
  });
  const toggle = (k: "date" | "amount") => {
    if (sortKey === k) {
      setSortDir(sortDir === "asc" ? "desc" : "asc");
    } else {
      setSortKey(k);
      setSortDir("asc");
    }
  };
  return (
    <div className="w-full max-w-md">
      <Table>
        <Table.Header>
          <Table.Row>
            <Table.HeaderCell
              sortDirection={sortKey === "date" ? sortDir : undefined}
              onSort={() => toggle("date")}
            >
              Date
            </Table.HeaderCell>
            <Table.HeaderCell
              align="right"
              sortDirection={sortKey === "amount" ? sortDir : undefined}
              onSort={() => toggle("amount")}
            >
              Amount
            </Table.HeaderCell>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {sorted.map((r) => (
            <Table.Row key={r.date}>
              <Table.Cell>{r.date}</Table.Cell>
              <Table.Cell align="right" numeric>{`$${r.amount.toFixed(2)}`}</Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
    </div>
  );
}
