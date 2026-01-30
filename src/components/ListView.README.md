# ListView Component

List layout component for displaying folders and files with watch progress tracking for videos.

## Features

- Displays folders with icons on the left and names on the right
- Displays files (images, videos, documents) with icons and names
- Shows watch progress for videos with a progress bar, percentage, and time display
- Marks completed videos with a green badge
- Responsive list layout that adapts to different screen sizes
- Touch-optimized for mobile devices with long-press support
- Hover effects and smooth transitions
- Empty state when no items are available
- Compact design with better information density than grid view

## Usage

```tsx
import { ListView } from './components/ListView';
import { useGridItems } from './hooks/useGridItems';

function MyComponent() {
  const { items, loading, error } = useGridItems();

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <ListView
      items={items}
      onItemClick={(item) => console.log('Clicked:', item)}
      onItemLongPress={(item) => console.log('Long pressed:', item)}
    />
  );
}
```

## Props

- `items: GridItem[]` - Array of folders and files to display
- `onItemClick?: (item: GridItem) => void` - Callback when an item is clicked
- `onItemLongPress?: (item: GridItem) => void` - Callback when an item is long-pressed (mobile)

## Layout Structure

Each list item displays:
- Icon (left side): 40x40px on mobile, 48x48px on desktop
- Name and metadata (center): File/folder name, type, and creation date
- Progress indicator (right side): For videos with watch progress
  - Percentage with colored dot
  - Progress bar
  - Current time / Total duration
- Completion badge (right side): For completed videos

## Watch Progress Display

For video files with watch progress:
- Progress percentage with accent-colored dot
- Visual progress bar (80px wide)
- Time format: MM:SS or HH:MM:SS for longer videos
- Completed videos show a green "Completed" badge instead

## Responsive Behavior

- Mobile: Smaller icons (40px), reduced spacing, compact layout
- Desktop: Larger icons (48px), increased spacing, hover effects
- All text truncates with ellipsis when too long
- Touch gestures work on mobile, hover effects work on desktop
