function abrirLogin() {
    document.getElementById('modalLogin').style.display = 'flex';
}

function fecharLogin() {
    document.getElementById('modalLogin').style.display = 'none';
}

function verificarSenha() {
    const senha = document.getElementById('senhaInput').value;
    
    // Senha padrão (pode mudar se quiser)
    if (senha.toUpperCase() === "ERAVARE") {
        window.location.href = "galeria.html";
    } else {
        alert("Senha incorreta! Verifique com os conselheiros.");
    }
}