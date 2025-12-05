// script.js - Lógica principal da aplicação

// Variáveis globais
let equationHistory = [];
let chart = null;
let voiceRecognition = null;
let hangmanGame = null;
let isVoiceActive = false;

// Adicionar ao início do arquivo script.js (após as variáveis globais)
const hangmanParts = [
    { id: 'stage-base', name: 'Base' },
    { id: 'stage-pole', name: 'Poste' },
    { id: 'stage-beam', name: 'Viga' },
    { id: 'stage-rope', name: 'Corda' },
    { id: 'stage-head', name: 'Cabeça' },
    { id: 'stage-body', name: 'Corpo' },
    { id: 'stage-left-arm', name: 'Braço Esquerdo' },
    { id: 'stage-right-arm', name: 'Braço Direito' },
    { id: 'stage-left-leg', name: 'Perna Esquerda' },
    { id: 'stage-right-leg', name: 'Perna Direita' }
];

// E atualizar a função updateHangmanDrawing para mostrar qual parte foi adicionada
function updateHangmanDrawing() {
    // Ordem correta das partes do boneco
    const parts = [
        'stage-base', 'stage-pole', 'stage-beam', 'stage-rope',
        'stage-head', 'stage-body', 'stage-left-arm', 'stage-right-arm',
        'stage-left-leg', 'stage-right-leg'
    ];
    
    // Mostrar partes com base no número de erros
    for (let i = 0; i < parts.length; i++) {
        const part = document.getElementById(parts[i]);
        if (i <= hangmanGame.wrongGuesses) {
            part.style.display = 'block';
        } else {
            part.style.display = 'none';
        }
    }
    
    // Mostrar mensagem informativa sobre qual parte foi adicionada
    if (hangmanGame.wrongGuesses > 0 && hangmanGame.wrongGuesses <= hangmanParts.length) {
        const partName = hangmanParts[hangmanGame.wrongGuesses - 1].name;
        const message = document.getElementById('game-message');
        message.textContent = `Erro ${hangmanGame.wrongGuesses}: ${partName} adicionado!`;
        message.className = 'game-message warning-alert';
        
        // Limpar mensagem após 2 segundos
        setTimeout(() => {
            if (!hangmanGame.gameOver) {
                message.textContent = '';
                message.className = 'game-message';
            }
        }, 2000);
    }
}

// Elementos DOM
const coefA = document.getElementById('coef-a');
const coefB = document.getElementById('coef-b');
const coefC = document.getElementById('coef-c');
const calculateBtn = document.getElementById('calculate-btn');
const clearBtn = document.getElementById('clear-btn');
const randomBtn = document.getElementById('random-btn');
const themeToggle = document.getElementById('theme-toggle');
const voiceToggle = document.getElementById('voice-toggle');
const startVoiceBtn = document.getElementById('start-voice');
const closeVoiceBtn = document.getElementById('close-voice');
const voiceInputContainer = document.getElementById('voice-input-container');
const voiceStatus = document.getElementById('voice-status');
const voiceResult = document.getElementById('voice-result');
const showQRBtn = document.getElementById('show-qr');
const closeQRBtn = document.getElementById('close-qr');
const qrModal = document.getElementById('qr-modal');
const toggleHangmanBtn = document.getElementById('toggle-hangman');
const hangmanSection = document.getElementById('hangman-section');
const backToCalcBtn = document.getElementById('back-to-calc');
const equationPreview = document.getElementById('equation-preview');
const resultsDiv = document.getElementById('results');
const deltaValue = document.getElementById('delta-value');
const deltaInterpretation = document.getElementById('delta-interpretation');
const historyContainer = document.getElementById('history-container');
const clearHistoryBtn = document.getElementById('clear-history');
const showReadmeBtn = document.getElementById('show-readme');
const closeReadmeBtn = document.getElementById('close-readme');
const readmeModal = document.getElementById('readme-modal');
const showAlertsBtn = document.getElementById('show-alerts');
const closeAlertsBtn = document.getElementById('close-alerts');
const alertsModal = document.getElementById('alerts-modal');
const alertsContent = document.getElementById('alerts-content');
const readmeContent = document.getElementById('readme-content');
const alertsContainer = document.getElementById('alerts-container');

// Inicialização
document.addEventListener('DOMContentLoaded', function() {
    initApp();
    loadHistory();
    updateEquationPreview();
    setupEventListeners();
    setupHangmanGame();
    createAlertsContent();
    createReadmeContent();
    
    // Verificar se o navegador suporta reconhecimento de voz
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        setupVoiceRecognition();
    } else {
        voiceToggle.disabled = true;
        voiceToggle.title = "Reconhecimento de voz não suportado neste navegador";
    }
});

// Inicializar aplicação
function initApp() {
    // Verificar tema salvo
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);
    
    // Inicializar gráfico
    initChart();
    
    // Adicionar exemplo inicial ao histórico
    if (equationHistory.length === 0) {
        addExampleToHistory();
    }
}

