/* ===================================================
   ALIMENTAFÁCIL
   SCRIPT.JS - PARTE 1
   Perfil + Meta Calórica
=================================================== */

const STORAGE_KEY = "alimentaFacilPerfil";

/* ================= UTIL ================= */

function $(id) {
    return document.getElementById(id);
}

/* ================= PERFIL ================= */

function salvarPerfil() {

    const perfil = {

        nome: $("nome") ? $("nome").value : "",

        idade: Number($("idade").value),

        sexo: $("sexo").value,

        peso: Number($("peso").value),

        altura: Number($("altura").value),

        objetivo: $("objetivo").value,

        atividade: $("atividade")
            ? Number($("atividade").value)
            : 1.55

    };

    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(perfil)
    );

    calcularMeta(perfil);

    alert("Perfil salvo com sucesso!");

}

function carregarPerfil() {

    const dados = localStorage.getItem(STORAGE_KEY);

    if (!dados) return;

    const perfil = JSON.parse(dados);

    if ($("nome")) $("nome").value = perfil.nome || "";

    if ($("idade")) $("idade").value = perfil.idade || "";

    if ($("sexo")) $("sexo").value = perfil.sexo || "";

    if ($("peso")) $("peso").value = perfil.peso || "";

    if ($("altura")) $("altura").value = perfil.altura || "";

    if ($("objetivo")) $("objetivo").value = perfil.objetivo || "manter";

    if ($("atividade"))
        $("atividade").value = perfil.atividade || 1.55;

    calcularMeta(perfil);

}

/* ================= MIFFLIN ST JEOR ================= */

function calcularMeta(perfil) {

    if (
        !perfil.idade ||
        !perfil.peso ||
        !perfil.altura
    ) {
        return;
    }

    let tmb;

    if (perfil.sexo === "masculino") {

        tmb =
            (10 * perfil.peso) +
            (6.25 * perfil.altura) -
            (5 * perfil.idade) +
            5;

    } else {

        tmb =
            (10 * perfil.peso) +
            (6.25 * perfil.altura) -
            (5 * perfil.idade) -
            161;

    }

    let meta = tmb * perfil.atividade;

    switch (perfil.objetivo) {

        case "emagrecer":
            meta -= 400;
            break;

        case "ganhar":
            meta += 350;
            break;

    }

    meta = Math.round(meta);

    localStorage.setItem(
        "metaCalorica",
        meta
    );

    atualizarDashboard(meta);

    atualizarResumoPerfil(meta, perfil);

}

/* ================= IMC ================= */

function calcularIMC(peso, altura) {

    altura = altura / 100;

    return peso / (altura * altura);

}

/* ================= RESUMO PERFIL ================= */

function atualizarResumoPerfil(meta, perfil) {

    if ($("metaPerfil")) {

        $("metaPerfil").textContent =
            meta + " kcal";

    }

    const imc = calcularIMC(
        perfil.peso,
        perfil.altura
    );

    if ($("imcPerfil")) {

        $("imcPerfil").textContent =
            imc.toFixed(1);

    }

    if ($("situacaoPerfil")) {

        let situacao = "";

        if (imc < 18.5)
            situacao = "Abaixo do peso";

        else if (imc < 25)
            situacao = "Peso ideal";

        else if (imc < 30)
            situacao = "Sobrepeso";

        else
            situacao = "Obesidade";

        $("situacaoPerfil").textContent =
            situacao;

    }

}

/* ================= DASHBOARD ================= */

function atualizarDashboard(meta) {

    if ($("metaCalorias")) {

        $("metaCalorias").textContent =
            meta + " kcal";

    }

    const consumidas =
        Number(
            localStorage.getItem("caloriasHoje")
        ) || 0;

    if ($("caloriasConsumidas")) {

        $("caloriasConsumidas").textContent =
            consumidas + " kcal";

    }

    const restantes =
        Math.max(meta - consumidas, 0);

    if ($("caloriasRestantes")) {

        $("caloriasRestantes").textContent =
            restantes + " kcal";

    }

    if ($("textoProgresso")) {

        $("textoProgresso").textContent =
            consumidas +
            " / " +
            meta +
            " kcal";

    }

    if ($("barraCalorias")) {

        let porcentagem =
            (consumidas / meta) * 100;

        if (porcentagem > 100)
            porcentagem = 100;

        $("barraCalorias").style.width =
            porcentagem + "%";

    }

    atualizarQualidade(consumidas, meta);

}

