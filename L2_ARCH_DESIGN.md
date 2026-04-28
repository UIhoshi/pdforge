# L2 Architecture Design

## Architectural Principles
- **Visual Page Organizer**: The primary interaction surface for page-level management (reordering, rotation, deletion). 
- **Atomic Collection Pattern**: Do not mutate PDFs in-place. Create a new document and "pull" selected pages.

## Module Boundaries

### View Modes
1. **Reader View (iframe)**: Native browser PDF viewer for reading content.
2. **Organizer View (Grid)**: Project-controlled CSS Grid for structural manipulation.

### Thumbnail Rendering (PDF.js Display Layer)
- **Constraint**: Must work under `file://`.
- **Strategy**: Use `pdfjsLib.GlobalWorkerOptions.workerSrc` pointing to a local Blob, or run in synchronous mode if worker initialization fails.
- **Lazy Loading**: Only render thumbnails when a card enters the viewport or when the grid is activated.

## Scaling Logic (Ctrl+Wheel)
- **Input**: `wheel` event + `ctrlKey`.
- **Target**: `--card-scale` CSS variable applied to the grid container.
- **Range**: `0.5` to `2.5`.

## Constraints
- **Lightweight vs UI**: Accept a 5MB payload from PDF.js to provide professional page-level visibility.
- **Privacy**: No external rendering APIs. Everything is local.
