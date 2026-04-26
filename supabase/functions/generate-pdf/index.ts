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

    const { data: profile } = await supabase
      .from('profiles')
      .select('full_name, email')
      .eq('id', userId)
      .single();

    // ── PDF Setup ─────────────────────────────────────────────────────────────
    const pdfDoc      = await PDFDocument.create();
    const fontBold    = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    const fontReg     = await pdfDoc.embedFont(StandardFonts.Helvetica);

    const W = 595;
    const H = 842;

    // ── Colors ────────────────────────────────────────────────────────────────
    const INDIGO      = rgb(0.31, 0.28, 0.90);
    const INDIGO_DARK = rgb(0.12, 0.09, 0.45);
    const INDIGO_MID  = rgb(0.20, 0.15, 0.65);
    const INDIGO_SOFT = rgb(0.94, 0.93, 1.00);
    const INDIGO_LINE = rgb(0.85, 0.83, 0.97);
    const GREEN       = rgb(0.04, 0.69, 0.58);
    const GREEN_SOFT  = rgb(0.90, 0.98, 0.96);
    const AMBER       = rgb(0.95, 0.62, 0.07);
    const AMBER_SOFT  = rgb(1.00, 0.97, 0.88);
    const RED         = rgb(0.93, 0.13, 0.27);
    const RED_SOFT    = rgb(0.99, 0.93, 0.94);
    const GRAY        = rgb(0.97, 0.97, 0.98);
    const DARK        = rgb(0.10, 0.09, 0.22);
    const MUTED       = rgb(0.45, 0.43, 0.60);
    const WHITE       = rgb(1, 1, 1);
    const BORDER      = rgb(0.88, 0.86, 0.96);

    const safe = (s: any, max = 55) =>
      String(s ?? '').replace(/[^\x20-\x7E]/g, '').substring(0, max).trim() || '-';

    const statusLabel = (s: string) => {
      const map: Record<string,string> = { draft:'BROUILLON', signed:'SIGNE', shared:'PARTAGE', pending:'EN COURS' };
      return map[s] ?? s.toUpperCase();
    };

    const statusColor = (s: string) => {
      const map: Record<string, typeof GREEN> = { signed: GREEN, shared: INDIGO, pending: AMBER };
      return map[s] ?? MUTED;
    };

    const typeLabel = (t: string) => {
      const map: Record<string,string> = { collision:'COLLISION', vol:'VOL', vandalisme:'VANDALISME', incendie:'INCENDIE', intemperie:'INTEMPERIE', autre:'AUTRE' };
      return map[t] ?? t.toUpperCase();
    };

    // ── State ─────────────────────────────────────────────────────────────────
    let page = pdfDoc.addPage([W, H]);
    let y    = H;
    const PAD = 40;

    // ── Helpers ───────────────────────────────────────────────────────────────
    const newPage = () => {
      addFooter(page);
      page = pdfDoc.addPage([W, H]);
      y    = H - 50;
      // Thin top bar on continuation pages
      page.drawRectangle({ x: 0, y: H - 6, width: W, height: 6, color: INDIGO });
      page.drawText('SNAPCLAIM LITE  -  CONSTAT AMIABLE OFFICIEL', {
        x: PAD, y: H - 20, size: 7, font: fontBold, color: MUTED,
      });
      page.drawText(`Ref: ${safe(claim.id, 8).toUpperCase()}`, {
        x: W - 100, y: H - 20, size: 7, font: fontBold, color: MUTED,
      });
      y = H - 36;
    };

    const checkY = (need: number) => { if (y < need + 48) newPage(); };

    const addFooter = (p: typeof page) => {
      p.drawRectangle({ x: 0, y: 0, width: W, height: 32, color: INDIGO_SOFT });
      p.drawLine({ start:{x:0,y:32}, end:{x:W,y:32}, thickness:0.5, color:BORDER });
      p.drawText('SnapClaim Lite  -  Document officiel certifie', {
        x: PAD, y: 11, size: 7, font: fontBold, color: MUTED,
      });
      p.drawText(`Genere le ${new Date().toLocaleDateString('fr-FR')}`, {
        x: W/2 - 50, y: 11, size: 7, font: fontReg, color: MUTED,
      });
      const pg  = pdfDoc.getPages().indexOf(p) + 1;
      const tot = pdfDoc.getPageCount();
      p.drawText(`${pg} / ${tot}`, {
        x: W - PAD - 20, y: 11, size: 8, font: fontBold, color: INDIGO,
      });
    };

    // Section title bar
    const secTitle = (title: string, col = INDIGO, soft = INDIGO_SOFT) => {
      checkY(30);
      y -= 10;
      page.drawRectangle({ x: PAD, y: y - 8, width: W - PAD*2, height: 24, color: soft, borderRadius: 5 });
      page.drawRectangle({ x: PAD, y: y - 8, width: 5,         height: 24, color: col,  borderRadius: 3 });
      page.drawText(title, { x: PAD + 12, y: y + 3, size: 9, font: fontBold, color: col });
      y -= 28;
    };

    // Single info row
    const row = (label: string, value: string, shade = false) => {
      checkY(20);
      if (shade) page.drawRectangle({ x: PAD, y: y - 5, width: W - PAD*2, height: 18, color: GRAY, borderRadius: 3 });
      page.drawText(label, { x: PAD + 8,  y, size: 8, font: fontBold, color: MUTED });
      page.drawText(safe(value, 65), { x: PAD + 145, y, size: 8, font: fontReg, color: DARK });
      page.drawLine({ start:{x:PAD+8, y:y-7}, end:{x:W-PAD-8, y:y-7}, thickness:0.2, color:BORDER, dashArray:[2,4] });
      y -= 20;
    };

    // Two columns row
    const row2 = (l1:string, v1:string, l2:string, v2:string, shade=false) => {
      checkY(20);
      const mid = W/2;
      if (shade) page.drawRectangle({ x: PAD, y: y - 5, width: W - PAD*2, height: 18, color: GRAY, borderRadius: 3 });
      page.drawText(l1,         { x: PAD + 8,       y, size: 8, font: fontBold, color: MUTED });
      page.drawText(safe(v1,25),{ x: PAD + 110,     y, size: 8, font: fontReg,  color: DARK  });
      page.drawText(l2,         { x: mid + 8,        y, size: 8, font: fontBold, color: MUTED });
      page.drawText(safe(v2,25),{ x: mid + 100,      y, size: 8, font: fontReg,  color: DARK  });
      page.drawLine({ start:{x:PAD+8, y:y-7}, end:{x:W-PAD-8, y:y-7}, thickness:0.2, color:BORDER, dashArray:[2,4] });
      y -= 20;
    };

    const divider = () => {
      y -= 6;
      page.drawLine({ start:{x:PAD, y}, end:{x:W-PAD, y}, thickness:0.5, color:BORDER });
      y -= 10;
    };

    // ════════════════════════════════════════════════════════════════════════
    // COVER HEADER
    // ════════════════════════════════════════════════════════════════════════

    // Full-width indigo header
    page.drawRectangle({ x: 0, y: H - 200, width: W, height: 200, color: INDIGO_DARK });

    // Gradient overlay blobs
    page.drawEllipse({ x: W + 10, y: H + 10, xScale: 160, yScale: 160, color: rgb(0.31,0.28,0.90,0.15) });
    page.drawEllipse({ x: -20,    y: H - 190, xScale: 120, yScale: 120, color: rgb(0.49,0.23,0.93,0.10) });
    page.drawEllipse({ x: W/2,    y: H - 10,  xScale: 80,  yScale: 80,  color: rgb(0.20,0.15,0.65,0.20) });

    // Bottom accent bar
    page.drawRectangle({ x: 0, y: H - 203, width: W, height: 3, color: INDIGO });

    // Top-left badge
    page.drawRectangle({ x: PAD, y: H - 35, width: 140, height: 20, color: rgb(1,1,1,0.08), borderRadius: 10 });
    page.drawText('SNAPCLAIM LITE', { x: PAD + 12, y: H - 28, size: 8, font: fontBold, color: rgb(1,1,1,0.65) });

    // Top-right date
    page.drawText(`Genere le ${new Date().toLocaleDateString('fr-FR')}`, {
      x: W - 145, y: H - 28, size: 8, font: fontReg, color: rgb(1,1,1,0.40),
    });

    // Main title
    page.drawText('CONSTAT AMIABLE', { x: PAD, y: H - 75,  size: 28, font: fontBold, color: WHITE });
    page.drawText('OFFICIEL',         { x: PAD, y: H - 108, size: 20, font: fontBold, color: rgb(0.70,0.67,1.00) });

    // Claim title
    const clTitle = safe(claim.title, 52);
    page.drawText(clTitle, { x: PAD, y: H - 135, size: 12, font: fontReg, color: rgb(1,1,1,0.82) });

    // Date / Time / City line
    const cityStr = safe(claim.city ?? claim.address ?? 'Lieu inconnu', 32);
    page.drawText(`${safe(claim.date)}   |   ${safe(claim.time)}   |   ${cityStr}`, {
      x: PAD, y: H - 155, size: 9, font: fontReg, color: rgb(1,1,1,0.50),
    });

    // Type pill
    const tLabel = typeLabel(claim.claim_type ?? '');
    const tW     = tLabel.length * 6.8 + 24;
    page.drawRectangle({ x: PAD, y: H - 188, width: tW, height: 22, color: rgb(1,1,1,0.12), borderRadius: 11 });
    page.drawText(tLabel, { x: PAD + 12, y: H - 181, size: 9, font: fontBold, color: WHITE });

    // Status pill
    const sLabel = statusLabel(claim.status ?? '');
    const sColor = statusColor(claim.status ?? '');
    const sW     = sLabel.length * 6.2 + 24;
    const sX     = PAD + tW + 12;
    page.drawRectangle({ x: sX, y: H - 188, width: sW, height: 22, color: rgb(sColor.red, sColor.green, sColor.blue, 0.25), borderRadius: 11 });
    page.drawText(sLabel, { x: sX + 12, y: H - 181, size: 9, font: fontBold, color: sColor });

    y = H - 220;

    // ════════════════════════════════════════════════════════════════════════
    // SECTION 1 — INFORMATIONS GENERALES
    // ════════════════════════════════════════════════════════════════════════
    secTitle('1.  INFORMATIONS GENERALES');
    row2('Type',    typeLabel(claim.claim_type ?? ''), 'Statut',  statusLabel(claim.status ?? ''), true);
    row2('Date',    safe(claim.date),                  'Heure',   safe(claim.time));
    row2('Ville',   safe(claim.city),                  'Adresse', safe(claim.address, 28), true);

    if (claim.latitude && claim.longitude) {
      row('Coordonnees GPS', `${Number(claim.latitude).toFixed(5)},  ${Number(claim.longitude).toFixed(5)}`);
    }

    // Description with word wrap
    if (claim.description) {
      checkY(20);
      const desc  = safe(claim.description, 200);
      const words = desc.split(' ');
      let   line  = '';
      let   first = true;
      for (const w of words) {
        if ((line + ' ' + w).trim().length > 70) {
          if (first) { page.drawText('Description', { x: PAD + 8, y, size: 8, font: fontBold, color: MUTED }); first = false; }
          page.drawText(line, { x: PAD + 145, y, size: 8, font: fontReg, color: DARK });
          y -= 14; checkY(14);
          line = w;
        } else {
          line = line ? `${line} ${w}` : w;
        }
      }
      if (line) {
        if (first) page.drawText('Description', { x: PAD + 8, y, size: 8, font: fontBold, color: MUTED });
        page.drawText(line, { x: PAD + 145, y, size: 8, font: fontReg, color: DARK });
        y -= 20;
      }
    }
    divider();

    // ════════════════════════════════════════════════════════════════════════
    // SECTION 2 — DECLARANT
    // ════════════════════════════════════════════════════════════════════════
    secTitle('2.  DECLARANT', INDIGO, INDIGO_SOFT);
    row2('Nom complet', safe(profile?.full_name ?? 'Non renseigne'), 'Email', safe(profile?.email ?? '-', 28), true);
    row('Identifiant', safe(userId, 50));
    divider();

    // ════════════════════════════════════════════════════════════════════════
    // SECTION 3 — CIRCONSTANCES
    // ════════════════════════════════════════════════════════════════════════
    secTitle('3.  CIRCONSTANCES DE L\'ACCIDENT', AMBER, AMBER_SOFT);

    // Checkbox row
    checkY(24);
    page.drawText('Nature du sinistre :', { x: PAD + 8, y, size: 8, font: fontBold, color: MUTED });
    const types = ['collision','vol','vandalisme','incendie','intemperie','autre'];
    let cx = PAD + 125;
    const cby = y - 2;
    for (const t of types) {
      const on  = claim.claim_type === t;
      const lbl = t.charAt(0).toUpperCase() + t.slice(1);
      page.drawRectangle({ x: cx, y: cby, width: 10, height: 10, color: on ? AMBER : WHITE, borderColor: on ? AMBER : BORDER, borderWidth: 1, borderRadius: 2 });
      if (on) page.drawText('v', { x: cx + 1, y: cby + 2, size: 8, font: fontBold, color: WHITE });
      page.drawText(lbl, { x: cx + 13, y: cby + 1, size: 7, font: fontReg, color: DARK });
      cx += lbl.length * 4.8 + 22;
    }
    y -= 24;
    divider();

    // ════════════════════════════════════════════════════════════════════════
    // SECTION 4 — AUTRE PARTIE
    // ════════════════════════════════════════════════════════════════════════
    secTitle('4.  AUTRE PARTIE IMPLIQUEE', RED, RED_SOFT);

    if (claim.other_driver || claim.other_plate || claim.other_insurer) {
      row2('Conducteur adverse', safe(claim.other_driver), 'Plaque immat.', safe(claim.other_plate), true);
      row('Assureur adverse', safe(claim.other_insurer));
      if (claim.witnesses) row('Temoins', safe(claim.witnesses, 65), true);
    } else {
      checkY(24);
      page.drawRectangle({ x: PAD + 8, y: y - 5, width: W - PAD*2 - 16, height: 20, color: GRAY, borderRadius: 4 });
      page.drawText('Aucune autre partie renseignee', { x: PAD + 18, y, size: 8, font: fontReg, color: MUTED });
      y -= 28;
    }
    divider();

    // ════════════════════════════════════════════════════════════════════════
    // SECTION 5 — PHOTOS
    // ════════════════════════════════════════════════════════════════════════
    const photos = claim.photos ?? [];
    secTitle(`5.  PHOTOS JOINTES  (${photos.length})`, GREEN, GREEN_SOFT);

    if (photos.length > 0) {
      row('Nombre de photos', `${photos.length} photo(s) attachee(s)`, true);

      const maxPhotos = 4;
      const pSize     = 115;
      const pGap      = 12;
      const cols      = 2;
      const pRows     = Math.ceil(Math.min(photos.length, maxPhotos) / cols);

      checkY(pRows * (pSize + pGap + 18) + 20);
      y -= 10;

      for (let pi = 0; pi < Math.min(photos.length, maxPhotos); pi++) {
        const ph  = photos[pi];
        const col = pi % cols;
        const row2i = Math.floor(pi / cols);
        const px  = PAD + col * (pSize + pGap + 60);
        const py  = y - row2i * (pSize + pGap + 18) - pSize;

        try {
          const resp = await fetch(ph.photo_url);
          const buf  = await resp.arrayBuffer();
          const ct   = resp.headers.get('content-type') ?? '';
          const img  = ct.includes('png') || ph.photo_url.includes('.png')
            ? await pdfDoc.embedPng(new Uint8Array(buf))
            : await pdfDoc.embedJpg(new Uint8Array(buf));

          // Frame
          page.drawRectangle({ x: px - 3, y: py - 3, width: pSize + 6, height: pSize + 6, color: BORDER, borderRadius: 8 });
          page.drawImage(img, { x: px, y: py, width: pSize, height: pSize });

          // Tag
          const tag = safe(ph.angle_tag ?? 'Photo', 14);
          page.drawRectangle({ x: px, y: py, width: tag.length * 5.2 + 12, height: 16, color: rgb(0,0,0,0.55), borderRadius: 4 });
          page.drawText(tag, { x: px + 6, y: py + 4, size: 7, font: fontBold, color: WHITE });
        } catch {
          page.drawRectangle({ x: px, y: py, width: pSize, height: pSize, color: GRAY, borderRadius: 6 });
          page.drawText('Photo',        { x: px + 38, y: py + 62, size: 8, font: fontReg, color: MUTED });
          page.drawText('indisponible', { x: px + 24, y: py + 50, size: 8, font: fontReg, color: MUTED });
        }
      }

      y -= pRows * (pSize + pGap + 18) + 12;

      if (photos.length > maxPhotos) {
        page.drawText(`+${photos.length - maxPhotos} photo(s) non affichee(s)`, { x: PAD + 8, y, size: 7, font: fontReg, color: MUTED });
        y -= 16;
      }
    } else {
      checkY(24);
      page.drawRectangle({ x: PAD + 8, y: y - 5, width: W - PAD*2 - 16, height: 20, color: GRAY, borderRadius: 4 });
      page.drawText('Aucune photo jointe', { x: PAD + 18, y, size: 8, font: fontReg, color: MUTED });
      y -= 28;
    }
    divider();

    // ════════════════════════════════════════════════════════════════════════
    // SECTION 6 — SIGNATURE
    // ════════════════════════════════════════════════════════════════════════
    secTitle('6.  SIGNATURE ELECTRONIQUE', INDIGO, INDIGO_SOFT);

    const sig = claim.signatures?.[0];
    if (sig) {
      row2('Date de signature', new Date(sig.signed_at).toLocaleDateString('fr-FR'),
           'Heure',             new Date(sig.signed_at).toLocaleTimeString('fr-FR'), true);
      row('Statut', 'Certifie et horodate electroniquement');

      y -= 8;
      checkY(120);

      // Signature area
      const sBoxW = 250;
      const sBoxH = 95;
      const sBoxX = PAD;
      const sBoxY = y - sBoxH;

      // Outer shadow simulation
      page.drawRectangle({ x: sBoxX + 2, y: sBoxY - 2, width: sBoxW, height: sBoxH, color: BORDER, borderRadius: 10 });
      // Main box
      page.drawRectangle({ x: sBoxX, y: sBoxY, width: sBoxW, height: sBoxH, color: WHITE, borderRadius: 10 });
      page.drawRectangle({ x: sBoxX, y: sBoxY, width: sBoxW, height: sBoxH, borderColor: BORDER, borderWidth: 1.5, borderRadius: 10 });
      // Top label bar
      page.drawRectangle({ x: sBoxX, y: sBoxY + sBoxH - 20, width: sBoxW, height: 20, color: INDIGO_SOFT, borderRadius: 10 });
      page.drawText('SIGNATURE DU DECLARANT', { x: sBoxX + 12, y: sBoxY + sBoxH - 14, size: 7, font: fontBold, color: INDIGO });

      try {
        const sRes = await fetch(sig.signature_url);
        const sBuf = await sRes.arrayBuffer();
        const sImg = await pdfDoc.embedPng(new Uint8Array(sBuf));
        page.drawImage(sImg, { x: sBoxX + 10, y: sBoxY + 8, width: sBoxW - 20, height: sBoxH - 32 });
      } catch {
        page.drawText('Signature non disponible', { x: sBoxX + 60, y: sBoxY + sBoxH/2 - 10, size: 8, font: fontReg, color: MUTED });
      }

      // CERTIFIE stamp
      const stX = sBoxX + sBoxW + 30;
      const stY = sBoxY + sBoxH/2 - 40;

      // Outer ring
      page.drawEllipse({ x: stX + 40, y: stY + 40, xScale: 52, yScale: 52, borderColor: GREEN, borderWidth: 2 });
      // Inner ring
      page.drawEllipse({ x: stX + 40, y: stY + 40, xScale: 44, yScale: 44, borderColor: rgb(GREEN.red, GREEN.green, GREEN.blue, 0.35), borderWidth: 1 });
      // Fill
      page.drawEllipse({ x: stX + 40, y: stY + 40, xScale: 42, yScale: 42, color: GREEN_SOFT });

      page.drawText('CERTIFIE',  { x: stX + 18, y: stY + 50, size: 9, font: fontBold, color: GREEN });
      page.drawText('CONFORME',  { x: stX + 14, y: stY + 38, size: 9, font: fontBold, color: GREEN });
      page.drawLine({ start:{x:stX+20, y:stY+34}, end:{x:stX+60, y:stY+34}, thickness:0.5, color:GREEN });
      page.drawText(new Date(sig.signed_at).toLocaleDateString('fr-FR'), {
        x: stX + 16, y: stY + 24, size: 7, font: fontReg, color: GREEN,
      });

      y = sBoxY - 20;
    } else {
      checkY(44);
      page.drawRectangle({ x: PAD, y: y - 6, width: W - PAD*2, height: 40, color: AMBER_SOFT, borderRadius: 8 });
      page.drawRectangle({ x: PAD, y: y - 6, width: 5,         height: 40, color: AMBER,      borderRadius: 3 });
      page.drawText('Constat non signe',                                  { x: PAD + 14, y: y + 4,  size: 9, font: fontBold, color: AMBER });
      page.drawText('Ce constat n\'a pas encore ete signe electroniquement.', { x: PAD + 14, y: y - 12, size: 8, font: fontReg,  color: DARK  });
      y -= 54;
    }
    divider();

    // ════════════════════════════════════════════════════════════════════════
    // SECTION 7 — IDENTIFICATION
    // ════════════════════════════════════════════════════════════════════════
    secTitle('7.  IDENTIFICATION ET VALIDITE', MUTED, GRAY);
    row('Reference constat',  safe(claim.id, 50), true);
    row('Date de creation',   new Date(claim.created_at ?? Date.now()).toLocaleString('fr-FR'));
    row('Date de generation', new Date().toLocaleString('fr-FR'), true);
    if (claim.share_token) row('Token de partage', safe(claim.share_token, 40));
    divider();

    // ── FOOTERS ───────────────────────────────────────────────────────────────
    addFooter(page);
    const allPages = pdfDoc.getPages();
    const total    = allPages.length;
    for (let i = 0; i < total; i++) {
      const p  = allPages[i];
      const pw = p.getWidth();
      // Overwrite page number with correct total
      p.drawRectangle({ x: pw - 55, y: 4, width: 50, height: 14, color: INDIGO_SOFT });
      p.drawText(`${i + 1} / ${total}`, { x: pw - 48, y: 11, size: 8, font: fontBold, color: INDIGO });
    }

    // ── SAVE & UPLOAD ─────────────────────────────────────────────────────────
    const pdfBytes = await pdfDoc.save();
    const fileName = `${claimId}/constat.pdf`;

    const { error: uploadError } = await supabase.storage
      .from('pdfs')
      .upload(fileName, pdfBytes, { contentType: 'application/pdf', upsert: true });
    if (uploadError) throw uploadError;

    const { data: urlData } = supabase.storage.from('pdfs').getPublicUrl(fileName);
    await supabase.from('claims').update({ pdf_url: urlData.publicUrl }).eq('id', claimId);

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