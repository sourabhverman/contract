# Contract Studio

Contract Studio is a standalone Next.js App Router app. It includes the existing block editor, page layout, drag-and-drop fields, signing controls, and Word and PDF export.

## Run locally

Requires Node.js 20.9 or newer.

```sh
npm ci
npm run dev
```

Open `http://localhost:3000/contracts/editor`. The root URL redirects to the editor.

```sh
npm run typecheck
npm run build
npm start
```

## Source files

| File | Responsibility |
| --- | --- |
| `app/contracts/editor/page.tsx` | Next.js editor route and page metadata |
| `app/contracts/editor/components/ContractEditor.tsx` | Editor markup, toolbars, and dialogs |
| `app/contracts/editor/editor.css` | Canvas, page, toolbar, and print styles |
| `app/contracts/editor/content/contract-template.json` | Default contract section text and field placeholders |
| `app/contracts/editor/lib/editor-controller.js` | Block editing, data binding, pagination, signing, and export |
| `public/contract-studio/index.html` | Standalone HTML edition and editor download |

## Use in an existing Next.js portal

Copy the entire `app/contracts/editor/` folder into your existing App Router. If the portal uses `src/app`, place it under `src/app/contracts/editor/`. Copy `public/contract-studio/index.html` to the matching public path if you want the standalone download. Use your portal’s existing root layout and package configuration.

The editor keeps the same template JSON and browser storage key as the standalone version. Use **Export template** and **Import** to move saved edits between origins. Portal API persistence, account-based access, and remote e-signing require separate integrations.