// Configurar event listeners
function setupEventListeners() {
    // Inputs dos coeficientes
    [coefA, coefB, coefC].forEach(input => {
        input.addEventListener('input', updateEquationPreview);
        input.addEventListener('change', validateInputs);
    });
    
    // Botões principais
    calculateBtn.addEventListener('click', calculateRoots);
    clearBtn.addEventListener('click', clearInputs);
    randomBtn.addEventListener('click', generateRandomEquation);
    
    // Controles de tema e voz
    themeToggle.addEventListener('click', toggleTheme);
    voiceToggle.addEventListener('click', toggleVoiceInput);
    startVoiceBtn.addEventListener('click', startVoiceRecognition);
    closeVoiceBtn.addEventListener('click', () => voiceInputContainer.classList.add('hidden'));
    
    // QR Code
    showQRBtn.addEventListener('click', showQRCode);
    closeQRBtn.addEventListener('click', () => qrModal.classList.add('hidden'));
    
    // Jogo da forca
    toggleHangmanBtn.addEventListener('click', toggleHangman);
    backToCalcBtn.addEventListener('click', () => hangmanSection.classList.add('hidden'));
    
    // Histórico
    clearHistoryBtn.addEventListener('click', clearHistory);
    
    // Modais
    showReadmeBtn.addEventListener('click', () => readmeModal.classList.remove('hidden'));
    closeReadmeBtn.addEventListener('click', () => readmeModal.classList.add('hidden'));
    showAlertsBtn.addEventListener('click', () => alertsModal.classList.remove('hidden'));
    closeAlertsBtn.addEventListener('click', () => alertsModal.classList.add('hidden'));
    
    // Fechar modais ao clicar fora
    [readmeModal, alertsModal, qrModal].forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.add('hidden');
            }
        });
    });
    
    // Tecla Enter para calcular
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !hangmanSection.classList.contains('hidden')) {
            calculateRoots();
        }
    });
}

// Atualizar pré-visualização da equação
function updateEquationPreview() {
    const a = parseFloat(coefA.value) || 0;
    const b = parseFloat(coefB.value) || 0;
    const c = parseFloat(coefC.value) || 0;
    
    let equation = '';
    
    // Parte com a
    if (a !== 0) {
        equation += `${formatCoefficient(a, true)}x²`;
    }
    
    // Parte com b
    if (b !== 0) {
        equation += `${formatCoefficient(b, equation === '')}x`;
    }
    
    // Parte com c
    if (c !== 0 || equation === '') {
        equation += `${formatCoefficient(c, equation === '')}`;
    }
    
    // Se não houver equação, mostrar o padrão
    if (equation === '') {
        equation = '0';
    }
    
    equation += ' = 0';
    equationPreview.textContent = equation;
}

// Formatar coeficiente para exibição
function formatCoefficient(coef, isFirst) {
    let formatted = '';
    
    if (coef > 0) {
        if (!isFirst) formatted += ' + ';
        if (coef !== 1) formatted += coef;
    } else if (coef < 0) {
        formatted += isFirst ? '-' : ' - ';
        if (coef !== -1) formatted += Math.abs(coef);
    } else {
        // Coeficiente zero
        return '';
    }
    
    return formatted;
}

// Validar inputs
function validateInputs() {
    const a = parseFloat(coefA.value);
    
    // Verificar se a é zero
    if (a === 0) {
        showAlert('O coeficiente "a" não pode ser zero em uma equação quadrática.', 'error');
        coefA.focus();
        return false;
    }
    
    // Verificar se os valores são números válidos
    if (isNaN(a) || isNaN(parseFloat(coefB.value)) || isNaN(parseFloat(coefC.value))) {
        showAlert('Por favor, insira valores numéricos válidos para todos os coeficientes.', 'error');
        return false;
    }
    
    return true;
}

