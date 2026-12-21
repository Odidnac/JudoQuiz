const supabaseUrl =
    "https://bhexdosxftbtnjaojhao.supabase.co";

const supabaseKey =
    "sb_publishable_B2nJLKeDmudQQhDBX5ntyg_CbPhZ6no";

const supabaseClient =
    window.supabase.createClient(
        supabaseUrl,
        supabaseKey
    );

let shidos = 0;
let ippons = 0;
let wazaris = 0;
let yukos = 0;
let answeredCorrectly = [];
let questions = [];
let questionTimerInterval = null;
let gameTimerInterval = null;

let gameRunning = false;

let currentAnswerIndex = 0;
let remainingAnswers = [];

let orderedChoiceSelections = [];
let nextOrderNumber = 1;

//Funções de validação de user
window.onload = async function ()
{
    //const accessGranted = await validateAccess();

    //if(!accessGranted)
    //{
    //    window.location.href = "index.html";
    //}

    gameRunning = false;
    updateButtons();
    
    showWelcomeScreen();
}

function showWelcomeScreen()
{
    document
        .getElementById("gameContent")
        .innerHTML =
        `
        <div class="card bg-base-100 shadow-xl">

            <div class="card-body">

                <h2 class="card-title text-2xl">

                    Bem-vindo

                </h2>

                <p>

                    Testa os teus conhecimentos sobre Judo.

                </p>

                <h3 class="font-bold mt-2">

                    Regras

                </h3>

                <ul class="list-disc ml-6 space-y-2">

                    <li>
                        Tens 3 Shidos.
                    </li>

                    <li>
                        Ao 3º Shido recebes Hansoku-Make.
                    </li>

                    <li>
                        Perguntas simples:
                        20 segundos.
                    </li>

                    <li>
                        Perguntas múltiplas:
                        tempo adaptado ao número de respostas.
                    </li>

                    <li>
                        🏆 Ippon = 100 pontos
                    </li>

                    <li>
                        🥈 Wazari = 10 pontos
                    </li>

                    <li>
                        🥉 Yuko = 1 ponto
                    </li>

                    <li>
                        0 Shidos = Ouro Olímpico (+2200)
                    </li>

                    <li>
                        1 Shido = Ouro Mundial (+2000)
                    </li>

                    <li>
                        2 Shidos = Grand Slam (+1000)
                    </li>

                </ul>

                <div class="mt-4">

                    <label class="font-bold">

                        Nome do Jogador

                    </label>

                    <input
                        id="txtPlayerName"
                        class="input input-bordered w-full"
                        maxlength="30"
                        value="${
                            localStorage.getItem('currentPlayerName')
                            || ''
                        }">

                </div>

                <button
                    class="btn btn-primary btn-lg w-full mt-5"
                    onclick="startQuiz()">

                    Iniciar Jogo

                </button>

            </div>

        </div>
        `;
}

async function validateAccess()
{
    const playerName =
        localStorage.getItem(
            "playerName"
        );

    const playerCode =
        localStorage.getItem(
            "playerCode"
        );

    if ( !playerName || !playerCode )
    {
        window.location = "index.html";
        return false;
    }

    return true;
}

function logout()
{
    localStorage.removeItem("playerName");
    localStorage.removeItem("playerCode");

    window.location = "index.html";
}
//END Funções de validação de user e inicio de jogo

//Funções de inicio ou reinicio de Jogo
function restartGame()
{
    document
        .getElementById(
            "victoryModal"
        )
        ?.close();
    
    clearInterval(
        gameTimerInterval
    );

    clearInterval(
        questionTimerInterval
    );

    currentQuestion = null;
    answeredCorrectly = [];

    ippons = 0;
    wazaris = 0;
    yukos = 0;
    shidos = 0;

    updateScoreBoard();
    updateShidos();
    gameRunning = false;
    updateButtons();
    showWelcomeScreen();
}

function confirmEndGame()
{
    if(!gameRunning)
    {
        return;
    }
    
    showConfirmDialog(
        "Terminar Jogo",
        "Pretende terminar o jogo e calcular a pontuação atual?",
        endGame
    );
}

