# Breadcrumbs Component

Navigation breadcrumbs component for displaying and navigating folder hierarchy.

## Features

- Displays current folder path from Home to current location
- Clickable breadcrumb items for quick navigation to parent folders
- Current folder highlighted with accent color
- Home icon for root level
- Responsive design with horizontal scrolling on mobile
- Smooth transitions and hover effects
- Truncated long folder names with ellipsis

## Usage

```tsx
import { Breadcrumbs } from './components/Breadcrumbs';
import { useFolderNavigation } from './hooks/useFolderNavigation';

function MyComponent() {
  const { breadcrumbs, navigateToFolder } = useFolderNavigation();

  return (
    <Breadcrumbs
      items={breadcrumbs}
      onNavigate={(folderId) => navigateToFolder(folderId)}
    />
  );
}
```

## Props

- `items: BreadcrumbItem[]` - Array of breadcrumb items representing the path
- `onNavigate: (folderId: string | null) => void` - Callback when a breadcrumb is clicked

## Breadcrumb Item Structure

```typescript
interface BreadcrumbItem {
  id: string | null;  // null for Home
  name: string;       // Display name
}
```

## Visual Design

- Home icon for root level
- ChevronRight separators between items
- Current folder (last item) highlighted with accent color and disabled
- Previous folders have hover effects and are clickable
- Horizontal scroll on mobile devices (scrollbar hidden)
- Maximum width constraints for truncation:
  - Mobile: 150px
  - Desktop: 200px

## Navigation Hook

Works seamlessly with the `useFolderNavigation` hook which provides:
- Current folder tracking
- Breadcrumb path building
- Navigation functions
- Back button support

```typescript
const {
  currentFolderId,
  breadcrumbs,
  loading,
  navigateToFolder,
  goBack,
  canGoBack
} = useFolderNavigation();
```

## Example Path

```
Home > Documents > Work > Projects
```

Where:
- "Home" links to root (folderId: null)
- "Documents", "Work" are clickable parent folders
- "Projects" is the current folder (highlighted, not clickable)