/* ================= QUALIDADE ================= */

function atualizarQualidade(consumidas, meta) {

    if (!$("qualidade"))
        return;

    const percentual =
        consumidas / meta;

    if (percentual < .80) {

        $("qualidade").textContent =
            "Abaixo";

    }

    else if (percentual <= 1) {

        $("qualidade").textContent =
            "Excelente";

    }

    else if (percentual <= 1.10) {

        $("qualidade").textContent =
            "Boa";

    }

    else {

        $("qualidade").textContent =
            "Excesso";

    }

}

/* ================= EVENTOS ================= */

document.addEventListener("DOMContentLoaded", () => {

    carregarPerfil();

    if ($("perfilUsuario")) {

        $("perfilUsuario")
            .addEventListener("submit", (e) => {

                e.preventDefault();

                salvarPerfil();

            });

    }

    if ($("formPerfil")) {

        $("formPerfil")
            .addEventListener("submit", (e) => {

                e.preventDefault();

                salvarPerfil();

            });

    }

});

/* ===================================================
   SCRIPT.JS - PARTE 2
   Refeições + Dashboard
===================================================*/

const REFEICOES_KEY = "alimentaFacilRefeicoes";

/* ================= REFEIÇÕES ================= */

function carregarRefeicoes() {
    return JSON.parse(localStorage.getItem(REFEICOES_KEY)) || [];
}

function salvarRefeicoes(lista) {
    localStorage.setItem(
        REFEICOES_KEY,
        JSON.stringify(lista)
    );
}

function adicionarRefeicao(e) {

    e.preventDefault();

    const tipo = $("tipoRefeicao").value;

    const alimento = $("alimento");
    const nome = alimento.options[alimento.selectedIndex].text;

    const calorias =
        Number(alimento.value);

    const quantidade =
        Number($("quantidade").value);

    const horario =
        $("horario").value;

    const observacao =
        $("observacao").value;

    const refeicao = {

        id: Date.now(),

        tipo,

        alimento: nome,

        calorias,

        quantidade,

        horario,

        observacao

    };

    const lista =
        carregarRefeicoes();

    lista.push(refeicao);

    salvarRefeicoes(lista);

    atualizarCaloriasHoje();

    atualizarTabela();

    atualizarResumo();

    e.target.reset();

}

function removerRefeicao(id) {

    let lista =
        carregarRefeicoes();

    lista =
        lista.filter(r => r.id !== id);

    salvarRefeicoes(lista);

    atualizarCaloriasHoje();

    atualizarTabela();

    atualizarResumo();

}

function atualizarCaloriasHoje() {

    const lista =
        carregarRefeicoes();

    let total = 0;

    lista.forEach(ref => {

        total +=
            ref.calorias *
            ref.quantidade;

    });

    localStorage.setItem(
        "caloriasHoje",
        total
    );

    atualizarDashboard(

        Number(
            localStorage.getItem(
                "metaCalorica"
            )
        ) || 2200

    );

}

function atualizarResumo() {

    if (!$("totalAlimentos"))
        return;

    const lista =
        carregarRefeicoes();

    const quantidade =
        lista.length;

    let calorias = 0;

    lista.forEach(r => {

        calorias +=
            r.calorias *
            r.quantidade;

    });

    $("totalAlimentos").textContent =
        quantidade;

    $("caloriasRefeicao").textContent =
        calorias + " kcal";

    let avaliacao = "Excelente";

    if (calorias > 900)
        avaliacao = "Muito calórica";

    else if (calorias > 600)
        avaliacao = "Boa";

    else if (calorias > 300)
        avaliacao = "Leve";

    $("avaliacao").textContent =
        avaliacao;

}