function endGame()
{
    showFinalScreen(
        "quit"
    );
}

function showConfirmDialog(
    title,
    text,
    callback
)
{
    if(confirm(text))
    {
        callback();
    }
}

async function startQuiz()
{
    const playerName =
    document
        .getElementById(
            "txtPlayerName"
        )
        .value
        .trim();

    if(playerName === "")
    {
        alert(
            "Introduza o nome do jogador."
        );
    
        return;
    }
    
    localStorage.setItem(
        "currentPlayerName",
        playerName
    );
        
    document
        .getElementById("gameContent")
        .innerHTML =
        `
        <div class="card bg-base-100 shadow-xl">
            <div class="card-body">
                <div
                    class="
                    flex
                    justify-between
                    items-center
                    flex-wrap
                    gap-2">
                
                    <div
                        class="font-bold text-lg"
                        id="playerName">
                
                        ${localStorage.getItem("currentPlayerName")}
                
                    </div>
                
                    <div
                        id="timersBar"
                        class="text-sm font-semibold">
                
                        ⏱️ 00:00 | 🕒 00s
                
                    </div>
                
                </div>

                <div
                    class="flex flex-wrap justify-center gap-2">
                
                    <span class="badge badge-success badge-lg">
                        🥇
                        <span id="ippons">
                            0
                        </span>
                    </span>
                
                    <span
                        class="badge badge-neutral badge-lg">
                        🥈
                        <span id="wazaris">
                            0
                        </span>
                    </span>
                
                    <span
                        class="badge badge-info badge-lg">
                        🥉
                        <span id="yukos">
                            0
                        </span>
                    </span>
                
                    <span
                        id="shidos"
                        class="badge badge-error badge-lg">
                    </span>
                
                </div>

                <div class="divider my-1"></div>

                <div class="
                            flex
                            flex-col
                            md:flex-row
                            md:justify-between
                            gap-2">

                <div
                    class="flex flex-wrap justify-center gap-2">
                
                    <span
                        id="questionCategory"
                        class="badge badge-primary badge-lg">
                    </span>
                
                    <span
                        id="questionLevel"
                        class="badge badge-secondary badge-lg">
                    </span>
                
                </div>
            </div>
            
                <h2
                    id="question"
                    class="text-xl md:text-2xl font-bold">
                </h2>
                <div
                    id="questionImage"
                    class="mx-auto
                           rounded-lg
                           shadow-lg
                           w-full
                           max-w-md
                           max-h-80
                           object-contain">
                </div>
                <div
                    id="questionArea"
                    class="mt-5">
                </div>
            </div>
        </div>
        `;

    await loadQuestionsFromSupabase();

    console.log(
        questions
    );
    
    updateScoreBoard();
    updateShidos();
    startGameTimer();
    loadNextQuestion();

    gameRunning = true;
    updateButtons();
}

function updateButtons()
{
    const endGameButton =
        document.getElementById(
            "btnEndGame"
        );

    if(endGameButton)
    {
        endGameButton.disabled =
            !gameRunning;
    }
}
//End Funções de inicio ou reinicio de Jogo

//Funções de gestão de pontos e vidas de jogo
function updateShidos()
{
    const shidosElement =
        document.getElementById(
            "shidos"
        );

    if(!shidosElement)
    {
        return;
    }

    let text = "";

    for(let i = 0; i < 3; i++)
    {
        text +=
            i < shidos
            ? "S"
            : "-";
    }

    shidosElement.innerHTML =
        `⚠️ ${text}`;
}

function answerWrong()
{
    clearInterval(
        questionTimerInterval
    );

    shidos++;
    updateShidos();
    
    if(shidos >= 3)
    {
        hansokuMake();
        return;
    }

    showShidoScreen();
}

function answerCorrect()
{
    clearInterval(
        questionTimerInterval
    );
    
    if(
        !answeredCorrectly.includes(
            currentQuestion.id
        )
    )
    {
        answeredCorrectly.push(
            currentQuestion.id
        );
    }

    awardScore();
}

