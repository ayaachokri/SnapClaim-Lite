import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { PDFDocument, rgb, StandardFonts } from 'https://esm.sh/pdf-lib@1.17.1';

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

    // Fetch claim
    const { data: claim, error } = await supabase
      .from('claims')
      .select('*, photos:claim_photos(*), signatures(*)')
      .eq('id', claimId)
      .single();

    if (error || !claim) {
      return new Response(
        JSON.stringify({ error: 'Constat introuvable' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 404 }
      );
    }

    // ── Create PDF ──────────────────────────────────────────────────────────
    const pdfDoc  = await PDFDocument.create();
    const page    = pdfDoc.addPage([595, 842]); // A4
    const { width, height } = page.getSize();

    const fontBold    = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);

    const violet  = rgb(0.42, 0.39, 1.0);
    const coral   = rgb(1.0, 0.30, 0.43);
    const dark    = rgb(0.10, 0.09, 0.25);
    const muted   = rgb(0.54, 0.53, 0.69);
    const white   = rgb(1, 1, 1);
    const lightBg = rgb(0.97, 0.96, 1.0);

    let y = height - 40;

    // ── Header background ───────────────────────────────────────────────────
    page.drawRectangle({
      x: 30, y: y - 90,
      width: width - 60,
      height: 100,
      color: rgb(0.18, 0.06, 0.38),
      borderRadius: 10,
    });

    // Header text
    page.drawText('SNAPCLAIM LITE · CONSTAT OFFICIEL', {
      x: 50, y: y - 20,
      size: 9,
      font: fontBold,
      color: rgb(1, 1, 1, 0.6),
    });

    page.drawText(claim.title, {
      x: 50, y: y - 42,
      size: 18,
      font: fontBold,
      color: white,
    });

    page.drawText(`${claim.date} à ${claim.time ?? '--:--'} · ${claim.city ?? claim.address ?? ''}`, {
      x: 50, y: y - 62,
      size: 10,
      font: fontRegular,
      color: rgb(1, 1, 1, 0.7),
    });

    // Type badge
    page.drawRectangle({
      x: 50, y: y - 88,
      width: 100, height: 18,
      color: rgb(1, 1, 1, 0.15),
      borderRadius: 9,
    });
    page.drawText((claim.claim_type ?? '').toUpperCase(), {
      x: 58, y: y - 82,
      size: 9, font: fontBold, color: white,
    });

    y -= 110;

    // ── Helper functions ────────────────────────────────────────────────────
    const drawSectionTitle = (title: string) => {
      page.drawText(title, {
        x: 50, y,
        size: 10, font: fontBold, color: violet,
      });
      page.drawLine({
        start: { x: 50, y: y - 4 },
        end:   { x: width - 50, y: y - 4 },
        thickness: 0.5,
        color: rgb(0.88, 0.87, 1.0),
      });
      y -= 20;
    };

    const drawInfoRow = (label: string, value: string) => {
      if (y < 60) {
        const newPage = pdfDoc.addPage([595, 842]);
        y = 800;
      }
      page.drawText(label, {
        x: 50, y,
        size: 10, font: fontBold, color: muted,
      });
      page.drawText(value, {
        x: 200, y,
        size: 10, font: fontRegular, color: dark,
      });
      y -= 18;
    };

    // ── Section: Informations ───────────────────────────────────────────────
    drawSectionTitle('INFORMATIONS GÉNÉRALES');
    drawInfoRow('Type',        claim.claim_type ?? '-');
    drawInfoRow('Date',        claim.date ?? '-');
    drawInfoRow('Heure',       claim.time ?? '-');
    drawInfoRow('Statut',      claim.status ?? '-');
    if (claim.description) {
      drawInfoRow('Description', claim.description.substring(0, 60));
    }
    y -= 10;

    // ── Section: Localisation ───────────────────────────────────────────────
    drawSectionTitle('LOCALISATION');
    drawInfoRow('Adresse', claim.address || 'Non renseignée');
    if (claim.city) drawInfoRow('Ville', claim.city);
    if (claim.latitude) {
      drawInfoRow('GPS', `${claim.latitude.toFixed(4)}, ${claim.longitude.toFixed(4)}`);
    }
    y -= 10;

    // ── Section: Autres parties ─────────────────────────────────────────────
    if (claim.other_driver || claim.other_plate || claim.other_insurer) {
      drawSectionTitle('AUTRES PARTIES');
      if (claim.other_driver)  drawInfoRow('Conducteur', claim.other_driver);
      if (claim.other_plate)   drawInfoRow('Plaque',     claim.other_plate);
      if (claim.other_insurer) drawInfoRow('Assureur',   claim.other_insurer);
      if (claim.witnesses)     drawInfoRow('Témoins',    claim.witnesses);
      y -= 10;
    }

    // ── Section: Photos ─────────────────────────────────────────────────────
    const photos = claim.photos ?? [];
    if (photos.length > 0) {
      drawSectionTitle(`PHOTOS (${photos.length})`);
      drawInfoRow('Nombre', `${photos.length} photo(s) jointe(s)`);
      photos.forEach((p: any) => {
        drawInfoRow('Angle', p.angle_tag ?? '-');
      });
      y -= 10;
    }

    // ── Section: Signature ──────────────────────────────────────────────────
    const sig = claim.signatures?.[0];
    if (sig) {
      drawSectionTitle('SIGNATURE');
      drawInfoRow('Signé le', new Date(sig.signed_at).toLocaleDateString('fr-FR'));
      y -= 10;

      // Try to embed signature image
      try {
        const sigRes = await fetch(sig.signature_url);
        const sigBuf = await sigRes.arrayBuffer();
        const sigImg = await pdfDoc.embedPng(new Uint8Array(sigBuf));
        page.drawImage(sigImg, {
          x: 50, y: y - 80,
          width: 200, height: 60,
        });
        y -= 90;
      } catch {
        drawInfoRow('Signature', 'Image non disponible');
      }
    }

    // ── Footer ──────────────────────────────────────────────────────────────
    const footerY = 30;
    page.drawLine({
      start: { x: 50, y: footerY + 14 },
      end:   { x: width - 50, y: footerY + 14 },
      thickness: 0.5,
      color: rgb(0.88, 0.87, 1.0),
    });
    page.drawText(`Constat généré par SnapClaim Lite · ID: ${claim.id}`, {
      x: 50, y: footerY,
      size: 8, font: fontRegular, color: muted,
    });
    page.drawText(`Généré le ${new Date().toLocaleDateString('fr-FR')}`, {
      x: width - 150, y: footerY,
      size: 8, font: fontRegular, color: muted,
    });

    // ── Save PDF ─────────────────────────────────────────────────────────────
    const pdfBytes = await pdfDoc.save();
    const fileName = `${claimId}/constat.pdf`;

    const { error: uploadError } = await supabase.storage
      .from('pdfs')
      .upload(fileName, pdfBytes, {
        contentType: 'application/pdf',
        upsert: true,
      });

    if (uploadError) throw uploadError;

    const { data: urlData } = supabase.storage
      .from('pdfs')
      .getPublicUrl(fileName);

    await supabase
      .from('claims')
      .update({ pdf_url: urlData.publicUrl })
      .eq('id', claimId);

    return new Response(
      JSON.stringify({ url: urlData.publicUrl }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (err: any) {
    return new Response(
      JSON.stringify({ error: err.message }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
    );
  }
});