function atualizarTabela() {

    const tabela =
        $("tabelaRefeicoes");

    if (!tabela)
        return;

    const lista =
        carregarRefeicoes();

    tabela.innerHTML = "";

    if (lista.length === 0) {

        tabela.innerHTML = `

<tr>
<td colspan="6">
Nenhum alimento registrado.
</td>
</tr>

`;

        return;

    }

    lista.forEach(item => {

        tabela.innerHTML += `

<tr>

<td>${item.horario}</td>

<td>${item.tipo}</td>

<td>${item.alimento}</td>

<td>${item.quantidade}</td>

<td>${item.calorias * item.quantidade} kcal</td>

<td>

<button
onclick="removerRefeicao(${item.id})">

Excluir

</button>

</td>

</tr>

`;

    });

}

/* ================= DASHBOARD ================= */

function atualizarDashboardCompleto() {

    const meta =
        Number(
            localStorage.getItem(
                "metaCalorica"
            )
        ) || 2200;

    atualizarDashboard(meta);

}

function criarGraficoDashboard() {

    if (!$("graficoCalorias"))
        return;

    new Chart(

        $("graficoCalorias"),

        {

            type: "doughnut",

            data: {

                labels: [
                    "Consumidas",
                    "Restantes"
                ],

                datasets: [{

                    data: [

                        Number(
                            localStorage.getItem("caloriasHoje")
                        ) || 0,

                        Math.max(

                            (
                                Number(localStorage.getItem("metaCalorica")) || 2200

                            ) -

                            (
                                Number(localStorage.getItem("caloriasHoje")) || 0
                            ),

                            0

                        )

                    ]

                }]

            },

            options: {

                responsive: true,

                plugins: {

                    legend: {

                        position: "bottom"

                    }

                }

            }

        }

    );

}

/* ================= EVENTOS ================= */

document.addEventListener("DOMContentLoaded", () => {

    atualizarTabela();

    atualizarResumo();

    atualizarDashboardCompleto();

    criarGraficoDashboard();

    if ($("formRefeicao")) {

        $("formRefeicao")
            .addEventListener(
                "submit",
                adicionarRefeicao
            );

    }

});

/* ===================================================
   SCRIPT.JS - PARTE 3
   Histórico + Gráficos + Análise
===================================================*/

/* ================= HISTÓRICO ================= */

function atualizarHistorico() {

    const tabela = $("historicoTabela");

    if (!tabela) return;

    const lista = carregarRefeicoes();

    const meta =
        Number(localStorage.getItem("metaCalorica")) || 2200;

    tabela.innerHTML = "";

    if (lista.length === 0) {

        tabela.innerHTML = `
        <tr>
            <td colspan="5">
                Nenhuma refeição registrada.
            </td>
        </tr>
        `;

        return;
    }

    lista.forEach(ref => {

        const calorias =
            ref.calorias * ref.quantidade;

        const data = new Date(ref.id);

        const dia =
            data.toLocaleDateString("pt-BR");

        const status =

            calorias > meta
                ? "⚠ Acima"
                : "✅ Dentro";

        tabela.innerHTML += `

        <tr>

            <td>${dia}</td>

            <td>${ref.tipo}</td>

            <td>${calorias} kcal</td>

            <td>${meta} kcal</td>

            <td>${status}</td>

        </tr>

        `;

    });

}

/* ================= ESTATÍSTICAS ================= */

function atualizarEstatisticas() {

    const lista =
        carregarRefeicoes();

    if (lista.length === 0)
        return;

    let total = 0;

    lista.forEach(r => {

        total +=
            r.calorias *
            r.quantidade;

    });

    if ($("diasRegistrados")) {

        const dias =
            [...new Set(

                lista.map(r =>

                    new Date(r.id)
                        .toLocaleDateString("pt-BR")

                )

            )];

        $("diasRegistrados")
            .textContent =
            dias.length;

    }

    if ($("mediaCalorias")) {

        $("mediaCalorias")
            .textContent =

            Math.round(
                total / lista.length
            ) + " kcal";

    }

}

/* ================= FILTRO ================= */