function hansokuMake()
{
    clearInterval(
        gameTimerInterval
    );

    clearInterval(
        questionTimerInterval
    );

    const modal =
        document.getElementById(
            "hansokuModal"
        );

    modal.showModal();

    setTimeout(
        function()
        {
            modal.close();

            showFinalScreen(
                "hansoku"
            );
        },
        4000
    );
}

function answerMultipleChoice(index)
{
    if(index === currentQuestion.correct)
    {
        answerCorrect();
    }
    else
    {
        answerWrong();
    }
}

let questionTimeRemaining = 0;
function awardScore()
{
    switch(currentQuestion.type)
    {
        case "multiple_choice":
        case "text":
            if(questionTimeRemaining >= 15)
            {
                ippons++;

                showDecision(
                    "🏆 IPPON",
                    "images/ippon.png"
                );
                
            }
            else if(questionTimeRemaining >= 10)
            {
                wazaris++;

                showDecision(
                    "🥈 WAZARI",
                    "images/Wazari.png"
                );
            }
            else
            {
                yukos++;
                showDecision(
                    "🥉 YUKO",
                    "images/Yuko.png"
                );
            }
            break;

        case "multiple_text":
        case "ordered_text":
        case "ordered_choice":
            if(questionTimeRemaining >= 45)
            {
                ippons++;

                showDecision(
                    "🏆 IPPON",
                    "images/ippon.png"
                );
            }
            else if(questionTimeRemaining >= 30)
            {
                wazaris++;

                showDecision(
                    "🥈 WAZARI",
                    "images/Wazari.png"
                );
            }
            else
            {
                yukos++;

                showDecision(
                    "🥉 YUKO",
                    "images/Yuko.png"
                );
            }
            break;
    }
    updateScoreBoard();
}

function updateScoreBoard()
{
    const ipponsElement =
        document.getElementById(
            "ippons"
        );

    const wazarisElement =
        document.getElementById(
            "wazaris"
        );

    const yukosElement =
        document.getElementById(
            "yukos"
        );

    if(ipponsElement)
    {
        ipponsElement.innerHTML =
            ippons;
    }

    if(wazarisElement)
    {
        wazarisElement.innerHTML =
            wazaris;
    }

    if(yukosElement)
    {
        yukosElement.innerHTML =
            yukos;
    }
}

function answerText()
{
    const answer =
        normalizeAnswer(
            document
                .getElementById(
                    "txtAnswer"
                )
                .value
        );

    const correct =
        currentQuestion.acceptedAnswers
            .some(
                a => normalizeAnswer(a) === answer
            );

    if(correct)
    {
        answerCorrect();
    }
    else
    {
        answerWrong();
    }
}

function showShidoScreen()
{
    const modal =
        document.getElementById(
            "decisionModal"
        );

    const titleElement =
        document.getElementById(
            "decisionTitle"
        );

    const imageElement =
        document.getElementById(
            "decisionImage"
        );

    titleElement.innerHTML =
        "⚠️ SHIDO";

    imageElement.src =
        "images/Shido.png";

    modal.showModal();

    document
        .getElementById(
            "decisionButtons"
        )
        .innerHTML =
        `
        <button
            class="btn btn-info"
            onclick="showExplanation()">

            Ver Resposta

        </button>

        <button
            class="btn btn-primary"
            onclick="continueAfterShido()">

            Continuar

        </button>
        `;
}

function continueAfterShido()
{
    document
        .getElementById(
            "decisionModal"
        )
        .close();

    loadNextQuestion();
}

function getRandomExplainers(count)
{
    const shuffled = [...explainers];

    for(let i = shuffled.length - 1; i > 0; i--)
    {
        const j = Math.floor(Math.random() * (i + 1));

        [shuffled[i], shuffled[j]] =
            [shuffled[j], shuffled[i]];
    }

    return shuffled.slice(0, count);
}

