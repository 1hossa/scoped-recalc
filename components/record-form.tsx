"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { TEAMS } from "@/lib/rows";
import { recordFormSchema, type RecordFormValues } from "@/lib/schema";
import { useDashboard } from "@/lib/store";
import { REGIONS, STATUSES } from "@/lib/types";

export function RecordForm({ id }: { id?: string }) {
  const router = useRouter();
  const records = useDashboard((state) => state.records);
  const upsertRecord = useDashboard((state) => state.upsertRecord);
  const existing = id ? records.find((row) => row.id === id) : undefined;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RecordFormValues>({
    resolver: zodResolver(recordFormSchema),
    defaultValues: existing
      ? {
          name: existing.name,
          team: existing.team as RecordFormValues["team"],
          status: existing.status,
          region: existing.region,
          score: existing.score,
        }
      : {
          name: "",
          team: "Platform",
          status: "active",
          region: "EU",
          score: 0,
        },
  });

  if (id && !existing) {
    return (
      <main>
        <h1>Record not found</h1>
        <p>No record uses the id {id}.</p>
      </main>
    );
  }

  return (
    <main>
      <header className="page-header">
        <h1>{existing ? `Edit ${existing.name}` : "Add a record"}</h1>
      </header>
      <form
        className="record-form"
        onSubmit={handleSubmit((values) => {
          const today = new Date().toISOString().slice(0, 10);
          upsertRecord({
            id: existing?.id ?? `rec-user-${crypto.randomUUID().slice(0, 8)}`,
            name: values.name,
            team: values.team,
            status: values.status,
            region: values.region,
            score: values.score,
            updated: existing?.updated ?? today,
          });
          router.push("/records");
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
        <button type="submit">{existing ? "Save changes" : "Add record"}</button>
      </form>
    </main>
  );
}
