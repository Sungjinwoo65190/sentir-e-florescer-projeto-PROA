// ===============================
// Sentir e Florescer - Login e Cadastro
// Armazenamento: localStorage (apenas para protótipo/estudo)
// ===============================

const CHAVE_USUARIOS = "sf_usuarios";
const CHAVE_SESSAO = "sf_usuario_logado";
const PAGINA_DESTINO = "calendario.html";

// ---------- Utilidades ----------

function lerUsuarios() {
    try {
        return JSON.parse(localStorage.getItem(CHAVE_USUARIOS)) || [];
    } catch {
        return [];
    }
}

function salvarUsuarios(usuarios) {
    localStorage.setItem(CHAVE_USUARIOS, JSON.stringify(usuarios));
}

function normalizarEmail(email) {
    return email.trim().toLowerCase();
}

// Gera o hash SHA-256 da senha (não guardamos a senha em texto puro).
// Obs.: crypto.subtle só funciona em https ou localhost.
async function hashSenha(senha) {
    if (!window.crypto || !crypto.subtle) return senha;
    const dados = new TextEncoder().encode(senha);
    const buffer = await crypto.subtle.digest("SHA-256", dados);
    return Array.from(new Uint8Array(buffer))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
}

// Mostra uma mensagem de erro logo acima do botão de envio.
// Estilize a classe .mensagem-erro no seu CSS.
function mostrarErro(form, texto) {
    let msg = form.querySelector(".mensagem-erro");
    if (!msg) {
        msg = document.createElement("p");
        msg.className = "mensagem-erro";
        msg.setAttribute("role", "alert");
        msg.style.color = "#c0392b";
        msg.style.fontSize = "0.9rem";
        msg.style.margin = "0.5rem 0";
        form.querySelector("button[type='submit']").before(msg);
    }
    msg.textContent = texto;
}

function limparErro(form) {
    const msg = form.querySelector(".mensagem-erro");
    if (msg) msg.textContent = "";
}

function dataValida(dia, mes, ano) {
    if (!/^\d{1,2}$/.test(dia) || !/^\d{1,2}$/.test(mes) || !/^\d{4}$/.test(ano)) {
        return false;
    }
    const d = Number(dia);
    const m = Number(mes);
    const a = Number(ano);
    const data = new Date(a, m - 1, d);
    const existe =
        data.getFullYear() === a && data.getMonth() === m - 1 && data.getDate() === d;
    return existe && a >= 1900 && data <= new Date();
}

// ---------- Cadastro ----------

const formCadastro = document.getElementById("nome-completo")?.closest("form");

if (formCadastro) {
    // Só aceita números nos campos de data
    ["dia-nasc", "mes-nasc", "ano-nasc"].forEach((id) => {
        document.getElementById(id).addEventListener("input", (e) => {
            e.target.value = e.target.value.replace(/\D/g, "");
        });
    });

    formCadastro.addEventListener("submit", async (e) => {
        e.preventDefault();
        limparErro(formCadastro);

        const nome = document.getElementById("nome-completo").value.trim();
        const dia = document.getElementById("dia-nasc").value.trim();
        const mes = document.getElementById("mes-nasc").value.trim();
        const ano = document.getElementById("ano-nasc").value.trim();
        const email = normalizarEmail(document.getElementById("email-cadastro").value);
        const senha = document.getElementById("senha-cadastro").value;

        if (nome.length < 3) {
            return mostrarErro(formCadastro, "Digite seu nome completo.");
        }
        if (!dataValida(dia, mes, ano)) {
            return mostrarErro(formCadastro, "Data de nascimento inválida.");
        }
        if (senha.length < 6) {
            return mostrarErro(formCadastro, "A senha deve ter pelo menos 6 caracteres.");
        }

        const usuarios = lerUsuarios();
        if (usuarios.some((u) => u.email === email)) {
            return mostrarErro(formCadastro, "Este e-mail já está cadastrado.");
        }

        const novoUsuario = {
            nome,
            nascimento: `${ano}-${mes.padStart(2, "0")}-${dia.padStart(2, "0")}`,
            email,
            senha: await hashSenha(senha),
        };

        usuarios.push(novoUsuario);
        salvarUsuarios(usuarios);

        // Já deixa o usuário logado depois de cadastrar
        localStorage.setItem(CHAVE_SESSAO, JSON.stringify({ nome, email }));
        window.location.href = PAGINA_DESTINO;
    });
}

// ---------- Login ----------

const formLogin = document.getElementById("email-login")?.closest("form");

