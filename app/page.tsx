import { connection } from "next/server";
import { Overview } from "@/components/overview";
import { readPage } from "@/lib/dataset";
import { parseQuery } from "@/lib/url-query";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await connection();
  const page = readPage(parseQuery(await searchParams), 0, 0);
  return <Overview page={page} />;
}
