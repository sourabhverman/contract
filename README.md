# Contract Studio for Next.js

Copy these paths into the root of your existing Next.js App Router project.

| Package path | Destination |
| --- | --- |
| `app/contracts/editor/page.tsx` | `app/contracts/editor/page.tsx` |
| `public/contract-studio/index.html` | `public/contract-studio/index.html` |

If your project uses `src/app`, put `page.tsx` under `src/app/contracts/editor/` and keep `public` at the project root. If the dashboard layout already provides a header, adjust the iframe height to the space available beneath it. If you use Next.js `basePath`, include it at the start of the iframe URL.

Run the project's existing `npm run dev` command and open `/contracts/editor`. No package changes are required. The HTML file contains the full editor, CSS, JavaScript, and default template. It can also run standalone.

Use **Export template** in the old editor and **Import** in the new editor to transfer your saved contract. Edits in this integration are stored in the current browser. Portal API persistence, account-based access, and sending electronic signing links are outside this package.