// Calcular raízes da equação
function calculateRoots() {
    if (!validateInputs()) return;
    
    const a = parseFloat(coefA.value);
    const b = parseFloat(coefB.value);
    const c = parseFloat(coefC.value);
    
    // Calcular discriminante (delta)
    const delta = b * b - 4 * a * c;
    
    // Exibir delta
    deltaValue.textContent = `Δ = ${b}² - 4·${a}·${c} = ${delta.toFixed(2)}`;
    
    let root1, root2;
    let rootsText = '';
    let interpretation = '';
    let rootsType = '';
    
    // Verificar a natureza das raízes
    if (delta > 0) {
        // Duas raízes reais distintas
        root1 = (-b + Math.sqrt(delta)) / (2 * a);
        root2 = (-b - Math.sqrt(delta)) / (2 * a);
        
        rootsText = `x₁ = ${root1.toFixed(4)}<br>x₂ = ${root2.toFixed(4)}`;
        interpretation = `Δ > 0: A equação possui duas raízes reais e distintas.`;
        rootsType = 'reais_distintas';
        
        showAlert('Equação resolvida com sucesso! Duas raízes reais encontradas.', 'success');
    } else if (delta === 0) {
        // Uma raiz real (dupla)
        root1 = -b / (2 * a);
        
        rootsText = `x = ${root1.toFixed(4)} (raiz dupla)`;
        interpretation = `Δ = 0: A equação possui uma raiz real dupla.`;
        rootsType = 'real_dupla';
        
        showAlert('Equação resolvida com sucesso! Uma raiz real dupla encontrada.', 'success');
    } else {
        // Raízes complexas
        const realPart = -b / (2 * a);
        const imaginaryPart = Math.sqrt(Math.abs(delta)) / (2 * a);
        
        rootsText = `x₁ = ${realPart.toFixed(4)} + ${imaginaryPart.toFixed(4)}i<br>x₂ = ${realPart.toFixed(4)} - ${imaginaryPart.toFixed(4)}i`;
        interpretation = `Δ < 0: A equação possui duas raízes complexas conjugadas.`;
        rootsType = 'complexas';
        
        showAlert('Equação resolvida! Raízes complexas encontradas. Consulte a explicação abaixo.', 'info');
        
        // Adicionar explicação sobre raízes complexas
        rootsText += `<div class="complex-explanation"><strong>O que são raízes complexas?</strong><br>
                      Quando Δ < 0, a parábola não intercepta o eixo X. As raízes são números complexos 
                      (contêm a unidade imaginária "i", onde i² = -1). Essas raízes são conjugadas, 
                      ou seja, possuem partes reais iguais e partes imaginárias com sinais opostos.</div>`;
    }
    
    // Exibir resultados
    resultsDiv.innerHTML = `
        <div class="roots-result">
            <h4>Raízes da equação:</h4>
            <div class="roots-values">${rootsText}</div>
            <div class="calculation-steps">
                <p><strong>Cálculo passo a passo:</strong></p>
                <p>1. Δ = b² - 4ac = ${b}² - 4·${a}·${c} = ${delta.toFixed(2)}</p>
                <p>2. x = [-b ± √Δ] / 2a</p>
                <p>3. ${interpretation}</p>
            </div>
        </div>
    `;
    
    deltaInterpretation.textContent = interpretation;
    
    // Atualizar gráfico
    updateChart(a, b, c, rootsType, delta);
    
    // Adicionar ao histórico
    addToHistory(a, b, c, rootsText, rootsType);
}

// Inicializar gráfico
function initChart() {
    const ctx = document.getElementById('quadratic-chart').getContext('2d');
    
    chart = new Chart(ctx, {
        type: 'line',
        data: {
            datasets: [{
                label: 'Parábola',
                borderColor: 'rgb(79, 195, 161)',
                backgroundColor: 'rgba(79, 195, 161, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointRadius: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    position: 'top',
                },
                tooltip: {
                    mode: 'index',
                    intersect: false
                }
            },
            scales: {
                x: {
                    type: 'linear',
                    position: 'bottom',
                    title: {
                        display: true,
                        text: 'x'
                    },
                    grid: {
                        color: 'rgba(0, 0, 0, 0.1)'
                    }
                },
                y: {
                    title: {
                        display: true,
                        text: 'f(x) = ax² + bx + c'
                    },
                    grid: {
                        color: 'rgba(0, 0, 0, 0.1)'
                    }
                }
            }
        }
    });
}

