import { useState } from 'react';
import { pdfService } from '../services/pdf.service';
import { claimsService } from '../services/claims.service';
import { useAuthStore } from '../store/authStore';

export const usePDF = () => {
  const { user }          = useAuthStore();
  const [isGenerating, setIsGenerating] = useState(false);
  const [pdfUrl,       setPdfUrl]       = useState<string | null>(null);
  const [error,        setError]        = useState<string | null>(null);

  const generatePDF = async (claimId: string): Promise<string | null> => {
    if (!user) return null;
    setIsGenerating(true);
    setError(null);
    try {
      const url = await pdfService.generatePDF(claimId, user.id);
      setPdfUrl(url);
      return url;
    } catch (e: any) {
      setError(e.message ?? 'Erreur génération PDF');
      return null;
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadPDF = async (url: string, claimTitle: string) => {
    try {
      const fileName = `SnapClaim_${claimTitle.replace(/\s+/g, '_')}_${Date.now()}.html`;
      await pdfService.downloadPDF(url, fileName);
    } catch (e: any) {
      setError(e.message);
    }
  };

  return {
    isGenerating,
    pdfUrl,
    error,
    generatePDF,
    downloadPDF,
  };
};