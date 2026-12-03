"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { commitDelay, inputDelay, markKeystroke } from "@/lib/latency";
import type { GridQuery } from "@/lib/types";
import { hrefWithQuery, parseQuery } from "@/lib/url-query";

export function useRecordSearch() {
  const params = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const query = useMemo(() => parseQuery(params), [params]);
  const [draft, setDraft] = useState(query.text);
  const [trackedText, setTrackedText] = useState(query.text);
  const [focused, setFocused] = useState(false);
  const [inputMs, setInputMs] = useState<number | null>(null);
  const [commitMs, setCommitMs] = useState<number | null>(null);
  const [isPending, startTransition] = useTransition();
  const wasPending = useRef(false);

  if (query.text !== trackedText) {
    setTrackedText(query.text);
    if (!focused) setDraft(query.text);
  }

  useEffect(() => {
    const delay = inputDelay();
    if (delay === null) return;
    const frame = requestAnimationFrame(() => setInputMs(delay));
    return () => cancelAnimationFrame(frame);
  }, [draft]);

  useEffect(() => {
    const becameIdle = wasPending.current && !isPending;
    wasPending.current = isPending;
    if (!becameIdle) return;
    const delay = commitDelay();
    if (delay === null) return;
    const frame = requestAnimationFrame(() => setCommitMs(delay));
    return () => cancelAnimationFrame(frame);
  }, [isPending]);

  function commit(patch: Partial<GridQuery>) {
    const next = { ...query, ...patch };
    startTransition(() => {
      router.replace(hrefWithQuery(pathname, next), { scroll: false });
    });
  }

  function onDraft(value: string) {
    markKeystroke();
    setDraft(value);
    commit({ text: value });
  }

  return {
    query,
    draft,
    isPending,
    inputMs,
    commitMs,
    onDraft,
    onFocus: () => setFocused(true),
    onBlur: () => setFocused(false),
    commit,
  };
}