// Atualizar gráfico com a equação atual
function updateChart(a, b, c, rootsType, delta) {
    // Gerar pontos para a parábola
    const points = [];
    const step = 0.5;
    let xMin = -10;
    let xMax = 10;
    
    // Ajustar intervalo baseado nas raízes (se reais)
    if (rootsType === 'reais_distintas' || rootsType === 'real_dupla') {
        const root = -b / (2 * a); // Vértice da parábola
        xMin = Math.min(root - 5, -10);
        xMax = Math.max(root + 5, 10);
    }
    
    for (let x = xMin; x <= xMax; x += step) {
        const y = a * x * x + b * x + c;
        points.push({x, y});
    }
    
    // Configurar dados do gráfico
    chart.data.datasets[0].data = points;
    chart.data.datasets[0].label = `f(x) = ${a}x² ${b >= 0 ? '+' : ''}${b}x ${c >= 0 ? '+' : ''}${c}`;
    
    // Adicionar pontos de raízes se forem reais
    chart.data.datasets = chart.data.datasets.filter(dataset => dataset.label !== 'Raízes');
    
    if (rootsType === 'reais_distintas' || rootsType === 'real_dupla') {
        const root1 = (-b + Math.sqrt(Math.max(delta, 0))) / (2 * a);
        const root2 = (-b - Math.sqrt(Math.max(delta, 0))) / (2 * a);
        
        if (rootsType === 'reais_distintas') {
            chart.data.datasets.push({
                label: 'Raízes',
                data: [
                    {x: root1, y: 0},
                    {x: root2, y: 0}
                ],
                backgroundColor: 'rgba(231, 76, 60, 0.8)',
                borderColor: 'rgba(231, 76, 60, 0.8)',
                pointRadius: 8,
                pointHoverRadius: 10,
                borderWidth: 2,
                showLine: false
            });
        } else {
            chart.data.datasets.push({
                label: 'Raiz dupla',
                data: [{x: root1, y: 0}],
                backgroundColor: 'rgba(243, 156, 18, 0.8)',
                borderColor: 'rgba(243, 156, 18, 0.8)',
                pointRadius: 8,
                pointHoverRadius: 10,
                borderWidth: 2,
                showLine: false
            });
        }
    }
    
    // Atualizar gráfico
    chart.update();
    
    // Atualizar informação do gráfico
    const graphInfo = document.getElementById('graph-info-text');
    if (rootsType === 'complexas') {
        graphInfo.textContent = 'A parábola não intercepta o eixo X (raízes complexas).';
    } else if (rootsType === 'real_dupla') {
        graphInfo.textContent = 'A parábola tangencia o eixo X em um ponto (raiz dupla).';
    } else {
        graphInfo.textContent = 'A parábola intercepta o eixo X em dois pontos (raízes reais distintas).';
    }
}

// Limpar inputs
function clearInputs() {
    coefA.value = '1';
    coefB.value = '-3';
    coefC.value = '2';
    updateEquationPreview();
    resultsDiv.innerHTML = '<div class="placeholder-results"><p>Insira os coeficientes e clique em "Calcular Raízes" para ver os resultados.</p></div>';
    deltaValue.textContent = 'b² - 4ac';
    deltaInterpretation.textContent = 'O discriminante determina a natureza das raízes.';
    
    // Resetar gráfico
    chart.data.datasets[0].data = [];
    chart.data.datasets = [chart.data.datasets[0]];
    chart.update();
    
    document.getElementById('graph-info-text').textContent = 'O gráfico será exibido após o cálculo das raízes.';
    
    showAlert('Campos limpos com sucesso.', 'info');
}

// Gerar equação aleatória
function generateRandomEquation() {
    // Garantir que a não seja zero
    const a = Math.floor(Math.random() * 10) - 5;
    const finalA = a === 0 ? 1 : a;
    
    const b = Math.floor(Math.random() * 20) - 10;
    const c = Math.floor(Math.random() * 20) - 10;
    
    coefA.value = finalA;
    coefB.value = b;
    coefC.value = c;
    
    updateEquationPreview();
    showAlert('Equação aleatória gerada. Clique em "Calcular Raízes" para resolver.', 'info');
}

// Alternar tema claro/escuro
function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeIcon(newTheme);
    
    showAlert(`Tema alterado para ${newTheme === 'light' ? 'claro' : 'escuro'}.`, 'info');
}

// Atualizar ícone do tema
function updateThemeIcon(theme) {
    const icon = themeToggle.querySelector('i');
    icon.className = theme === 'light' ? 'fas fa-moon' : 'fas fa-sun';
}

// Configurar reconhecimento de voz
function setupVoiceRecognition() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (SpeechRecognition) {
        voiceRecognition = new SpeechRecognition();
        voiceRecognition.lang = 'pt-BR';
        voiceRecognition.continuous = false;
        voiceRecognition.interimResults = false;
        
        voiceRecognition.onstart = () => {
            voiceStatus.textContent = 'Ouvindo... Fale os coeficientes.';
            voiceStatus.style.color = 'var(--info-color)';
            isVoiceActive = true;
        };
        
        voiceRecognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript.toLowerCase();
            voiceResult.textContent = `Você disse: "${transcript}"`;
            
            // Processar comando de voz
            processVoiceCommand(transcript);
            
            voiceStatus.textContent = 'Reconhecimento concluído.';
            voiceStatus.style.color = 'var(--success-color)';
            isVoiceActive = false;
        };
        
        voiceRecognition.onerror = (event) => {
            voiceStatus.textContent = `Erro: ${event.error}`;
            voiceStatus.style.color = 'var(--error-color)';
            isVoiceActive = false;
            
            if (event.error === 'not-allowed') {
                showAlert('Permissão para usar o microfone foi negada.', 'error');
            }
        };
        
        voiceRecognition.onend = () => {
            if (isVoiceActive) {
                voiceStatus.textContent = 'Reconhecimento interrompido.';
                voiceStatus.style.color = 'var(--warning-color)';
                isVoiceActive = false;
            }
        };
    }
}

