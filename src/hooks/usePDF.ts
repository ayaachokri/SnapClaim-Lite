import { useState } from 'react';
import { pdfService } from '../services/pdf.service';
import { useAuthStore } from '../store/authStore';
import { showToast } from '../components/ui/Toast';

export const usePDF = () => {
  const { user }                          = useAuthStore();
  const [isGenerating, setIsGenerating]   = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [pdfUrl,        setPdfUrl]        = useState<string | null>(null);
  const [error,         setError]         = useState<string | null>(null);

  const generatePDF = async (claimId: string): Promise<string | null> => {
    if (!user) return null;
    setIsGenerating(true);
    setError(null);
    try {
      const url = await pdfService.generatePDF(claimId, user.id);
      setPdfUrl(url);
      showToast.success('PDF généré ✅', 'Votre constat est prêt');
      return url;
    } catch (e: any) {
      const msg = e.message ?? 'Erreur génération PDF';
      setError(msg);
      showToast.error('Erreur PDF', msg);
      return null;
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadPDF = async (url: string, claimTitle: string) => {
    setIsDownloading(true);
    try {
      await pdfService.downloadPDF(url, claimTitle);
      showToast.success('PDF téléchargé ✅', 'Fichier sauvegardé dans Téléchargements');
    } catch (e: any) {
      const msg = e.message ?? 'Erreur téléchargement';
      setError(msg);
      showToast.error('Erreur', msg);
    } finally {
      setIsDownloading(false);
    }
  };

  const openPDF = async (url: string) => {
    try {
      await pdfService.openPDF(url);
    } catch (e: any) {
      showToast.error('Erreur', 'Impossible d\'ouvrir le PDF');
    }
  };

  return {
    isGenerating,
    isDownloading,
    pdfUrl,
    error,
    generatePDF,
    downloadPDF,
    openPDF,
  };
};