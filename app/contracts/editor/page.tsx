import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contract Studio",
  description: "Edit contract templates and export Word and PDF documents.",
};

export default function ContractEditorPage() {
  return (
    <iframe
      title="Contract Studio"
      src="/contract-studio/index.html"
      style={{
        display: "block",
        width: "100%",
        height: "100dvh",
        border: 0,
      }}
    />
  );
}
