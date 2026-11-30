// Frete SIMULADO por região (só para o protótipo; na loja real o frete vem da Tray)
// e preenchimento de endereço pelo CEP (ViaCEP, serviço público e gratuito).
(function (Carbox) {
  'use strict';
  const { onlyDigits } = Carbox.utils;

  // Faixas pelo 1º dígito do CEP: 0-1 SP · 2-3 RJ/ES/MG e 8-9 Sul · 7 Centro-Oeste · demais N/NE
  const ZONES = [
    { base: 2290, perKg: 290, days: 3 },
    { base: 3490, perKg: 490, days: 6 },
    { base: 4590, perKg: 690, days: 8 },
    { base: 5890, perKg: 890, days: 11 },
  ];

  function zoneFor(cep) {
    const d = Number(cep[0]);
    if (d <= 1) return ZONES[0];
    if (d <= 3 || d >= 8) return ZONES[1];
    if (d === 7) return ZONES[2];
    return ZONES[3];
  }

  /** items: [{ weightGrams, qty }] → opções de frete em centavos. */
  function simulateShipping(cepInput, items) {
    const cep = onlyDigits(cepInput);
    if (cep.length !== 8) throw new Error('CEP inválido');
    const kg = items.reduce((sum, i) => sum + (i.weightGrams * i.qty) / 1000, 0);
    const zone = zoneFor(cep);
    const pac = zone.base + Math.ceil(kg) * zone.perKg;
    return [
      { id: 'pac', name: 'PAC', company: 'Correios', price: pac, days: zone.days },
      { id: 'jadlog', name: '.Package', company: 'Jadlog', price: Math.round(pac * 1.08), days: Math.max(2, zone.days - 1) },
      { id: 'sedex', name: 'SEDEX', company: 'Correios', price: Math.round(pac * 1.75), days: Math.max(1, Math.ceil(zone.days / 2.5)) },
    ];
  }

  /** Versão assíncrona (imita uma chamada de API). */
  async function quoteShipping(cep, items) {
    await new Promise((r) => setTimeout(r, 350));
    return simulateShipping(cep, items);
  }

  async function lookupCep(cep) {
    const res = await fetch(`https://viacep.com.br/ws/${onlyDigits(cep)}/json/`);
    if (!res.ok) return null;
    const data = await res.json();
    if (data.erro) return null;
    return { street: data.logradouro || '', district: data.bairro || '', city: data.localidade || '', state: data.uf || '' };
  }

  Carbox.shipping = { quoteShipping, lookupCep };
})(window.Carbox);
