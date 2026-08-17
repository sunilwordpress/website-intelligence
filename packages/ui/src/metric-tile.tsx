import type { ReactNode } from "react";

export type MetricTileProps = {
  label: string;
  value: string;
  detail?: ReactNode;
};

export function MetricTile({ label, value, detail }: MetricTileProps) {
  return (
    <section
      style={{
        border: "1px solid #d8dee8",
        borderRadius: 8,
        padding: 16,
        background: "#ffffff"
      }}
    >
      <p style={{ margin: 0, color: "#4b5563", fontSize: 13 }}>{label}</p>
      <strong style={{ display: "block", marginTop: 8, fontSize: 28 }}>{value}</strong>
      {detail ? <div style={{ marginTop: 8, color: "#4b5563", fontSize: 13 }}>{detail}</div> : null}
    </section>
  );
}