if (formLogin) {
    formLogin.addEventListener("submit", async (e) => {
        e.preventDefault();
        limparErro(formLogin);

        const email = normalizarEmail(document.getElementById("email-login").value);
        const senha = document.getElementById("senha-login").value;

        const usuario = lerUsuarios().find((u) => u.email === email);
        const senhaHash = await hashSenha(senha);

        if (!usuario || usuario.senha !== senhaHash) {
            return mostrarErro(formLogin, "E-mail ou senha incorretos.");
        }

        localStorage.setItem(
            CHAVE_SESSAO,
            JSON.stringify({ nome: usuario.nome, email: usuario.email })
        );
        window.location.href = PAGINA_DESTINO;
    });
}

// ---------- Funções para usar em outras páginas (ex.: calendario.html) ----------

// Retorna o usuário logado ou null
function usuarioLogado() {
    try {
        return JSON.parse(localStorage.getItem(CHAVE_SESSAO));
    } catch {
        return null;
    }
}

// Chame no topo das páginas que exigem login
function exigirLogin() {
    if (!usuarioLogado()) window.location.href = "login.html";
}

// Chame no botão "Sair"
function sair() {
    localStorage.removeItem(CHAVE_SESSAO);
    window.location.href = "login.html";
}

// Capturar elemento
// Pega os elementos do calendário
const nomeMes = document.querySelector('#nome-mes');
const diasCalendario = document.querySelector('#dias-calendario');
// Pega os botões de navegação
const mesAnterior = document.querySelector('#mes-anterior');
const mesProximo = document.querySelector('#mes-proximo');
// Pega os elementos do modal
const modalSentimento = document.querySelector('.modal-sentimento');
const fecharModal = document.querySelector('#fechar-modal');
const dataSelecionada = document.querySelector('#data-selecionada');
// Pega o formulário e seus campos
const formSentimento = document.querySelector('#form-sentimento');
const horario = document.querySelector('#horario');
const sentimento = document.querySelector('#sentimento');
// Pega a div que exibe os registros
const listaRegistros = document.querySelector('#lista-registros');

