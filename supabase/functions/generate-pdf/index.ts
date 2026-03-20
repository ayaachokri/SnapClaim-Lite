import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin':  '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { claimId, userId } = await req.json();

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    // Fetch claim with photos and signature
    const { data: claim, error } = await supabase
      .from('claims')
      .select('*, photos:claim_photos(*), signatures(*)')
      .eq('id', claimId)
      .eq('user_id', userId)
      .single();

    if (error || !claim) {
      return new Response(
        JSON.stringify({ error: 'Constat introuvable' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 404 }
      );
    }

    // Generate HTML
    const html      = generateHTML(claim);
    const htmlBytes = new TextEncoder().encode(html);
    const fileName  = `${userId}/${claimId}/constat_${Date.now()}.html`;

    // Delete old file if exists
    await supabase.storage
      .from('pdfs')
      .remove([`${userId}/${claimId}`]);

    // Upload with correct content type
    const { error: uploadError } = await supabase.storage
      .from('pdfs')
      .upload(fileName, htmlBytes, {
        contentType: 'text/html; charset=utf-8',
        upsert:      true,
        cacheControl: '3600',
      });

    if (uploadError) throw uploadError;

    const { data: urlData } = supabase.storage
      .from('pdfs')
      .getPublicUrl(fileName);

    // Update claim with pdf_url
    await supabase
      .from('claims')
      .update({ pdf_url: urlData.publicUrl })
      .eq('id', claimId);

    // Return the HTML directly so it can be rendered in WebView
    return new Response(
      JSON.stringify({
        url:  urlData.publicUrl,
        html: html,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (err: any) {
    return new Response(
      JSON.stringify({ error: err.message }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
    );
  }
});

function generateHTML(claim: any): string {
  const photos = claim.photos ?? [];
  const sig    = claim.signatures?.[0];

  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Constat — ${claim.title}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: Arial, sans-serif;
      background: #f8f8ff;
      color: #1A1740;
      padding: 32px;
    }
    .header {
      background: linear-gradient(135deg, #2D1060, #5C1040);
      color: white;
      padding: 32px;
      border-radius: 16px;
      margin-bottom: 24px;
    }
    .header h1 { font-size: 28px; margin-bottom: 8px; }
    .header p  { opacity: 0.7; font-size: 14px; }
    .badge {
      display: inline-block;
      background: rgba(255,255,255,0.2);
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 12px;
      margin-top: 8px;
    }
    .section {
      background: white;
      border-radius: 12px;
      padding: 20px;
      margin-bottom: 16px;
      border: 1px solid #E4E0FF;
    }
    .section h2 {
      font-size: 14px;
      font-weight: 800;
      color: #6C63FF;
      margin-bottom: 16px;
      text-transform: uppercase;
      letter-spacing: 1px;
    }
    .info-row {
      display: flex;
      gap: 12px;
      padding: 8px 0;
      border-bottom: 1px solid #f0eeff;
    }
    .info-row:last-child { border-bottom: none; }
    .info-label {
      font-size: 12px;
      color: #8884B0;
      font-weight: 700;
      min-width: 120px;
    }
    .info-value {
      font-size: 13px;
      color: #1A1740;
      font-weight: 600;
    }
    .photos-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 12px;
      margin-top: 12px;
    }
    .photo-item img {
      width: 100%;
      height: 120px;
      object-fit: cover;
      border-radius: 8px;
    }
    .photo-label {
      font-size: 10px;
      text-align: center;
      margin-top: 4px;
      color: #8884B0;
    }
    .signature-img {
      max-width: 300px;
      height: 120px;
      border: 2px solid #6C63FF;
      border-radius: 8px;
      margin-top: 12px;
    }
    .footer {
      text-align: center;
      color: #8884B0;
      font-size: 11px;
      margin-top: 24px;
      padding-top: 16px;
      border-top: 1px solid #E4E0FF;
    }
    .status-badge {
      display: inline-block;
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 11px;
      font-weight: 800;
      background: rgba(255,176,32,0.15);
      color: #CC8000;
    }
  </style>
</head>
<body>
  <div class="header">
    <p>SNAPCLAIM LITE · CONSTAT OFFICIEL</p>
    <h1>${claim.title}</h1>
    <p>${claim.date} a ${claim.time ?? '--:--'} · ${claim.city ?? claim.address ?? ''}</p>
    <span class="badge">${claim.claim_type?.toUpperCase()}</span>
    <span class="status-badge" style="margin-left:8px">${claim.status?.toUpperCase()}</span>
  </div>

  <div class="section">
    <h2>Informations generales</h2>
    <div class="info-row">
      <span class="info-label">Type</span>
      <span class="info-value">${claim.claim_type}</span>
    </div>
    <div class="info-row">
      <span class="info-label">Date</span>
      <span class="info-value">${claim.date}</span>
    </div>
    <div class="info-row">
      <span class="info-label">Heure</span>
      <span class="info-value">${claim.time ?? '-'}</span>
    </div>
    ${claim.description ? `
    <div class="info-row">
      <span class="info-label">Description</span>
      <span class="info-value">${claim.description}</span>
    </div>` : ''}
  </div>

  <div class="section">
    <h2>Localisation</h2>
    <div class="info-row">
      <span class="info-label">Adresse</span>
      <span class="info-value">${claim.address || 'Non renseignee'}</span>
    </div>
    ${claim.city ? `
    <div class="info-row">
      <span class="info-label">Ville</span>
      <span class="info-value">${claim.city}</span>
    </div>` : ''}
    ${claim.latitude ? `
    <div class="info-row">
      <span class="info-label">Coordonnees</span>
      <span class="info-value">${claim.latitude.toFixed(4)}, ${claim.longitude.toFixed(4)}</span>
    </div>` : ''}
  </div>

  ${photos.length > 0 ? `
  <div class="section">
    <h2>Photos (${photos.length})</h2>
    <div class="photos-grid">
      ${photos.map((p: any) => `
        <div class="photo-item">
          <img src="${p.photo_url}" alt="${p.angle_tag}" />
          <div class="photo-label">${p.angle_tag}</div>
        </div>
      `).join('')}
    </div>
  </div>` : ''}

  ${sig ? `
  <div class="section">
    <h2>Signature</h2>
    <div class="info-row">
      <span class="info-label">Signe le</span>
      <span class="info-value">${new Date(sig.signed_at).toLocaleDateString('fr-FR')}</span>
    </div>
    <img class="signature-img" src="${sig.signature_url}" alt="Signature" />
  </div>` : ''}

  <div class="footer">
    <p>Constat genere par SnapClaim Lite · ID: ${claim.id}</p>
    <p>Genere le ${new Date().toLocaleDateString('fr-FR')} a ${new Date().toLocaleTimeString('fr-FR')}</p>
  </div>
</body>
</html>`;
}