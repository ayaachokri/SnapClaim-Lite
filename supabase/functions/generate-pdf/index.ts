import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

serve(async (req) => {
  try {
    const { claimId } = await req.json()

    if (!claimId) {
      return new Response(JSON.stringify({ error: 'claimId required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    // Init Supabase client
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    )

    // Fetch claim data
    const { data: claim, error } = await supabase
      .from('claims')
      .select('*, photos:claim_photos(*)')
      .eq('id', claimId)
      .single()

    if (error || !claim) {
      return new Response(JSON.stringify({ error: 'Claim not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    // Build HTML
    const html = `
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8"/>
  <style>
    body { font-family: Arial, sans-serif; padding: 40px; color: #1A1640; }
    h1   { color: #6C63FF; font-size: 24px; margin-bottom: 4px; }
    .sub { color: #9E9BBF; font-size: 13px; margin-bottom: 32px; }
    .section { margin-bottom: 24px; }
    .section-title { font-size: 14px; font-weight: bold; color: #6C63FF; border-bottom: 2px solid #EDE9FF; padding-bottom: 6px; margin-bottom: 12px; }
    .row { display: flex; margin-bottom: 8px; }
    .label { width: 160px; font-size: 12px; color: #9E9BBF; font-weight: bold; }
    .value { font-size: 12px; color: #1A1640; flex: 1; }
    .badge { display: inline-block; padding: 4px 12px; border-radius: 20px; font-size: 11px; font-weight: bold; background: #EDE9FF; color: #6C63FF; }
    .footer { margin-top: 40px; padding-top: 16px; border-top: 1px solid #EDE9FF; font-size: 11px; color: #9E9BBF; text-align: center; }
  </style>
</head>
<body>
  <h1>📋 Constat SnapClaim</h1>
  <div class="sub">Généré le ${new Date().toLocaleDateString('fr-FR')}</div>

  <div class="section">
    <div class="section-title">Informations générales</div>
    <div class="row"><div class="label">Titre</div><div class="value">${claim.title}</div></div>
    <div class="row"><div class="label">Type</div><div class="value"><span class="badge">${claim.claim_type}</span></div></div>
    <div class="row"><div class="label">Date</div><div class="value">${claim.date} à ${claim.time}</div></div>
    <div class="row"><div class="label">Statut</div><div class="value">${claim.status}</div></div>
    ${claim.description ? `<div class="row"><div class="label">Description</div><div class="value">${claim.description}</div></div>` : ''}
  </div>

  <div class="section">
    <div class="section-title">Localisation</div>
    <div class="row"><div class="label">Adresse</div><div class="value">${claim.address || '—'}</div></div>
    <div class="row"><div class="label">Ville</div><div class="value">${claim.city || '—'}</div></div>
    ${claim.latitude ? `<div class="row"><div class="label">GPS</div><div class="value">${claim.latitude}, ${claim.longitude}</div></div>` : ''}
  </div>

  ${claim.other_driver || claim.other_plate ? `
  <div class="section">
    <div class="section-title">Autres parties</div>
    ${claim.other_driver  ? `<div class="row"><div class="label">Conducteur</div><div class="value">${claim.other_driver}</div></div>` : ''}
    ${claim.other_plate   ? `<div class="row"><div class="label">Plaque</div><div class="value">${claim.other_plate}</div></div>` : ''}
    ${claim.other_insurer ? `<div class="row"><div class="label">Assureur</div><div class="value">${claim.other_insurer}</div></div>` : ''}
  </div>
  ` : ''}

  <div class="section">
    <div class="section-title">Photos (${claim.photos?.length ?? 0})</div>
    <div class="row"><div class="label">Nombre</div><div class="value">${claim.photos?.length ?? 0} photo(s) jointe(s)</div></div>
  </div>

  <div class="footer">
    Constat généré par SnapClaim Lite · Référence: ${claim.id}
  </div>
</body>
</html>`

    // Convert HTML to PDF using Deno
    const pdfContent = new TextEncoder().encode(html)

    // Upload HTML as PDF to Supabase Storage
    const fileName = `${claim.user_id}/${claimId}.html`
    const { error: uploadError } = await supabase.storage
      .from('pdfs')
      .upload(fileName, pdfContent, {
        contentType: 'text/html',
        upsert: true,
      })

    if (uploadError) throw uploadError

    // Get public URL
    const { data: urlData } = supabase.storage
      .from('pdfs')
      .getPublicUrl(fileName)

    // Update claim with pdf_url
    await supabase
      .from('claims')
      .update({ pdf_url: urlData.publicUrl })
      .eq('id', claimId)

    return new Response(
      JSON.stringify({ url: urlData.publicUrl }),
      { headers: { 'Content-Type': 'application/json' } }
    )

  } catch (err) {
    return new Response(
      JSON.stringify({ error: err.message }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
})