function showExplanation()
{
    const selected = getRandomExplainers(1);

    let html = "";

    selected.forEach(
        person =>
        {
            html +=
            `
            <div class="mb-5">

                <h3
                    class="
                    font-bold
                    text-lg">

                    ${person.name}
                    explica:

                </h3>

                <img
                    src="${person.image}"
                    class="
                    rounded-lg
                    w-32
                    mx-auto
                    mb-2">

                <p>

                    ${
                        currentQuestion
                            .explanation
                    }

                </p>

            </div>
            `;
        }
    );

    html +=
    `
    <button
        class="
        btn
        btn-primary
        w-full"
        onclick="
            closeExplanation()">

        Continuar

    </button>
    `;

    document
        .getElementById(
            "explanationContent"
        )
        .innerHTML =
        html;

    document
        .getElementById(
            "decisionModal"
        )
        .close();

    document
        .getElementById(
            "explanationModal"
        )
        .showModal();
}

function closeExplanation()
{
    document
        .getElementById(
            "explanationModal"
        )
        .close();

    loadNextQuestion();
}

function showDecision(
    title,
    image
)
{
    const modal =
        document.getElementById(
            "decisionModal"
        );

    const titleElement =
        document.getElementById(
            "decisionTitle"
        );

    const imageElement =
        document.getElementById(
            "decisionImage"
        );

    modal.close();

    titleElement.innerHTML = "";
    imageElement.src = "";

    document
    .getElementById("decisionButtons")
    .innerHTML = "";

    setTimeout(
        function()
        {
            titleElement.innerHTML =
                title;

            imageElement.src =
                image;

            modal.showModal();
        },
        10
    );

    setTimeout(
        function()
        {
            modal.close();

            if(
                answeredCorrectly.length ===
                questions.length
            )
            {
                victory();
                return;
            }

            loadNextQuestion();
        },
        1500
    );
}

function calculateFinalScore()
{
    const ipponPoints = ippons * 100;

    const wazariPoints = wazaris * 10;

    const yukoPoints = yukos;

    let bonus = 0;

    if(shidos === 0)
    {
        bonus = 2200;
    }
    else if(shidos === 1)
    {
        bonus = 2000;
    }
    else if(shidos === 2)
    {
        bonus = 1000;
    }

    const baseScore = ipponPoints + wazariPoints + yukoPoints;

    return {
        ipponPoints: ipponPoints,
        wazariPoints: wazariPoints,
        yukoPoints: yukoPoints,
        baseScore: baseScore,
        bonus: bonus,
        total:
            baseScore +
            bonus
    };
}

function getVictoryTitle()
{
    if(shidos === 0)
    {
        return "🥇 Ouro Olímpico";
    }

    if(shidos === 1)
    {
        return "🏆 Ouro Mundial";
    }

    if(shidos === 2)
    {
        return "🥋 Grand Slam";
    }

    return "🥋 Sem bonificações";
}

function saveHighScore()
{
    const playerName =
        document
            .getElementById(
                "rankingName"
            )
            .value
            .trim();

    if(playerName === "")
    {
        alert(
            "Introduza um nome."
        );

        return;
    }

    const finalScore = calculateFinalScore();

    const ranking =
        JSON.parse(
            localStorage.getItem(
                "ranking"
            ) || "[]"
        );

    ranking.push({
        player: playerName,
        score: finalScore.total,
        ippons,
        wazaris,
        yukos,
        shidos,
        medal: getVictoryTitle()
    });

    ranking.sort(
        (a,b) =>
            b.score - a.score
    );

    ranking.splice(10);

    localStorage.setItem(
        "ranking",
        JSON.stringify(
            ranking
        )
    );

    document
        .getElementById(
            "victoryModal"
        )
        ?.close();
    
    restartGame();
}

function victory()
{
    showFinalScreen(
        "victory"
    );
}

function getVictoryDescription()
{
    if(shidos === 0)
    {
        return "Parabéns pela vitória. A tua prestação valeu-te o Ouro Olímpico.";
    }

    if(shidos === 1)
    {
        return "Parabéns pela vitória. A tua prestação valeu-te o Ouro Mundial.";
    }

    if(shidos === 2)
    {
        return "Parabéns pela vitória. A tua prestação valeu-te a vitória no Grand Slam.";
    }

    return "Foste eliminado do torneio. Ainda assim, a tua prestação valeu-te a vitória no Grand Slam.";
}

