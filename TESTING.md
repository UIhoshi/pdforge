# Testing

## Direct Launch
- Double-click `index.html`.
- Recommended browsers for manual offline verification: current Chrome, Edge, or a Chromium-based intranet build.
- No terminal command is required for routine manual testing.

## Expected Split Syntax
- Merge mode: range input is disabled and ignored.
- Split mode:
  - `1-3,5` means one output file containing pages 1, 2, 3, and 5.
  - `1-3,5; 6; 7-9` means three output files.

## Manual Regression Checklist
- Add two or more PDFs and confirm the queue shows names and page counts.
- Drag-reorder the queue and confirm the visual order changes without leaving the UI stuck in a busy state.
- In merge mode, click preview and confirm one merged PDF appears.
- In merge mode, click download and confirm the rename prompt appears and the downloaded file opens normally.
- In merge mode, set `Delete Pages` to `2-3` and confirm each input PDF has those page numbers removed before the final merged output is produced.
- In split mode, enter `1-3,5; 6` and click preview. Confirm two result tabs appear.
- In split mode, click download and confirm multiple PDF files are downloaded.

- In split mode, enter `1-3,5; 6`, set `Delete Pages` to `2`, and confirm the first output excludes page 2 while preserving the remaining order.
- In split mode, enter `Delete Pages` as `2-5, 8-10` and confirm range deletion works as the primary removal workflow.
- In split mode, use the page strip to single-select, Ctrl/⌘ multi-select, and Shift range-select pages. Confirm `Delete Selected` writes the correct combined range into `Delete Pages`.
- Confirm the page cards are real PDF thumbnails rather than numeric placeholders.
- In split mode, right-click a page card and confirm the context menu can delete the current selection or clear the selection.
- In split mode, select pages and press the `Delete` key outside text inputs; confirm the same delete-range writeback occurs.
- In merge mode, confirm thumbnail/page-card mode is also available and that selecting pages writes local page numbers into `Delete Pages` before preview regeneration.
- Confirm the `Open Password` input is visibly disabled and does not imply working output encryption.
- Confirm preview still works when the runtime strategy falls back to opening a new tab instead of embedding in the iframe.
- Confirm the `Open in New Tab` button opens the currently selected result after preview generation.
- After generating a preview, add/remove/reorder files or switch modes and confirm the old preview is cleared with a regeneration prompt instead of showing stale results.
- Click Preview with no files selected and confirm the UI shows a friendly validation message.
- Enter an invalid split expression such as `1-; a` and confirm the UI blocks the request with an error message.
- Remove all files and confirm the preview area resets back to the empty placeholder.

## Fallback
- If a locked-down browser build still blocks local Blob workers under `file://`, use a local static server only as a fallback path, not as the default workflow.