// Processar comando de voz
function processVoiceCommand(transcript) {
    // Padrões para extrair coeficientes
    const aMatch = transcript.match(/a\s*(?:igual a|é|=[=\s]*)\s*(-?\d+(?:\.\d+)?)/);
    const bMatch = transcript.match(/b\s*(?:igual a|é|=[=\s]*)\s*(-?\d+(?:\.\d+)?)/);
    const cMatch = transcript.match(/c\s*(?:igual a|é|=[=\s]*)\s*(-?\d+(?:\.\d+)?)/);
    
    let a = aMatch ? parseFloat(aMatch[1]) : null;
    let b = bMatch ? parseFloat(bMatch[1]) : null;
    let c = cMatch ? parseFloat(cMatch[1]) : null;
    
    // Tentar padrão alternativo: "2, -3, 5"
    if (a === null && b === null && c === null) {
        const numbers = transcript.match(/(-?\d+(?:\.\d+)?)/g);
        if (numbers && numbers.length >= 3) {
            a = parseFloat(numbers[0]);
            b = parseFloat(numbers[1]);
            c = parseFloat(numbers[2]);
        }
    }
    
    if (a !== null && b !== null && c !== null) {
        coefA.value = a;
        coefB.value = b;
        coefC.value = c;
        
        updateEquationPreview();
        showAlert('Coeficientes definidos por voz com sucesso!', 'success');
        
        // Calcular automaticamente após 1 segundo
        setTimeout(() => {
            if (validateInputs()) {
                calculateRoots();
            }
        }, 1000);
    } else {
        showAlert('Não consegui identificar os três coeficientes. Tente novamente.', 'warning');
    }
}

// Iniciar reconhecimento de voz
function startVoiceRecognition() {
    if (voiceRecognition && !isVoiceActive) {
        try {
            voiceRecognition.start();
        } catch (error) {
            showAlert('Erro ao iniciar reconhecimento de voz: ' + error.message, 'error');
        }
    }
}

// Alternar entrada por voz
function toggleVoiceInput() {
    voiceInputContainer.classList.toggle('hidden');
    
    if (!voiceInputContainer.classList.contains('hidden')) {
        showAlert('Modo de entrada por voz ativado. Clique no botão "Iniciar Reconhecimento de Voz".', 'info');
    }
}

// Mostrar QR Code
function showQRCode() {
    qrModal.classList.remove('hidden');
    
    // Gerar QR Code apenas se a página estiver online
    const currentUrl = window.location.href;
    const qrcodeDiv = document.getElementById('qrcode');
    
    qrcodeDiv.innerHTML = '';
    
    // Verificar se estamos em um servidor (não file://)
    if (currentUrl.startsWith('http')) {
        try {
            new QRCode(qrcodeDiv, {
                text: currentUrl,
                width: 200,
                height: 200,
                colorDark: "#000000",
                colorLight: "#ffffff",
                correctLevel: QRCode.CorrectLevel.H
            });
        } catch (error) {
            qrcodeDiv.innerHTML = '<p class="error">Não foi possível gerar o QR Code.</p>';
        }
    } else {
        qrcodeDiv.innerHTML = '<p class="error">O QR Code só pode ser gerado quando a página está hospedada em um servidor web.</p>';
    }
}

// Alternar para o jogo da forca
function toggleHangman() {
    hangmanSection.classList.toggle('hidden');
    
    if (!hangmanSection.classList.contains('hidden')) {
        startNewHangmanGame();
        showAlert('Jogo da Forca ativado! Tente adivinhar o termo matemático.', 'info');
    }
}

// Configurar jogo da forca
function setupHangmanGame() {
    hangmanGame = {
        words: [
            { word: "EQUACAO", hint: "Expressão matemática com igualdade" },
            { word: "BASKARA", hint: "Fórmula para resolver equações quadráticas" },
            { word: "PARABOLA", hint: "Forma gráfica de uma função quadrática" },
            { word: "DELTA", hint: "Discriminante de uma equação quadrática" },
            { word: "COEFICIENTE", hint: "Número que multiplica uma variável" },
            { word: "RAIZ", hint: "Solução de uma equação" },
            { word: "FUNCAO", hint: "Relação entre variáveis" },
            { word: "MATRIZ", hint: "Tabela de números organizados em linhas e colunas" },
            { word: "DERIVADA", hint: "Taxa de variação de uma função" },
            { word: "INTEGRAL", hint: "Operação inversa da derivada" }
        ],
        selectedWord: "",
        hint: "",
        guessedLetters: [],
        wrongGuesses: 0,
        maxWrongGuesses: 10,
        gameOver: false
    };
    
    // Criar botões de letras
    const letterButtons = document.getElementById('letter-buttons');
    letterButtons.innerHTML = '';
    
    // Letras do alfabeto
    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    
    for (let letter of alphabet) {
        const button = document.createElement('button');
        button.className = 'letter-btn';
        button.textContent = letter;
        button.dataset.letter = letter;
        button.addEventListener('click', () => guessLetter(letter));
        letterButtons.appendChild(button);
    }
    
    // Botão novo jogo
    document.getElementById('new-game').addEventListener('click', startNewHangmanGame);
    
    // Botão de dica
    document.getElementById('hint-btn').addEventListener('click', showHint);
}

