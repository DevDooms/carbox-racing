// Dados institucionais da loja (site atual, 28/11/2026).
(function (Carbox) {
  'use strict';

  const SITE = {
    name: 'Carbox Racing',
    logo: 'https://images.tcdn.com.br/files/442878/themes/31/img/settings/carbox_logo_ita1_loja.png',
    phone: '(11) 4661-7176',
    whatsapp: '5511947005123',
    whatsappLabel: '(11) 94700-5123',
    email: 'atendimento@carboxracing.com.br',
    hours: 'Seg a qui 8h–18h · Sex 8h–17h',
    address: 'Rua Pedro Christie, 95 · Centro · Embu-Guaçu/SP · 06900-155',
    social: {
      instagram: 'https://instagram.com/carboxracing',
      facebook: 'https://facebook.com/CarboxRacingOficial',
      youtube: 'https://www.youtube.com/channel/UC2nEXhdCtDWrrmCuZ5aJYJA',
    },
    paymentBadges: ['PIX', 'VISA', 'MASTER', 'ELO', 'AMEX', 'HIPERCARD', 'BOLETO'],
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
