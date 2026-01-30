import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

interface UploadRequest {
  fileName: string;
  fileType: string;
  fileData: string;
  userId: string;
}

interface DeleteRequest {
  filePath: string;
  userId: string;
}

interface LogEntry {
  timestamp: string;
  operation: string;
  userId?: string;
  details: string;
  success: boolean;
}

function logOperation(entry: LogEntry): void {
  console.log(JSON.stringify(entry));
}

function validateFileType(mimeType: string): boolean {
  const allowedTypes = [
    'video/',
    'image/',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument',
    'text/plain',
  ];

  return allowedTypes.some(type => mimeType.startsWith(type) || mimeType.includes(type));
}

function getContentType(fileName: string): string {
  const ext = fileName.split('.').pop()?.toLowerCase();
  const contentTypes: Record<string, string> = {
    'mp4': 'video/mp4',
    'webm': 'video/webm',
    'mkv': 'video/x-matroska',
    'avi': 'video/x-msvideo',
    'mov': 'video/quicktime',
    'jpg': 'image/jpeg',
    'jpeg': 'image/jpeg',
    'png': 'image/png',
    'gif': 'image/gif',
    'webp': 'image/webp',
    'pdf': 'application/pdf',
    'doc': 'application/msword',
    'docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'txt': 'text/plain',
  };

  return contentTypes[ext || ''] || 'application/octet-stream';
}

