import definitions from "../content/contract-template.json";

export function mountContractEditor(root) {
  const listeners = new AbortController();
  const listen = (target, type, handler) => {
    target.addEventListener(type, handler, { signal: listeners.signal });
  };

  const $ = (id) => root.querySelector("#" + id);
  const id = () =>
    globalThis.crypto?.randomUUID?.() || Math.random().toString(36).slice(2);
  const esc = (v) =>
    String(v ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
  const types = {
    text: "Normal text",
    table: "Field / Table",
    signature: "Signature",
  };

  const columns = (labels) => labels.map((label) => ({ id: id(), label }));
  function makeTable(block, labels, values) {
    block.columns = columns(labels);
    block.rows = values.map((values) => ({
      id: id(),
      cells: Object.fromEntries(
        block.columns.map((c, i) => [c.id, values[i] || ""]),
      ),
    }));
  }
  function seed() {
    const blocks = definitions.map(([id, title, type, html]) => ({
      id,
      title,
      type,
      html,
      visible: true,
      breakBefore: false,
    }));
    const block = (key) => blocks.find((b) => b.id === key);
    makeTable(
      block("parties"),
      ["Field", "Value"],
      [
        ["Party 2 — Customer / Owner Information", ""],
        ["Customer Name / Company", "{{customer.company}}"],
        ["Primary Contact", "{{customer.primary_contact_name}}"],
        ["Billing Address", "{{customer.address}}"],
        ["Phone", "{{customer.phone}}"],
        ["Email", "{{customer.email}}"],
        ["Party 1 — Drafter / Service Provider Information", ""],
        ["Company / Drafter Name", "{{company.name}}"],
        ["Primary Contact", "{{company.primary_contact_name}}"],
        ["Business Address", "{{company.address}}"],
        ["Phone", "{{company.phone}}"],
        ["Email", "{{company.email}}"],
      ],
    );
    makeTable(
      block("details"),
      ["Field", "Value"],
      [
        ["Customer Signatory", ""],
        ["Authorized Signatory (Customer)", "{{customer.signatory_name}}"],
        ["Title / Role", "{{customer.signatory_title}}"],
        ["Drafter Signatory", ""],
        ["Authorized Signatory (Drafter)", "{{company.signatory_name}}"],
        ["Title / Role", "{{company.signatory_title}}"],
      ],
    );
    const milestone = block("milestones");
    makeTable(
      milestone,
      ["#", "Milestone / Deliverable", "Amount"],
      [
        ["A", "Site Visit and Site Measurement", "$650"],
        ["B", "Delivery of Existing Site Plan and Floor Plans", "$1,800"],
        ["C", "Delivery of Proposed Site Plan and Floor Plans", "$2,000"],
        ["D", "Delivery of Elevations", "$1,450"],
        ["E", "Delivery of Building Set with MEP", "$700"],
        ["F", "Permit Iterations (Plan Check Corrections)", "$350"],
      ],
    );
    milestone.amount = milestone.columns[2].id;
    milestone.caption = "Payment Schedule";
    milestone.totalLabel = "TOTAL PROJECT FEE";
    milestone.note =
      "Payment is due within five (5) business days of each milestone delivery notification. Payments due and not paid shall bear interest at an annual rate of 20% from the due date. The Drafter reserves the right to suspend work if payment is not received within ten (10) days of invoice.";
    const signing = block("signatures");
    signing.intro =
      "This Agreement is entered into as of the date written below. By signing below, each party confirms that they have read, understood, and agreed to all terms and conditions set forth in this Agreement.";
    signing.layout = 1;
    signing.signers = [
      {
        recipientLabel: "Customer",
        role: "Customer",
        name: "{{customer.signatory_name}}",
        organization: "{{customer.company}}",
        title: "{{customer.signatory_title}}",
        date: "",
        place: "",
      },
      {
        recipientLabel: "Service provider",
        role: "Service Provider",
        name: "{{company.signatory_name}}",
        organization: "{{company.name}}",
        title: "{{company.signatory_title}}",
        date: "",
        place: "",
      },
    ].map((s) => ({
      ...s,
      id: id(),
      initials: false,
      fields: ["signature", "name", "date", "place"],
    }));
    return {
      version: 1,
      title: "Professional Services Agreement",
      blocks,
      settings: {
        margin: 18,
        headerMode: "all",
        header: "[LOGO]",
        footerMode: "all",
        footer: "{{company.name}}",
        currency: "USD",
      },
      data: {
        "contract.date": "",
        "company.name": "zHeight Inc.",
        "customer.name": "",
        "customer.company": "",
        "customer.primary_contact_name": "",
        "customer.address": "",
        "customer.phone": "",
        "customer.email": "",
        "company.primary_contact_name": "",
        "company.address": "",
        "company.phone": "",
        "company.email": "",
        "customer.signatory_name": "",
        "customer.signatory_title": "",
        "company.signatory_name": "",
        "company.signatory_title": "",
        "project.address": "",
        "project.apn": "",
        "project.zoning": "",
        "project.latitude": "",
        "project.longitude": "",
        "project.reference_number": "",
        "company.legalName": "",
        "company.logo": "",
        "project.description":
          "The scope for this contract includes the preparation of design and permit documentation for a residential addition project. The project includes an addition of approximately 1,200 SFT. The work includes preparation of architectural permit drawings required for planning and building permit approval. Title 24 documentation and structural engineering services are excluded from this scope. The Customer is requesting architectural drawings and permit documentation to obtain the necessary building permits and approvals from the city.",
        "party.relationship": "Independent contractor",
        "contract.number": "",
        "signatory.name": "",
        "signatory.title": "",
      },
    };
  }
  const key = "contract-studio-word-template-v1";
  let state;
  try {
    state = JSON.parse(localStorage.getItem(key)) || seed();
  } catch {
    state = seed();
  }
  function fieldLabel(key) {
    const providerLabels = {
      "company.name": "Service Provider Name",
      "company.legalName": "Service Provider Legal Name",
      "company.primary_contact_name": "Service Provider Primary Contact",
      "company.address": "Service Provider Address",
      "company.phone": "Service Provider Phone",
      "company.email": "Service Provider Email",
      "company.signatory_name": "Service Provider Authorized Signatory",
      "company.signatory_title": "Service Provider Signatory Title",
      "company.logo": "Service Provider Logo",
      "company.website": "Service Provider Website",
      "party.1.role": "Service Provider Role",
      "party.2.role": "Customer Role",
    };
    return Object.hasOwn(providerLabels, key) ? providerLabels[key] : key;
  }
  const omittedContactFields = [
    "customer.primary_contact_name",
    "company.primary_contact_name",
  ];
  function updateDefaultSignerHeadings(template) {
    template.data["company.website"] ??= "";
    const parties = template.blocks.find((b) => b.id === "parties");
    const valueColumn = parties.columns[1]?.id;
    if (valueColumn)
      parties.rows = parties.rows.filter(
        (row) =>
          !omittedContactFields.some(
            (key) => row.cells[valueColumn] === token(key),
          ),
      );
    const statement = template.blocks.find((b) => b.id === "statement");
    statement.html = statement.html
      .replace(" or &quot;Party 1&quot;", "")
      .replace(
        "&quot;Customer,&quot; &quot;Owner,&quot; or &quot;Party 2&quot;",
        "&quot;Customer&quot; or &quot;Owner&quot;",
      );
    const replacements = {
      "Customer / Owner": "Customer",
      "Drafter / Service Provider": "Service Provider",
    };
    for (const signer of template.blocks.find((b) => b.id === "signatures")
      .signers) {
      if (Object.hasOwn(replacements, signer.role))
        signer.role = replacements[signer.role];
    }
    const oldLabels = {
      "company.name": "Company / Drafter Name",
      "company.primary_contact_name": "Primary Contact",
      "company.address": "Business Address",
      "company.phone": "Phone",
      "company.email": "Email",
      "company.signatory_name": "Authorized Signatory (Drafter)",
      "company.signatory_title": "Title / Role",
    };
    for (const block of template.blocks.filter(
      (b) => b.id === "parties" || b.id === "details",
    )) {
      const [label, value] = block.columns;
      if (!value) continue;
      for (const row of block.rows) {
        const key = /^\{\{([^}]+)\}\}$/.exec(row.cells[value.id] ?? "")?.[1];
        if (
          key &&
          Object.hasOwn(oldLabels, key) &&
          row.cells[label.id] === oldLabels[key]
        )
          row.cells[label.id] = fieldLabel(key);
        if (
          block.id === "details" &&
          row.cells[label.id] === "Drafter Signatory" &&
          !row.cells[value.id]
        )
          row.cells[label.id] = "Service Provider Signatory";
      }
    }
  }
  let active = state.blocks.find((b) => b.id !== "milestones").id,
    panel = "block",
    drag,
    editRange,
    previewing = false;
  let pageLayout = true,
    pageEdit = null;
  const current = () => state.blocks.find((b) => b.id === active);
  const byId = (blockId) => state.blocks.find((b) => b.id === blockId);
  const token = (k) => "{{" + k + "}}";
  updateDefaultSignerHeadings(state);
  const undoStack = [];
  const redoStack = [];
  let savedState = JSON.stringify(state);
  let lastEdit = null;
  function historyButtons() {
    $("undo").disabled = !undoStack.length;
    $("redo").disabled = !redoStack.length;
  }
  function save(message = "Saved in this browser", editTarget = null) {
    const snapshot = JSON.stringify(state);
    if (snapshot !== savedState) {
      const now = Date.now();
      if (
        !editTarget ||
        lastEdit?.target !== editTarget ||
        now - lastEdit.at > 850
      ) {
        undoStack.push(savedState);
        if (undoStack.length > 60) undoStack.shift();
      }
      lastEdit = editTarget ? { target: editTarget, at: now } : null;
      redoStack.length = 0;
      savedState = snapshot;
    }
    persist(message);
  }
  function persist(message) {
    $("currentTemplateTitle").textContent =
      state.title.trim() || "Contract Studio";
    $("saveTemplate").textContent = "Save template";
    historyButtons();
    queueLivePages();
    try {
      localStorage.setItem(key, savedState);
      $("status").textContent = message;
    } catch {
      $("status").textContent =
        "Browser storage unavailable. Export the template to keep your edits.";
    }
  }
  function travelHistory(from, to, message) {
    if (!from.length) return;
    to.push(savedState);
    savedState = from.pop();
    state = JSON.parse(savedState);
    lastEdit = null;
    editRange = null;
    const focused = document.activeElement?.isContentEditable;
    const selector =
      focused && document.activeElement.dataset.inline
        ? '[data-inline="' +
          CSS.escape(document.activeElement.dataset.inline) +
          '"]'
        : ".editable";
    persist(message);
    render();
    if (previewing) paginate();
    else if (focused) {
      const editor =
        $("draft").querySelector(
          '[data-section="' + active + '"] ' + selector,
        ) || $("draft").querySelector(selector);
      editor?.focus();
      if (editor) {
        const selection = window.getSelection();
        selection.selectAllChildren(editor);
        selection.collapseToEnd();
      }
    }
  }
  $("undo").onclick = () =>
    travelHistory(undoStack, redoStack, "Change undone");
  $("redo").onclick = () =>
    travelHistory(redoStack, undoStack, "Change redone");
  listen(document, "keydown", (event) => {
    if (!(event.ctrlKey || event.metaKey) || event.altKey || event.isComposing)
      return;
    const key = event.key.toLowerCase();
    if (key !== "z" && key !== "y") return;
    if (event.target.closest("dialog,input,textarea")) return;
    event.preventDefault();
    if (key === "y" || event.shiftKey) $("redo").click();
    else $("undo").click();
  });
  function fieldValue(name) {
    const aliases = {
      "date.created": "contract.date",
      "project.scopeOfWork": "project.scope",
      "contract.totalPrice": "contract.total_amount",
      "contract.total": "contract.total_amount",
      "contract.paymentSchedule": "contract.milestones",
    };
    name = aliases[name] || name;
    const contentBlocks = {
      "project.scope": "scope",
      "terms.specific": "specific",
      "terms.general": "general",
    };
    if (contentBlocks[name]) {
      const content = document.createElement("template");
      content.innerHTML = cleanMarkup(byId(contentBlocks[name]).html);
      return content.content.textContent;
    }
    if (name === "contract.milestones") {
      const milestones = byId("milestones");
      return milestones.rows
        .map((row) =>
          milestones.columns.map((c) => row.cells[c.id] || "").join(" · "),
        )
        .join("\n");
    }
    if (Object.hasOwn(partyRoleDefaults, name)) return partyRole(name);
    if (name === "company.logo")
      return state.data[name] ? "[Company logo]" : "";
    if (name === "company.legalName")
      return state.data[name] || state.data["company.name"] || "";
    if (name !== "contract.total_amount") return state.data[name] ?? "";
    const table = byId("milestones");
    const sum = table.rows.reduce(
      (total, row) =>
        total +
        (Number(
          String(row.cells[table.amount] ?? "")
            .replace(/\{\{([\w.-]+)\}\}/g, (_, k) => state.data[k] ?? "")
            .replace(/[^0-9.-]/g, ""),
        ) || 0),
      0,
    );
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: state.settings.currency,
    }).format(sum);
  }
  function resolve(value, blanks = false) {
    return String(value ?? "").replace(
      /\{\{([\w.-]+)\}\}/g,
      (_, k) => fieldValue(k) || (blanks ? "[" + fieldLabel(k) + "]" : ""),
    );
  }
  function cleanMarkup(html) {
    const template = document.createElement("template");
    template.innerHTML = html;
    const allowed = new Set([
      "P",
      "DIV",
      "BR",
      "H1",
      "H2",
      "H3",
      "H4",
      "STRONG",
      "B",
      "EM",
      "I",
      "U",
      "S",
      "STRIKE",
      "UL",
      "OL",
      "LI",
      "SPAN",
      "BLOCKQUOTE",
    ]);
    for (const node of [...template.content.querySelectorAll("*")]) {
      if (node.matches("hr,[data-inline-break]")) {
        node.replaceWith(document.createElement("hr"));
        continue;
      }
      if (
        ["SCRIPT", "STYLE", "IFRAME", "OBJECT", "SVG", "MATH"].includes(
          node.tagName,
        )
      ) {
        node.remove();
        continue;
      }
      if (!allowed.has(node.tagName)) {
        node.replaceWith(...node.childNodes);
        continue;
      }
      const binding = node.dataset.key;
      const safeStyles = Object.entries({
        "font-family": /^[\w ,"'’-]+$/,
        "font-size":
          /^(?:[0-9]{1,2}(?:\.[0-9]+)?(?:px|pt)|xx-small|x-small|small|medium|large|x-large|xx-large|xxx-large)$/,
        "font-weight": /^(?:normal|bold|[1-9]00)$/,
        "font-style": /^(?:normal|italic|oblique)$/,
        color: /^(?:#[\da-f]{3,8}|rgba?\([\d.,% ]+\)|[a-z]+)$/i,
        "text-decoration":
          /^(?:none|underline|line-through|underline line-through|line-through underline)$/,
        "text-decoration-line":
          /^(?:none|underline|line-through|underline line-through|line-through underline)$/,
        "text-align": /^(?:left|right|center|justify|start|end)$/,
        "margin-left": /^[0-9]{1,3}px$/,
        "margin-inline-start": /^[0-9]{1,3}px$/,
      }).flatMap(([name, pattern]) => {
        const value = node.style.getPropertyValue(name);
        return pattern.test(value) ? [[name, value]] : [];
      });
      for (const attribute of [...node.attributes])
        node.removeAttribute(attribute.name);
      if (binding && /^[\w.-]+$/.test(binding))
        node.replaceWith(document.createTextNode(token(binding)));
      else
        for (const [name, value] of safeStyles)
          node.style.setProperty(name, value);
    }
    return template.innerHTML;
  }
  function renderRich(html, editing) {
    const template = document.createElement("template");
    template.innerHTML = cleanMarkup(html);
    if (editing)
      for (const marker of template.content.querySelectorAll("hr")) {
        const control = document.createElement("span");
        control.contentEditable = "false";
        control.dataset.inlineBreak = "";
        control.className = "inline-page-break";
        control.innerHTML =
          '<span>Page break</span><button type="button" data-remove-break aria-label="Remove page break" title="Remove page break">×</button>';
        marker.replaceWith(control);
      }
    const walker = document.createTreeWalker(
      template.content,
      NodeFilter.SHOW_TEXT,
    );
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const node of nodes) {
      const parts = node.data.split(/(\{\{[\w.-]+\}\})/g);
      if (parts.length === 1) continue;
      node.replaceWith(
        ...parts.map((part) => {
          if (!part.startsWith("{{") || !part.endsWith("}}"))
            return document.createTextNode(part);
          const k = part.slice(2, -2);
          const signing = signingBinding(k);
          if (!editing)
            return signing
              ? capturePlacement(signing)
              : document.createTextNode(
                  fieldValue(k) || "[" + fieldLabel(k) + "]",
                );
          const chip = document.createElement("span");
          chip.className = "chip";
          chip.dataset.key = k;
          chip.draggable = true;
          chip.contentEditable = "false";
          chip.textContent = signing
            ? resolve(signing.signer[signing.kind]) || signingLabel(signing)
            : fieldValue(k) || fieldLabel(k);
          chip.title = "Edit " + fieldLabel(k) + " or drag to move";
          chip.tabIndex = 0;
          chip.setAttribute("role", "button");
          chip.setAttribute(
            "aria-label",
            signing
              ? "Placed field: " + signingLabel(signing)
              : "Edit " + fieldLabel(k),
          );
          return chip;
        }),
      );
    }
    return template.innerHTML;
  }
  function grip(kind, item, label = "Drag to reorder") {
    return (
      '<span class="handle" draggable="true" data-drag="' +
      kind +
      '" data-item="' +
      esc(item) +
      '" title="' +
      label +
      '" aria-hidden="true">⠿</span>'
    );
  }
  function inlineAttrs(field, label, multiline = false) {
    return (
      ' data-inline="' +
      esc(field) +
      '" contenteditable="plaintext-only" role="textbox" aria-label="' +
      esc(label) +
      '" aria-multiline="' +
      multiline +
      '" tabindex="0"'
    );
  }
  function milestoneTail(block, editing = false) {
    const field = (name, label, multiline = false) =>
      editing ? inlineAttrs(name, label, multiline) : "";
    return (
      (block.totalLabel || (editing && block.id === "milestones")
        ? '<p class="tabletotal"><strong' +
          field("totalLabel", "Total label") +
          ">" +
          esc(block.totalLabel) +
          "</strong> <output data-computed-total>" +
          esc(fieldValue("contract.total_amount")) +
          "</output></p>"
        : "") +
      (block.note || (editing && block.id === "milestones")
        ? '<p class="paymentnote"' +
          field("note", "Payment terms", true) +
          ">" +
          esc(resolve(block.note, true)) +
          "</p>"
        : "")
    );
  }
  function removeControl(label, action, id) {
    return (
      '<button class="delete-control" type="button" title="' +
      esc(label) +
      '" aria-label="' +
      esc(label) +
      '" data-act="' +
      action +
      '" data-item="' +
      esc(id) +
      '">×</button>'
    );
  }
  function tableMarkup(block, rows = block.rows, editing = false) {
    const columnClass = (column) => {
      if (block.id !== "milestones") return "";
      if (column.id === block.amount) return ' class="schedule-amount"';
      return column.label.trim() === "#" ? ' class="schedule-index"' : "";
    };
    return (
      '<table class="table ' +
      (block.id === "milestones" ? "schedule" : "") +
      '"><thead><tr>' +
      block.columns
        .map((c) => {
          const attrs = editing
            ? inlineAttrs("column|" + c.id, "Column heading: " + c.label)
            : "";
          return (
            '<th scope="col"' +
            columnClass(c) +
            "><span" +
            attrs +
            ">" +
            esc(c.label) +
            "</span>" +
            (editing && block.columns.length > 1
              ? removeControl("Delete column " + c.label, "removeColumn", c.id)
              : "") +
            "</th>"
          );
        })
        .join("") +
      (editing
        ? '<th class="row-actions" scope="col"><span class="visually-hidden">Row actions</span></th>'
        : "") +
      "</tr></thead><tbody>" +
      rows
        .map(
          (row, index) =>
            "<tr>" +
            block.columns
              .map((c) => {
                const cell = row.id == null ? "" : row.id + "|" + c.id;
                const attrs = editing
                  ? ' data-cell="' +
                    esc(cell) +
                    '"' +
                    inlineAttrs(
                      "cell|" + cell,
                      c.label + ", row " + (index + 1),
                    )
                  : cell
                    ? ' data-print-cell="' + esc(cell) + '"'
                    : "";
                return (
                  "<td" +
                  columnClass(c) +
                  attrs +
                  ">" +
                  esc(resolve(row.cells[c.id], true)) +
                  "</td>"
                );
              })
              .join("") +
            (editing
              ? '<td class="row-actions">' +
                removeControl(
                  "Delete row " + (index + 1),
                  "removeRow",
                  row.id,
                ) +
                "</td>"
              : "") +
            "</tr>",
        )
        .join("") +
      "</tbody></table>"
    );
  }
  const signerFields = {
    signature: "Signature",
    name: "Name",
    date: "Date",
    place: "Place",
  };
  const recipientFields = {
    signature: "signature",
    date: "date signed",
    place: "place signed",
  };
  function signingBinding(key) {
    const match = /^signing\.([\w-]+)\.(signature|date|place)$/.exec(key);
    if (!match) return null;
    const signer = byId("signatures").signers.find(
      (candidate) => candidate.id === match[1],
    );
    return signer ? { signer, kind: match[2] } : null;
  }
  function signingParty(signer) {
    if (signer.recipientLabel === "Company") return "Service provider";
    if (signer.recipientLabel) return signer.recipientLabel;
    const signers = byId("signatures").signers;
    if (String(signer.name).includes("customer.signatory_name"))
      return "Customer";
    if (String(signer.name).includes("company.signatory_name"))
      return "Service provider";
    return resolve(signer.role) || "Signer " + (signers.indexOf(signer) + 1);
  }
  function signingLabel(binding) {
    return signingParty(binding.signer) + " " + recipientFields[binding.kind];
  }
  function showDefaultSigningField(signer, kind, show) {
    const hidden = new Set(signer.hiddenSigningFields || []);
    if (show) hidden.delete(kind);
    else hidden.add(kind);
    signer.hiddenSigningFields = [...hidden];
  }
  function restoreSigningField(key, binding) {
    showDefaultSigningField(binding.signer, binding.kind, true);
    const placeholder = token(key);
    for (const block of state.blocks) {
      if (block.type === "text")
        block.html = block.html.split(placeholder).join("");
    }
  }
  function signatureArtwork(signer) {
    if (
      typeof signer.signatureImage === "string" &&
      /^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(signer.signatureImage)
    ) {
      return (
        '<img class="signature-art" src="' +
        esc(signer.signatureImage) +
        '" alt="Drawn signature">'
      );
    }
    return typeof signer.signatureText === "string" && signer.signatureText
      ? '<span class="signature-script">' +
          esc(signer.signatureText) +
          "</span>"
      : "";
  }
  function signatureBoxContents(signer) {
    return (
      signatureArtwork(signer) ||
      '<span class="signature-edit-hint">Click to sign</span>'
    );
  }
  function capturePlacement(binding) {
    const field = document.createElement("span");
    field.className = "recipient-placement recipient-" + binding.kind;
    field.dataset.signingField = binding.signer.id + "." + binding.kind;
    field.dataset.signerRole = resolve(binding.signer.role, true);
    field.dataset.signingLabel = signingLabel(binding);
    if (binding.kind === "signature") {
      field.dataset.editSignature = binding.signer.id;
      field.tabIndex = 0;
      field.setAttribute("role", "button");
      field.setAttribute("aria-label", "Edit " + signingLabel(binding));
      field.innerHTML = signatureBoxContents(binding.signer);
    } else field.textContent = resolve(binding.signer[binding.kind]);
    return field;
  }
  function renderFormatToolbar() {
    const tools = [
      ["Bold", "bold", "B"],
      ["Italic", "italic", "I"],
      ["Underline", "underline", "U"],
      ["Strikethrough", "strikeThrough", "S̶"],
      ["Heading 1", "h1", "H1"],
      ["Heading 2", "h2", "H2"],
      ["Heading 3", "h3", "H3"],
      ["Paragraph", "p", "¶"],
      ["Bulleted list", "insertUnorderedList", "• List"],
      ["Numbered list", "insertOrderedList", "1. List"],
      ["Align left", "justifyLeft", "Left"],
      ["Align center", "justifyCenter", "Center"],
      ["Align right", "justifyRight", "Right"],
      ["Justify", "justifyFull", "Justify"],
      ["Indent", "indent", "Indent"],
      ["Outdent", "outdent", "Outdent"],
      ["Clear formatting", "removeFormat", "Clear format"],
    ];
    const dropdown = (label, command, options) =>
      '<select data-format="' +
      command +
      '" aria-label="' +
      label +
      '" title="' +
      label +
      '"><option value="">' +
      label +
      "</option>" +
      options
        .map(
          ([value, text]) =>
            '<option value="' + esc(value) + '">' + esc(text) + "</option>",
        )
        .join("") +
      "</select>";
    $("formatToolbar").innerHTML =
      dropdown("Font", "fontName", [
        ["Arial", "Arial"],
        ["Georgia", "Georgia"],
        ["Times New Roman", "Times New Roman"],
        ["Verdana", "Verdana"],
        ["Courier New", "Courier New"],
      ]) +
      dropdown("Size", "fontSize", [
        ["1", "10 px"],
        ["2", "13 px"],
        ["3", "16 px"],
        ["4", "18 px"],
        ["5", "24 px"],
        ["6", "32 px"],
        ["7", "48 px"],
      ]) +
      '<label class="format-color" title="Text color"><span class="visually-hidden">Text color</span><input type="color" data-format="foreColor" value="#19243b" aria-label="Text color"></label>' +
      tools
        .map(
          ([label, command, display]) =>
            '<button type="button" title="' +
            label +
            '" aria-label="' +
            label +
            '" data-act="format" data-item="' +
            command +
            '">' +
            display +
            "</button>",
        )
        .join("");
  }
  function applyFormat(command, value = null) {
    const editor = $("draft").querySelector(
      '[data-section="' + active + '"] .editable',
    );
    if (!editor) {
      save("Select text in a text block to format it.");
      return;
    }
    editor.focus();
    if (editRange && editor.contains(editRange.commonAncestorContainer)) {
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(editRange);
    }
    const isTag = ["h1", "h2", "h3", "h4", "p"].includes(command);
    document.execCommand("styleWithCSS", false, true);
    document.execCommand(
      isTag ? "formatBlock" : command,
      false,
      isTag ? command : value,
    );
    current().html = cleanMarkup(editor.innerHTML);
    save();
  }
  listen($("formatToolbar"), "change", (event) => {
    const el = event.target;
    if (!el.dataset.format || !el.value) return;
    applyFormat(el.dataset.format, el.value);
    if (el.tagName === "SELECT") el.value = "";
  });
  function signingPalette() {
    const entries = byId("signatures").signers;
    const items = Object.keys(recipientFields).flatMap((kind) =>
      entries.map((signer) => {
        const key = "signing." + signer.id + "." + kind;
        return (
          '<button class="field recipient-tool" draggable="true" data-drag="field" data-item="' +
          esc(key) +
          '" data-act="insert">' +
          esc(signingLabel({ signer, kind })) +
          "</button>"
        );
      }),
    );
    return (
      '<details class="group signing-picker" open><summary>Signature</summary><div class="muted">Drag into a text block, or drop above or below a field in the matching signer’s area.</div><div class="form">' +
      items.join("") +
      "</div></details>"
    );
  }
  function signerMarkup(s, editing = false) {
    const role = resolve(s.role, true);
    const editable = (key, label) =>
      "<span" +
      inlineAttrs("signer|" + s.id + "|" + key, label) +
      ">" +
      esc(resolve(s[key])) +
      "</span>";
    const field = (key, label) =>
      '<span class="signing-value" data-signing-field="' +
      esc(s.id + "." + key) +
      '" data-signer-role="' +
      esc(role) +
      '" data-signing-label="' +
      esc(label) +
      '">' +
      (editing ? editable(key, label) : esc(resolve(s[key]))) +
      "</span>";
    const lines = s.fields
      .filter((key) => key !== "name" && !s.hiddenSigningFields?.includes(key))
      .map((key) => {
        const label = signerFields[key];
        const remove = editing
          ? removeControl(
              "Hide " + signingLabel({ signer: s, kind: key }),
              "hideSigningField",
              s.id + "|" + key,
            )
          : "";
        const dragLabel = signingLabel({ signer: s, kind: key });
        const dragHandle = editing
          ? '<span class="handle signer-field-grip" draggable="true" data-drag="field" data-item="signing.' +
            esc(s.id) +
            "." +
            key +
            '" title="Drag ' +
            esc(dragLabel) +
            '">⠿</span>'
          : "";
        const content =
          key === "signature"
            ? '<div class="signing-box" data-signing-field="' +
              esc(s.id + ".signature") +
              '" data-signer-role="' +
              esc(role) +
              '" data-signing-label="Signature" data-edit-signature="' +
              esc(s.id) +
              '" role="button" tabindex="0" aria-label="Edit ' +
              esc(dragLabel) +
              '">' +
              signatureBoxContents(s) +
              '</div><div class="signing-caption">' +
              dragHandle +
              "Signature" +
              remove +
              "</div>"
            : '<div class="signing-line">' +
              dragHandle +
              "<span>" +
              label +
              ":</span>" +
              field(key, label) +
              remove +
              "</div>";
        return (
          "<div" +
          (editing ? ' data-signing-slot="' + key + '"' : "") +
          ">" +
          content +
          "</div>"
        );
      });
    if (s.initials)
      lines.push(
        '<div class="signing-line"><span>Initials:</span><span class="signing-value" data-signing-field="' +
          esc(s.id + ".initials") +
          '" data-signer-role="' +
          esc(role) +
          '" data-signing-label="Initials"></span></div>',
      );
    const details = editing
      ? editable("organization", "Signer organization")
      : esc(resolve(s.organization));
    return (
      '<div class="signing-row"' +
      (editing ? ' data-signing-target="' + esc(s.id) + '"' : "") +
      '><div class="signing-details"><strong>' +
      (editing ? editable("role", "Signer role") : esc(role)) +
      "</strong>" +
      '<div class="signing-line"><span>Title / Role:</span>' +
      field("title", "Title / Role") +
      "</div>" +
      (s.fields.includes("name")
        ? '<div class="signing-line"><span>Signatory:</span>' +
          field("name", "Signatory") +
          "</div>"
        : "") +
      (details
        ? '<div class="signing-organization">' + details + "</div>"
        : "") +
      '</div><div class="signing-area">' +
      lines.join("") +
      "</div></div>"
    );
  }
  function signatures(block, signers = block.signers, editing = false) {
    return (
      '<div class="signing-sheet">' +
      signers.map((s) => signerMarkup(s, editing)).join("") +
      "</div>"
    );
  }
  const partyRoleDefaults = {
    "party.1.role": "Service Provider",
    "party.2.role": "Customer",
  };
  function partyRole(key) {
    return state.data[key] ?? partyRoleDefaults[key];
  }
  function partyHeading(block, number) {
    const custom = block["partyHeading" + number];
    if (typeof custom === "string") return custom;
    const key = "party." + number + ".role";
    const role = partyRole(key);
    if (role === "Drafter / Service Provider" || role === "Customer / Owner")
      return partyRoleDefaults[key];
    return role;
  }
  function partyGroups(block) {
    const [label, value] = block.columns;
    const groups = { 1: [], 2: [] };
    const headings = {};
    const signatory = block.id === "details";
    let number = signatory ? 2 : 1;
    for (const row of block.rows) {
      const title = String(row.cells[label.id] ?? "");
      const marker = /^Party ([12])(?:\s*[—–-]|$)/i.exec(title);
      if (!row.cells[value?.id]) {
        if (
          signatory &&
          /^(Customer|Drafter|Service Provider) Signatory$/i.test(title)
        ) {
          number = /^Customer/i.test(title) ? 2 : 1;
          headings[number] = row;
          continue;
        }
        if (!signatory && marker) {
          number = Number(marker[1]);
          continue;
        }
      }
      const token = String(row.cells[value?.id] ?? "");
      const assigned = /\{\{customer\./.test(token)
        ? 2
        : /\{\{company\./.test(token)
          ? 1
          : number;
      groups[[1, 2].includes(row.party) ? row.party : assigned].push(row);
    }
    return (signatory ? [2, 1] : [1, 2]).map((number) => ({
      number,
      rows: groups[number],
      label,
      value,
      heading: headings[number],
    }));
  }
  function partyMarkup(block, editing = false) {
    const signatory = block.id === "details";
    return partyGroups(block)
      .map(({ number, rows, label, value, heading }) => {
        const name = signatory
          ? number === 2
            ? "Customer Signatory"
            : "Service Provider Signatory"
          : number === 1
            ? "Service Provider"
            : "Customer";
        const fields = rows
          .map((row) => {
            const title = row.cells[label.id] ?? "";
            const raw = row.cells[value?.id] ?? "";
            const labelMarkup = editing
              ? "<strong" +
                inlineAttrs(
                  "cell|" + row.id + "|" + label.id,
                  name + " field label",
                ) +
                ">" +
                esc(title) +
                "</strong>"
              : "<strong>" + esc(title) + "</strong>";
            if (!value) return "<p>" + labelMarkup + "</p>";
            const binding = /^\{\{[\w.-]+\}\}$/.test(raw);
            const attrs = editing
              ? ' data-cell="' +
                row.id +
                "|" +
                value.id +
                '"' +
                (binding
                  ? ""
                  : inlineAttrs(
                      "cell|" + row.id + "|" + value.id,
                      name + " " + title,
                    ))
              : "";
            const content =
              editing && binding
                ? renderRich(raw, true)
                : esc(resolve(raw, true));
            return (
              "<p>" +
              labelMarkup +
              ": <span" +
              attrs +
              ">" +
              content +
              "</span>" +
              (editing
                ? removeControl(
                    "Delete " + name + " field " + title,
                    "removeRow",
                    row.id,
                  )
                : "") +
              "</p>"
            );
          })
          .join("");
        const add = editing
          ? button("Add field to " + name, "addPartyField", number)
          : "";
        const title = signatory
          ? heading?.cells[label.id] || name
          : partyHeading(block, number);
        const attrs =
          editing && !signatory
            ? inlineAttrs("partyHeading" + number, name + " heading")
            : "";
        const headingMarkup =
          title || attrs
            ? "<h4><span" + attrs + ">" + esc(title) + "</span></h4>"
            : "";
        return (
          '<div class="party-group">' + headingMarkup + fields + add + "</div>"
        );
      })
      .join("");
  }
  const flowBlocks = () => state.blocks.filter((b) => b.id !== "milestones");
  const sectionTable = (block) =>
    block.id === "pricing" ? byId("milestones") : block;
  function renderOutline() {
    const blocks = flowBlocks();
    $("count").textContent =
      blocks.filter((b) => b.visible).length +
      " of " +
      blocks.length +
      " sections visible";
    $("outline").innerHTML = blocks
      .map(
        (b) =>
          '<div class="item ' +
          (b.id === active ? "active " : "") +
          (!b.visible ? "off" : "") +
          '" data-section="' +
          b.id +
          '">' +
          grip("block", b.id) +
          '<button data-select="' +
          b.id +
          '" title="' +
          esc(
            b.id === "pricing"
              ? "Normal text and payment schedule"
              : types[b.type],
          ) +
          '">' +
          esc(b.title) +
          (!b.visible ? " · Hidden" : "") +
          "</button></div>",
      )
      .join("");
  }
  function canvasTable(b) {
    return (
      (b.id === "milestones"
        ? "<h4" +
          inlineAttrs("caption", "Payment schedule title") +
          ">" +
          esc(b.caption) +
          "</h4>"
        : "") +
      tableMarkup(b, b.rows, true) +
      milestoneTail(b, true) +
      '<div class="canvas-table-tools">' +
      button("Add row", "addRow") +
      button("Add column", "addColumn") +
      "</div>"
    );
  }
  function renderDraft() {
    const markup =
      '<h1 class="docname"' +
      inlineAttrs("title", "Contract title") +
      ">" +
      esc(state.title) +
      "</h1>" +
      flowBlocks()
        .filter((b) => b.visible)
        .map((b) => {
          const body = ["parties", "details"].includes(b.id)
            ? partyMarkup(b, true)
            : b.type === "text"
              ? '<div class="editable" role="textbox" aria-label="' +
                esc(b.title) +
                ' content" aria-multiline="true" contenteditable="true">' +
                renderRich(b.html, true) +
                "</div>"
              : b.type === "table"
                ? canvasTable(b)
                : "<p" +
                  inlineAttrs("intro", "Approval statement", true) +
                  ">" +
                  esc(resolve(b.intro, true)) +
                  "</p>" +
                  signatures(b, b.signers, true);
          const schedule =
            b.id === "pricing"
              ? '<div class="pricing-schedule">' +
                canvasTable(sectionTable(b)) +
                "</div>"
              : "";
          const pageBreak =
            '<div class="page-break-control" data-break-before="' +
            b.id +
            '"><span data-live-page></span>' +
            (b.breakBefore
              ? '<span class="manual-break">Page break <button type="button" data-act="toggleBreak" data-item="' +
                b.id +
                '" aria-label="Remove page break before ' +
                esc(b.title) +
                '" title="Remove page break">×</button></span>'
              : "") +
            "</div>";
          return (
            pageBreak +
            '<section data-section="' +
            b.id +
            '" class="block ' +
            (b.id === active ? "active" : "") +
            '"><h3>' +
            grip("block", b.id) +
            "<span" +
            inlineAttrs("sectionTitle", "Section heading") +
            ">" +
            esc(b.title) +
            "</span></h3>" +
            body +
            schedule +
            "</section>"
          );
        })
        .join("");
    const draft = $("draft");
    draft.classList.toggle("word-layout", pageLayout);
    draft.innerHTML =
      '<div id="flowCanvas">' +
      markup +
      '</div><div id="pageCanvas" aria-label="Editable contract pages"></div>';
    queueLivePages();
  }
  function input(label, action, value, attrs = "") {
    return (
      "<label>" +
      esc(label) +
      '<input data-change="' +
      action +
      '" value="' +
      esc(value) +
      '" ' +
      attrs +
      "></label>"
    );
  }
  function select(label, action, value, options) {
    return (
      "<label>" +
      esc(label) +
      '<select aria-label="' +
      esc(label) +
      '" data-change="' +
      action +
      '">' +
      options
        .map(
          ([k, v]) =>
            '<option value="' +
            esc(k) +
            '" ' +
            (String(value) === String(k) ? "selected" : "") +
            ">" +
            esc(v) +
            "</option>",
        )
        .join("") +
      "</select></label>"
    );
  }
  function button(label, action, item = "") {
    return (
      '<button data-act="' +
      action +
      '" data-item="' +
      esc(item) +
      '">' +
      esc(label) +
      "</button>"
    );
  }
  function library() {
    const keys = [
      ...new Set([
        ...Object.keys(state.data).filter(
          (key) => !omittedContactFields.includes(key),
        ),
        ...Object.keys(partyRoleDefaults),
        "date.created",
        "project.scope",
        "project.scopeOfWork",
        "terms.specific",
        "terms.general",
        "contract.total_amount",
        "contract.totalPrice",
        "contract.milestones",
        "contract.paymentSchedule",
      ]),
    ];
    const groups = [
      [
        "Statement",
        (key) => /^(contract\.date|date\.created|contract\.number)$/.test(key),
        ["statement"],
      ],
      [
        "Party details",
        (key) =>
          /^(company|customer|party)\./.test(key) && !key.includes("signatory"),
        ["parties"],
      ],
      [
        "Signatory details",
        (key) => key.includes("signatory"),
        ["details", "signatures"],
      ],
      [
        "Project identifiers",
        (key) => /^project\./.test(key) && !/scope|description/i.test(key),
        ["address"],
      ],
      [
        "Project scope",
        (key) => /^(project\.(scope|description))/.test(key),
        ["scope"],
      ],
      ["Project pricing", (key) => /^contract\./.test(key), ["pricing"]],
      ["Terms", (key) => key.startsWith("terms."), ["specific", "general"]],
      ["Other fields", () => true, []],
    ];
    const assigned = new Set();
    return groups
      .map(([title, matches, sectionIds]) => {
        const group = keys.filter((key) => !assigned.has(key) && matches(key));
        if (!group.length) return "";
        group.forEach((key) => assigned.add(key));
        return (
          '<details class="field-category" data-library-group="' +
          esc(title) +
          '"' +
          (sectionIds.includes(active) ? " open" : "") +
          "><summary>" +
          esc(title) +
          "</summary>" +
          '<div class="field-category-items">' +
          group
            .map(
              (key) =>
                '<button class="field" draggable="true" data-drag="field" data-item="' +
                esc(key) +
                '" data-act="insert"><span>' +
                esc(fieldLabel(key)) +
                "</span><span>+</span></button>",
            )
            .join("") +
          "</div></details>"
        );
      })
      .join("");
  }
  const standardPaper = {
    A4: [210, 297],
    A5: [148, 210],
    Letter: [215.9, 279.4],
    Legal: [215.9, 355.6],
  };
  function paperDimensions() {
    const settings = state.settings;
    const name = settings.paper || "A4";
    if (name === "Custom")
      return {
        name,
        width: paperLength(settings.paperWidth, 210),
        height: paperLength(settings.paperHeight, 297),
      };
    const [width, height] = standardPaper[name] || standardPaper.A4;
    return {
      name: Object.hasOwn(standardPaper, name) ? name : "A4",
      width,
      height,
    };
  }
  function paperLength(value, fallback) {
    const length = Number(value);
    return Number.isFinite(length) && length > 0
      ? Math.min(600, Math.max(148, length))
      : fallback;
  }
  function renderInspector() {
    if (panel === "settings") {
      const modes = [
        ["all", "Every page"],
        ["first", "First page"],
        ["off", "Off"],
      ];
      const paper = paperDimensions();
      const custom =
        paper.name === "Custom"
          ? input(
              "Width (mm)",
              "paperWidth",
              paper.width,
              'type="number" min="148" max="600" step="0.1"',
            ) +
            input(
              "Height (mm)",
              "paperHeight",
              paper.height,
              'type="number" min="148" max="600" step="0.1"',
            )
          : "";
      $("inspector").innerHTML =
        '<h2>Page setup</h2><div class="muted">' +
        paper.name +
        " · " +
        paper.width +
        " × " +
        paper.height +
        ' mm</div><div class="form">' +
        select("Paper size", "paper", paper.name, [
          ...Object.entries(standardPaper).map(([name, dims]) => [
            name,
            name + " (" + dims.join(" × ") + " mm)",
          ]),
          ["Custom", "Custom dimensions"],
        ]) +
        custom +
        input("Template title", "title", state.title) +
        input(
          "Margins (mm)",
          "margin",
          state.settings.margin,
          'type="number" min="10" max="30"',
        ) +
        select(
          "Header placement",
          "headerMode",
          state.settings.headerMode,
          modes,
        ) +
        input(
          "Header text",
          "header",
          state.settings.header,
          'maxlength="200"',
        ) +
        select(
          "Footer placement",
          "footerMode",
          state.settings.footerMode,
          modes,
        ) +
        input(
          "Footer text",
          "footer",
          state.settings.footer,
          'maxlength="200"',
        ) +
        '<fieldset class="group form"><legend>Service Provider letterhead</legend>' +
        ["name", "address", "phone", "email", "website"]
          .map((key) =>
            input(
              fieldLabel("company." + key),
              "data|company." + key,
              state.data["company." + key],
            ),
          )
          .join("") +
        '<label>Service Provider Logo<input id="logoFile" type="file" accept="image/png,image/jpeg,image/gif,image/webp"></label>' +
        (state.data["company.logo"]
          ? button("Remove logo", "removeLogo")
          : "") +
        "</fieldset>" +
        select(
          "Pricing currency",
          "currency",
          state.settings.currency,
          ["USD", "EUR", "GBP", "CAD", "AUD", "INR"].map((k) => [k, k]),
        ) +
        button("Clear all manual page breaks", "clearPageBreaks") +
        "</div>";
      return;
    }
    if (panel === "data") {
      $("inspector").innerHTML =
        '<h2>Contract data</h2><div class="muted">Edit sample values to test how bindings resolve. Use stable keys such as project.parcel.</div><div class="form">' +
        Object.entries(state.data)
          .filter(
            ([k]) => k !== "company.logo" && !omittedContactFields.includes(k),
          )
          .map(([k, v]) =>
            k === "project.description"
              ? '<label>project.description<textarea data-change="data|project.description" rows="6">' +
                esc(v) +
                "</textarea></label>"
              : input(fieldLabel(k), "data|" + k, v),
          )
          .join("") +
        '<label>Service Provider Logo<input id="logoFile" type="file" accept="image/png,image/jpeg,image/gif,image/webp"></label>' +
        (state.data["company.logo"]
          ? button("Remove logo", "removeLogo")
          : "") +
        input("New field key", "newField", "") +
        button("Add field", "newField") +
        "</div>";
      return;
    }
    const b = current();
    const blocks = flowBlocks();
    const pos = blocks.indexOf(b);
    const toggle = (label, action, checked, disabled = false) =>
      '<label><span><input type="checkbox" data-change="' +
      action +
      '" ' +
      (checked ? "checked " : "") +
      (disabled ? "disabled" : "") +
      "> " +
      label +
      "</span></label>";
    let form =
      input("Section title", "sectionTitle", b.title) +
      toggle("Show in contract", "visible", b.visible, b.type === "signature") +
      toggle("Start on new page", "breakBefore", b.breakBefore) +
      '<div class="tools"><button data-act="up" ' +
      (!pos ? "disabled" : "") +
      '>Move up</button><button data-act="down" ' +
      (pos === blocks.length - 1 ? "disabled" : "") +
      ">Move down</button></div>";
    if (b.type === "text")
      form +=
        '<div class="tools">' +
        button("Page break after paragraph", "insertBreak") +
        "</div>";
    const table = sectionTable(b);
    if (b.id === "parties") {
      form +=
        input("Service Provider heading", "partyHeading1", partyHeading(b, 1)) +
        input("Customer heading", "partyHeading2", partyHeading(b, 2));
    }
    if (table.type === "table") {
      form +=
        '<fieldset class="group"><legend>Columns</legend>' +
        table.columns
          .map(
            (c, i) =>
              '<div class="row" data-sort="column" data-item="' +
              c.id +
              '">' +
              grip("column", c.id) +
              input("Column " + (i + 1), "column|" + c.id, c.label) +
              button("Remove", "removeColumn", c.id) +
              "</div>",
          )
          .join("") +
        button("Add column", "addColumn") +
        "</fieldset>";
      if (table.id === "milestones")
        form +=
          input("Table caption", "caption", table.caption || "") +
          input("Total row label", "totalLabel", table.totalLabel || "") +
          input("Payment terms", "note", table.note || "") +
          select("Column used to compute total", "amount", table.amount, [
            ["", "None"],
            ...table.columns.map((c) => [c.id, c.label]),
          ]);
      form +=
        table.rows
          .filter(
            (row) =>
              table.id !== "parties" ||
              !(
                /^Party [12](?:\s*[—–-]|$)/i.test(
                  row.cells[table.columns[0].id] ?? "",
                ) && !row.cells[table.columns[1]?.id]
              ),
          )
          .map(
            (row, i) =>
              '<fieldset class="group form" data-sort="row" data-item="' +
              row.id +
              '"><legend>' +
              grip("row", row.id) +
              " Row " +
              (i + 1) +
              "</legend>" +
              table.columns
                .map((c) =>
                  input(
                    c.label,
                    "cell|" + row.id + "|" + c.id,
                    row.cells[c.id],
                  ),
                )
                .join("") +
              button("Remove row", "removeRow", row.id) +
              "</fieldset>",
          )
          .join("") + button("Add row", "addRow");
    }
    if (b.type === "signature") {
      form += input("Approval statement", "intro", b.intro);
      form +=
        b.signers
          .map(
            (s, i) =>
              '<fieldset class="group form" data-sort="signer" data-item="' +
              s.id +
              '"><legend>' +
              grip("signer", s.id) +
              " Signer " +
              (i + 1) +
              "</legend>" +
              ["role", "name", "organization", "title", "date", "place"]
                .map((k) =>
                  input(
                    k[0].toUpperCase() + k.slice(1),
                    "signer|" + s.id + "|" + k,
                    s[k],
                  ),
                )
                .join("") +
              toggle(
                "Show initials line",
                "signer|" + s.id + "|initials",
                s.initials,
              ) +
              '<div class="muted">Drag to arrange signing fields</div>' +
              s.fields
                .map(
                  (k) =>
                    '<div class="row" data-sort="signatureField" data-item="' +
                    s.id +
                    "|" +
                    k +
                    '">' +
                    grip("signatureField", s.id + "|" + k) +
                    esc(signerFields[k]) +
                    "</div>",
                )
                .join("") +
              button("Remove signer", "removeSigner", s.id) +
              "</fieldset>",
          )
          .join("") + button("Add signer", "addSigner");
    }
    const expanded = [
      ...$("inspector").querySelectorAll("[data-library-group][open]"),
    ].map((group) => group.dataset.libraryGroup);
    $("inspector").innerHTML =
      '<div class="fields-heading"><h2>Fields</h2><p class="muted">Drag a field into the document.</p></div>' +
      '<div class="field-library">' +
      library() +
      signingPalette() +
      "</div>" +
      '<details class="section-settings" open><summary>Block settings</summary>' +
      "<h2>" +
      esc(b.title) +
      '</h2><div class="muted">' +
      (b.id === "pricing"
        ? "Normal text and payment schedule"
        : types[b.type]) +
      '</div><div class="form">' +
      form +
      "</div></details>";
    for (const group of $("inspector").querySelectorAll(
      "[data-library-group]",
    )) {
      if (expanded.includes(group.dataset.libraryGroup)) group.open = true;
    }
  }
  function render() {
    renderOutline();
    renderDraft();
    renderInspector();
  }
  function update(message) {
    save(message);
    render();
  }
  function choose(blockId, redraw = true) {
    if (active !== blockId) editRange = null;
    active = blockId;
    panel = "block";
    if (redraw) {
      render();
      return;
    }
    renderOutline();
    renderInspector();
    $("draft")
      .querySelectorAll(".block")
      .forEach((b) =>
        b.classList.toggle("active", b.dataset.section === active),
      );
  }
  function jump(blockId) {
    if (pageLayout && !previewing) {
      openPageBlock(blockId, null, true);
      return;
    }
    choose(blockId);
    $("draft")
      .querySelector('[data-section="' + blockId + '"]')
      ?.scrollIntoView({ block: "nearest" });
  }
  function move(list, from, to, identity = (x) => x.id, after = false) {
    if (from === to) return;
    const index = list.findIndex((x) => identity(x) === from);
    if (index < 0 || !list.some((x) => identity(x) === to)) return;
    const [item] = list.splice(index, 1);
    list.splice(
      list.findIndex((x) => identity(x) === to) + (after ? 1 : 0),
      0,
      item,
    );
  }
  function writeField(k, editor, range) {
    if (!editor) return;
    const b = byId(editor.closest("[data-section]").dataset.section);
    const selection = window.getSelection();
    editor.focus();
    if (!range || !editor.contains(range.commonAncestorContainer)) {
      range = document.createRange();
      range.selectNodeContents(editor);
      range.collapse(false);
    }
    range.deleteContents();
    const template = document.createElement("template");
    template.innerHTML = renderRich(token(k), true);
    const chip = template.content.firstChild;
    range.insertNode(chip);
    const next = document.createTextNode(" ");
    chip.after(next);
    range.setStartAfter(next);
    range.collapse(true);
    selection.removeAllRanges();
    selection.addRange(range);
    const signing = signingBinding(k);
    if (signing) {
      for (const duplicate of $("draft").querySelectorAll(
        '.chip[data-key="' + CSS.escape(k) + '"]',
      )) {
        if (duplicate === chip) continue;
        const previous = duplicate.closest(".editable");
        duplicate.remove();
        byId(previous.closest("[data-section]").dataset.section).html =
          cleanMarkup(previous.innerHTML);
      }
      for (const other of state.blocks) {
        if (other !== b && other.type === "text")
          other.html = other.html.split(token(k)).join("");
      }
      showDefaultSigningField(signing.signer, signing.kind, false);
    }
    b.html = cleanMarkup(editor.innerHTML);
    if (signing) {
      save();
      const section = $("draft").querySelector('[data-section="signatures"]');
      if (section) {
        const sheet = section.querySelector(".signing-sheet");
        sheet.replaceWith(
          element(signatures(byId("signatures"), undefined, true)),
        );
      }
    } else save();
  }
  listen(document, "selectionchange", () => {
    const sel = window.getSelection();
    const range = sel?.rangeCount ? sel.getRangeAt(0) : null;
    const editor = sel?.anchorNode?.parentElement?.closest(".editable");
    if (range && editor?.contains(range.commonAncestorContainer))
      editRange = range.cloneRange();
  });
  function inlineField(editor) {
    const [kind, row, column] = editor.dataset.inline.split("|");
    if (kind === "title") return [state, "title"];
    const block = byId(editor.closest("[data-section]").dataset.section);
    if (kind === "sectionTitle") return [block, "title"];
    if (kind === "signer")
      return [block.signers.find((signer) => signer.id === row), column];
    if (kind === "cell")
      return [
        sectionTable(block).rows.find((entry) => entry.id === row).cells,
        column,
      ];
    if (kind === "column")
      return [
        sectionTable(block).columns.find((entry) => entry.id === row),
        "label",
      ];
    return [
      ["caption", "totalLabel", "note"].includes(kind)
        ? sectionTable(block)
        : block,
      kind,
    ];
  }
  function refreshTotals() {
    const total = fieldValue("contract.total_amount");
    $("draft")
      .querySelectorAll(
        '[data-computed-total],.chip[data-key="contract.total_amount"],.chip[data-key="contract.totalPrice"],.chip[data-key="contract.total"]',
      )
      .forEach((el) => {
        el.textContent = total;
      });
  }
  listen($("draft"), "input", (e) => {
    const inline = e.target.closest("[data-inline]");
    if (inline) {
      const [object, property] = inlineField(inline);
      const value = (
        property === "role" ? inline.textContent : e.target.innerText
      ).replace(/\r/g, "");
      object[property] = value;
      const side = [...$("inspector").querySelectorAll("[data-change]")].find(
        (input) => input.dataset.change === inline.dataset.inline,
      );
      if (side) side.value = value;
      if (inline.dataset.inline === "sectionTitle") {
        renderOutline();
        if (panel === "block")
          $("inspector").querySelector("h2").textContent = value;
      }
      refreshTotals();
      save(undefined, inline);
      return;
    }
    const editor = e.target.closest(".editable");
    if (editor) {
      byId(editor.closest("[data-section]").dataset.section).html = cleanMarkup(
        editor.innerHTML,
      );
      save(undefined, editor);
    }
  });
  listen($("draft"), "focusin", (e) => {
    const section = e.target.closest("[data-section]");
    if (section && (active !== section.dataset.section || panel !== "block"))
      choose(section.dataset.section, false);
    const editor = e.target.closest("[data-inline]");
    if (
      editor?.matches(
        '[data-cell],[data-inline="note"],[data-inline="intro"],[data-inline^="signer|"]',
      )
    ) {
      const [object, property] = inlineField(editor);
      const raw = object[property] ?? "";
      if (raw !== editor.textContent) editor.textContent = raw;
    }
  });
  listen($("draft"), "focusout", (e) => {
    const editor = e.target.closest("[data-inline]");
    if (
      editor?.matches(
        '[data-cell],[data-inline="note"],[data-inline="intro"],[data-inline^="signer|"]',
      )
    ) {
      const [object, property] = inlineField(editor);
      editor.textContent = resolve(
        object[property],
        !editor.dataset.inline.startsWith("signer|"),
      );
    }
    if (editor?.dataset.inline.startsWith("column|") && panel === "block")
      renderInspector();
  });
  listen($("draft"), "keydown", (e) => {
    const editor = e.target.closest("[data-inline]");
    if (
      editor &&
      e.key === "Enter" &&
      editor.getAttribute("aria-multiline") === "false" &&
      !e.isComposing
    ) {
      e.preventDefault();
      editor.blur();
    }
  });
  listen($("draft"), "paste", (e) => {
    if (!e.target.closest(".editable")) return;
    e.preventDefault();
    document.execCommand(
      "insertText",
      false,
      e.clipboardData.getData("text/plain"),
    );
  });
  listen(document, "dragstart", (e) => {
    const source = e.target.closest("[data-drag],.chip");
    if (!source) return;
    const editor = source.closest(".editable");
    drag =
      source.matches(".chip") && !editor
        ? { kind: "field", item: source.dataset.key }
        : source.matches(".chip")
          ? { kind: "field", item: source.dataset.key, editor, source }
          : { kind: source.dataset.drag, item: source.dataset.item };
    e.dataTransfer.setData("text/plain", drag.item);
    e.dataTransfer.effectAllowed =
      (drag.kind === "field" && !drag.editor) || drag.kind === "pageBreak"
        ? "copy"
        : "move";
  });
  function dropTarget(target) {
    if (!drag) return null;
    if (drag.kind === "pageBreak")
      return target.closest(
        "#draft [data-break-before],#draft .editable,#draft .block,#pageCanvas [data-page-block]",
      );
    if (drag.kind === "block") return target.closest("[data-section]");
    if (drag.kind === "field") {
      const signing = signingBinding(drag.item);
      if (signing) {
        const signerRow = target.closest("[data-signing-target]");
        return signerRow?.dataset.signingTarget === signing.signer.id
          ? target.closest("[data-signing-slot]") || signerRow
          : target.closest(".editable");
      }
      return target.closest(
        '.editable,[data-cell],input[data-change^="cell|"],input[data-change^="signer|"]',
      );
    }
    const box = target.closest("[data-sort]");
    return box?.dataset.sort === drag.kind ? box : null;
  }
  function clearDrop() {
    root
      .querySelectorAll(".over,.drop-before,.drop-after")
      .forEach((el) =>
        el.classList.remove("over", "drop-before", "drop-after"),
      );
  }
  listen(document, "dragover", (e) => {
    const target = dropTarget(e.target);
    if (!target) return;
    e.preventDefault();
    if (!target.classList.contains("over")) {
      clearDrop();
      target.classList.add("over");
    }
    if (target.matches("[data-signing-slot]")) {
      const rect = target.getBoundingClientRect();
      const after = e.clientY > rect.top + rect.height / 2;
      target.classList.toggle("drop-before", !after);
      target.classList.toggle("drop-after", after);
    }
  });
  listen(document, "dragend", () => {
    clearDrop();
    drag = null;
  });
  listen(document, "drop", (e) => {
    const target = dropTarget(e.target);
    if (!target) return;
    e.preventDefault();
    clearDrop();
    const { kind, item, editor, source } = drag;
    drag = null;
    const rect = target.getBoundingClientRect();
    const after = e.clientY > rect.top + rect.height / 2;
    if (kind === "pageBreak") {
      if (target.dataset.pageBlock) pagedBreak(target, e);
      else placePageBreak(target, e);
      return;
    }
    if (kind === "block") {
      move(state.blocks, item, target.dataset.section, (x) => x.id, after);
      active = item;
      panel = "block";
      update();
      return;
    }
    if (
      kind === "field" &&
      target.matches("[data-signing-target],[data-signing-slot]")
    ) {
      const binding = signingBinding(item);
      restoreSigningField(item, binding);
      if (target.dataset.signingSlot) {
        move(
          binding.signer.fields,
          binding.kind,
          target.dataset.signingSlot,
          (key) => key,
          after,
        );
      }
      active = "signatures";
      panel = "block";
      update();
      return;
    }
    if (kind === "field" && target.matches(".editable")) {
      if (source === e.target || source?.contains(e.target)) return;
      let range = document.caretRangeFromPoint?.(e.clientX, e.clientY);
      if (!range && document.caretPositionFromPoint) {
        const position = document.caretPositionFromPoint(e.clientX, e.clientY);
        if (position) {
          range = document.createRange();
          range.setStart(position.offsetNode, position.offset);
        }
      }
      const overChip = range?.startContainer?.parentElement?.closest(".chip");
      if (overChip) range.setStartAfter(overChip);
      if (range) range.collapse(true);
      if (source) {
        source.remove();
        byId(editor.closest("[data-section]").dataset.section).html =
          cleanMarkup(editor.innerHTML);
      }
      writeField(item, target, range);
      return;
    }
    if (kind === "field") {
      if (target.matches("[data-cell]")) {
        const [row, col] = target.dataset.cell.split("|");
        const b = sectionTable(
          byId(target.closest("[data-section]").dataset.section),
        );
        const entry = b.rows.find((x) => x.id === row);
        if (["parties", "details"].includes(b.id)) {
          const group = partyGroups(b).find((group) =>
            group.rows.includes(entry),
          );
          if (group) entry.party = group.number;
        }
        entry.cells[col] = token(item);
      } else {
        target.value = token(item);
        target.dispatchEvent(new Event("change", { bubbles: true }));
      }
      if (source) {
        source.remove();
        byId(editor.closest("[data-section]").dataset.section).html =
          cleanMarkup(editor.innerHTML);
      }
    } else if (kind === "signatureField") {
      const [signer, field] = item.split("|");
      const [destination, next] = target.dataset.item.split("|");
      if (signer === destination)
        move(
          current().signers.find((s) => s.id === signer).fields,
          field,
          next,
          (x) => x,
          after,
        );
    } else {
      const plural = { column: "columns", row: "rows", signer: "signers" };
      move(
        sectionTable(current())[plural[kind]],
        item,
        target.dataset.item,
        (x) => x.id,
        after,
      );
    }
    update();
  });
  listen(document, "change", (e) => {
    const el = e.target;
    if (el.id === "logoFile") {
      const file = el.files[0];
      if (!file) return;
      if (
        file.size > 1024 * 1024 ||
        !/^image\/(png|jpeg|gif|webp)$/.test(file.type)
      ) {
        save("Choose a PNG, JPEG, GIF, or WebP under 1 MB.");
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        state.data["company.logo"] = String(reader.result);
        update();
      };
      reader.readAsDataURL(file);
      return;
    }
    if (!el.dataset.change) return;
    const [action, a, c] = el.dataset.change.split("|");
    const value = el.type === "checkbox" ? el.checked : el.value;
    const b = current();
    switch (action) {
      case "newField":
        return;
      case "title":
        state.title = value;
        break;
      case "paper":
        state.settings.paper = value;
        break;
      case "paperWidth":
        state.settings.paperWidth = paperLength(value, 210);
        break;
      case "paperHeight":
        state.settings.paperHeight = paperLength(value, 297);
        break;
      case "margin":
        state.settings.margin = Math.max(10, Math.min(30, Number(value) || 18));
        break;
      case "header":
      case "footer":
      case "headerMode":
      case "footerMode":
      case "currency":
        state.settings[action] = value;
        break;
      case "data":
        state.data[a] = value;
        break;
      case "sectionTitle":
        b.title = value;
        break;
      case "layout":
        b.layout = Number(value);
        break;
      case "column":
        sectionTable(b).columns.find((x) => x.id === a).label = value;
        break;
      case "cell":
        sectionTable(b).rows.find((x) => x.id === a).cells[c] = value;
        break;
      case "signer":
        b.signers.find((x) => x.id === a)[c] = value;
        break;
      case "caption":
      case "totalLabel":
      case "note":
      case "amount":
        sectionTable(b)[action] = value;
        break;
      default:
        b[action] = value;
    }
    save();
    renderOutline();
    renderDraft();
    if (action === "margin") el.value = state.settings.margin;
    if (["paper", "paperWidth", "paperHeight"].includes(action))
      renderInspector();
    if (action === "column") {
      $("inspector")
        .querySelectorAll('[data-change^="cell|"]')
        .forEach((input) => {
          if (input.dataset.change.endsWith("|" + a))
            input.previousSibling.textContent = value;
        });
      const option = $("inspector").querySelector(
        '[data-change="amount"] option[value="' + a + '"]',
      );
      if (option) option.textContent = value;
    }
    if (action === "sectionTitle")
      $("inspector").querySelector("h2").textContent = value;
  });
  const fieldDialog = $("fieldEditor");
  let editingChip;
  function editChip(chip) {
    editingChip = chip;
    const key = chip.dataset.key;
    const signing = signingBinding(key);
    if (signing?.kind === "signature") {
      openSignatureEditor(signing.signer.id);
      return;
    }
    const linked =
      signing ||
      ((Object.hasOwn(state.data, key) ||
        Object.hasOwn(partyRoleDefaults, key)) &&
        key !== "company.logo");
    $("useFreeText").hidden = Boolean(signing);
    $("fieldEditorTitle").textContent =
      "Edit " + (signing ? signingLabel(signing) : fieldLabel(key));
    $("fieldHelp").textContent = signing
      ? "Enter a value or leave it blank for the signer."
      : linked
        ? "Save field updates every place this field is used. Use free text here changes only this spot."
        : "This value comes from the template. Use free text here to write your own wording in this spot.";
    $("fieldText").value = signing
      ? signing.signer[signing.kind] || ""
      : fieldValue(key);
    $("saveField").hidden = !linked;
    fieldDialog.showModal();
    $("fieldText").focus();
    $("fieldText").select();
  }
  listen($("fieldForm"), "submit", (e) => {
    e.preventDefault();
    if ($("saveField").hidden || !editingChip) return;
    const key = editingChip.dataset.key;
    const signing = signingBinding(key);
    if (signing) signing.signer[signing.kind] = $("fieldText").value;
    else state.data[key] = $("fieldText").value;
    fieldDialog.close();
    update();
  });
  $("useFreeText").onclick = () => {
    if (!editingChip) return;
    const cell = editingChip.closest("[data-cell]");
    if (cell) {
      const [rowId, column] = cell.dataset.cell.split("|");
      const table = sectionTable(
        byId(cell.closest("[data-section]").dataset.section),
      );
      const row = table.rows.find((row) => row.id === rowId);
      const group = partyGroups(table).find((group) =>
        group.rows.includes(row),
      );
      if (group) row.party = group.number;
      row.cells[column] = $("fieldText").value;
      fieldDialog.close();
      update();
      return;
    }
    const editor = editingChip.closest(".editable");
    const block = byId(editor.closest("[data-section]").dataset.section);
    const lines = $("fieldText").value.split("\n");
    editingChip.replaceWith(
      ...lines.flatMap((line, i) => [
        ...(i ? [document.createElement("br")] : []),
        document.createTextNode(line),
      ]),
    );
    block.html = cleanMarkup(editor.innerHTML);
    fieldDialog.close();
    save();
    editor.focus();
  };
  $("cancelField").onclick = () => fieldDialog.close();
  listen($("draft"), "keydown", (e) => {
    if (e.target.matches(".chip") && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      editChip(e.target);
    }
  });
  function insertParagraphBreak(editor, anchor) {
    if (anchor && editor.contains(anchor) && anchor !== editor) {
      while (anchor.parentNode !== editor) anchor = anchor.parentNode;
    } else anchor = editor.lastChild;
    if (
      anchor?.matches?.("[data-inline-break]") ||
      anchor?.nextSibling?.matches?.("[data-inline-break]")
    )
      return;
    const marker = document.createElement("hr");
    if (anchor) anchor.after(marker);
    else editor.append(marker);
    const block = byId(editor.closest("[data-section]").dataset.section);
    block.html = cleanMarkup(editor.innerHTML);
    editRange = null;
  }
  let placingBreak = false;
  function armBreakTool(armed) {
    placingBreak = armed;
    $("breakTool").setAttribute("aria-pressed", String(armed));
    $("draft").classList.toggle("placing-break", armed);
    $("breakTool").textContent = armed
      ? "Choose break location"
      : "⋯ Page break";
  }
  $("breakTool").onclick = () => armBreakTool(!placingBreak);
  listen(document, "keydown", (event) => {
    if (event.key === "Escape" && placingBreak) armBreakTool(false);
  });
  function placePageBreak(target, event) {
    armBreakTool(false);
    if (target.matches(".editable")) {
      const anchor =
        event.target === target
          ? document.caretRangeFromPoint?.(event.clientX, event.clientY)
              ?.startContainer
          : event.target;
      insertParagraphBreak(target, anchor);
    } else {
      const key = target.dataset.breakBefore || target.dataset.section;
      byId(key).breakBefore = true;
    }
    update();
  }
  listen(document, "mousedown", (e) => {
    if (e.target.closest('[data-act="format"],[data-act="insertBreak"]'))
      e.preventDefault();
  });
  listen(document, "click", (e) => {
    const marker = e.target
      .closest("#draft [data-remove-break]")
      ?.closest("[data-inline-break]");
    if (marker) {
      const editor = marker.closest(".editable");
      const block = byId(editor.closest("[data-section]").dataset.section);
      marker.remove();
      block.html = cleanMarkup(editor.innerHTML);
      save();
      return;
    }
    if (placingBreak) {
      const location = e.target.closest(
        "#draft [data-break-before],#draft .editable,#draft .block",
      );
      if (location) {
        placePageBreak(location, e);
        return;
      }
    }
    const selected = e.target.closest("[data-select]");
    if (selected) {
      jump(selected.dataset.select);
      return;
    }
    const section = e.target.closest("#draft .block");
    if (section && (section.dataset.section !== active || panel !== "block"))
      choose(section.dataset.section, false);
    const chip = e.target.closest("#draft .chip");
    if (chip) {
      editChip(chip);
      return;
    }
    const signingLine = e.target.closest("#draft .signing-area .signing-line");
    if (signingLine && !e.target.closest("[data-inline],button")) {
      signingLine.querySelector("[data-inline]")?.focus();
      return;
    }
    const control = e.target.closest("[data-act]");
    if (!control) return;
    const { act, item } = control.dataset;
    const b = current();
    const table = sectionTable(b);
    switch (act) {
      case "toggleBreak": {
        const target = byId(item);
        target.breakBefore = !target.breakBefore;
        active = item;
        panel = "block";
        break;
      }
      case "insertBreak": {
        const editor = $("draft").querySelector(
          '[data-section="' + active + '"] .editable',
        );
        if (!editor) return;
        let anchor = editRange?.startContainer;
        if (anchor === editor)
          anchor = editor.childNodes[editRange.startOffset - 1];
        insertParagraphBreak(editor, anchor);
        break;
      }
      case "up":
      case "down": {
        const blocks = flowBlocks();
        const position = blocks.indexOf(b);
        const other = blocks[position + (act === "up" ? -1 : 1)];
        if (other)
          move(state.blocks, b.id, other.id, (x) => x.id, act === "down");
        break;
      }
      case "addPartyField": {
        const [label, value] = table.columns;
        if (!value) {
          save("Add a value column first.");
          return;
        }
        table.rows.push({
          id: id(),
          party: Number(item),
          cells: { [label.id]: "New field", [value.id]: "" },
        });
        break;
      }
      case "addColumn":
        table.columns.push({ id: id(), label: "New field" });
        break;
      case "removeColumn":
        if (table.columns.length <= 1) {
          save("A table needs at least one column.");
          return;
        }
        table.columns = table.columns.filter((x) => x.id !== item);
        table.rows.forEach((r) => delete r.cells[item]);
        if (table.amount === item) table.amount = "";
        break;
      case "addRow":
        table.rows.push({ id: id(), cells: {} });
        break;
      case "removeRow":
        table.rows = table.rows.filter((x) => x.id !== item);
        break;
      case "addSigner":
        b.signers.push({
          id: id(),
          role: "Signer " + (b.signers.length + 1),
          name: "",
          organization: "",
          title: "",
          date: "",
          place: "",
          initials: false,
          fields: ["signature", "name", "date", "place"],
        });
        break;
      case "removeSigner":
        if (b.signers.length <= 1) {
          save("Keep at least one signer.");
          return;
        }
        b.signers = b.signers.filter((x) => x.id !== item);
        break;
      case "removeLogo":
        state.data["company.logo"] = "";
        break;
      case "newField": {
        const name = $("inspector")
          .querySelector('[data-change="newField"]')
          .value.trim();
        if (
          !/^[a-zA-Z][\w.-]*$/.test(name) ||
          [
            "contract.total",
            "contract.total_amount",
            "contract.totalPrice",
            "date.created",
            "project.scope",
            "project.scopeOfWork",
            "terms.specific",
            "terms.general",
            "contract.milestones",
            "contract.paymentSchedule",
          ].includes(name) ||
          Object.hasOwn(state.data, name) ||
          name === "__proto__"
        ) {
          save("Use a unique field key, such as project.parcel.");
          return;
        }
        state.data[name] = "";
        break;
      }
      case "hideSigningField": {
        const [signerId, kind] = item.split("|");
        showDefaultSigningField(
          byId("signatures").signers.find((s) => s.id === signerId),
          kind,
          false,
        );
        break;
      }
      case "insert": {
        const editor = $("draft").querySelector(
          '[data-section="' + active + '"] .editable',
        );
        if (editor) {
          writeField(item, editor, editRange);
          return;
        }
        const signing = signingBinding(item);
        if (!signing) return;
        restoreSigningField(item, signing);
        break;
      }
      case "format":
        applyFormat(item);
        return;
      case "clearPageBreaks":
        for (const block of state.blocks) {
          block.breakBefore = false;
          if (block.type === "text")
            block.html = block.html.replace(/<hr\s*\/?>/gi, "");
        }
        break;
    }
    update();
  });
  function download(name, content, type) {
    const url = URL.createObjectURL(new Blob([content], { type }));
    const link = document.createElement("a");
    link.href = url;
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  $("export").onclick = () =>
    download(
      "contract-template.json",
      JSON.stringify(state, null, 2),
      "application/json",
    );
  $("import").onclick = () => $("file").click();
  $("file").onchange = async (event) => {
    try {
      const imported = JSON.parse(await event.target.files[0].text());
      const sample = seed();
      const isText = (x) => typeof x === "string";
      const validId = (x) => typeof x === "string" && /^[\w-]+$/.test(x);
      const unique = (items) =>
        Array.isArray(items) &&
        items.every((x) => x && validId(x.id)) &&
        new Set(items.map((x) => x.id)).size === items.length;
      const goodBlocks =
        unique(imported.blocks) &&
        imported.blocks.length === 10 &&
        sample.blocks.every((model) => {
          const b = imported.blocks.find((x) => x.id === model.id);
          if (
            !b ||
            b.type !== model.type ||
            !isText(b.title) ||
            typeof b.visible !== "boolean"
          )
            return false;
          if (b.type === "text") return isText(b.html);
          if (b.type === "table")
            return (
              unique(b.columns) &&
              b.columns.length &&
              b.columns.every((c) => isText(c.label)) &&
              unique(b.rows) &&
              b.rows.every(
                (r) => r.cells && Object.values(r.cells).every(isText),
              )
            );
          return (
            b.visible &&
            [1, 2].includes(b.layout) &&
            isText(b.intro) &&
            unique(b.signers) &&
            b.signers.length &&
            b.signers.every(
              (s) =>
                Array.isArray(s.fields) &&
                s.fields.length === 4 &&
                Object.keys(signerFields).every((k) => s.fields.includes(k)) &&
                [
                  "role",
                  "name",
                  "organization",
                  "title",
                  "date",
                  "place",
                ].every((k) => isText(s[k])),
            )
          );
        });
      if (
        imported.version !== 1 ||
        !goodBlocks ||
        !isText(imported.title) ||
        !imported.data ||
        Array.isArray(imported.data) ||
        !Object.entries(imported.data).every(
          ([k, v]) => /^[a-zA-Z][\w.-]*$/.test(k) && isText(v),
        ) ||
        !imported.settings
      )
        throw new Error("Invalid template");
      const settings = imported.settings;
      if (
        !["USD", "EUR", "GBP", "CAD", "AUD", "INR"].includes(
          settings.currency,
        ) ||
        !Number.isFinite(settings.margin) ||
        settings.margin < 10 ||
        settings.margin > 30 ||
        !["headerMode", "footerMode"].every((k) =>
          ["all", "off", "first"].includes(settings[k]),
        ) ||
        !["header", "footer"].every(
          (k) => isText(settings[k]) && settings[k].length <= 200,
        )
      )
        throw new Error("Invalid page setup");
      for (const b of imported.blocks)
        if (b.type === "text") b.html = cleanMarkup(b.html);
      updateDefaultSignerHeadings(imported);
      state = imported;
      active = flowBlocks()[0].id;
      panel = "block";
      update("Template imported");
    } catch {
      save("Choose a valid Contract Studio template JSON file.");
    } finally {
      event.target.value = "";
    }
  };
  $("settings").onclick = () => {
    if (previewing) togglePreview(false);
    panel = "settings";
    renderInspector();
  };
  $("data").onclick = () => {
    if (previewing) togglePreview(false);
    panel = "data";
    renderInspector();
  };
  function element(html) {
    const template = document.createElement("template");
    template.innerHTML = html;
    return template.content.firstElementChild;
  }
  function providerContact() {
    return ["name", "address", "phone", "email", "website"]
      .map((key) => state.data["company." + key])
      .filter((value) => typeof value === "string" && value.trim());
  }
  function headerContent() {
    const logo = state.data["company.logo"];
    const image = /^data:image\/(png|jpeg|gif|webp);base64,[a-z0-9+/=]+$/i.test(
      logo || "",
    )
      ? '<img class="contractlogo" src="' +
        esc(logo) +
        '" alt="Service Provider logo">'
      : "";
    const custom = resolve(
      state.settings.header
        .replace("[LOGO]", "")
        .replace("{{company.logo}}", ""),
    ).trim();
    return (
      '<div class="letterhead-brand">' +
      image +
      (custom ? "<div>" + esc(custom) + "</div>" : "") +
      "</div>" +
      '<div class="letterhead-contact">' +
      providerContact()
        .map((line, index) =>
          index
            ? "<div>" + esc(line) + "</div>"
            : "<strong>" + esc(line) + "</strong>",
        )
        .join("") +
      "</div>"
    );
  }
  function footerContent() {
    const custom = resolve(state.settings.footer, true).trim();
    return custom || state.data["company.name"] || "";
  }
  function paginate() {
    const host = $("previewPane");
    const alreadyVisible = host.classList.contains("show");
    if (!alreadyVisible)
      host.style.cssText =
        "display:block;position:absolute;left:-30000px;top:0";
    host.innerHTML = "";
    const doc = element('<article class="document"></article>');
    const paper = paperDimensions();
    $("paperPrintRules").textContent =
      "@page{size:" + paper.width + "mm " + paper.height + "mm;margin:0}";
    doc.style.setProperty("--paper-width", paper.width + "mm");
    doc.style.setProperty("--paper-height", paper.height + "mm");
    doc.style.setProperty("--margin", state.settings.margin + "mm");
    host.append(doc);
    const pages = [];
    let body, printOwner;
    function nextPage(manual = false) {
      const n = pages.length + 1;
      const show = (mode) => mode === "all" || (mode === "first" && n === 1);
      const page = element(
        '<section class="page">' +
          (show(state.settings.headerMode)
            ? '<header class="pagehead">' + headerContent() + "</header>"
            : "") +
          '<div class="pagebody"></div>' +
          (show(state.settings.footerMode)
            ? '<footer class="pagefoot"><span>' +
              esc(footerContent()) +
              '</span><span class="pager"></span></footer>'
            : "") +
          "</section>",
      );
      if (manual) page.dataset.manualPage = "";
      doc.append(page);
      pages.push(page);
      body = page.querySelector(".pagebody");
    }
    const fits = () => body.scrollHeight <= body.clientHeight + 1;
    function tryAppend(node) {
      if (printOwner) node.dataset.printSection = printOwner;
      body.append(node);
      if (fits()) return true;
      node.remove();
      return false;
    }
    function appendUnit(node) {
      if (tryAppend(node)) return;
      if (body.childNodes.length) nextPage();
      if (tryAppend(node)) return;
      splitText(node);
    }
    function splitText(node) {
      const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
      const texts = [];
      let length = 0;
      while (walker.nextNode()) {
        const text = walker.currentNode;
        texts.push({ text, start: length });
        length += text.length;
      }
      if (length <= 1) {
        body.append(node);
        return;
      }
      function part(start, end) {
        const loc = (offset) =>
          [...texts].reverse().find((item) => item.start <= offset);
        const a = loc(start),
          b = loc(end);
        const range = document.createRange();
        range.setStart(a.text, start - a.start);
        range.setEnd(b.text, end - b.start);
        const clone = node.cloneNode(false);
        clone.append(range.cloneContents());
        return clone;
      }
      let start = 0;
      while (start < length) {
        let low = start + 1,
          high = length,
          best = start;
        while (low <= high) {
          const mid = Math.floor((low + high) / 2);
          const probe = part(start, mid);
          if (tryAppend(probe)) {
            probe.remove();
            best = mid;
            low = mid + 1;
          } else high = mid - 1;
        }
        if (best === start && body.childNodes.length) {
          nextPage();
          continue;
        }
        best = Math.max(best, start + 1);
        body.append(part(start, best));
        start = best;
        if (start < length) nextPage();
      }
    }
    function withHeading(node, heading) {
      if (!heading) return node;
      const wrapper = document.createElement("div");
      wrapper.append(heading, node);
      return wrapper;
    }
    nextPage();
    appendUnit(element("<h1>" + esc(state.title) + "</h1>"));
    const sections = flowBlocks()
      .filter((b) => b.visible)
      .flatMap((b) =>
        b.id === "pricing"
          ? [b, { ...sectionTable(b), breakBefore: false }]
          : [b],
      );
    let breakPending = false;
    for (const b of sections) {
      printOwner = b.id === "milestones" ? "pricing" : b.id;
      if ((b.breakBefore || breakPending) && body.childNodes.length)
        nextPage(true);
      breakPending = false;
      let heading = element("<h2>" + esc(b.title) + "</h2>");
      if (b.type === "text") {
        const content = document.createElement("div");
        content.innerHTML = renderRich(b.html, false);
        const units = [];
        for (const [index, node] of [...content.childNodes].entries()) {
          if (node.nodeType === Node.ELEMENT_NODE)
            node.dataset.printUnit = index;
          if (node.nodeType === Node.TEXT_NODE) {
            if (node.textContent.trim()) {
              const p = document.createElement("p");
              p.dataset.printUnit = index;
              p.append(node);
              units.push(p);
            }
          } else if (node.matches("ul,ol")) {
            [...node.children].forEach((li, i) => {
              const list = node.cloneNode(false);
              if (list.tagName === "OL") list.start = i + 1;
              list.append(li);
              units.push(list);
            });
          } else units.push(node);
        }
        if (!units.length) appendUnit(heading);
        else if (
          b.id === "address" &&
          !units.some((unit) => unit.matches("hr"))
        ) {
          const address = document.createElement("div");
          address.append(heading, ...units);
          appendUnit(address);
        } else {
          let pending = [heading];
          for (const unit of units) {
            if (unit.matches("hr")) {
              breakPending = true;
              continue;
            }
            if (breakPending) {
              if (body.childNodes.length) nextPage(true);
              breakPending = false;
            }
            if (unit.matches("h1,h2,h3,h4")) {
              pending.push(unit);
              continue;
            }
            if (pending.length) {
              const group = document.createElement("div");
              group.append(...pending, unit);
              appendUnit(group);
              pending = [];
            } else appendUnit(unit);
          }
          for (const orphan of pending) appendUnit(orphan);
        }
      }
      if (["parties", "details"].includes(b.id)) {
        const content = document.createElement("div");
        content.innerHTML = partyMarkup(b);
        [...content.children].forEach((group, i) =>
          appendUnit(withHeading(group, i === 0 ? heading : null)),
        );
        continue;
      }
      if (b.type === "table") {
        let table;
        const newTable = () => element(tableMarkup(b, []));
        const addRow = (target, row) =>
          target.tBodies[0].append(
            element(
              "<table><tbody>" + tableMarkup(b, [row]).split("<tbody>")[1],
            ).tBodies[0].rows[0],
          );
        function tryRow(row) {
          addRow(table, row);
          if (fits()) return true;
          table.tBodies[0].lastElementChild.remove();
          return false;
        }
        table = newTable();
        const tableHeading =
          b.id === "milestones"
            ? b.caption
              ? element("<h3>" + esc(b.caption) + "</h3>")
              : null
            : heading;
        const first = withHeading(table, tableHeading);
        if (!tryAppend(first)) {
          nextPage();
          body.append(first);
        }
        const printableRows = b.rows.filter((row) =>
          b.columns.some((column) => String(row.cells[column.id] ?? "").trim()),
        );
        for (let i = 0; i < printableRows.length; i++) {
          const row = printableRows[i];
          if (tryRow(row)) continue;
          if (i === 0) {
            first.remove();
            if (body.childNodes.length) nextPage();
            body.append(first);
          } else {
            nextPage();
            table = newTable();
            table.dataset.printSection = printOwner;
            body.append(table);
          }
          if (tryRow(row)) continue;
          const values = b.columns.map((c) => resolve(row.cells[c.id], true));
          const total = Math.max(...values.map((v) => v.length));
          let offset = 0;
          while (offset < total) {
            let low = offset + 1,
              high = total,
              best = offset;
            const chunk = (end) => ({
              cells: Object.fromEntries(
                b.columns.map((c, j) => [c.id, values[j].slice(offset, end)]),
              ),
            });
            while (low <= high) {
              const mid = Math.floor((low + high) / 2);
              if (tryRow(chunk(mid))) {
                table.tBodies[0].lastElementChild.remove();
                best = mid;
                low = mid + 1;
              } else high = mid - 1;
            }
            best = Math.max(best, offset + 1);
            addRow(table, chunk(best));
            offset = best;
            if (offset < total) {
              nextPage();
              table = newTable();
              table.dataset.printSection = printOwner;
              body.append(table);
            }
          }
        }
      }
      if (b.type === "table") {
        const tail = document.createElement("div");
        tail.innerHTML = milestoneTail(b);
        for (const node of [...tail.children]) appendUnit(node);
      }
      if (b.type === "signature") {
        const makeSection = (signers, first) => {
          const section = element(
            "<div>" +
              (first
                ? heading.outerHTML +
                  '<p class="statement">' +
                  esc(resolve(b.intro, true)) +
                  "</p>"
                : "") +
              signatures(b, signers) +
              "</div>",
          );
          return section;
        };
        const full = makeSection(b.signers, true);
        if (tryAppend(full)) continue;
        if (body.childNodes.length) nextPage();
        if (tryAppend(full)) continue;
        for (let i = 0; i < b.signers.length; i++)
          appendUnit(makeSection([b.signers[i]], i === 0));
      }
    }
    pages.forEach((page, i) => {
      const number = page.querySelector(".pager");
      if (number) number.textContent = i + 1 + " / " + pages.length;
    });
    renderLiveGuides(pages, paper.name);
    if (
      pageLayout &&
      !previewing &&
      !$("pageCanvas").querySelector(".page-block-edit")
    )
      renderPageCanvas(doc);
    if (!alreadyVisible) host.removeAttribute("style");
  }
  let livePageTimer;
  function queueLivePages() {
    clearTimeout(livePageTimer);
    livePageTimer = setTimeout(() => {
      if (!previewing) paginate();
    }, 160);
  }
  function renderLiveGuides(pages, paper) {
    const draft = $("draft");
    $("livePageCount").textContent =
      paper + " · " + pages.length + (pages.length === 1 ? " page" : " pages");
    draft.querySelectorAll("[data-live-page]").forEach((label) => {
      label.textContent = "";
    });
    draft
      .querySelectorAll("[data-live-unit]")
      .forEach((unit) => delete unit.dataset.liveUnit);
    pages.forEach((page, index) => {
      const first = page.querySelector(".pagebody > :first-child");
      const section = first?.dataset.printSection;
      const label = paper + " page " + (index + 1);
      if (!section) {
        const firstGuide = draft.querySelector("[data-live-page]");
        if (firstGuide) firstGuide.textContent = label;
        return;
      }
      const slot = draft.querySelector('[data-break-before="' + section + '"]');
      const block = draft.querySelector('[data-section="' + section + '"]');
      const unit = first.matches("[data-print-unit]")
        ? first
        : first.querySelector("[data-print-unit]");
      const editor = block?.querySelector(".editable");
      const source = unit && editor?.childNodes[Number(unit.dataset.printUnit)];
      const earlierOnPage = pages
        .slice(0, index)
        .some((previous) =>
          previous.querySelector('[data-print-section="' + section + '"]'),
        );
      if (
        earlierOnPage &&
        source?.nodeType === Node.ELEMENT_NODE &&
        !source.dataset.liveUnit
      ) {
        source.dataset.liveUnit = label;
      } else if (slot) {
        const guide = slot.querySelector("[data-live-page]");
        const text = earlierOnPage
          ? label + " continues in this section"
          : label;
        guide.textContent = [guide.textContent, text]
          .filter(Boolean)
          .join(" · ");
      }
    });
  }
  function renderPageCanvas(paper) {
    const canvas = $("pageCanvas");
    const copy = paper.cloneNode(true);
    copy.querySelectorAll(".pagebody").forEach((body) => {
      for (const child of body.children) {
        const owner =
          child.dataset.printSection ||
          (child.matches("h1") ? "document-title" : null);
        if (!owner) continue;
        child.dataset.pageBlock = owner;
        if (!child.querySelector('[role="button"]')) {
          child.tabIndex = 0;
          child.setAttribute("role", "button");
          child.setAttribute(
            "aria-label",
            owner === "document-title"
              ? "Edit contract title"
              : "Edit " + byId(owner).title,
          );
        }
      }
    });
    canvas.replaceChildren(copy);
    if (pageEdit) openPageBlock(pageEdit);
  }
  function keepCanvasPosition(element, top) {
    const offset = element.getBoundingClientRect().top - top;
    const workspace = root.querySelector(".work");
    if (workspace.scrollHeight > workspace.clientHeight)
      workspace.scrollTop += offset;
    else window.scrollBy(0, offset);
  }
  function openPageBlock(blockId, clicked = null, scroll = false, cell = null) {
    let canvas = $("pageCanvas");
    const top = (cell || clicked)?.getBoundingClientRect().top;
    const cellKey = cell?.dataset.printCell;
    const cellSelector = cellKey ? CSS.escape(cellKey) : null;
    const blockSelector = '[data-page-block="' + blockId + '"]';
    if (canvas.querySelector(".page-block-edit") && pageEdit !== blockId) {
      pageEdit = null;
      renderDraft();
      paginate();
      canvas = $("pageCanvas");
      clicked = cellSelector
        ? canvas
            .querySelector('[data-print-cell="' + cellSelector + '"]')
            ?.closest(blockSelector)
        : null;
    }
    if (canvas.querySelector(".page-block-edit") && pageEdit === blockId)
      return;
    const printBlock = clicked || canvas.querySelector(blockSelector);
    const editor =
      blockId === "document-title"
        ? $("flowCanvas").querySelector(".docname")
        : $("flowCanvas").querySelector('[data-section="' + blockId + '"]');
    if (!printBlock || !editor) {
      if (blockId !== "document-title") choose(blockId, false);
      return;
    }
    pageEdit = blockId;
    if (blockId !== "document-title") choose(blockId, false);
    const wrapper = document.createElement("div");
    wrapper.className = "page-block-edit";
    wrapper.append(editor);
    const close = document.createElement("button");
    close.type = "button";
    close.className = "done-page-edit";
    close.textContent = "Done editing block";
    wrapper.append(close);
    canvas
      .querySelectorAll('[data-page-block="' + blockId + '"]')
      .forEach((fragment) => {
        fragment.hidden = true;
      });
    printBlock.before(wrapper);
    wrapper.closest(".page").classList.add("editing-page");
    if (scroll) wrapper.scrollIntoView({ block: "center" });
    const editableCell =
      cellSelector &&
      editor.querySelector('[data-cell="' + cellSelector + '"]');
    const focusable =
      editableCell ||
      (editor.matches("[data-inline]")
        ? editor
        : editor.querySelector(".editable,[data-inline]"));
    focusable?.focus({ preventScroll: true });
    if (top !== undefined) keepCanvasPosition(editableCell || wrapper, top);
  }
  function finishPageBlock() {
    const editedBlock = pageEdit;
    const wrapper = $("pageCanvas").querySelector(".page-block-edit");
    const top = wrapper?.getBoundingClientRect().top;
    pageEdit = null;
    renderDraft();
    paginate();
    const fragment = $("pageCanvas").querySelector(
      '[data-page-block="' + editedBlock + '"]',
    );
    if (fragment && top !== undefined) keepCanvasPosition(fragment, top);
  }
  $("canvasMode").onclick = () => {
    pageLayout = !pageLayout;
    pageEdit = null;
    $("canvasMode").textContent = pageLayout ? "Block layout" : "Page layout";
    $("canvasTitle").textContent = pageLayout
      ? "Page layout"
      : "Document canvas";
    renderDraft();
    if (pageLayout) paginate();
  };
  function pagedBreak(target, event) {
    const blockId = target.dataset.pageBlock;
    if (blockId === "document-title") return;
    const unit = event.target.closest("[data-print-unit]");
    if (unit && byId(blockId).type === "text") {
      const raw = document.createElement("template");
      raw.innerHTML = cleanMarkup(byId(blockId).html);
      const source = raw.content.childNodes[Number(unit.dataset.printUnit)];
      if (source) {
        if (!source.nextSibling?.matches?.("hr"))
          source.after(document.createElement("hr"));
        byId(blockId).html = raw.innerHTML;
      }
    } else byId(blockId).breakBefore = true;
    armBreakTool(false);
    update();
  }
  listen($("draft"), "click", (event) => {
    if (event.target.closest(".done-page-edit")) {
      finishPageBlock();
      return;
    }
    const fragment = event.target.closest("#pageCanvas [data-page-block]");
    if (!fragment) return;
    event.preventDefault();
    event.stopPropagation();
    if (placingBreak) pagedBreak(fragment, event);
    else
      openPageBlock(
        fragment.dataset.pageBlock,
        fragment,
        false,
        event.target.closest("[data-print-cell]"),
      );
  });
  listen($("draft"), "keydown", (event) => {
    if (
      event.target.matches("[data-page-block]") &&
      (event.key === "Enter" || event.key === " ")
    ) {
      event.preventDefault();
      openPageBlock(event.target.dataset.pageBlock, event.target);
    }
  });
  function togglePreview(show) {
    previewing = show;
    $("previewPane").classList.toggle("show", show);
    $("preview").textContent = show ? "Back to editor" : "Preview";
    $("signingMap").hidden = !show;
    $("formatToolbar").hidden = show;
    document.body.classList.toggle("showing-preview", show);
    if (show) {
      paginate();
      window.scrollTo(0, 0);
    } else if (pageLayout && !$("pageCanvas").childNodes.length) paginate();
  }
  $("signingMap").onclick = () => {
    paginate();
    const paper = paperDimensions();
    const fields = [...$("previewPane").querySelectorAll(".page")].flatMap(
      (page, index) => {
        const sheet = page.getBoundingClientRect();
        return [...page.querySelectorAll("[data-signing-field]")].map(
          (field) => {
            const rect = field.getBoundingClientRect();
            const millimeters = (value, extent, size) =>
              Number(((value / extent) * size).toFixed(2));
            const { signingField, signerRole, signingLabel } = field.dataset;
            const binding = signingBinding("signing." + signingField);
            const [recipientId, kind] = signingField.split(".");
            const signer = byId("signatures").signers.find(
              (entry) => entry.id === recipientId,
            );
            let capture;
            if (binding?.kind === "date" && !binding.signer.date)
              capture = "signing-date";
            if (binding?.kind === "place" && !binding.signer.place)
              capture = "signing-place";
            if (
              binding?.kind === "signature" &&
              !signatureArtwork(binding.signer)
            )
              capture = "signature";
            return {
              id: signingField,
              recipientId,
              recipient: signer ? signingParty(signer) : undefined,
              kind,
              signerRole,
              label: signingLabel,
              page: index + 1,
              capture,
              x: millimeters(rect.left - sheet.left, sheet.width, paper.width),
              y: millimeters(rect.top - sheet.top, sheet.height, paper.height),
              width: millimeters(rect.width, sheet.width, paper.width),
              height: millimeters(rect.height, sheet.height, paper.height),
            };
          },
        );
      },
    );
    download(
      "signing-field-map.json",
      JSON.stringify(
        {
          paper: paper.name,
          width: paper.width,
          height: paper.height,
          unit: "mm",
          origin: "top-left",
          pageNumbering: "starts at 1",
          fields,
        },
        null,
        2,
      ),
      "application/json",
    );
  };
  let signatureSigner,
    drawnSignature = false,
    drawingPointer = null;
  const signaturePad = $("signaturePad");
  const signatureInk = signaturePad.getContext("2d");
  signatureInk.strokeStyle = "#19243b";
  signatureInk.lineWidth = 4;
  signatureInk.lineCap = "round";
  signatureInk.lineJoin = "round";
  function clearSignaturePad() {
    signatureInk.clearRect(0, 0, signaturePad.width, signaturePad.height);
    drawnSignature = false;
  }
  function signatureMethodChanged() {
    const draw = $("signatureMethod").value === "draw";
    $("drawSignature").hidden = !draw;
    $("typedSignatureLabel").hidden = draw;
  }
  function openSignatureEditor(signerId) {
    signatureSigner = byId("signatures").signers.find((s) => s.id === signerId);
    if (!signatureSigner) return;
    $("signatureEditorTitle").textContent =
      "Edit " + signingParty(signatureSigner) + " signature";
    $("typedSignature").value = signatureSigner.signatureText || "";
    clearSignaturePad();
    const artwork = signatureArtwork(signatureSigner);
    const drawn = artwork.startsWith("<img");
    $("signatureMethod").value = drawn ? "draw" : "type";
    if (drawn) {
      const signer = signatureSigner;
      const image = new Image();
      image.onload = () => {
        if (signatureSigner !== signer || drawnSignature) return;
        signatureInk.drawImage(
          image,
          0,
          0,
          signaturePad.width,
          signaturePad.height,
        );
        drawnSignature = true;
      };
      image.src = signer.signatureImage;
    }
    signatureMethodChanged();
    $("signatureEditor").showModal();
    if (!drawn) $("typedSignature").focus();
  }
  function padPoint(event) {
    const rect = signaturePad.getBoundingClientRect();
    return [
      ((event.clientX - rect.left) * signaturePad.width) / rect.width,
      ((event.clientY - rect.top) * signaturePad.height) / rect.height,
    ];
  }
  listen(signaturePad, "pointerdown", (event) => {
    if (drawingPointer !== null || event.button !== 0) return;
    drawingPointer = event.pointerId;
    signaturePad.setPointerCapture(event.pointerId);
    const [x, y] = padPoint(event);
    signatureInk.beginPath();
    signatureInk.moveTo(x, y);
    signatureInk.lineTo(x + 0.1, y + 0.1);
    signatureInk.stroke();
    drawnSignature = true;
  });
  listen(signaturePad, "pointermove", (event) => {
    if (event.pointerId !== drawingPointer) return;
    const [x, y] = padPoint(event);
    signatureInk.lineTo(x, y);
    signatureInk.stroke();
  });
  listen(signaturePad, "lostpointercapture", () => {
    drawingPointer = null;
  });
  $("signatureMethod").onchange = signatureMethodChanged;
  $("clearDrawing").onclick = clearSignaturePad;
  $("cancelSignature").onclick = () => $("signatureEditor").close();
  function storeSignature(text, image) {
    signatureSigner.signatureText = text;
    signatureSigner.signatureImage = image;
    $("signatureEditor").close();
    update(text || image ? "Signature saved" : "Signature removed");
    if (previewing) paginate();
  }
  $("removeSignature").onclick = () => storeSignature("", "");
  $("signatureForm").onsubmit = (event) => {
    event.preventDefault();
    if ($("signatureMethod").value === "draw")
      storeSignature(
        "",
        drawnSignature ? signaturePad.toDataURL("image/png") : "",
      );
    else storeSignature($("typedSignature").value.trim(), "");
  };
  listen(document, "click", (event) => {
    const box = event.target.closest("[data-edit-signature]");
    if (box && !placingBreak) openSignatureEditor(box.dataset.editSignature);
  });
  listen(document, "keydown", (event) => {
    if (
      event.target.matches("[data-edit-signature]") &&
      (event.key === "Enter" || event.key === " ")
    ) {
      event.preventDefault();
      openSignatureEditor(event.target.dataset.editSignature);
    }
  });
  $("editSigning").onclick = () => {
    const fields = ["date", "place"];
    $("signingDetailsInputs").innerHTML = byId("signatures")
      .signers.map((signer) => {
        const party = signingParty(signer);
        const inputs = fields
          .map((kind) => {
            const label = party + " " + kind;
            const hint =
              kind === "date"
                ? "e.g. December 4, 2026"
                : "e.g. San Francisco, CA";
            return (
              "<label>" +
              esc(label) +
              '<input type="text" name="' +
              esc(signer.id + "." + kind) +
              '" value="' +
              esc(signer[kind]) +
              '" placeholder="' +
              hint +
              '"></label>'
            );
          })
          .join("");
        return (
          '<fieldset class="group form"><legend>' +
          esc(party) +
          "</legend>" +
          inputs +
          "</fieldset>"
        );
      })
      .join("");
    $("signingEditor").showModal();
  };
  $("cancelSigningDetails").onclick = () => $("signingEditor").close();
  listen($("signingDetailsForm"), "submit", (event) => {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    for (const signer of byId("signatures").signers) {
      signer.date = String(values.get(signer.id + ".date") ?? "").trim();
      signer.place = String(values.get(signer.id + ".place") ?? "").trim();
    }
    $("signingEditor").close();
    update("Signing details saved");
    if (previewing) paginate();
  });
  $("preview").onclick = () => togglePreview(!previewing);
  $("pdf").onclick = () => {
    togglePreview(true);
    window.print();
  };
  listen(window, "beforeprint", () => {
    if (!$("previewPane").childNodes.length || !previewing) paginate();
  });
  function packWordFiles(entries) {
    const encoder = new TextEncoder();
    const table = Uint32Array.from({ length: 256 }, (_, i) => {
      for (let bit = 0; bit < 8; bit++)
        i = (i >>> 1) ^ (i & 1 ? 0xedb88320 : 0);
      return i >>> 0;
    });
    function header(size, items) {
      const bytes = new Uint8Array(size),
        view = new DataView(bytes.buffer);
      for (const [offset, value, long] of items) {
        if (long) view.setUint32(offset, value, true);
        else view.setUint16(offset, value, true);
      }
      return bytes;
    }
    const files = [],
      directory = [];
    let offset = 0,
      directorySize = 0;
    for (const [path, content] of entries) {
      const name = encoder.encode(path);
      const data =
        typeof content === "string" ? encoder.encode(content) : content;
      let crc = 0xffffffff;
      for (const byte of data) crc = (crc >>> 8) ^ table[(crc ^ byte) & 255];
      crc ^= 0xffffffff;
      const local = header(30, [
        [0, 0x04034b50, true],
        [4, 20],
        [12, 33],
        [14, crc, true],
        [18, data.length, true],
        [22, data.length, true],
        [26, name.length],
      ]);
      const central = header(46, [
        [0, 0x02014b50, true],
        [4, 20],
        [6, 20],
        [14, 33],
        [16, crc, true],
        [20, data.length, true],
        [24, data.length, true],
        [28, name.length],
        [42, offset, true],
      ]);
      files.push(local, name, data);
      directory.push(central, name);
      offset += local.length + name.length + data.length;
      directorySize += central.length + name.length;
    }
    const end = header(22, [
      [0, 0x06054b50, true],
      [8, entries.length],
      [10, entries.length],
      [12, directorySize, true],
      [16, offset, true],
    ]);
    return new Blob([...files, ...directory, end], {
      type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    });
  }
  function makeWordDocument() {
    const paper = paperDimensions();
    const margin = state.settings.margin;
    const twips = (mm) => Math.round((mm * 1440) / 25.4);
    const bodyWidth = twips(paper.width - margin * 2);
    const xml = (tag, data, attrs = "") =>
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><' +
      tag +
      " " +
      attrs +
      ">" +
      data +
      "</" +
      tag +
      ">";
    const ns =
      'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"';
    const relationshipType =
      "http://schemas.openxmlformats.org/officeDocument/2006/relationships/";
    const files = [];
    const rels = new Map();
    let imageCount = 0;
    function relate(part, type, target) {
      if (!rels.has(part)) rels.set(part, []);
      const links = rels.get(part);
      const id = "rId" + (links.length + 1);
      links.push(
        '<Relationship Id="' +
          id +
          '" Type="' +
          relationshipType +
          type +
          '" Target="' +
          esc(target) +
          '"/>',
      );
      return id;
    }
    function wordImage(node, part) {
      let src = node.getAttribute("src") || "";
      if (src.startsWith("data:image/webp;") && node.naturalWidth) {
        const canvas = document.createElement("canvas");
        canvas.width = node.naturalWidth;
        canvas.height = node.naturalHeight;
        canvas.getContext("2d").drawImage(node, 0, 0);
        src = canvas.toDataURL("image/png");
      }
      const match =
        /^data:image\/(png|jpeg|gif);base64,([A-Za-z0-9+/=]+)$/i.exec(src);
      if (!match) return "";
      const type = match[1].toLowerCase();
      const tag = ++imageCount;
      const path = "media/image" + tag + "." + type;
      files.push([
        "word/" + path,
        Uint8Array.from(atob(match[2]), (char) => char.charCodeAt(0)),
      ]);
      const relation = relate(part, "image", path);
      const ratio = (node.naturalWidth || 3) / (node.naturalHeight || 1);
      const h = Math.min(
        node.classList.contains("contractlogo") ? 14 : 12,
        52 / ratio,
      );
      const x = Math.round(h * ratio * 36000),
        y = Math.round(h * 36000);
      return (
        '<w:r><w:drawing><wp:inline><wp:extent cx="' +
        x +
        '" cy="' +
        y +
        '"/><wp:docPr id="' +
        tag +
        '" name="Image ' +
        tag +
        '"/><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="' +
        tag +
        '" name="Image"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="' +
        relation +
        '"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="' +
        x +
        '" cy="' +
        y +
        '"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>'
      );
    }
    function run(text, props = "") {
      if (!text) return "";
      return (
        "<w:r>" +
        (props ? "<w:rPr>" + props + "</w:rPr>" : "") +
        '<w:t xml:space="preserve">' +
        esc(text) +
        "</w:t></w:r>"
      );
    }
    function inline(node, part, props = "") {
      if (node.nodeType === Node.TEXT_NODE) return run(node.textContent, props);
      if (
        node.nodeType !== Node.ELEMENT_NODE ||
        node.matches(".signature-edit-hint")
      )
        return "";
      if (node.matches("br")) return "<w:r><w:br/></w:r>";
      if (node.matches("img")) return wordImage(node, part);
      const style = node.style;
      if (node.matches("strong,b") || /bold|[6-9]00/.test(style.fontWeight))
        props += "<w:b/>";
      if (
        node.matches("em,i,.signature-script") ||
        style.fontStyle === "italic"
      )
        props += "<w:i/>";
      if (node.matches("u") || style.textDecoration.includes("underline"))
        props += '<w:u w:val="single"/>';
      if (
        node.matches("s,strike") ||
        style.textDecoration.includes("line-through")
      )
        props += "<w:strike/>";
      if (style.fontFamily)
        props +=
          '<w:rFonts w:ascii="' +
          esc(style.fontFamily.split(",")[0].replace(/["']/g, "")) +
          '"/>';
      const px =
        {
          small: 13,
          medium: 16,
          large: 18,
          "x-large": 24,
          "xx-large": 32,
          "xxx-large": 48,
        }[style.fontSize] || parseFloat(style.fontSize);
      if (px > 0)
        props +=
          '<w:sz w:val="' +
          Math.round(px * (style.fontSize.endsWith("pt") ? 2 : 1.5)) +
          '"/>';
      const color = style.color.match(/^rgb\((\d+), (\d+), (\d+)\)$/);
      if (color)
        props +=
          '<w:color w:val="' +
          color
            .slice(1)
            .map((n) => Number(n).toString(16).padStart(2, "0"))
            .join("") +
          '"/>';
      const text = [...node.childNodes]
        .map((child) => inline(child, part, props))
        .join("");
      if (node.matches(".signing-value,.recipient-placement") && !text)
        return run("______________________", props);
      return text;
    }
    function p(content, props = "") {
      return (
        "<w:p>" +
        (props ? "<w:pPr>" + props + "</w:pPr>" : "") +
        content +
        "</w:p>"
      );
    }
    function para(node, part) {
      const heading = node.matches("h1,h2,h3,h4");
      const font = heading
        ? '<w:b/><w:sz w:val="' +
          { H1: 36, H2: 26, H3: 23, H4: 22 }[node.tagName] +
          '"/>'
        : "";
      const align = node.style.textAlign;
      const props =
        (heading
          ? '<w:keepNext/><w:spacing w:before="100" w:after="55"/>'
          : "") +
        (align
          ? '<w:jc w:val="' +
            (align === "justify"
              ? "both"
              : align === "start"
                ? "left"
                : align === "end"
                  ? "right"
                  : align) +
            '"/>'
          : "");
      return p(
        [...node.childNodes]
          .map((child) =>
            inline(
              child,
              part,
              font + (node.matches("strong") ? "<w:b/>" : ""),
            ),
          )
          .join(""),
        props,
      );
    }
    function table(rows, widths, borders = true) {
      const border = borders
        ? "<w:tblBorders>" +
          ["top", "left", "bottom", "right", "insideH", "insideV"]
            .map(
              (edge) =>
                "<w:" + edge + ' w:val="single" w:sz="4" w:color="CBD5E1"/>',
            )
            .join("") +
          "</w:tblBorders>"
        : "";
      return (
        '<w:tbl><w:tblPr><w:tblW w:w="' +
        widths.reduce((a, b) => a + b, 0) +
        '" w:type="dxa"/>' +
        border +
        "</w:tblPr><w:tblGrid>" +
        widths.map((w) => '<w:gridCol w:w="' + w + '"/>').join("") +
        "</w:tblGrid>" +
        rows
          .map(
            ({ cells, header }) =>
              "<w:tr><w:trPr><w:cantSplit/>" +
              (header ? "<w:tblHeader/>" : "") +
              "</w:trPr>" +
              cells
                .map(
                  (cell, i) =>
                    '<w:tc><w:tcPr><w:tcW w:w="' +
                    widths[i] +
                    '" w:type="dxa"/>' +
                    (header ? '<w:shd w:fill="E8EFF9"/>' : "") +
                    "</w:tcPr>" +
                    cell +
                    "</w:tc>",
                )
                .join("") +
              "</w:tr>",
          )
          .join("") +
        "</w:tbl>"
      );
    }
    function block(node, part) {
      if (node.nodeType === Node.TEXT_NODE)
        return node.textContent.trim() ? p(run(node.textContent)) : "";
      if (
        node.nodeType !== Node.ELEMENT_NODE ||
        node.matches(".signature-edit-hint")
      )
        return "";
      if (node.matches("table")) {
        const widths = [...(node.rows[0]?.cells || [])].map((cell) =>
          Math.round(
            (cell.getBoundingClientRect().width /
              node.getBoundingClientRect().width) *
              bodyWidth,
          ),
        );
        return table(
          [...node.rows].map((row) => ({
            header: row.parentElement.tagName === "THEAD",
            cells: [...row.cells].map((cell) => para(cell, part)),
          })),
          widths,
        );
      }
      if (node.matches("ul,ol"))
        return [...node.children]
          .map((li, index) =>
            p(
              run(
                node.matches("ul")
                  ? "•  "
                  : index + Number(node.start || 1) + ".  ",
              ) +
                [...li.childNodes].map((child) => inline(child, part)).join(""),
              '<w:ind w:left="300"/>',
            ),
          )
          .join("");
      if (node.matches(".signing-row")) {
        return (
          table(
            [
              {
                cells: [...node.children].map(
                  (cell) =>
                    [...cell.childNodes]
                      .map((child) => block(child, part))
                      .join("") + p(""),
                ),
              },
            ],
            [Math.round(bodyWidth * 0.55), Math.round(bodyWidth * 0.45)],
            false,
          ) + p("")
        );
      }
      if (node.matches(".signing-box")) {
        return p(
          [...node.childNodes].map((child) => inline(child, part)).join(""),
          "<w:pBdr>" +
            ["top", "left", "bottom", "right"]
              .map(
                (edge) =>
                  "<w:" + edge + ' w:val="single" w:sz="6" w:space="2"/>',
              )
              .join("") +
            '</w:pBdr><w:spacing w:line="700" w:lineRule="atLeast"/>',
        );
      }
      if (
        node.matches(
          "p,h1,h2,h3,h4,strong,.signing-line,.signing-caption,.signing-organization",
        )
      )
        return para(node, part);
      return [...node.childNodes].map((child) => block(child, part)).join("");
    }
    const pages = [...$("previewPane").querySelectorAll(".page")];
    const main = "document.xml";
    const sections = [];
    const overrides = [
      '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>',
    ];
    for (const [type, mode] of [
      ["header", state.settings.headerMode],
      ["footer", state.settings.footerMode],
    ]) {
      if (mode === "off") continue;
      const part = type + "1.xml";
      const rid = relate(main, type, part);
      const reference = (placement) =>
        "<w:" +
        type +
        'Reference w:type="' +
        placement +
        '" r:id="' +
        rid +
        '"/>';
      sections.push(reference(mode === "first" ? "first" : "default"));
      if (
        mode === "all" &&
        [state.settings.headerMode, state.settings.footerMode].includes("first")
      )
        sections.push(reference("first"));
      const node = pages[0].querySelector(
        type === "header" ? ".pagehead" : ".pagefoot",
      );
      let contents;
      if (type === "header") {
        const left = node.querySelector(".letterhead-brand"),
          right = node.querySelector(".letterhead-contact");
        contents =
          table(
            [
              {
                cells: [
                  p([...left.childNodes].map((n) => inline(n, part)).join("")),
                  [...right.children]
                    .map((n) => p(inline(n, part), '<w:jc w:val="right"/>'))
                    .join("") || p(""),
                ],
              },
            ],
            [Math.round(bodyWidth * 0.45), Math.round(bodyWidth * 0.55)],
            false,
          ) + p("");
      } else
        contents = p(
          run(footerContent()) +
            run("  ·  ") +
            '<w:fldSimple w:instr="PAGE"><w:r><w:t>1</w:t></w:r></w:fldSimple>',
          '<w:jc w:val="center"/>',
        );
      files.push([
        "word/" + part,
        xml(type === "header" ? "w:hdr" : "w:ftr", contents, ns),
      ]);
      overrides.push(
        '<Override PartName="/word/' +
          part +
          '" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.' +
          type +
          '+xml"/>',
      );
    }
    const reservedTop =
      state.settings.headerMode === "off"
        ? margin
        : margin +
          Math.ceil(
            ((pages[0].querySelector(".pagehead")?.offsetHeight || 0) * 25.4) /
              96,
          ) +
          5;
    const reservedBottom =
      state.settings.footerMode === "off" ? margin : margin + 10;
    const pageType = paper.width > paper.height ? ' w:orient="landscape"' : "";
    const props =
      "<w:sectPr>" +
      sections.join("") +
      '<w:pgSz w:w="' +
      twips(paper.width) +
      '" w:h="' +
      twips(paper.height) +
      '"' +
      pageType +
      "/>" +
      '<w:pgMar w:top="' +
      twips(reservedTop) +
      '" w:right="' +
      twips(margin) +
      '" w:bottom="' +
      twips(reservedBottom) +
      '" w:left="' +
      twips(margin) +
      '" w:header="' +
      twips(margin) +
      '" w:footer="' +
      twips(margin) +
      '" w:gutter="0"/>' +
      ([state.settings.headerMode, state.settings.footerMode].includes("first")
        ? "<w:titlePg/>"
        : "") +
      "</w:sectPr>";
    const body = pages
      .map(
        (page, i) =>
          (i && page.hasAttribute("data-manual-page")
            ? p('<w:r><w:br w:type="page"/></w:r>')
            : "") +
          [...page.querySelector(".pagebody").childNodes]
            .map((node) => block(node, main))
            .join(""),
      )
      .join("");
    files.push([
      "word/document.xml",
      xml("w:document", "<w:body>" + body + props + "</w:body>", ns),
    ]);
    relate("", "officeDocument", "word/document.xml");
    for (const [part, links] of rels)
      files.push([
        part ? "word/_rels/" + part + ".rels" : "_rels/.rels",
        xml(
          "Relationships",
          links.join(""),
          'xmlns="http://schemas.openxmlformats.org/package/2006/relationships"',
        ),
      ]);
    const types = {
      rels: "application/vnd.openxmlformats-package.relationships+xml",
      xml: "application/xml",
      png: "image/png",
      jpeg: "image/jpeg",
      gif: "image/gif",
    };
    files.push([
      "[Content_Types].xml",
      xml(
        "Types",
        Object.entries(types)
          .map(
            ([extension, type]) =>
              '<Default Extension="' +
              extension +
              '" ContentType="' +
              type +
              '"/>',
          )
          .join("") + overrides.join(""),
        'xmlns="http://schemas.openxmlformats.org/package/2006/content-types"',
      ),
    ]);
    return packWordFiles(files);
  }
  $("wordExport").onclick = async () => {
    paginate();
    await Promise.all(
      [...$("previewPane").querySelectorAll("img")].map((img) =>
        img.decode().catch(() => {}),
      ),
    );
    const host = $("previewPane");
    if (!previewing)
      host.style.cssText =
        "display:block;position:absolute;left:-30000px;top:0";
    let file;
    try {
      file = makeWordDocument();
    } finally {
      if (!previewing) host.removeAttribute("style");
    }
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download =
      (state.title.trim().replace(/[^\p{L}\p{N} -]+/gu, "") || "contract") +
      ".docx";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  $("saveTemplate").onclick = () => {
    save("Template saved in this browser");
    $("saveTemplate").textContent = "Saved";
  };
  renderFormatToolbar();
  render();
  save();

  return () => {
    listeners.abort();
    clearTimeout(livePageTimer);
    document.body.classList.remove("showing-preview");
  };
}
