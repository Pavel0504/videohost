# VideoPlayer Component

Full-featured video player component built with Video.js, supporting watch progress tracking, background playback, theme customization, and responsive design.

## Features

- Video.js integration with custom styling
- **Background playback support** with two modes:
  - **Minimized player** - Small floating window for in-app navigation
  - **Picture-in-Picture (PiP)** - Native browser PiP mode
- Automatic watch progress tracking and saving to database
- Resume playback from last watched position
- Theme-aware (light/dark mode support)
- Responsive design for mobile and desktop
- Multiple playback speed options (0.5x - 2x)
- Keyboard shortcuts (Escape to close in fullscreen)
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

## Background Playback

The player supports two modes of background playback:

### 1. Minimized Player Mode

Click the **Minimize** button (square icon) in the player header to minimize the player to a small floating window in the bottom-right corner of the screen.

**Minimized Mode Features:**
- Compact 320px-384px wide floating window
- Video continues playing
- Shows video title in header
- Quick access controls:
  - Maximize button - Returns to fullscreen
  - Close button - Stops playback and closes player
- User can navigate through files and folders while video plays
- Window stays on top of other content (z-index: 50)
- Smooth slide-up animation on minimize
- Theme-aware styling

**Use Cases:**
- Browse your file library while watching a video
- Multitask within the application
- Keep video visible while organizing files

### 2. Picture-in-Picture (PiP) Mode

Video.js includes a built-in Picture-in-Picture toggle button in the control bar.

**PiP Mode Features:**
- Native browser Picture-in-Picture support
- Video floats above all windows/tabs
- Can be moved anywhere on screen
- Works across browser tabs
- Basic playback controls (play/pause)
- Automatically exits on video end

**Use Cases:**
- Watch video while working in other applications
- Keep video visible across browser tabs
- System-level floating window

**Browser Support:**
- Chrome/Edge: Full support
- Firefox: Full support
- Safari: Full support
- Mobile browsers: Limited/varies by device

### Switching Between Modes

1. **Fullscreen → Minimized**: Click minimize button in header
2. **Minimized → Fullscreen**: Click maximize button in minimized window
3. **Fullscreen/Minimized → PiP**: Click PiP button in Video.js controls
4. **PiP → Fullscreen**: Click window or exit PiP from browser controls

## Keyboard Shortcuts

- `Escape` - Close the video player (only in fullscreen mode)
- Video.js default shortcuts:
  - `Space` or `K` - Play/Pause
  - `F` - Toggle fullscreen
  - `M` - Toggle mute
  - `P` - Toggle Picture-in-Picture (if supported)
  - `Arrow Left/Right` - Seek backward/forward
  - `Arrow Up/Down` - Volume up/down

## Playback Controls

### Player Header Controls
- **Minimize button** - Minimize to floating window
- **Close button** - Stop and close player

### Video.js Controls
- Play/Pause button
- Progress bar with seek support
- Volume control
- Playback speed selector (0.5x, 0.75x, 1x, 1.25x, 1.5x, 2x)
- Fullscreen toggle
- **Picture-in-Picture toggle** - Enter native PiP mode
- Current time / Duration display

## Responsive Design

### Fullscreen Mode

- **Desktop**:
  - Maximum width of 6xl (1152px)
  - 80px play button
  - Full controls visible in header

- **Mobile**:
  - Full-width player
  - 60px play button
  - Touch-optimized controls
  - Proper viewport handling

### Minimized Mode

- **Desktop**:
  - 384px (24rem) wide floating window
  - Positioned bottom-right with 1.5rem margin
  - Full video controls available

- **Mobile**:
  - 320px (20rem) wide floating window
  - Compact header with smaller controls
  - Optimized for smaller screens
  - Touch-friendly buttons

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
