import { connection } from "next/server";
import { RecordsExplorer } from "@/components/records-explorer";
import { readPage } from "@/lib/dataset";
import { PAGE_SIZE } from "@/lib/page-query";
import { parseQuery, readParam } from "@/lib/url-query";

export default async function RecordsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await connection();
  const params = await searchParams;
  const focus = readParam(params, "focus");
  const initial = readPage(parseQuery(params), 0, PAGE_SIZE, focus || undefined);
  return <RecordsExplorer initial={initial} />;
}