// Verifica se os elementos existem na página atual
if (
    nomeMes &&
    diasCalendario &&
    mesAnterior &&
    mesProximo &&
    modalSentimento &&
    fecharModal &&
    dataSelecionada &&
    formSentimento &&
    horario &&
    sentimento &&
    listaRegistros
) {
    // Pega a data atual
    const dataAtual = new Date();
    // Pega o mês e o ano atual
    let mes = dataAtual.getMonth();
    let ano = dataAtual.getFullYear();
    // Guarda a data clicada pelo usuário
    let diaSelecionado = '';
    // Nomes dos meses do ano
    const meses = [
        'Janeiro',
        'Fevereiro',
        'Março',
        'Abril',
        'Maio',
        'Junho',
        'Julho',
        'Agosto',
        'Setembro',
        'Outubro',
        'Novembro',
        'Dezembro'
    ];
    // Recupera os registros já salvos
    const registros = JSON.parse(
        localStorage.getItem('registros')
    ) || [];

    function criarCalendario() {
        // Limpa os dias do calendário anterior
        diasCalendario.innerHTML = '';
        // Exibe o mês e o ano no título
        nomeMes.textContent = meses[mes] + ' de ' + ano;
        // Identifica em qual dia da semana começa o mês
        const primeiroDia = new Date(ano, mes, 1).getDay();
        // Identifica quantos dias possui o mês atual
        const totalDias = new Date(ano, mes + 1, 0).getDate();
        // Identifica quantos dias possui o mês anterior
        const totalDiasMesAnterior = new Date(ano, mes, 0).getDate();
        for (let i = 0; i < primeiroDia; i++) {
            const outroMes = document.createElement('div');
            outroMes.classList.add('outro-mes');
            outroMes.textContent =
                totalDiasMesAnterior - primeiroDia + i + 1;
            diasCalendario.appendChild(outroMes);
        }
        for (let dia = 1; dia <= totalDias; dia++) {
            // Cria um botão para representar o dia
            const botaoDia = document.createElement('button');
            botaoDia.type = 'button';
            botaoDia.classList.add('dia');
            botaoDia.textContent = dia;
            // Monta a data completa
            const dataCompleta =
                dia + '/' + (mes + 1) + '/' + ano;
            // Verifica se o dia é a data de hoje
            if (
                dia === dataAtual.getDate() &&
                mes === dataAtual.getMonth() &&
                ano === dataAtual.getFullYear()
            ) {
                botaoDia.classList.add('hoje');
            }
            // Verifica se existem registros neste dia
            const possuiRegistro = registros.some(function(registro) {
                return registro.data === dataCompleta;
            });
            // Destaca o dia que possui registros
            if (possuiRegistro) {
                botaoDia.classList.add('dia-registrado');
            }
            // Adiciona o evento de clique ao dia
            botaoDia.addEventListener('click', function() {
                // Guarda a data clicada
                diaSelecionado = dataCompleta;
                // Exibe a data dentro do modal
                dataSelecionada.textContent = diaSelecionado;
                // Limpa os campos do formulário
                formSentimento.reset();
                // Exibe os registros daquele dia
                exibirRegistros();
                // Abre o modal utilizando a classe do CSS
                modalSentimento.classList.add('aberto');
            });
            // Adiciona o dia ao calendário
            diasCalendario.appendChild(botaoDia);
        }
        // Calcula quantas células foram criadas
        const totalCelulas = primeiroDia + totalDias;
        // Calcula quantos dias faltam para completar a semana
        const diasRestantes = (7 - (totalCelulas % 7)) % 7;
        // Cria os dias do próximo mês
        for (let dia = 1; dia <= diasRestantes; dia++) {
            const outroMes = document.createElement('div');
            outroMes.classList.add('outro-mes');
            outroMes.textContent = dia;
            diasCalendario.appendChild(outroMes);
        }
    }

    mesAnterior.addEventListener('click', function() {
        mes--;
        // Se passar de janeiro, volta para dezembro
        if (mes < 0) {
            mes = 11;
            ano--;
        }
        criarCalendario();
    });

    mesProximo.addEventListener('click', function() {
        mes++;
        // Se passar de dezembro, vai para janeiro
        if (mes > 11) {
            mes = 0;
            ano++;
        }
        criarCalendario();
    });

    fecharModal.addEventListener('click', function() {
        modalSentimento.classList.remove('aberto');
    });
    // Fecha o modal ao clicar fora dele
    modalSentimento.addEventListener('click', function(evento) {
        if (evento.target === modalSentimento) {
            modalSentimento.classList.remove('aberto');
        }
    });

    formSentimento.addEventListener('submit', function(evento) {
        // Impede a página de recarregar
        evento.preventDefault();
        // Impede o cadastro de sentimentos vazios
        if (sentimento.value.trim() === '') {
            alert('Informe o que está sentindo!');
            return;
        }
        // Cria um objeto com os dados preenchidos
        const novoRegistro = {
            data: diaSelecionado,
            horario: horario.value,
            sentimento: sentimento.value.trim()
        };
        // Adiciona o novo registro ao array
        registros.push(novoRegistro);
        // Salva todos os registros no localStorage
        localStorage.setItem(
            'registros',
            JSON.stringify(registros)
        );
        // Limpa os campos do formulário
        formSentimento.reset();
        // Atualiza os registros exibidos no modal
        exibirRegistros();
        // Atualiza as cores dos dias do calendário
        criarCalendario();
        alert('Registro salvo com sucesso!');
    });
    function exibirRegistros() {
        // Limpa os registros exibidos anteriormente
        listaRegistros.innerHTML = '';
        // Percorre todos os registros cadastrados
        registros.forEach(function(registro) {
            // Verifica se o registro pertence ao dia clicado
            if (registro.data === diaSelecionado) {
                // Cria uma div para exibir o registro
                const divRegistro = document.createElement('div');
                divRegistro.classList.add('registro');
                // Exibe o horário e o sentimento
                divRegistro.textContent =
                    registro.horario + ' - ' + registro.sentimento;
                // Adiciona o registro à lista
                listaRegistros.appendChild(divRegistro);
            }
        });
        // Verifica se nenhum registro foi exibido
        if (listaRegistros.children.length === 0) {
            listaRegistros.textContent =
                'Nenhum registro neste dia.';
        }
    }
    // Inicia o calendário
    criarCalendario();
}


const botaoVideoEspecialista = document.querySelector('.foto-especialista');
const modalVideoEspecialista = document.querySelector('#modal-video-especialista');

if (botaoVideoEspecialista && modalVideoEspecialista) {
    const videoEspecialista = modalVideoEspecialista.querySelector('video');
    const botaoFecharVideo = modalVideoEspecialista.querySelector('.fechar-video-especialista');
    let elementoComFocoAnterior;

    function fecharVideoEspecialista() {
        modalVideoEspecialista.hidden = true;
        videoEspecialista.pause();
        videoEspecialista.currentTime = 0;
        document.body.style.overflow = '';
        if (elementoComFocoAnterior) elementoComFocoAnterior.focus();
    }

    botaoVideoEspecialista.addEventListener('click', () => {
        elementoComFocoAnterior = document.activeElement;
        modalVideoEspecialista.hidden = false;
        document.body.style.overflow = 'hidden';
        botaoFecharVideo.focus();
        videoEspecialista.play().catch((erro) => {
            console.error('Não foi possível iniciar o vídeo da especialista.', erro);
        });
    });

    botaoFecharVideo.addEventListener('click', fecharVideoEspecialista);

    modalVideoEspecialista.addEventListener('click', (evento) => {
        if (evento.target === modalVideoEspecialista) fecharVideoEspecialista();
    });

    document.addEventListener('keydown', (evento) => {
        if (evento.key === 'Escape' && !modalVideoEspecialista.hidden) {
            fecharVideoEspecialista();
        }
    });
}
