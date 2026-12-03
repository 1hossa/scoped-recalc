import { connection } from "next/server";
import { RecordForm } from "@/components/record-form";
import { getRevision } from "@/lib/dataset";

export default async function NewRecordPage() {
  await connection();
  return <RecordForm record={null} revision={getRevision()} />;
}
