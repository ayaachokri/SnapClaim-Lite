import { supabase } from '../lib/supabase';

export const pdfService = {

  async generatePDF(
    claimId: string,
    userId:  string
  ): Promise<string> {
    const { data, error } = await supabase.functions.invoke('generate-pdf', {
      body: { claimId, userId },
    });

    if (error) throw error;
    if (data.error) throw new Error(data.error);

    return data.url;
  },

  async downloadPDF(url: string, fileName: string): Promise<string> {
    try {
      const RNBlobUtil = require('react-native-blob-util').default;

      const { dirs } = RNBlobUtil.fs;
      const path     = `${dirs.DownloadDir}/${fileName}`;

      const res = await RNBlobUtil.config({
        path,
        addAndroidDownloads: {
          useDownloadManager: true,
          notification:       true,
          title:              fileName,
          description:        'Constat SnapClaim Lite',
          mime:               'text/html',
        },
      }).fetch('GET', url);

      return res.path();
    } catch (e: any) {
      throw new Error(`Erreur téléchargement: ${e.message}`);
    }
  },
};