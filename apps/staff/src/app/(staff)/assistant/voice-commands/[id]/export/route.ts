import { apiFile } from "@/lib/api/client";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * A report command's figures as a CSV, fetched from the API with the user's session. The API asks the report's questions as
 * this person (each with its own permissions, withheld wording and audit), builds the file and audits the download.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) return new Response("Not found", { status: 404 });
  const upstream = await apiFile(`/assistant/voice-commands/${id}/export`, { accept: "text/csv" });
  if (!upstream.ok) {
    const message =
      upstream.status === 403
        ? "You do not have access to this report."
        : upstream.status === 404
          ? "This report is not available."
          : upstream.status === 429
            ? "Too many downloads. Try again in a minute."
            : "The report could not be produced.";
    return new Response(message, { status: upstream.status, headers: { "content-type": "text/plain; charset=utf-8" } });
  }
  return new Response(upstream.body, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": upstream.headers.get("content-disposition") ?? 'attachment; filename="report.csv"',
      "cache-control": "private, no-store",
    },
  });
}
