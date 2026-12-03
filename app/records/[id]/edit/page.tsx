import { RecordForm } from "@/components/record-form";

export default async function EditRecordPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <RecordForm id={id} />;
}
