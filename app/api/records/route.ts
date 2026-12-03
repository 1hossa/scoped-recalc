import { connection } from "next/server";
import { readPage, writeInsert } from "@/lib/dataset";
import { PAGE_SIZE } from "@/lib/page-query";
import { recordFormSchema } from "@/lib/schema";
import { parseQuery } from "@/lib/url-query";

const SAVE_LATENCY_MS = 450;

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

export async function GET(request: Request) {
  await connection();
  const url = new URL(request.url);
  const query = parseQuery(url.searchParams);
  const offset = Number(url.searchParams.get("offset") ?? "0");
  const limit = Number(url.searchParams.get("limit") ?? String(PAGE_SIZE));
  return Response.json(readPage(query, offset, limit));
}

export async function POST(request: Request) {
  await connection();
  await new Promise((resolve) => setTimeout(resolve, SAVE_LATENCY_MS));
  const parsed = recordFormSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ message: "Check the form fields." }, { status: 400 });
  }

  const result = writeInsert(`rec-${crypto.randomUUID().slice(0, 8)}`, parsed.data, today());
  if (!result.ok) {
    return Response.json({ message: result.message }, { status: result.status });
  }
  return Response.json({ record: result.row });
}
