export function downloadFile(filename: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadCalculatorCsv(rows: [string, string][]) {
  const filename = window.location.pathname.split("/").filter(Boolean).at(-1) ?? "calculator";
  const csv = [["Metric", "Value"], ...rows].map((row) =>
    row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(","),
  ).join("\r\n");
  downloadFile(`${filename}.csv`, csv, "text/csv;charset=utf-8");
}
