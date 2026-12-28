'use client';

// The kit's `Table` is a client component with parts hung on it (`Table.Row`), and a server component
// cannot read those parts.
import { Table } from 'loopzero-ui/table';

export type PropEntry = {
  name: string;
  type: string;
  required: boolean;
  default: string | null;
  description: string;
};

export function PropsTableRows({ entries }: { entries: PropEntry[] }) {
  return (
    <div className="not-prose my-6">
      <Table.Container>
        <Table>
          <Table.Header>
            <Table.Row>
              <Table.HeaderCell>Prop</Table.HeaderCell>
              <Table.HeaderCell>Type</Table.HeaderCell>
              <Table.HeaderCell>Default</Table.HeaderCell>
              <Table.HeaderCell>Description</Table.HeaderCell>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {entries.map((entry) => (
              <Table.Row key={entry.name} className="align-top">
                <Table.Cell className="whitespace-nowrap font-mono text-xs">
                  {entry.name}
                  {entry.required ? (
                    <span className="text-fd-primary ml-1">*</span>
                  ) : (
                    <span className="text-fd-muted-foreground">?</span>
                  )}
                </Table.Cell>
                <Table.Cell className="text-fd-muted-foreground font-mono text-xs">{entry.type}</Table.Cell>
                <Table.Cell className="text-fd-muted-foreground whitespace-nowrap font-mono text-xs">
                  {entry.default ?? '—'}
                </Table.Cell>
                <Table.Cell className="text-fd-muted-foreground">{entry.description || '—'}</Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table>
      </Table.Container>
      <p className="ls-label text-fd-muted-foreground mt-3 flex flex-wrap gap-4">
        <span>
          <span className="text-fd-primary">*</span> required
        </span>
        <span>? optional</span>
        <span>
          types as declared in <code>loopzero-ui</code>
        </span>
      </p>
    </div>
  );
}