function aplicarFiltro(e) {

    e.preventDefault();

    const inicio =
        $("inicio").value;

    const fim =
        $("fim").value;

    if (!inicio || !fim) {

        atualizarHistorico();

        return;

    }

    const tabela =
        $("historicoTabela");

    tabela.innerHTML = "";

    carregarRefeicoes()

        .filter(r => {

            const data =
                new Date(r.id);

            return data >= new Date(inicio)
                &&
                data <= new Date(fim + "T23:59");

        })

        .forEach(r => {

            tabela.innerHTML += `

        <tr>

        <td>${new Date(r.id)
                    .toLocaleDateString("pt-BR")
                }</td>

        <td>${r.tipo}</td>

        <td>${r.calorias * r.quantidade} kcal</td>

        <td>${localStorage.getItem("metaCalorica") || 2200
                } kcal</td>

        <td>✔</td>

        </tr>

        `;

        });

}

/* ================= GRÁFICO HISTÓRICO ================= */

function criarGraficoHistorico() {

    if (!$("graficoHistorico"))
        return;

    const lista =
        carregarRefeicoes();

    new Chart(

        $("graficoHistorico"),

        {

            type: "line",

            data: {

                labels:

                    lista.map(r =>

                        new Date(r.id)
                            .toLocaleDateString("pt-BR")

                    ),

                datasets: [{

                    label: "Calorias",

                    data:

                        lista.map(r =>

                            r.calorias *
                            r.quantidade

                        ),

                    tension: .3

                }]

            }

        }

    );

}

/* ================= GRÁFICO CATEGORIAS ================= */

function criarGraficoCategorias() {

    if (!$("graficoCategorias"))
        return;

    const lista =
        carregarRefeicoes();

    const categorias = {};

    lista.forEach(r => {

        categorias[r.tipo] =

            (categorias[r.tipo] || 0) + 1;

    });

    new Chart(

        $("graficoCategorias"),

        {

            type: "pie",

            data: {

                labels: Object.keys(categorias),

                datasets: [{

                    data: Object.values(categorias)

                }]

            }

        }

    );

}

/* ================= PONTUAÇÃO ================= */

function calcularPontuacao() {

    const meta =
        Number(localStorage.getItem("metaCalorica")) || 2200;

    const atual =
        Number(localStorage.getItem("caloriasHoje")) || 0;

    let pontos = 100;

    const diferenca =
        Math.abs(meta - atual);

    pontos -=
        Math.floor(diferenca / 20);

    if (pontos < 0)
        pontos = 0;

    if ($("pontuacao")) {

        $("pontuacao").textContent =
            pontos + " / 100";

    }

}

/* ===================================================
   SCRIPT.JS - PARTE 4
   Análise + Dicas + Gráficos + Inicialização
===================================================*/

/* ================= ANÁLISE ================= */

function gerarAnalise() {

    const meta =
        Number(localStorage.getItem("metaCalorica")) || 2200;

    const atual =
        Number(localStorage.getItem("caloriasHoje")) || 0;

    const lista =
        carregarRefeicoes();

    let texto = "";

    if (lista.length === 0) {

        texto =
            "Nenhuma refeição foi registrada hoje.";

    } else if (atual < meta * 0.8) {

        texto =
            "Você consumiu menos calorias que o recomendado. Inclua refeições equilibradas para atingir sua meta.";

    } else if (atual <= meta) {

        texto =
            "Parabéns! Seu consumo ficou dentro da meta diária.";

    } else {

        texto =
            "Você ultrapassou sua meta diária. Priorize alimentos leves nas próximas refeições.";

    }

    document.querySelectorAll(".card-dica p")
        .forEach(p => {

            p.textContent = texto;

        });

}

/* ================= RECOMENDAÇÕES ================= */

