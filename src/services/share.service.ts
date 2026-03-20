import { Share, Linking } from 'react-native';
import { supabase } from '../lib/supabase';

export const shareService = {

  async shareViaSystem(url: string, title: string): Promise<void> {
    await Share.share({
      title,
      message: `Mon constat SnapClaim Lite : ${title}\n\nVoir le document : ${url}`,
      url,
    });
  },

  async shareViaWhatsApp(url: string, title: string): Promise<void> {
    const message     = encodeURIComponent(`Mon constat SnapClaim Lite : *${title}*\n\nVoir le document : ${url}`);
    const whatsappUrl = `whatsapp://send?text=${message}`;
    const canOpen     = await Linking.canOpenURL(whatsappUrl);
    if (canOpen) {
      await Linking.openURL(whatsappUrl);
    } else {
      throw new Error('WhatsApp n\'est pas installe');
    }
  },

  async shareViaTelegram(url: string, title: string): Promise<void> {
    const message     = encodeURIComponent(`${title} : ${url}`);
    const telegramUrl = `tg://msg?text=${message}`;
    const canOpen     = await Linking.canOpenURL(telegramUrl);
    if (canOpen) {
      await Linking.openURL(telegramUrl);
    } else {
      throw new Error('Telegram n\'est pas installe');
    }
  },

  async shareViaEmail(url: string, title: string, recipientEmail?: string): Promise<void> {
    const subject = encodeURIComponent(`Constat SnapClaim : ${title}`);
    const body    = encodeURIComponent(`Bonjour,\n\nVeuillez trouver ci-joint mon constat SnapClaim Lite.\n\nTitre : ${title}\nDocument : ${url}\n\nCordialement`);
    const mailto  = `mailto:${recipientEmail ?? ''}?subject=${subject}&body=${body}`;
    await Linking.openURL(mailto);
  },

  async generateShareToken(claimId: string): Promise<string> {
    const token = Math.random().toString(36).slice(2) + Date.now().toString(36);
    const { error } = await supabase
      .from('claims')
      .update({ share_token: token })
      .eq('id', claimId);
    if (error) throw error;
    return token;
  },

  getShareLink(shareToken: string): string {
    return `https://snapclaim.app/view/${shareToken}`;
  },
};