function showHighScores()
{
    const ranking =
        JSON.parse(
            localStorage.getItem(
                "ranking"
            ) || "[]"
        );

    let html =
        `
        <div class="overflow-x-auto">
        <table class="table table-zebra w-full">
            <thead>
                <tr>
                    <th>#</th>
                    <th>Nome</th>
                    <th>Pontos</th>
                    <th>Título</th>

                </tr>
            </thead>
            <tbody>
        `;

    ranking.forEach(
        (entry,index) =>
        {
            html +=
            `
            <tr>
                <td>
                    ${index + 1}
                </td>
                <td>
                    ${entry.player}
                </td>
                <td>
                    ${entry.score}
                </td>
                <td>
                    ${entry.medal}
                </td>
            </tr>
            `;
        });

    html +=
        `    </tbody>
        </table>
        </div>
        `;

    document
        .getElementById(
            "highScoresTable"
        )
        .innerHTML =html;

    document.getElementById(
            "highScoresModal"
        ).showModal();
}

function showFinalScreen(
    resultType
)
{
    clearInterval(
        gameTimerInterval
    );

    clearInterval(
        questionTimerInterval
    );

    const score = calculateFinalScore();

    let title = "";
    let text = "";

    switch(resultType)
    {
        case "victory":
            title = getVictoryTitle();
            text = getVictoryDescription();
            break;

        case "hansoku":
            title = "🥋 HANSOKU-MAKE";
            text = "O jogo terminou por acumulação de 3 Shidos.";
            break;

        case "quit":
            title = "⏹️ JOGO TERMINADO";
            text = "O jogo foi terminado pelo utilizador. A pontuação apresentada corresponde ao progresso obtido até ao momento.";
            break;
    }

    document
        .getElementById(
            "victoryTitle"
        )
        .innerHTML =
        title;

    document
        .getElementById(
            "victoryText"
        )
        .innerHTML =
        text;

    document
        .getElementById(
            "finalIppons"
        )
        .innerHTML =
        ippons;

    document
        .getElementById(
            "finalWazaris"
        )
        .innerHTML =
        wazaris;

    document
        .getElementById(
            "finalYukos"
        )
        .innerHTML =
        yukos;

    document
        .getElementById(
            "finalIpponPoints"
        )
        .innerHTML =
        score.ipponPoints +
        " pontos";

    document
        .getElementById(
            "finalWazariPoints"
        )
        .innerHTML =
        score.wazariPoints +
        " pontos";

    document
        .getElementById(
            "finalYukoPoints"
        )
        .innerHTML =
        score.yukoPoints +
        " pontos";

    document
        .getElementById(
            "finalBonusTitle"
        )
        .innerHTML =
        getVictoryTitle();

    document
        .getElementById(
            "finalBonusPoints"
        )
        .innerHTML =
        score.bonus +
        " pontos extra";

    document
        .getElementById(
            "finalTotalScore"
        )
        .innerHTML =
        score.total;

    document
        .getElementById(
            "rankingName"
        )
        .value =
        localStorage.getItem(
            "currentPlayerName"
        ) || "";

    document
        .getElementById(
            "victoryModal"
        )
        .showModal();

    gameRunning = false;
    updateButtons();
}

function validateMultipleText()
{
    const answer =
        normalizeAnswer(
            document
                .getElementById(
                    "txtAnswer"
                )
                .value
        );

    const matchingIndex =
        remainingAnswers.findIndex(
            acceptedList =>
                acceptedList.some(
                    a =>
                        normalizeAnswer(a) === answer
                )
        );

    if(
        matchingIndex === -1
    )
    {
        answerWrong();
        return;
    }

    remainingAnswers.splice(
        matchingIndex,
        1
    );

    if(
        remainingAnswers.length === 0
    )
    {
        showLastCorrectAndFinish();
        return;
    }

    showCorrectAndContinue();
}

