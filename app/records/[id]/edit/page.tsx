import { connection } from "next/server";
import { RecordForm } from "@/components/record-form";
import { getRecord, getRevision } from "@/lib/dataset";

export default async function EditRecordPage({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  const record = getRecord(id);
  if (!record) {
    return (
      <main>
        <h1>Record not found</h1>
        <p>No record uses the id {id}.</p>
      </main>
    );
  }

  return <RecordForm record={record} revision={getRevision()} />;
}
