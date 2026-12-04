"use client";

import { useEffect, useRef } from "react";
import { mountContractEditor } from "../lib/editor-controller";

export default function ContractEditor() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (root.current) return mountContractEditor(root.current);
  }, []);

  return (
    <div id="contract-studio" ref={root}>
      <style id="paperPrintRules" />
      <header className="top">
        <div className="brand">
          <span>{"▣"}</span>
          <strong id="currentTemplateTitle">Contract Studio</strong>
        </div>
        <div className="actions">
          <button
            id="breakTool"
            draggable
            data-drag="pageBreak"
            data-item="pageBreak"
            title="Drag to the canvas, or click and choose a location"
          >
            {"⋯ Page break"}
          </button>
          <button id="undo" title="Ctrl+Z or Command+Z">
            {"Undo"}
          </button>
          <button id="redo" title="Ctrl+Shift+Z or Command+Shift+Z">
            {"Redo"}
          </button>
          <button id="data">{"Contract data"}</button>
          <button id="editSigning">{"Edit signing details"}</button>
          <button id="preview">{"Preview"}</button>
          <button id="signingMap" hidden>
            {"Signing field map"}
          </button>
          <button id="wordExport">Download Word</button>
          <button id="saveTemplate" className="save-template">
            Save template
          </button>
          <button id="pdf" className="primary">
            {"Print / PDF"}
          </button>
        </div>
      </header>
      <div id="previewPane" className="preview"></div>
      <div className="layout">
        <aside className="side left">
          <h2>{"Template outline"}</h2>
          <div className="muted" id="count"></div>
          <nav
            className="outline"
            id="outline"
            aria-label="Template sections"
          ></nav>
          <div className="rule"></div>
          <button id="settings" className="sidebar-settings">
            Page setup
          </button>
          <div className="rule"></div>
          <div className="tools template-files">
            <button id="export">{"Export template"}</button>
            <a
              className="download"
              href="/contract-studio/index.html"
              download="contract-studio.html"
            >
              {"Download HTML"}
            </a>
            <button id="import">{"Import"}</button>
          </div>
          <input type="file" id="file" accept=".json,application/json" hidden />
          <p className="status muted" id="status" role="status"></p>
        </aside>
        <main className="work">
          <div className="document-controls">
            <div
              id="formatToolbar"
              className="format-toolbar"
              role="toolbar"
              aria-label="Text formatting"
            ></div>

            <div className="documentbar">
              <strong id="canvasTitle">{"Page layout"}</strong>
              <div className="canvas-view-actions">
                <button id="canvasMode" type="button">
                  {"Block layout"}
                </button>
                <span className="sheetlabel muted" id="livePageCount">
                  {"A4 portrait"}
                </span>
              </div>
            </div>
          </div>
          <div id="draft" className="draft"></div>
        </main>
        <aside
          className="side right"
          id="inspector"
          aria-label="Editor settings"
        ></aside>
      </div>
      <dialog id="signatureEditor" aria-labelledby="signatureEditorTitle">
        <form id="signatureForm" className="form">
          <h2 id="signatureEditorTitle">{"Edit signature"}</h2>
          <label>
            {"Signature method"}
            <select id="signatureMethod">
              <option value="type">{"Type"}</option>
              <option value="draw">{"Draw"}</option>
            </select>
          </label>
          <label id="typedSignatureLabel">
            {"Signature text"}
            <input id="typedSignature" type="text" maxLength={100} />
          </label>
          <div id="drawSignature" hidden>
            <canvas
              id="signaturePad"
              width={800}
              height={240}
              aria-label="Signature drawing area"
            ></canvas>
            <button type="button" id="clearDrawing">
              {"Clear drawing"}
            </button>
          </div>
          <div className="tools">
            <button type="submit" className="primary">
              {"Save signature"}
            </button>
            <button type="button" id="removeSignature">
              {"Remove signature"}
            </button>
            <button type="button" id="cancelSignature">
              {"Cancel"}
            </button>
          </div>
        </form>
      </dialog>
      <dialog id="signingEditor" aria-labelledby="signingEditorTitle">
        <form id="signingDetailsForm" className="form">
          <h2 id="signingEditorTitle">{"Edit signing details"}</h2>
          <p className="muted">
            {
              "Enter a date and place for each signer, or leave the fields blank for signing."
            }
          </p>
          <div id="signingDetailsInputs"></div>
          <div className="tools">
            <button type="submit" className="primary">
              {"Save signing details"}
            </button>
            <button type="button" id="cancelSigningDetails">
              {"Cancel"}
            </button>
          </div>
        </form>
      </dialog>
      <dialog id="fieldEditor" aria-labelledby="fieldEditorTitle">
        <form id="fieldForm" className="form">
          <h2 id="fieldEditorTitle">{"Edit field"}</h2>
          <div id="fieldHelp" className="muted"></div>
          <label>
            {"Text"}
            <textarea id="fieldText" rows={6}></textarea>
          </label>
          <div className="tools">
            <button type="submit" id="saveField" className="primary">
              {"Save field"}
            </button>
            <button type="button" id="useFreeText">
              {"Use free text here"}
            </button>
            <button type="button" id="cancelField">
              {"Cancel"}
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