function showLastCorrectAndFinish()
{
    document
        .getElementById(
            "answerProgress"
        )
        .innerHTML =
        `
        ✅
        ${currentQuestion.acceptedAnswers.length}
        /
        ${currentQuestion.acceptedAnswers.length}
        `;

    document
        .getElementById(
            "txtAnswer"
        )
        .disabled = true;

    document
        .getElementById(
            "btnSubmitAnswer"
        )
        .disabled = true;

    setTimeout(
        function()
        {
            document
                .getElementById(
                    "questionArea"
                )
                .innerHTML = "";

            answerCorrect();
        },
        1000
    );
}

function validateOrderedText()
{
    const answer =
        normalizeAnswer(
            document
                .getElementById(
                    "txtAnswer"
                )
                .value
        );

    const acceptedAnswers =
        currentQuestion.acceptedAnswers[
            currentAnswerIndex
        ];

    if(
        !acceptedAnswers.some(
            a =>
                normalizeAnswer(a) === answer
        )
    )
    {
        answerWrong();
        return;
    }
    
    if(
        currentAnswerIndex + 1 >=
        currentQuestion.acceptedAnswers.length
    )
    {
        showLastCorrectAndFinish();
    
        return;
    }


    showCorrectAndContinue(
        currentAnswerIndex
    );
}
//End Funções de gestão de pontos e vidas de jogo

//Funções de gestão de perguntas e respostas no ecrã
function normalizeAnswer(text)
{
    return text
        .trim()
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
}

const explainers =
[
    {
        name: "Dadá",
        image: "images/explainers/dada.png"
    },
    {
        name: "Beatriz",
        image: "images/explainers/beatriz.jpg"
    },
    {
        name: "Casquinha",
        image: "images/explainers/casquinha.jpg"
    },
    {
        name: "Nelson Brás",
        image: "images/explainers/nelson.png"
    },
    {
        name: "The Boss",
        image: "images/explainers/boss.png"
    }
];

async function loadQuestionsFromSupabase()
{
    const {
        data,
        error
    } =
    await supabaseClient
        .from("questions")
        .select("*")
        .eq("active", true);

    if(error)
    {
        console.error(error);

        return;
    }

    console.log(data);

    questions =
        data.map(
            q =>
            ({
                id: q.id,

                category:
                    q.category,

                level:
                    q.level,

                type:
                    q.question_type,

                question:
                    q.question,

                image:
                    q.image_url,

                explanation:
                    q.explain,

                options:
                    q.options,

                acceptedAnswers:
                    q.accepted_answers,

                correct:
                    q.correct,

                correctOrder:
                    q.correct_order,

                dojoId:
                    q.dojo_id
            })
        );
}

function getRandomQuestion()
{
    const availableQuestions =
        questions.filter(
            q =>
                !answeredCorrectly.includes(
                    q.id
                )
        );

    if( availableQuestions.length === 0 )
    {
        return null;
    }

    const randomIndex =
        Math.floor(
            Math.random()
            * availableQuestions.length
        );

    return availableQuestions[
        randomIndex
    ];
}

function loadNextQuestion()
{   
    currentQuestion = getRandomQuestion();

    orderedChoiceSelections = [];
    nextOrderNumber = 1;

    if(
        currentQuestion &&
        (
            currentQuestion.type === "multiple_text"
            ||
            currentQuestion.type === "ordered_text"
        )
    )
    {
        currentAnswerIndex = 0;
    
        remainingAnswers =
            JSON.parse(
                JSON.stringify(
                    currentQuestion.acceptedAnswers
                )
            );
    }

    if(!currentQuestion)
    {
        victory();

        return;
    }

    questionTimeRemaining = getQuestionTime();
    
    renderQuestion();
    startQuestionTimer();
}

