# VideoPlayer Component

Full-featured video player component built with Video.js, supporting watch progress tracking, theme customization, and responsive design.

## Features

- Video.js integration with custom styling
- Automatic watch progress tracking and saving to database
- Resume playback from last watched position
- Theme-aware (light/dark mode support)
- Responsive design for mobile and desktop
- Multiple playback speed options (0.5x - 2x)
- Keyboard shortcuts (Escape to close)
- Loading and error states
- Auto-save progress every 5 seconds
- Mark video as completed when watched to the end (last 30 seconds)

## Usage

```tsx
import { VideoPlayer } from './components/VideoPlayer';

function MyComponent() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button onClick={() => setIsOpen(true)}>Play Video</button>

      {isOpen && (
        <VideoPlayer
          videoId="video-uuid"
          videoUrl="/path/to/video.mp4"
          videoTitle="My Video"
          initialProgress={120}
          initialDuration={600}
          onClose={() => setIsOpen(false)}
        />
      )}
    </>
  );
}
```

## Props

- `videoId: string` - Unique identifier for the video (file ID from database)
- `videoUrl: string` - URL or path to the video file
- `videoTitle: string` - Title displayed in the player header
- `initialProgress?: number` - Starting position in seconds (default: 0)
- `initialDuration?: number` - Total duration in seconds (default: 0)
- `onClose: () => void` - Callback when player is closed

## Watch Progress Tracking

The player automatically tracks and saves watch progress:

1. **On Load**: If `initialProgress` is provided and more than 0 seconds but less than (duration - 5 seconds), the video starts from that position
2. **During Playback**: Progress is saved every 5 seconds while the video is playing
3. **On Close**: Final position is saved when the player is closed
4. **On Complete**: Video is marked as completed when watched to within the last 30 seconds

All progress is saved to the `watch_progress` table in Supabase using the `updateWatchProgress` function.

## Theme Support

The player automatically adapts to the current theme (light/dark):

### Dark Theme
- Black video background
- Semi-transparent dark control bar
- Blue accent color for progress bar and volume
- Round play button with accent color

### Light Theme
- Light gray video background
- Semi-transparent light control bar
- Orange accent color for progress bar and volume
- Round play button with accent color

## Keyboard Shortcuts

- `Escape` - Close the video player
- Video.js default shortcuts:
  - `Space` or `K` - Play/Pause
  - `F` - Toggle fullscreen
  - `M` - Toggle mute
  - `Arrow Left/Right` - Seek backward/forward
  - `Arrow Up/Down` - Volume up/down

## Playback Controls

- Play/Pause button
- Progress bar with seek support
- Volume control
- Playback speed selector (0.5x, 0.75x, 1x, 1.25x, 1.5x, 2x)
- Fullscreen toggle
- Current time / Duration display

## Responsive Design

- **Desktop**:
  - Maximum width of 6xl (1152px)
  - 80px play button
  - Full controls visible

- **Mobile**:
  - Full-width player
  - 60px play button
  - Touch-optimized controls
  - Proper viewport handling

## Integration with App

The VideoPlayer is integrated into the main App component and opens when:
- User double-clicks a video file in Grid View
- User double-clicks a video file in List View

On close, the player:
1. Saves final watch progress
2. Closes the player modal
3. Reloads the file list to update watch progress indicators

## Error Handling

If video fails to load:
- Error message is displayed
- Close button allows user to exit
- Error state prevents further playback attempts

## Loading State

While video is loading:
- Spinner animation is shown
- "Loading video..." message
- Player controls are hidden until ready

## Example with Real Data

```tsx
{videoPlayerOpen && currentVideo && currentVideo.file && (
  <VideoPlayer
    videoId={currentVideo.file.id}
    videoUrl={currentVideo.file.file_path}
    videoTitle={currentVideo.name}
    initialProgress={currentVideo.watchProgress?.progress_seconds || 0}
    initialDuration={currentVideo.watchProgress?.duration_seconds || 0}
    onClose={() => {
      setVideoPlayerOpen(false);
      setCurrentVideo(null);
      reload();
    }}
  />
)}
```

## Dependencies

- `video.js` - Main video player library
- `@types/video.js` - TypeScript definitions
- `video.js/dist/video-js.css` - Base Video.js styles
- Custom CSS for theme integration

## Database Integration

Works with the `watch_progress` table:

```sql
watch_progress (
  user_id uuid,
  video_id uuid,
  progress_seconds numeric,
  duration_seconds numeric,
  is_completed boolean
)
```

Updates are handled through `updateWatchProgress` function from `lib/watchProgress.ts`.
