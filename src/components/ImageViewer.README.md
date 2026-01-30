# ImageViewer Component

Full-featured image viewer component with zoom, pan, and touch gesture support for responsive image viewing.

## Features

- Full-screen image viewing experience
- Zoom in/out with buttons or mouse wheel
- Pan/drag when zoomed in
- Pinch-to-zoom gesture support for mobile devices
- Reset zoom to original size
- Theme-aware design (light/dark mode)
- Keyboard shortcuts (Escape to close)
- Loading and error states
- Responsive controls for mobile and desktop
- Smooth animations and transitions

## Usage

```tsx
import { ImageViewer } from './components/ImageViewer';

function MyComponent() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button onClick={() => setIsOpen(true)}>View Image</button>

      {isOpen && (
        <ImageViewer
          imageUrl="/path/to/image.jpg"
          imageTitle="My Image"
          onClose={() => setIsOpen(false)}
        />
      )}
    </>
  );
}
```

## Props

- `imageUrl: string` - URL or path to the image file
- `imageTitle: string` - Title displayed in the viewer header
- `onClose: () => void` - Callback when viewer is closed

## Controls

### Desktop

- **Zoom In/Out Buttons**: Click + or - buttons in the header
- **Mouse Wheel**: Scroll up to zoom in, down to zoom out
- **Drag**: Click and drag to pan when zoomed in
- **Reset Button**: Click the reset icon to return to 100% zoom
- **Close Button**: Click X or press Escape to close

### Mobile

- **Pinch Gesture**: Pinch to zoom in/out
- **Drag**: Touch and drag to pan when zoomed in
- **Zoom Buttons**: Tap + or - buttons
- **Reset Button**: Tap the reset icon to return to 100% zoom
- **Close Button**: Tap X to close

## Zoom Levels

- Minimum: 50% (0.5x)
- Maximum: 500% (5x)
- Step: 25% (0.25x)
- Current zoom level is displayed in the header (e.g., "100%")

## Keyboard Shortcuts

- `Escape` - Close the image viewer

## Touch Gestures

### Pinch to Zoom
- Use two fingers to pinch in/out to zoom the image
- Smooth zoom transitions with gesture tracking
- Zoom level updates in real-time

### Single Touch Drag
- When zoomed in, drag with one finger to pan the image
- Natural drag behavior with momentum

## Responsive Design

### Desktop
- Full controls visible in header
- Mouse wheel support
- Click and drag to pan
- Hover effects on buttons

### Mobile
- Touch-optimized controls
- Pinch-to-zoom gestures
- Touch drag to pan
- Simplified help text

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

### Loading Spinner
- Uses theme's accent color
- Matches overall design language

## Integration with App

The ImageViewer is integrated into the main App component and opens when:
- User double-clicks an image file in Grid View
- User double-clicks an image file in List View

On close, the viewer:
1. Closes the modal
2. Clears the current image state

## Error Handling

If image fails to load:
- Error message is displayed
- Close button allows user to exit
- Error state prevents zoom/pan interactions

## Loading State

While image is loading:
- Spinner animation is shown
- "Loading image..." message
- Viewer controls are visible but zoom starts at 100%

## Example with Real Data

```tsx
{imageViewerOpen && currentImage && currentImage.file && (
  <ImageViewer
    imageUrl={currentImage.file.file_path}
    imageTitle={currentImage.name}
    onClose={() => {
      setImageViewerOpen(false);
      setCurrentImage(null);
    }}
  />
)}
```

## Accessibility

- Keyboard navigation support
- Clear visual feedback for all interactions
- Disabled state styling for unavailable actions
- Helpful tooltips on all buttons
- Help text at bottom explaining controls

## Performance

- Smooth zoom and pan transitions
- Hardware-accelerated transforms
- Efficient touch event handling
- No unnecessary re-renders
- Image dragging disabled to prevent conflicts

## Browser Support

- Modern browsers with CSS transforms support
- Touch events API for mobile gestures
- Mouse wheel events for desktop zooming
- Fallback for browsers without gesture support
