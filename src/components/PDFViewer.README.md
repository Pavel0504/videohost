# PDFViewer Component

Full-featured PDF viewer component with zoom controls, download functionality, and responsive design for viewing PDF documents.

## Features

- Full-screen PDF viewing experience
- Zoom in/out with buttons (50%-200%)
- Reset zoom to original size (100%)
- Download PDF button
- Theme-aware design (light/dark mode)
- Keyboard shortcuts (Escape to close)
- Loading and error states
- Responsive controls for mobile and desktop
- Browser's built-in PDF controls for navigation
- Smooth animations and transitions

## Usage

```tsx
import { PDFViewer } from './components/PDFViewer';

function MyComponent() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button onClick={() => setIsOpen(true)}>View PDF</button>

      {isOpen && (
        <PDFViewer
          pdfUrl="/path/to/document.pdf"
          pdfTitle="My Document"
          onClose={() => setIsOpen(false)}
        />
      )}
    </>
  );
}
```

## Props

- `pdfUrl: string` - URL or path to the PDF file
- `pdfTitle: string` - Title displayed in the viewer header
- `onClose: () => void` - Callback when viewer is closed

## Controls

### Desktop

- **Zoom In/Out Buttons**: Click + or - buttons in the header
- **Download Button**: Click download icon to save PDF locally
- **Reset Button**: Click the reset icon to return to 100% zoom
- **Close Button**: Click X or press Escape to close
- **PDF Navigation**: Use browser's built-in controls (page navigation, search, print, etc.)

### Mobile

- **Zoom Buttons**: Tap + or - buttons to adjust zoom level
- **Download Button**: Tap download icon to save PDF
- **Reset Button**: Tap reset icon to return to 100% zoom
- **Close Button**: Tap X to close
- **PDF Navigation**: Use browser's built-in touch controls

## Zoom Levels

- Minimum: 50%
- Maximum: 200%
- Step: 25%
- Default: 100%
- Current zoom level is displayed in the header (e.g., "100%")

## Keyboard Shortcuts

- `Escape` - Close the PDF viewer

## Responsive Design

### Desktop
- Full controls visible in header
- Maximum width of 7xl (1280px)
- Larger buttons and better spacing

### Mobile
- Touch-optimized controls
- Simplified help text
- Full-width viewer
- Compact button layout

## Theme Support

The viewer automatically adapts to the current theme (light/dark):

### Header and Footer
- Background uses theme's secondary background color
- Text uses theme's primary text color
- Borders use theme's border color

### Buttons
- Background uses theme's tertiary background color
- Hover effects adapt to theme
- Disabled state with reduced opacity

### PDF Container
- Background uses theme's tertiary background color
- Border uses theme's border color

## Integration with App

The PDFViewer is integrated into the main App component and opens when:
- User double-clicks a PDF/document file in Grid View
- User double-clicks a PDF/document file in List View

On close, the viewer:
1. Closes the modal
2. Clears the current PDF state

## Error Handling

If PDF fails to load:
- Error message is displayed
- Close button allows user to exit
- Error state prevents further loading attempts

## Loading State

While PDF is loading:
- Spinner animation is shown
- "Loading PDF..." message
- Viewer controls are visible but PDF iframe is loading

## Example with Real Data

```tsx
{pdfViewerOpen && currentPdf && currentPdf.file && (
  <PDFViewer
    pdfUrl={currentPdf.file.file_path}
    pdfTitle={currentPdf.name}
    onClose={() => {
      setPdfViewerOpen(false);
      setCurrentPdf(null);
    }}
  />
)}
```

## Accessibility

- Keyboard navigation support (Escape to close)
- Clear visual feedback for all interactions
- Disabled state styling for unavailable actions
- Helpful tooltips on all buttons
- Help text at bottom explaining controls
- Browser's built-in PDF accessibility features

## Performance

- Leverages browser's native PDF rendering
- No additional JavaScript libraries required
- Smooth zoom transitions
- Efficient iframe implementation
- No unnecessary re-renders

## Browser Support

- Modern browsers with native PDF support
- Chrome, Firefox, Safari, Edge (latest versions)
- Fallback to browser's default PDF handler
- Mobile browsers with PDF viewing capabilities

## Download Functionality

The download button:
1. Creates a temporary anchor element
2. Sets href to PDF URL
3. Sets download attribute with PDF title
4. Triggers automatic download
5. Removes temporary element

## Supported File Types

- PDF documents (.pdf)
- Any document type supported by browser's native viewer

## Zoom Implementation

Zoom is implemented using URL hash parameter:
```
/path/to/document.pdf#zoom=150
```

This leverages the browser's built-in PDF zoom functionality without requiring additional libraries or complex implementations.

## Future Enhancements

Possible future improvements:
- Custom page navigation controls
- Thumbnail preview
- Annotation support
- Full-text search
- Print functionality
- Rotation controls
- Multiple page view modes
