import { connection } from "next/server";
import { getRecord, writeUpdate } from "@/lib/dataset";
import { updateBodySchema } from "@/lib/schema";

const SAVE_LATENCY_MS = 450;

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await context.params;
  const record = getRecord(id);
  if (!record) {
    return Response.json({ message: "No record uses that id." }, { status: 404 });
  }
  return Response.json({ record });
}

export async function PUT(request: Request, context: { params: Promise<{ id: string }> }) {
  await connection();
  await new Promise((resolve) => setTimeout(resolve, SAVE_LATENCY_MS));
  const { id } = await context.params;
  const parsed = updateBodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ message: "Check the form fields." }, { status: 400 });
  }

  const result = writeUpdate(id, parsed.data, today());
  if (!result.ok) {
    return Response.json(
      { message: result.message, record: result.current },
      { status: result.status },
    );
  }
  return Response.json({ record: result.row });
}
