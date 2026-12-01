/** Heading shown on each kind of issued document. */
export const documentTitles: Record<string, string> = {
  movement_certificate: 'Domestic Movement Certificate',
  due_diligence_package: 'EU Due-Diligence Package',
  traceability_records: 'US Traceability Records',
};

/** Button label for each download format a document can offer. */
export const formatLabels: Record<string, string> = {
  pdf: 'Download PDF',
  json: 'JSON package',
  geojson: 'GeoJSON plots',
  csv: 'CSV records',
};

export function formatLabel(format: string): string {
  return formatLabels[format] ?? `${format.toUpperCase()} file`;
}
