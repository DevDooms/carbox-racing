// Dados institucionais da loja (site atual, 28/11/2026).
(function (Carbox) {
  'use strict';

  const SITE = {
    name: 'Carbox Racing',
    logo: 'https://images.tcdn.com.br/files/442878/themes/31/img/settings/carbox_logo_ita1_loja.png',
    phone: '(11) 4661-7176',
    phone2: '(11) 4661-3542',
    whatsapp: '5511947005123',
    whatsappLabel: '(11) 94700-5123',
    email: 'atendimento@carboxracing.com.br',
    hours: 'Seg a qui 8h–18h · Sex 8h–17h',
    address: 'Rua Pedro Christie, 95 · Centro · Embu-Guaçu/SP · 06900-155',
    // Redes sociais (as mesmas do site atual). Pinterest e LinkedIn do site atual apontam
    // para páginas padrão da Tray, não para perfis da Carbox, por isso ficaram de fora.
    social: [
      { key: 'instagram', label: 'Instagram', url: 'https://www.instagram.com/carboxracing/' },
      { key: 'facebook', label: 'Facebook', url: 'https://www.facebook.com/CarboxRacingOficial' },
      { key: 'youtube', label: 'YouTube', url: 'https://www.youtube.com/channel/UC2nEXhdCtDWrrmCuZ5aJYJA' },
      { key: 'x', label: 'X (Twitter)', url: 'https://twitter.com/CarboxR' },
    ],
    // Ícones em assets/img/pagamento (Shopify payment_icons, licença MIT)
    payments: [
      { name: 'PIX', icon: 'pix.svg' },
      { name: 'Visa', icon: 'visa.svg' },
      { name: 'Mastercard', icon: 'mastercard.svg' },
      { name: 'Elo', icon: 'elo.svg' },
      { name: 'American Express', icon: 'amex.svg' },
      { name: 'Hipercard', icon: 'hipercard.svg' },
      { name: 'Boleto', icon: 'boleto.svg' },
    ],
  };

  const DEFAULT_WA_TEXT = 'Olá! Vim pelo site e preciso de ajuda para escolher um escapamento.';

  Carbox.site = {
    SITE,
    /** Link do WhatsApp da loja com mensagem pré-preenchida. */
    whatsappLink: (text = DEFAULT_WA_TEXT) => `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`,
    /** Link do WhatsApp para falar com um cliente (painel). */
    customerWhatsappLink: (phoneDigits, text) => `https://wa.me/55${phoneDigits}?text=${encodeURIComponent(text)}`,
  };
})(window.Carbox);
