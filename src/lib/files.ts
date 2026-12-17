export function download(name: string, data: unknown) {
  const csv = name.endsWith(".csv");
  const blob = new Blob(
    [typeof data === "string" ? data : JSON.stringify(data)],
    { type: csv ? "text/csv;charset=utf-8" : "application/json" },
  );
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
}
export async function readJSON(file: File): Promise<unknown> {
  if (file.size > 1024 * 1024) throw Error("Choose a JSON file under 1 MiB.");
  return JSON.parse(await file.text());
}
