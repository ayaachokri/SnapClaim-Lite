import { supabase } from './supabase';

export const pdfService = {
  async generatePDF(claimId: string): Promise<string | null> {
    try {
      console.log('Calling generate-pdf with claimId:', claimId);

      const { data: { session } } = await supabase.auth.getSession();
      console.log('Session:', session ? 'exists' : 'null');

      if (!session) throw new Error('No session');

      const response = await fetch(
        'https://ktzzamzytawmxtvewxnw.supabase.co/functions/v1/generate-pdf',
        {
          method: 'POST',
          headers: {
            'Content-Type':  'application/json',
            'Authorization': `Bearer ${session.access_token}`,
            'apikey': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt0enphbXp5dGF3bXh0dmV3eG53Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzMwOTk4MDEsImV4cCI6MjA4ODY3NTgwMX0.9KB21IsAojdjYqzjmiLFl1T0HNzU8j8KeEgUBSmDNbo',
          },
          body: JSON.stringify({ claimId }),
        }
      );

      console.log('Response status:', response.status);
      const data = await response.json();
      console.log('Response data:', JSON.stringify(data));

      if (!response.ok) throw new Error(data.error ?? 'PDF generation failed');
      return data?.url ?? null;
    } catch (err: any) {
      console.error('PDF generation error:', err?.message ?? err);
      throw err;
    }
  },
};