async function handleUpload(req: Request): Promise<Response> {
  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      logOperation({
        timestamp: new Date().toISOString(),
        operation: "upload",
        details: "Missing authorization header",
        success: false,
      });
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        {
          status: 401,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        persistSession: false,
      },
    });

    const { data: { user }, error: userError } = await supabase.auth.getUser(
      authHeader.replace("Bearer ", "")
    );

    if (userError || !user) {
      logOperation({
        timestamp: new Date().toISOString(),
        operation: "upload",
        details: "Invalid or expired token",
        success: false,
      });
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        {
          status: 401,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const formData = await req.formData();
    const file = formData.get("file") as File;

    if (!file) {
      logOperation({
        timestamp: new Date().toISOString(),
        operation: "upload",
        userId: user.id,
        details: "No file provided",
        success: false,
      });
      return new Response(
        JSON.stringify({ error: "No file provided" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    if (!validateFileType(file.type)) {
      logOperation({
        timestamp: new Date().toISOString(),
        operation: "upload",
        userId: user.id,
        details: `Invalid file type: ${file.type}`,
        success: false,
      });
      return new Response(
        JSON.stringify({ error: "Invalid file type" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const maxSize = 5 * 1024 * 1024 * 1024;
    if (file.size > maxSize) {
      logOperation({
        timestamp: new Date().toISOString(),
        operation: "upload",
        userId: user.id,
        details: `File too large: ${file.size} bytes`,
        success: false,
      });
      return new Response(
        JSON.stringify({ error: "File too large (max 5GB)" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const timestamp = Date.now();
    const sanitizedFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const filePath = `${user.id}/${timestamp}_${sanitizedFileName}`;

    const fileBuffer = await file.arrayBuffer();
    const uint8Array = new Uint8Array(fileBuffer);

    const { data: uploadData, error: uploadError } = await supabase.storage
      .from("files")
      .upload(filePath, uint8Array, {
        contentType: file.type,
        cacheControl: "3600",
        upsert: false,
      });

    if (uploadError) {
      logOperation({
        timestamp: new Date().toISOString(),
        operation: "upload",
        userId: user.id,
        details: `Upload failed: ${uploadError.message}`,
        success: false,
      });
      return new Response(
        JSON.stringify({ error: uploadError.message }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const { data: urlData } = supabase.storage
      .from("files")
      .getPublicUrl(filePath);

    logOperation({
      timestamp: new Date().toISOString(),
      operation: "upload",
      userId: user.id,
      details: `File uploaded successfully: ${filePath}`,
      success: true,
    });

    return new Response(
      JSON.stringify({
        success: true,
        filePath: urlData.publicUrl,
        fileName: file.name,
        fileSize: file.size,
        mimeType: file.type,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    logOperation({
      timestamp: new Date().toISOString(),
      operation: "upload",
      details: `Unexpected error: ${error instanceof Error ? error.message : "Unknown error"}`,
      success: false,
    });
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
}

async function handleDelete(req: Request): Promise<Response> {
  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      logOperation({
        timestamp: new Date().toISOString(),
        operation: "delete",
        details: "Missing authorization header",
        success: false,
      });
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        {
          status: 401,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        persistSession: false,
      },
    });

    const { data: { user }, error: userError } = await supabase.auth.getUser(
      authHeader.replace("Bearer ", "")
    );

    if (userError || !user) {
      logOperation({
        timestamp: new Date().toISOString(),
        operation: "delete",
        details: "Invalid or expired token",
        success: false,
      });
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        {
          status: 401,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const url = new URL(req.url);
    const filePath = url.searchParams.get("filePath");

    if (!filePath) {
      logOperation({
        timestamp: new Date().toISOString(),
        operation: "delete",
        userId: user.id,
        details: "No file path provided",
        success: false,
      });
      return new Response(
        JSON.stringify({ error: "File path is required" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const pathParts = filePath.split('/').filter(part => part.length > 0);
    const fileName = pathParts[pathParts.length - 1];
    const userIdFromPath = pathParts[pathParts.length - 2];

    if (userIdFromPath !== user.id) {
      logOperation({
        timestamp: new Date().toISOString(),
        operation: "delete",
        userId: user.id,
        details: `Unauthorized access attempt to file: ${filePath}`,
        success: false,
      });
      return new Response(
        JSON.stringify({ error: "Unauthorized to delete this file" }),
        {
          status: 403,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const storagePath = `${user.id}/${fileName}`;

    const { error: deleteError } = await supabase.storage
      .from("files")
      .remove([storagePath]);

    if (deleteError) {
      logOperation({
        timestamp: new Date().toISOString(),
        operation: "delete",
        userId: user.id,
        details: `Delete failed: ${deleteError.message}`,
        success: false,
      });
      return new Response(
        JSON.stringify({ error: deleteError.message }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    logOperation({
      timestamp: new Date().toISOString(),
      operation: "delete",
      userId: user.id,
      details: `File deleted successfully: ${storagePath}`,
      success: true,
    });

    return new Response(
      JSON.stringify({ success: true }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    logOperation({
      timestamp: new Date().toISOString(),
      operation: "delete",
      details: `Unexpected error: ${error instanceof Error ? error.message : "Unknown error"}`,
      success: false,
    });
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
}

async function handleStream(req: Request): Promise<Response> {
  try {
    const url = new URL(req.url);
    const filePath = url.searchParams.get("filePath");

    if (!filePath) {
      logOperation({
        timestamp: new Date().toISOString(),
        operation: "stream",
        details: "No file path provided",
        success: false,
      });
      return new Response(
        JSON.stringify({ error: "File path is required" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        persistSession: false,
      },
    });

    const pathParts = filePath.split('/').filter(part => part.length > 0);
    const fileName = pathParts[pathParts.length - 1];
    const userId = pathParts[pathParts.length - 2];

    const storagePath = `${userId}/${fileName}`;

    const { data: fileData, error: downloadError } = await supabase.storage
      .from("files")
      .download(storagePath);

    if (downloadError || !fileData) {
      logOperation({
        timestamp: new Date().toISOString(),
        operation: "stream",
        details: `File not found: ${storagePath}`,
        success: false,
      });
      return new Response(
        JSON.stringify({ error: "File not found" }),
        {
          status: 404,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const contentType = getContentType(fileName);
    const range = req.headers.get("range");

    logOperation({
      timestamp: new Date().toISOString(),
      operation: "stream",
      details: `Streaming file: ${storagePath}${range ? ` with range: ${range}` : ""}`,
      success: true,
    });

    if (range) {
      const parts = range.replace(/bytes=/, "").split("-");
      const start = parseInt(parts[0], 10);
      const fileSize = fileData.size;
      const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
      const chunkSize = end - start + 1;

      const buffer = await fileData.arrayBuffer();
      const chunk = buffer.slice(start, end + 1);

      return new Response(chunk, {
        status: 206,
        headers: {
          ...corsHeaders,
          "Content-Type": contentType,
          "Content-Range": `bytes ${start}-${end}/${fileSize}`,
          "Accept-Ranges": "bytes",
          "Content-Length": chunkSize.toString(),
        },
      });
    }

    return new Response(fileData, {
      status: 200,
      headers: {
        ...corsHeaders,
        "Content-Type": contentType,
        "Accept-Ranges": "bytes",
        "Content-Length": fileData.size.toString(),
      },
    });
  } catch (error) {
    logOperation({
      timestamp: new Date().toISOString(),
      operation: "stream",
      details: `Unexpected error: ${error instanceof Error ? error.message : "Unknown error"}`,
      success: false,
    });
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const url = new URL(req.url);

    if (url.pathname.includes("/stream")) {
      return await handleStream(req);
    }

    if (req.method === "POST") {
      return await handleUpload(req);
    }

    if (req.method === "DELETE") {
      return await handleDelete(req);
    }

    return new Response(
      JSON.stringify({ error: "Method not allowed" }),
      {
        status: 405,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    logOperation({
      timestamp: new Date().toISOString(),
      operation: "general",
      details: `Unexpected error: ${error instanceof Error ? error.message : "Unknown error"}`,
      success: false,
    });
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
