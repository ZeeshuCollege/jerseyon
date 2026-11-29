// Supabase Edge Function: cloudinary-upload-signature
// Signs restricted raster uploads into jersey-customer-uploads without ever exposing CLOUDINARY_API_SECRET.

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const ALLOWED_FOLDERS = new Set(['jersey-customer-uploads', 'jersey-design-previews']);

async function sha1Hex(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest('SHA-1', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  try {
    const cloudName = Deno.env.get('CLOUDINARY_CLOUD_NAME');
    const apiKey = Deno.env.get('CLOUDINARY_API_KEY');
    const apiSecret = Deno.env.get('CLOUDINARY_API_SECRET');

    if (!cloudName || !apiKey || !apiSecret) {
      return new Response(
        JSON.stringify({ error: 'Cloudinary server secrets are not configured.' }),
        {
          status: 503,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const body = await req.json().catch(() => ({}));
    const requestedFolder = String(body.folder || 'jersey-customer-uploads');
    const folder = ALLOWED_FOLDERS.has(requestedFolder)
      ? requestedFolder
      : 'jersey-customer-uploads';

    const timestamp = Math.floor(Date.now() / 1000);
    const publicId = `logo_${crypto.randomUUID().slice(0, 12)}`;
    const allowedFormats = 'png,jpg,webp';

    // Parameters signed alphabetically per Cloudinary spec
    const paramsToSign = `allowed_formats=${allowedFormats}&folder=${folder}&overwrite=false&public_id=${publicId}&timestamp=${timestamp}`;
    const signature = await sha1Hex(`${paramsToSign}${apiSecret}`);

    return new Response(
      JSON.stringify({
        cloudName,
        apiKey,
        timestamp,
        folder,
        publicId,
        allowedFormats,
        overwrite: false,
        signature,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : 'Signature error' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
