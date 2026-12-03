import { Filters } from "@/components/filters";
import { RecordGrid } from "@/components/record-grid";

export default function RecordsPage() {
  return (
    <main>
      <header className="page-header">
        <h1>Records</h1>
        <p>Search stays on the keystroke. Filtering and sorting run in a transition.</p>
      </header>
      <Filters />
      <RecordGrid />
    </main>
  );
}
