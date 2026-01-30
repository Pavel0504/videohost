# ContinueWatchingBanner Component

Banner component that displays the last watched video with incomplete progress, allowing users to resume playback from where they left off.

## Features

- Automatically fetches the most recently watched incomplete video
- Shows video title and watch progress (time and percentage)
- Visual progress bar at the bottom of the banner
- Animated appearance and disappearance
- Dismissible with persistent state (stored in localStorage)
- Only appears on the home page (root folder)
- Responsive design for mobile and desktop
- Theme-aware styling

## Usage

```tsx
import { ContinueWatchingBanner } from './components/ContinueWatchingBanner';

function MyComponent() {
  const handleContinueWatching = (video: GridItem) => {
    // Open video player with this video
    setCurrentVideo(video);
    setVideoPlayerOpen(true);
  };

  return (
    <ContinueWatchingBanner onContinueWatching={handleContinueWatching} />
  );
}
```

## Props

- `onContinueWatching: (video: GridItem) => void` - Callback when "Continue" button is clicked, receives the video to resume

## Behavior

### Display Conditions

The banner only appears when:
- User is authenticated
- There is at least one video with incomplete watch progress (not completed, progress > 0)
- The video exists in the database
- User has not dismissed the banner for this specific video

### Dismissal

- When user clicks the X button, the banner smoothly animates out
- The dismissed video ID is stored in localStorage with key `continue_watching_dismissed`
- The banner will not appear again for that specific video until a new video is watched
- If user starts watching a different video, a new banner will appear for that video

### Progress Display

- Shows current time and total duration (formatted as MM:SS or HH:MM:SS)
- Shows percentage watched as a badge (desktop only)
- Visual progress bar at the bottom (30% opacity accent color)
- Time format automatically adjusts for videos over 1 hour

## Integration with App

The banner is integrated into the main App component and appears:
- Only on the home page (`currentFolderId === null`)
- After the breadcrumbs navigation
- Before the filter/sort controls

```tsx
{currentFolderId === null && (
  <ContinueWatchingBanner onContinueWatching={handleContinueWatching} />
)}
```

## Animation

- **Appearance**: Slides down with fade-in over 500ms
- **Disappearance**: Slides up with fade-out over 500ms (300ms delay before dismissal)
- Smooth height transition using max-height and opacity
- Pulsing dot indicator for visual appeal

## Visual Design

### Desktop
- Full information display with percentage badge
- Larger padding (p-6)
- "Continue" button with text label
- All controls clearly visible

### Mobile
- Compact layout with smaller padding (p-4)
- Percentage badge hidden to save space
- Icon-only "Continue" button (play icon)
- Truncated video title with tooltip

### Theme Support

- Uses CSS custom properties for colors
- Adapts to light and dark themes
- Accent color for highlights and buttons
- Secondary background for banner container
- Border in accent color for prominence

## Data Source

Uses the `useContinueWatching` hook which:
- Queries `watch_progress` table for incomplete videos
- Fetches the most recently updated video
- Filters by current user
- Excludes completed videos (`is_completed = false`)
- Only shows videos with progress > 0 seconds
- Orders by `updated_at` descending

## localStorage Keys

- `continue_watching_dismissed` - Stores the ID of the dismissed video

## Accessibility

- Semantic HTML structure
- Clear button labels and titles
- Keyboard-accessible controls
- Sufficient color contrast
- Responsive text sizing

## Example

When a user watches a video for 5 minutes out of 20 minutes total and then closes the player:

1. The next time they visit the home page, the banner appears
2. Banner shows: "Video Title | 5:00 / 20:00 | 25% watched"
3. Clicking "Continue" reopens the video at 5:00
4. Clicking X dismisses the banner for this video

## Technical Details

- Component uses React hooks: `useState`, `useEffect`
- Integrates with Supabase for data fetching
- Uses custom `useContinueWatching` hook for data management
- Responsive with Tailwind CSS classes
- Smooth CSS transitions for animations

## Related Components

- `VideoPlayer` - Opens when "Continue" button is clicked
- `GridView` / `ListView` - Display videos with watch progress indicators
- Works with `watch_progress` database table

## Future Enhancements

Possible improvements:
- Show multiple recent videos (carousel)
- "Resume All" feature for watchlist
- Estimated time remaining
- Auto-hide after certain period
- Swipe gestures for mobile dismissal
