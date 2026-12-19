// Roda antes de desenhar a página: aplica o tema salvo (escuro é o padrão)
try { if (localStorage.getItem("tema") === "claro") document.documentElement.dataset.tema = "claro"; } catch (e) { /* sem memória: fica o escuro */ }