// Iniciar novo jogo da forca
function startNewHangmanGame() {
    // Selecionar palavra aleatória
    const randomIndex = Math.floor(Math.random() * hangmanGame.words.length);
    hangmanGame.selectedWord = hangmanGame.words[randomIndex].word;
    hangmanGame.hint = hangmanGame.words[randomIndex].hint;
    hangmanGame.guessedLetters = [];
    hangmanGame.wrongGuesses = 0;
    hangmanGame.gameOver = false;
    
    // Atualizar display da palavra
    updateWordDisplay();
    
    // Resetar status
    document.getElementById('errors-count').textContent = '0';
    document.getElementById('game-message').textContent = '';
    document.getElementById('game-message').className = 'game-message';
    document.getElementById('letters-used').textContent = 'Nenhuma';
    
    // Resetar desenho da forca (todas as partes ocultas)
    document.querySelectorAll('.stage-part').forEach(part => {
        part.style.display = 'none';
    });
    
    // Mostrar apenas a base (parte 1) para começar
    document.getElementById('stage-base').style.display = 'block';
    
    // Reativar botões de letras
    document.querySelectorAll('.letter-btn').forEach(button => {
        button.disabled = false;
    });
    
    // Reativar botão de dica
    document.getElementById('hint-btn').disabled = false;
    
    // Atualizar categoria
    document.querySelector('.hangman-category p').innerHTML = 
        'Categoria: <strong>Termos Matemáticos</strong>';
}

// Atualizar display da palavra
function updateWordDisplay() {
    const wordDisplay = document.getElementById('word-display');
    let displayText = '';
    
    for (let letter of hangmanGame.selectedWord) {
        if (hangmanGame.guessedLetters.includes(letter)) {
            displayText += letter + ' ';
        } else {
            displayText += '_ ';
        }
    }
    
    wordDisplay.textContent = displayText.trim();
    
    // Verificar se o jogador ganhou
    const hasWon = hangmanGame.selectedWord
        .split('')
        .every(letter => hangmanGame.guessedLetters.includes(letter));
    
    if (hasWon && hangmanGame.selectedWord) {
        hangmanGame.gameOver = true;
        document.getElementById('game-message').textContent = 'Parabéns! Você adivinhou a palavra!';
        document.getElementById('game-message').className = 'game-message success-alert';
        
        // Desabilitar botões de letras
        document.querySelectorAll('.letter-btn').forEach(button => {
            button.disabled = true;
        });
    }
}

// Adivinhar letra
function guessLetter(letter) {
    if (hangmanGame.gameOver) return;
    
    // Verificar se a letra já foi usada
    if (hangmanGame.guessedLetters.includes(letter)) {
        showAlert(`Você já tentou a letra ${letter}.`, 'warning');
        return;
    }
    
    // Adicionar letra às tentativas
    hangmanGame.guessedLetters.push(letter);
    
    // Atualizar letras usadas
    const usedLetters = document.getElementById('letters-used');
    usedLetters.textContent = hangmanGame.guessedLetters.join(', ');
    
    // Verificar se a letra está na palavra
    if (hangmanGame.selectedWord.includes(letter)) {
        // Letra correta
        updateWordDisplay();
    } else {
        // Letra errada
        hangmanGame.wrongGuesses++;
        document.getElementById('errors-count').textContent = hangmanGame.wrongGuesses;
        
        // Atualizar desenho da forca
        updateHangmanDrawing();
        
        // Verificar se o jogador perdeu
        if (hangmanGame.wrongGuesses >= hangmanGame.maxWrongGuesses) {
            hangmanGame.gameOver = true;
            document.getElementById('game-message').textContent = 
                `Game Over! A palavra era: ${hangmanGame.selectedWord}`;
            document.getElementById('game-message').className = 'game-message error-alert';
            
            // Mostrar a palavra completa
            document.getElementById('word-display').textContent = 
                hangmanGame.selectedWord.split('').join(' ');
            
            // Desabilitar botões de letras
            document.querySelectorAll('.letter-btn').forEach(button => {
                button.disabled = true;
            });
        }
    }
    
    // Desabilitar botão da letra
    document.querySelector(`.letter-btn[data-letter="${letter}"]`).disabled = true;
}

// Atualizar desenho da forca
function updateHangmanDrawing() {
    // Ordem correta das partes do boneco
    const parts = [
       'stage-base', 'stage-pole', 'stage-beam','stage-rope','stage-head','stage-body','stage-left-arm', 
        'stage-right-arm','stage-left-leg','stage-right-leg' 
    ];
    
    // Resetar todas as partes primeiro
    parts.forEach(part => {
        document.getElementById(part).style.display = 'none';
    });
    
    // Mostrar partes com base no número de erros (em ordem)
    for (let i = 0; i <= hangmanGame.wrongGuesses && i < parts.length; i++) {
        if (i < parts.length) {
            document.getElementById(parts[i]).style.display = 'block';
        }
    }
}