function showCorrectAndContinue()
{
    document
        .getElementById(
            "txtAnswer"
        )
        .disabled = true;
    
    document
        .getElementById(
            "btnSubmitAnswer"
        )
        .disabled = true;
    
    document
        .getElementById(
            "answerProgress"
        )
        .innerHTML =
        `
        ✅
        ${
            currentAnswerIndex + 1
        }
        /
        ${
            currentQuestion.acceptedAnswers.length
        }
        `;

    setTimeout(
        function()
        {
            currentAnswerIndex++;

            renderMultiFieldQuestion();
        },
        1000
    );
}

function renderQuestion()
{
    document
        .getElementById(
            "questionCategory"
        )
        .innerHTML = currentQuestion.category;

    document
        .getElementById(
            "questionLevel"
        )
        .innerHTML = currentQuestion.level;

    const imageContainer =
        document.getElementById(
            "questionImage"
        );

    if(currentQuestion.image)
    {
        imageContainer.innerHTML =
        `
        <img
            src="${currentQuestion.image}"
            alt="Imagem da pergunta"
            class="mx-auto rounded-lg shadow-lg max-h-80">
        `;
    }
    else
    {
        imageContainer.innerHTML = "";
    }
    
    const questionElement =
        document.getElementById(
            "question"
        );

    const answerElement =
        document.getElementById(
            "questionArea"
        );

    questionElement.innerHTML =
        currentQuestion.question;

    answerElement.innerHTML = "";

    switch(currentQuestion.type)
    {
        case "multiple_choice":
            renderMultipleChoice();
            break;

        case "text":
            renderText();
            break;

        case "multiple_text":
        case "ordered_text":
            renderMultiFieldQuestion();
            break;

        case "ordered_choice":
            renderOrderedChoice();
            break;
    }
}

function renderOrderedChoice()
{
    let html = "";

    currentQuestion.options.forEach(
        (
            option,
            index
        ) =>
        {
            const selectedOrder =
                orderedChoiceSelections[
                    index
                ];

            html +=
            `
            <button
                class="
                    btn
                    btn-outline
                    w-full
                    mb-2
                    min-h-14
                    whitespace-normal
                    justify-start"
                onclick="
                    selectOrderedChoice(
                        ${index}
                    )">

                ${
                    selectedOrder
                    ?
                    `
                    <span
                        class="
                        badge
                        badge-primary
                        badge-lg
                        mr-2">

                        ${selectedOrder}

                    </span>
                    `
                    :
                    ""
                }

                ${option}

            </button>
            `;
        }
    );

    document
        .getElementById(
            "questionArea"
        )
        .innerHTML =
        html;
}

function selectOrderedChoice(
    index
)
{
    if(
        orderedChoiceSelections[
            index
        ]
    )
    {
        removeOrderedChoice(
            index
        );

        return;
    }

    orderedChoiceSelections[
        index
    ] =
    nextOrderNumber;

    nextOrderNumber++;

    renderOrderedChoice();

    checkOrderedChoiceCompletion();
}

function checkOrderedChoiceCompletion()
{
    if(
        nextOrderNumber <=
        currentQuestion.options.length
    )
    {
        return;
    }

    validateOrderedChoice();
}

function validateOrderedChoice()
{
    const chosenOrder =
        [];

    for(
        let order = 1;
        order <=
        currentQuestion.options.length;
        order++
    )
    {
        chosenOrder.push(
            orderedChoiceSelections
                .findIndex(
                    x =>
                        x === order
                )
        );
    }

    const correct =
        JSON.stringify(
            chosenOrder
        ) ===
        JSON.stringify(
            currentQuestion
                .correctOrder
        );

    if(correct)
    {
        answerCorrect();
    }
    else
    {
        answerWrong();
    }
}

function removeOrderedChoice(
    index
)
{
    orderedChoiceSelections[
        index
    ] = null;

    normalizeOrderedChoices();

    renderOrderedChoice();
}

function normalizeOrderedChoices()
{
    const values =
        orderedChoiceSelections
            .filter(
                x => x
            )
            .sort(
                (
                    a,
                    b
                ) =>
                    a - b
            );

    let counter = 1;

    values.forEach(
        value =>
        {
            const idx =
                orderedChoiceSelections
                    .findIndex(
                        x =>
                            x === value
                    );

            orderedChoiceSelections[
                idx
            ] =
            counter;

            counter++;
        }
    );

    nextOrderNumber =
        counter;
}

