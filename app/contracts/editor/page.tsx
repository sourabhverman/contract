import type { Metadata } from "next";
import ContractEditor from "./components/ContractEditor";
import "./editor.css";

export const metadata: Metadata = {
  title: "Contract Studio",
  description: "Edit contract templates and export Word and PDF documents.",
};

export default function ContractEditorPage() {
  return <ContractEditor />;
}
