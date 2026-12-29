import { Markdown } from "loopzero-ui/markdown";

const SOURCE = `### Release notes

The importer now reads **CSV and XLSX** files. See the [format guide](https://example.com/formats).

- Dates keep their time zone
- Empty rows are skipped

| File | Rows | Time |
| --- | --- | --- |
| orders.csv | 1,200 | 0.4 s |
`;

export default function Example() {
  return <Markdown className="w-full max-w-lg" source={SOURCE} />;
}
