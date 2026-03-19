import { supabase } from './supabase';

export const pdfService = {
  async generatePDF(claimId: string): Promise<string | null> {
    try {
      const { data, error } = await supabase.functions.invoke('generate-pdf', {
        body: { claimId },
      });

      if (error) throw error;
      return data?.url ?? null;
    } catch (err: any) {
      console.error('PDF generation error:', err);
      return null;
    }
  },
};