// Mostrar dica
function showHint() {
    if (hangmanGame.gameOver || !hangmanGame.hint) return;
    
    document.getElementById('game-message').textContent = `Dica: ${hangmanGame.hint}`;
    document.getElementById('game-message').className = 'game-message info-alert';
    
    // Desabilitar botão de dica após o uso
    document.getElementById('hint-btn').disabled = true;
    
    // Reativar após 5 segundos
    setTimeout(() => {
        document.getElementById('game-message').textContent = '';
        document.getElementById('game-message').className = 'game-message';
    }, 5000);
}

// Adicionar equação ao histórico
function addToHistory(a, b, c, rootsText, rootsType) {
    const timestamp = new Date().toLocaleString();
    const equation = `${a}x² ${b >= 0 ? '+' : ''}${b}x ${c >= 0 ? '+' : ''}${c} = 0`;
    
    const historyItem = {
        id: Date.now(),
        timestamp,
        equation,
        roots: rootsText,
        rootsType,
        a, b, c
    };
    
    equationHistory.unshift(historyItem);
    
    // Manter apenas os últimos 10 itens
    if (equationHistory.length > 10) {
        equationHistory = equationHistory.slice(0, 10);
    }
    
    // Salvar no localStorage
    localStorage.setItem('equationHistory', JSON.stringify(equationHistory));
    
    // Atualizar display do histórico
    updateHistoryDisplay();
}

// Adicionar exemplo ao histórico
function addExampleToHistory() {
    const exampleItem = {
        id: 1,
        timestamp: new Date().toLocaleString(),
        equation: "1x² -3x + 2 = 0",
        roots: "x₁ = 2.0000<br>x₂ = 1.0000",
        rootsType: "reais_distintas",
        a: 1, b: -3, c: 2
    };
    
    equationHistory.push(exampleItem);
    updateHistoryDisplay();
}

// Carregar histórico do localStorage
function loadHistory() {
    const savedHistory = localStorage.getItem('equationHistory');
    
    if (savedHistory) {
        equationHistory = JSON.parse(savedHistory);
        updateHistoryDisplay();
    }
}

// Atualizar display do histórico
function updateHistoryDisplay() {
    historyContainer.innerHTML = '';
    
    if (equationHistory.length === 0) {
        historyContainer.innerHTML = '<div class="history-placeholder"><p>Nenhum cálculo realizado ainda.</p></div>';
        return;
    }
    
    equationHistory.forEach(item => {
        const historyItem = document.createElement('div');
        historyItem.className = 'history-item';
        
        // Determinar cor baseado no tipo de raízes
        let rootClass = '';
        if (item.rootsType === 'reais_distintas') rootClass = 'success-alert';
        if (item.rootsType === 'real_dupla') rootClass = 'warning-alert';
        if (item.rootsType === 'complexas') rootClass = 'info-alert';
        
        historyItem.innerHTML = `
            <div>
                <div class="history-equation">${item.equation}</div>
                <small>${item.timestamp}</small>
            </div>
            <div class="history-roots ${rootClass}">${item.roots.split('<br>')[0]}</div>
        `;
        
        // Adicionar evento para recarregar esta equação
        historyItem.addEventListener('click', () => {
            coefA.value = item.a;
            coefB.value = item.b;
            coefC.value = item.c;
            updateEquationPreview();
            calculateRoots();
            showAlert('Equação carregada do histórico.', 'info');
        });
        
        historyContainer.appendChild(historyItem);
    });
}

// Limpar histórico
function clearHistory() {
    if (equationHistory.length === 0) return;
    
    if (confirm('Tem certeza que deseja limpar todo o histórico?')) {
        equationHistory = [];
        localStorage.removeItem('equationHistory');
        updateHistoryDisplay();
        showAlert('Histórico limpo com sucesso.', 'success');
    }
}

// Mostrar alerta
function showAlert(message, type) {
    const alert = document.createElement('div');
    alert.className = `alert ${type}-alert`;
    alert.innerHTML = `
        <i class="fas fa-${getAlertIcon(type)}"></i>
        <p>${message}</p>
    `;
    
    alertsContainer.appendChild(alert);
    
    // Remover alerta após 5 segundos
    setTimeout(() => {
        alert.style.opacity = '0';
        alert.style.transform = 'translateX(100%)';
        
        setTimeout(() => {
            if (alert.parentNode) {
                alert.parentNode.removeChild(alert);
            }
        }, 300);
    }, 5000);
}

