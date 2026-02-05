# ShareModal Component

Modal component for generating and sharing public links to files.

## Features

- Generates unique public share links for files
- Automatic link generation or retrieval of existing links
- One-click copy to clipboard
- Persistent share links stored in database
- Theme-aware design (light/dark mode)
- Loading and error states
- Responsive design for mobile and desktop
- Security: Users can only share their own files

## Usage

```tsx
import { ShareModal } from './components/ShareModal';

function MyComponent() {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<GridItem | null>(null);

  return (
    <>
      <button onClick={() => setIsOpen(true)}>Share File</button>

      <ShareModal
        isOpen={isOpen}
        onClose={() => {
          setIsOpen(false);
          setSelectedFile(null);
        }}
        item={selectedFile}
      />
    </>
  );
}
```

## Props

- `isOpen: boolean` - Controls modal visibility
- `onClose: () => void` - Callback when modal is closed
- `item: GridItem | null` - The file item to share (must be a file, not a folder)

## Behavior

### Share Link Generation

When the modal opens:
1. Checks if a share link already exists for the file
2. If exists, displays the existing link
3. If not, generates a new unique 32-character token
4. Creates a database record in `shared_links` table
5. Constructs the public URL: `{origin}/share/{token}`
6. Displays the link in the modal

### Copy to Clipboard

- Click "Copy" button to copy link to clipboard
- Button changes to green "Copied" with checkmark for 2 seconds
- Uses browser's native Clipboard API
- Shows error if clipboard access fails

### Share Link Properties

Each share link:
- Is unique (32-character alphanumeric token)
- Is persistent (remains active until deactivated)
- Allows public access to the file
- Can be revoked by the owner (future enhancement)

## Database Schema

Share links are stored in the `shared_links` table:

```sql
CREATE TABLE shared_links (
  id uuid PRIMARY KEY,
  file_id uuid REFERENCES files(id),
  user_id uuid REFERENCES users(id),
  share_token text UNIQUE,
  is_active boolean DEFAULT true,
  created_at timestamptz,
  updated_at timestamptz
);
```

### Row Level Security (RLS)

- Users can only create share links for their own files
- Users can only view/update/delete their own share links
- Public users can view active share links (for validation)

## Integration with App

The ShareModal is integrated into the main App component through the SelectionActionBar:

### Share Button Visibility

The "Share" button appears in SelectionActionBar when:
- Exactly 1 item is selected
- The selected item is a file (not a folder)

```tsx
const canShare = selectionCount === 1 &&
  getSelectedItems(sortedItems).some(item => item.type === 'file');
```

### User Flow

1. User selects a file in Grid or List view
2. SelectionActionBar appears at bottom of screen
3. User clicks "Share" button
4. ShareModal opens with the file info
5. Link is generated automatically
6. User can copy the link and share it
7. User closes modal when done

## Visual Design

### Desktop
- Modal: 448px (28rem) max width
- Full information display
- Large copy button with text label
- Comprehensive info message

### Mobile
- Responsive padding and sizing
- Icon-only copy button (smaller screens)
- Touch-optimized buttons
- Truncated file names with ellipsis

### Theme Support

- Uses CSS custom properties for colors
- Adapts to light and dark themes
- Accent color for action buttons
- Color-coded success state (green)

## Error Handling

The modal handles various error scenarios:

1. **File not found**: "File not found or you do not have permission"
2. **Not logged in**: "You must be logged in to share files"
3. **Generation failed**: "Failed to generate share link"
4. **Clipboard error**: "Failed to copy link to clipboard"

Errors are displayed in a red alert box with icon.

## API Functions

Uses functions from `lib/shareLinks.ts`:

### createShareLink(data)

Creates or retrieves a share link for a file.

```typescript
const result = await createShareLink({ file_id: 'uuid' });
if (result.error) {
  // Handle error
} else if (result.link) {
  // Use link.share_token
}
```

### getShareUrl(shareToken)

Constructs the public URL from a share token.

```typescript
const url = getShareUrl('abc123...');
// Returns: https://your-domain.com/share/abc123...
```

## Security Considerations

1. **Authentication Required**: Only authenticated users can create share links
2. **Ownership Verification**: Users can only share their own files
3. **Unique Tokens**: 32-character random tokens prevent guessing
4. **Database Validation**: RLS policies enforce access control
5. **Active Flag**: Links can be deactivated without deletion

## Future Enhancements

Possible improvements:

1. **Expiration Dates**: Set time limits on share links
2. **Password Protection**: Add optional password for shared files
3. **View Count**: Track how many times link was accessed
4. **Revoke Links**: Deactivate existing share links
5. **Link Management**: View all active share links for a user
6. **Download Tracking**: Log when files are downloaded
7. **Custom URLs**: Allow custom short URLs
8. **QR Codes**: Generate QR codes for easy mobile sharing

## Example Usage in App

```tsx
// In App.tsx
const handleShare = () => {
  const selected = getSelectedItems(sortedItems);
  if (selected.length === 1 && selected[0].type === 'file') {
    setItemToShare(selected[0]);
    setIsShareModalOpen(true);
  }
};

// In render
<ShareModal
  isOpen={isShareModalOpen}
  onClose={() => {
    setIsShareModalOpen(false);
    setItemToShare(null);
  }}
  item={itemToShare}
/>
```

## Accessibility

- Semantic HTML structure
- Clear button labels and titles
- Keyboard-accessible controls
- Sufficient color contrast
- Responsive text sizing
- Screen reader friendly

## Browser Support

- Modern browsers with Clipboard API support
- Chrome, Firefox, Safari, Edge (latest versions)
- Fallback error message if clipboard access denied
- Works on mobile and desktop browsers

## Related Components

- `SelectionActionBar` - Shows Share button
- `GridView` / `ListView` - File selection
- Works with `shared_links` database table

## Performance

- Fast link generation (database insert or select)
- No external API calls
- Instant clipboard copy
- Minimal re-renders
- Efficient state management
