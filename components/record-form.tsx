"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import { startSave } from "@/lib/save-record";
import { recordFormSchema, type RecordFormValues } from "@/lib/schema";
import { REGIONS, STATUSES, TEAMS, type RecordRow } from "@/lib/types";
import { hrefWithQuery, parseQuery } from "@/lib/url-query";

export function RecordForm({ record, revision }: { record: RecordRow | null; revision: number }) {
  const router = useRouter();
  const params = useSearchParams();
  const query = useMemo(() => parseQuery(params), [params]);
  const returnHref = hrefWithQuery("/records", query, record?.id);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RecordFormValues>({
    resolver: zodResolver(recordFormSchema),
    defaultValues: record
      ? {
          name: record.name,
          team: record.team as RecordFormValues["team"],
          status: record.status,
          region: record.region,
          score: record.score,
        }
      : {
          name: "",
          team: "Platform",
          status: "active",
          region: "EU",
          score: 0,
        },
  });

  const savedKey = record
    ? `${record.id}:${record.version}:${record.name}:${record.team}:${record.status}:${record.region}:${record.score}`
    : "new";

  useEffect(() => {
    if (!record) return;
    reset({
      name: record.name,
      team: record.team as RecordFormValues["team"],
      status: record.status,
      region: record.region,
      score: record.score,
    });
  }, [record, reset, savedKey]);

  return (
    <main>
      <header className="page-header">
        <h1>{record ? `Edit ${record.name}` : "Add a record"}</h1>
        <p>
          A paused account cannot hold a score above 90. The table paints the new values at once,
          then restores the saved row if the server rejects the write.
        </p>
      </header>
      <form
        className="record-form"
        onSubmit={handleSubmit((values) => {
          startSave({
            previous: record,
            values,
            revision,
            query,
            push: (href) => router.push(href),
            refresh: () => router.refresh(),
          });
        })}
      >
        <label>
          Name
          <input {...register("name")} />
          {errors.name ? <span className="field-error">{errors.name.message}</span> : null}
        </label>
        <label>
          Team
          <select {...register("team")}>
            {TEAMS.map((team) => (
              <option key={team} value={team}>
                {team}
              </option>
            ))}
          </select>
          {errors.team ? <span className="field-error">{errors.team.message}</span> : null}
        </label>
        <label>
          Status
          <select {...register("status")}>
            {STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </label>
        <label>
          Region
          <select {...register("region")}>
            {REGIONS.map((region) => (
              <option key={region} value={region}>
                {region}
              </option>
            ))}
          </select>
        </label>
        <label>
          Score
          <input type="number" {...register("score", { valueAsNumber: true })} />
          {errors.score ? <span className="field-error">{errors.score.message}</span> : null}
        </label>
        <button type="submit">{record ? "Save changes" : "Add record"}</button>
        <Link href={returnHref}>Cancel</Link>
      </form>
    </main>
  );
}