function gerarRecomendacoes() {

    const lista =
        carregarRefeicoes();

    let frutas = 0;
    let verduras = 0;
    let ultraprocessados = 0;

    lista.forEach(r => {

        const nome =
            r.alimento.toLowerCase();

        if (
            nome.includes("banana") ||
            nome.includes("maçã")
        ) {
            frutas++;
        }

        if (
            nome.includes("alface") ||
            nome.includes("tomate")
        ) {
            verduras++;
        }

        if (
            nome.includes("pizza") ||
            nome.includes("hambúrguer")
        ) {
            ultraprocessados++;
        }

    });

    if (frutas < 2) {

        console.log(
            "Consumir mais frutas."
        );

    }

    if (verduras < 2) {

        console.log(
            "Adicionar mais vegetais."
        );

    }

    if (ultraprocessados > 2) {

        console.log(
            "Reduzir ultraprocessados."
        );

    }

}

/* ================= NUTRIENTES ================= */

function criarGraficoNutrientes() {

    if (!$("graficoNutrientes"))
        return;

    const lista =
        carregarRefeicoes();

    let carbo = 0;
    let proteina = 0;
    let gordura = 0;

    lista.forEach(r => {

        const nome =
            r.alimento.toLowerCase();

        if (
            nome.includes("arroz") ||
            nome.includes("banana") ||
            nome.includes("maçã")
        ) {
            carbo++;
        }

        else if (
            nome.includes("frango") ||
            nome.includes("ovo")
        ) {
            proteina++;
        }

        else {

            gordura++;

        }

    });

    new Chart(

        $("graficoNutrientes"),

        {

            type: "doughnut",

            data: {

                labels: [
                    "Carboidratos",
                    "Proteínas",
                    "Outros"
                ],

                datasets: [{

                    data: [
                        carbo,
                        proteina,
                        gordura
                    ]

                }]

            },

            options: {

                responsive: true,

                plugins: {

                    legend: {
                        position: "bottom"
                    }

                }

            }

        }

    );

}

/* ================= EVOLUÇÃO ================= */

function criarGraficoPontuacao() {

    if (!$("graficoPontuacao"))
        return;

    const atual =
        Number(
            $("pontuacao")
                ?.textContent
                ?.split("/")[0]
        ) || 80;

    new Chart(

        $("graficoPontuacao"),

        {

            type: "bar",

            data: {

                labels: [
                    "Seg",
                    "Ter",
                    "Qua",
                    "Qui",
                    "Sex",
                    "Hoje"
                ],

                datasets: [{

                    label: "Pontuação",

                    data: [
                        72,
                        80,
                        78,
                        85,
                        88,
                        atual
                    ]

                }]

            },

            options: {

                responsive: true,

                scales: {

                    y: {
                        beginAtZero: true,
                        max: 100
                    }

                }

            }

        }

    );

}

/* ================= INICIALIZAÇÃO ================= */

document.addEventListener("DOMContentLoaded", () => {

    atualizarHistorico();

    atualizarEstatisticas();

    calcularPontuacao();

    gerarAnalise();

    gerarRecomendacoes();

    criarGraficoHistorico();

    criarGraficoCategorias();

    criarGraficoNutrientes();

    criarGraficoPontuacao();

    if ($("formFiltro")) {

        $("formFiltro")
            .addEventListener(
                "submit",
                aplicarFiltro
            );

    }

});

/* ================= EXPORTAÇÃO ================= */

window.salvarPerfil = salvarPerfil;
window.removerRefeicao = removerRefeicao;
window.atualizarDashboard = atualizarDashboard;
window.carregarPerfil = carregarPerfil;

const alimentos = {

    "arroz branco":130,

    "feijão":76,

    "banana":89,

    "maçã":52,

    "frango grelhado":165,

    "hambúrguer":250,

    "pizza":280,

    "ovo":155,

    "tomate":18,

    "alface":15,

    "batata":86,

    "batata frita":312,

    "macarrão":158

};

function calcularCalorias(){

    const nome =
        $("alimento").value
        .toLowerCase()
        .trim();

    const gramas =
        Number($("gramas").value);

    if(!(nome in alimentos)){

        alert("Alimento não encontrado.");

        return;

    }

    const kcal100 = alimentos[nome];

    const calorias =
        (kcal100 * gramas) / 100;

    $("caloriasRefeicao").textContent =
        calorias.toFixed(1) + " kcal";

    return calorias;

}