function renderMultiFieldQuestion()
{
    document
        .getElementById(
            "questionArea"
        )
        .innerHTML =
        `
        <div
            id="answerProgress"
            class="
                badge
                badge-primary
                badge-lg
                mb-3">

            ${
                currentAnswerIndex + 1
            }
            /
            ${
                currentQuestion.acceptedAnswers.length
            }

        </div>

        <input
            id="txtAnswer"
            class="
                input
                input-bordered
                input-lg
                w-full"
            autocomplete="off">

        <button 
            id="btnSubmitAnswer"
            class="
                btn
                btn-primary
                w-full
                mt-3"
            onclick="answerMultiField()">

            Responder

        </button>
        `;

    const input =
        document.getElementById(
            "txtAnswer"
        );

    input.focus();

    input.addEventListener(
        "keydown",
        function(event)
        {
            if(
                event.key === "Enter"
            )
            {
                answerMultiField();
            }
        }
    );
}

function answerMultiField()
{
    switch(currentQuestion.type)
    {
        case "multiple_text":
            validateMultipleText();
            break;

        case "ordered_text":
            validateOrderedText();
            break;
    }
}

function renderMultipleChoice()
{
    let html = "";

    currentQuestion.options.forEach(
        (option,index) =>
        {
            html += `
                <button
                    class="
                            btn
                            btn-outline
                            w-full
                            mb-2
                            min-h-14
                            whitespace-normal"
                    onclick="answerMultipleChoice(${index})">
                    ${option}
                </button>
            `;
        });

    document
        .getElementById(
            "questionArea"
        )
        .innerHTML =
        html;
}

function renderText()
{
    document
        .getElementById(
            "questionArea"
        )
        .innerHTML =
        `
        <input
            id="txtAnswer"
            class="input input-bordered w-full"
            autocomplete="off">

        <button
            class="
                    btn
                    btn-primary
                    mt-3
                    w-full"
            onclick="answerText()">
            Responder
        </button>
        `;
}
//End Funções de gestão de perguntas e respostas no ecrã

//Funções de Gestão de tempo
function startGameTimer()
{
    clearInterval(
        gameTimerInterval
    );

    gameStartTime =
        new Date();

    updateGameTimer();

    gameTimerInterval =
        setInterval(
            updateGameTimer,
            1000
        );
}

function updateTimersBar()
{
    const timerElement =
        document.getElementById(
            "timersBar"
        );

    if(!timerElement)
    {
        return;
    }

    const elapsedSeconds =
        Math.floor(
            (
                new Date() -
                gameStartTime
            ) / 1000
        );

    const minutes =
        String(
            Math.floor(
                elapsedSeconds / 60
            )
        ).padStart(2,"0");

    const seconds =
        String(
            elapsedSeconds % 60
        ).padStart(2,"0");

    timerElement.innerHTML =
        `⏱️ ${minutes}:${seconds} | 🕒 ${questionTimeRemaining}s`;
}

function updateGameTimer()
{
    updateTimersBar();
}

function startQuestionTimer()
{
    clearInterval(questionTimerInterval);
    updateQuestionTimer();
    
    questionTimerInterval =
        setInterval(
            function()
            {
                questionTimeRemaining--;

                updateQuestionTimer();

                if(questionTimeRemaining <= 0)
                {
                    clearInterval(
                        questionTimerInterval
                    );

                    answerWrong();
                }
            },
            1000
        );
}

function updateQuestionTimer()
{
    updateTimersBar();
}

function getQuestionTime()
{
    if(
        currentQuestion.type === "multiple_text"
        ||
        currentQuestion.type === "ordered_text"
    )
    {
        return 20 + (
            (currentQuestion.acceptedAnswers.length - 1) * 5
        );
    }

    return 20;
}
//End Funções de Gestão de tempo

