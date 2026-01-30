# GridView Component

Grid layout component for displaying folders and files with watch progress tracking for videos.

## Features

- Displays folders with icons and names
- Displays files (images, videos, documents) with icons and names
- Shows watch progress for videos with a progress bar and percentage
- Marks completed videos with a checkmark
- Responsive grid layout that adapts to different screen sizes
- Touch-optimized for mobile devices with long-press support
- Hover effects and smooth transitions
- Empty state when no items are available

## Usage

```tsx
import { GridView } from './components/GridView';
import { useGridItems } from './hooks/useGridItems';

function MyComponent() {
  const { items, loading, error } = useGridItems();

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <GridView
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

## Grid Layout

- Mobile (default): 2 columns
- Small screens (sm): 3 columns
- Medium screens (md): 4 columns
- Large screens (lg): 5 columns
- Extra large screens (xl): 6 columns

## Watch Progress Display

For video files with watch progress:
- Progress bar at the bottom of the thumbnail
- Percentage and "watched" label below the name
- Green "Completed" badge for finished videos
