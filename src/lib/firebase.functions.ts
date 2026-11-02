import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const DB_URL = "https://ogrodek-test-default-rtdb.europe-west1.firebasedatabase.app";

function url(path: string) {
  const key = process.env["GOOGLE_API_KEY"];
  return `${DB_URL}/${path}.json${key ? `?key=${encodeURIComponent(key)}` : ""}`;
}

export const readPlantDb = createServerFn({ method: "GET" }).handler(async () => {
  const res = await fetch(url(""));
  if (!res.ok) throw new Error(`Database read failed (${res.status})`);
  return ((await res.json()) ?? {}) as Record<string, any>;
});

const rangeSchema = z.object({ min: z.number(), max: z.number() });

export const writeModeDb = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z.object({ id: z.string().max(64), name: z.string().max(100), ranges: z.record(z.string(), rangeSchema) }).parse(d),
  )
  .handler(async ({ data }) => {
    const res = await fetch(url("plant_systems/system_id_123"), {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ current_mode: data.id, mode_name: data.name, mode_ranges: data.ranges }),
    });
    if (!res.ok) throw new Error(`Database write failed (${res.status})`);
    return { ok: true };
  });
