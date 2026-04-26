import { supabase } from './supabase';

export const pdfService = {

  async generatePDF(claimId: string): Promise<string | null> {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('No session');

      const userId = session.user.id;

      console.log('Calling generate-pdf:', { claimId, userId });

      const response = await fetch(
        'https://ktzzamzytawmxtvewxnw.supabase.co/functions/v1/generate-pdf',
        {
          method: 'POST',
          headers: {
            'Content-Type':  'application/json',
            'Authorization': `Bearer ${session.access_token}`,
            'apikey': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt0enphbXp5dGF3bXh0dmV3eG53Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzMwOTk4MDEsImV4cCI6MjA4ODY3NTgwMX0.9KB21IsAojdjYqzjmiLFl1T0HNzU8j8KeEgUBSmDNbo',
          },
          body: JSON.stringify({ claimId, userId }),
        }
      );

      const text = await response.text();
      console.log('Raw response:', text);
      console.log('Status:', response.status);

      const data = JSON.parse(text);

      if (!response.ok) throw new Error(data.error ?? `HTTP ${response.status}`);
      return data?.url ?? null;
    } catch (err: any) {
      console.error('PDF generation error:', err?.message ?? err);
      throw err;
    }
  },

  async openPDF(url: string): Promise<void> {
    try {
      const RNBlobUtil = require('react-native-blob-util').default;
      const { dirs }   = RNBlobUtil.fs;
      const fileName   = `temp_constat_${Date.now()}.pdf`;
      const path       = `${dirs.CacheDir}/${fileName}`;
      await RNBlobUtil.config({ path, fileCache: true }).fetch('GET', url);
      await RNBlobUtil.android.actionViewIntent(path, 'application/pdf');
    } catch (e: any) {
      throw new Error(`Erreur ouverture PDF: ${e.message}`);
    }
  },

  async downloadPDF(url: string, claimTitle: string): Promise<string> {
    try {
      const RNBlobUtil = require('react-native-blob-util').default;
      const { dirs }   = RNBlobUtil.fs;
      const fileName   = `SnapClaim_${claimTitle.replace(/\s+/g, '_')}_${Date.now()}.pdf`;
      const path       = `${dirs.DownloadDir}/${fileName}`;
      const res = await RNBlobUtil.config({
        path,
        addAndroidDownloads: {
          useDownloadManager: true,
          notification:       true,
          title:              fileName,
          description:        'Constat SnapClaim Lite',
          mime:               'application/pdf',
        },
      }).fetch('GET', url);
      return res.path();
    } catch (e: any) {
      throw new Error(`Erreur telechargement: ${e.message}`);
    }
  },
};