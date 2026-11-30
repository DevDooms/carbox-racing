// Protótipo: qualquer e-mail e senha entram (não envia nada). A autenticação real vem com a integração.
document.querySelector('[data-login]').addEventListener('submit', (e) => {
  e.preventDefault();
  location.href = 'index.html';
});
