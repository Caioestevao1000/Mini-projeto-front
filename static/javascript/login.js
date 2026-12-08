const form = document.getElementById("form-login");
const erroLogin = document.getElementById("erro-login");

// Login: POST /api/sessao com {username, senha}
form.addEventListener("submit", async (evento) => {
  evento.preventDefault(); // não recarrega a página

  const username = document.getElementById("username").value.trim();
  const senha = document.getElementById("senha").value;

  // Validação no front (o back-end valida de novo)
  if (!username || !senha) {
    erroLogin.textContent = "Preencha o usuário e a senha";
    return;
  }

  const resposta = await fetchCsrf("/api/sessao", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, senha }),
  });

  if (resposta.ok) {
    window.location.href = "/"; // logado: volta para a página inicial
  } else {
    const dados = await resposta.json();
    erroLogin.textContent = dados.erro; // ex.: "Usuário ou senha inválidos"
  }
});
