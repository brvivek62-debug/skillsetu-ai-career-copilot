// Shared POST handler plumbing for src/app/api/**/route.ts (server only).
import { z, type ZodType } from "zod";
import { AIError } from "./ai";

/** Parse + validate the JSON body, run the handler, and map errors to { error } responses. */
export async function handlePost<I, O>(
  req: Request,
  input: ZodType<I>,
  run: (body: I) => Promise<O>,
): Promise<Response> {
  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return Response.json({ error: "Request body must be JSON." }, { status: 400 });
  }
  const parsed = input.safeParse(raw);
  if (!parsed.success) {
    return Response.json(
      { error: `Missing or invalid data: ${z.prettifyError(parsed.error).slice(0, 300)}` },
      { status: 400 },
    );
  }
  try {
    return Response.json(await run(parsed.data));
  } catch (err) {
    if (err instanceof AIError) return Response.json({ error: err.message }, { status: err.status });
    console.error("[api] unexpected error", err);
    return Response.json({ error: "Unexpected server error. Please retry." }, { status: 500 });
  }
}