// Obter ícone do alerta
function getAlertIcon(type) {
    switch(type) {
        case 'error': return 'exclamation-circle';
        case 'success': return 'check-circle';
        case 'warning': return 'exclamation-triangle';
        case 'info': return 'info-circle';
        default: return 'info-circle';
    }
}

// Criar conteúdo dos alertas
function createAlertsContent() {
    alertsContent.innerHTML = `
        <h4>Possíveis Erros e Soluções</h4>
        
        <div class="alert error-alert">
            <i class="fas fa-exclamation-circle"></i>
            <div>
                <strong>Coeficiente "a" igual a zero</strong>
                <p>Uma equação quadrática requer que o coeficiente "a" seja diferente de zero. 
                Se a = 0, a equação se torna linear (de primeiro grau).</p>
            </div>
        </div>
        
        <div class="alert warning-alert">
            <i class="fas fa-exclamation-triangle"></i>
            <div>
                <strong>Valores não numéricos</strong>
                <p>Certifique-se de inserir apenas números nos campos dos coeficientes. 
                Letras, símbolos ou campos vazios não são permitidos.</p>
            </div>
        </div>
        
        <div class="alert info-alert">
            <i class="fas fa-info-circle"></i>
            <div>
                <strong>Raízes complexas</strong>
                <p>Quando o discriminante (Δ) é negativo, a equação possui raízes complexas. 
                Isso significa que a parábola não intercepta o eixo X. As raízes são números 
                complexos conjugados (exemplo: 2 + 3i e 2 - 3i).</p>
            </div>
        </div>
        
        <div class="alert success-alert">
            <i class="fas fa-check-circle"></i>
            <div>
                <strong>Dicas para melhor uso</strong>
                <ul>
                    <li>Use o botão "Exemplo Aleatório" para praticar com diferentes equações.</li>
                    <li>Clique em qualquer item do histórico para recarregá-lo.</li>
                    <li>Use entrada por voz em um ambiente silencioso para melhor reconhecimento.</li>
                    <li>No modo escuro, o gráfico se ajusta automaticamente.</li>
                </ul>
            </div>
        </div>
    `;
}

// Criar conteúdo do README
function createReadmeContent() {
    readmeContent.innerHTML = `
        <h3>Equação Quadrática Solver - Manual do Usuário</h3>
        
        <h4>1. Introdução</h4>
        <p>Esta ferramenta educacional permite resolver equações quadráticas da forma <strong>ax² + bx + c = 0</strong> 
        usando a fórmula de Bhaskara. Além de calcular as raízes, a ferramenta fornece uma representação gráfica 
        da parábola e explicações detalhadas sobre os conceitos matemáticos envolvidos.</p>
        
        <h4>2. Como Usar</h4>
        <ol>
            <li><strong>Insira os coeficientes</strong> a, b e c nos campos correspondentes.</li>
            <li><strong>Clique em "Calcular Raízes"</strong> para resolver a equação.</li>
            <li><strong>Veja os resultados</strong> que incluem as raízes, o valor do discriminante (Δ) e sua interpretação.</li>
            <li><strong>Observe o gráfico</strong> da parábola com as raízes marcadas (quando reais).</li>
        </ol>
        
        <h4>3. Recursos Disponíveis</h4>
        <ul>
            <li><strong>Histórico de cálculos</strong>: Mantém um registro das últimas equações resolvidas.</li>
            <li><strong>Entrada por voz</strong>: Permite inserir coeficientes por comando de voz.</li>
            <li><strong>Modo claro/escuro</strong>: Alterna entre temas para melhor conforto visual.</li>
            <li><strong>Gráfico interativo</strong>: Mostra a parábola e a posição das raízes.</li>
            <li><strong>Jogo da Forca</strong>: Jogo educativo com termos matemáticos.</li>
            <li><strong>QR Code</strong>: Para acessar a ferramenta facilmente pelo celular.</li>
        </ul>
        
        <h4>4. Explicações Matemáticas</h4>
        <p>A fórmula de Bhaskara é:</p>
        <p style="text-align: center; font-size: 1.2rem;">x = [-b ± √(b² - 4ac)] / 2a</p>
        <p>O discriminante (Δ = b² - 4ac) determina a natureza das raízes:</p>
        <ul>
            <li><strong>Δ > 0</strong>: Duas raízes reais distintas</li>
            <li><strong>Δ = 0</strong>: Uma raiz real dupla</li>
            <li><strong>Δ < 0</strong>: Duas raízes complexas conjugadas</li>
        </ul>
        
        <h4>5. Desenvolvedor</h4>
        <p>Esta ferramenta foi desenvolvida como parte de um projeto educacional para ajudar estudantes 
        a entenderem melhor as equações quadráticas e a fórmula de Bhaskara.</p>
        
        <p><strong>Objetivo educacional:</strong> Tornar conceitos matemáticos complexos mais acessíveis 
        e interativos através da tecnologia.</p>
    `;
}