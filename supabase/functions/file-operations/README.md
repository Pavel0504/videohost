# File Operations Edge Function

Edge Function for handling file operations including upload, delete, and streaming for the file video storage application.

## Features

- File upload with progress tracking
- File deletion from storage
- Video streaming with range request support
- User authentication and authorization
- File type validation
- File size validation (max 5GB)
- Comprehensive error handling and logging

## Endpoints

### POST /file-operations
Upload a file to Supabase Storage.

**Authentication**: Required (Bearer token)

**Request**:
- Content-Type: `multipart/form-data`
- Body: FormData with `file` field

**Response**:
```json
{
  "success": true,
  "filePath": "https://...",
  "fileName": "example.mp4",
  "fileSize": 1024000,
  "mimeType": "video/mp4"
}
```

**Supported File Types**:
- Videos: mp4, webm, mkv, avi, mov
- Images: jpg, jpeg, png, gif, bmp, svg, webp, ico
- Documents: pdf, doc, docx, txt

**File Size Limit**: 5GB

### DELETE /file-operations?filePath=...
Delete a file from Supabase Storage.

**Authentication**: Required (Bearer token)

**Query Parameters**:
- `filePath`: Full URL or path to the file

**Response**:
```json
{
  "success": true
}
```

**Authorization**:
- Users can only delete their own files
- File path must contain user's ID

### GET /file-operations/stream?filePath=...
Stream a file with range request support (for video playback).

**Authentication**: Not required (public access for authorized users' files)

**Query Parameters**:
- `filePath`: Full URL or path to the file

**Headers**:
- `Range`: Optional, for partial content requests (e.g., "bytes=0-1023")

**Response**:
- Status: 200 (full content) or 206 (partial content)
- Headers:
  - `Content-Type`: Detected from file extension
  - `Content-Length`: File size
  - `Accept-Ranges`: "bytes"
  - `Content-Range`: Present for partial requests

## Security

### Authentication
- Upload and delete operations require valid JWT token
- Token is validated using Supabase Auth
- Users can only access their own files

### File Validation
- MIME type validation against allowed types
- File size validation (max 5GB)
- Path validation to prevent unauthorized access

### Storage Organization
Files are stored in user-specific folders:
```
files/
  {user_id}/
    {timestamp}_{sanitized_filename}
```

## Error Handling

All errors return appropriate HTTP status codes:
- `400`: Bad Request (missing file, invalid type, file too large)
- `401`: Unauthorized (missing or invalid token)
- `403`: Forbidden (attempting to access other user's files)
- `404`: Not Found (file doesn't exist)
- `500`: Internal Server Error

Error response format:
```json
{
  "error": "Error message"
}
```

## Logging

All operations are logged with:
- Timestamp (ISO 8601 format)
- Operation type (upload, delete, stream)
- User ID (when authenticated)
- Operation details
- Success/failure status

Example log entry:
```json
{
  "timestamp": "2024-01-28T12:00:00.000Z",
  "operation": "upload",
  "userId": "user-uuid",
  "details": "File uploaded successfully: user-uuid/1234567890_video.mp4",
  "success": true
}
```

## Usage Examples

### Upload File (Frontend)

```typescript
import { uploadFile } from './lib/files';

const file = new File(['content'], 'video.mp4', { type: 'video/mp4' });

const result = await uploadFile(file, (progress) => {
  console.log(`Upload progress: ${progress}%`);
});

if (result.success) {
  console.log('File uploaded:', result.filePath);
} else {
  console.error('Upload failed:', result.error);
}
```

### Delete File (Frontend)

```typescript
import { deleteFileFromStorage } from './lib/files';

const result = await deleteFileFromStorage(filePath);

if (result.success) {
  console.log('File deleted successfully');
} else {
  console.error('Delete failed:', result.error);
}
```

### Stream Video (Direct URL)

```html
<video controls>
  <source
    src="${SUPABASE_URL}/functions/v1/file-operations/stream?filePath=${encodeURIComponent(filePath)}"
    type="video/mp4"
  >
</video>
```

## CORS Configuration

The function includes CORS headers to allow cross-origin requests:
- `Access-Control-Allow-Origin`: *
- `Access-Control-Allow-Methods`: GET, POST, PUT, DELETE, OPTIONS
- `Access-Control-Allow-Headers`: Content-Type, Authorization, X-Client-Info, Apikey

## Performance Considerations

### Upload
- Uses XMLHttpRequest for progress tracking
- Streams file data directly to storage
- No intermediate buffering

### Streaming
- Supports HTTP range requests for efficient video playback
- Enables seeking in video players
- Reduces bandwidth usage

### Storage
- Files stored in Supabase Storage (scalable)
- Automatic CDN distribution
- Optimized for large files

## Deployment

The function is automatically deployed using:
```bash
mcp__supabase__deploy_edge_function
```

Configuration:
- Slug: `file-operations`
- JWT Verification: `false` (handled manually in code)
- Entrypoint: `index.ts`

## Environment Variables

The following environment variables are automatically available:
- `SUPABASE_URL`: Supabase project URL
- `SUPABASE_SERVICE_ROLE_KEY`: Service role key for admin operations

## Limitations

1. Maximum file size: 5GB
2. Supported file types: Videos, images, and documents only
3. Users can only access their own files
4. No batch operations (upload/delete one file at a time)

## Future Enhancements

Possible improvements:
- Batch file operations
- File compression
- Thumbnail generation for videos
- Automatic transcoding
- Download speed limiting
- Bandwidth usage tracking
