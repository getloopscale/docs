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
 * @getloopscale/ui component with internally-managed state.
 */

import type { ReactNode } from "react";
import { useState } from "react";
import { ActionBar as RawActionBar } from "@getloopscale/ui/action-bar";
import {
  DataTable as RawDataTable,
  type DataTableColumn,
} from "@getloopscale/ui/data-table";
import { PageShell as RawPageShell } from "@getloopscale/ui/page-shell";
import { PinInput as RawPinInput } from "@getloopscale/ui/pin-input";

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
