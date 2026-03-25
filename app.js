document.addEventListener('DOMContentLoaded', () => {
    // Initialize Lucide Icons
    lucide.createIcons();

    // Elements
    const stepQuestion = document.getElementById('step-question');
    const stepDraw = document.getElementById('step-draw');
    const stepResult = document.getElementById('step-result');
    const userQuestionInput = document.getElementById('user-question');
    const btnStartDraw = document.getElementById('btn-start-draw');
    const btnAnalyze = document.getElementById('btn-analyze');
    const btnRestart = document.getElementById('btn-restart');
    const cardsContainer = document.querySelector('.cards-container');
    const drawInstructionDetail = document.getElementById('draw-instruction-detail');
    const displayQuestion = document.getElementById('display-question');
    const cardsResultContainer = document.getElementById('cards-display');
    const typingContent = document.getElementById('typing-content');
    const loadingSpinner = document.getElementById('loading-spinner');

    let userQuestion = "";
    let selectedCardIds = [];
    const MAX_CARDS = 3;
    const positions = ["過去 (Past)", "現在 (Present)", "未來 (Future)"];

    // Switch step utility
    const showStep = (stepElement) => {
        document.querySelectorAll('.step').forEach(el => el.classList.remove('active'));
        stepElement.classList.add('active');
    };

    // Step 1: Start Draw
    btnStartDraw.addEventListener('click', () => {
        userQuestion = userQuestionInput.value.trim();
        if (!userQuestion) {
            alert("請先輸入您的問題，讓宇宙能更好的理解您。");
            return;
        }
        
        // Setup Step 2
        setupDrawDeck();
        showStep(stepDraw);
    });

    // Setup 22 hidden cards for drawing
    const setupDrawDeck = () => {
        cardsContainer.innerHTML = '';
        selectedCardIds = [];
        btnAnalyze.classList.add('hidden');
        drawInstructionDetail.innerText = `(${"已抽取 0 / 3 張"})`;

        // Render 22 cards
        for (let i = 0; i < 22; i++) {
            const cardEl = document.createElement('div');
            cardEl.className = 'card';
            cardEl.dataset.index = i;
            
            cardEl.addEventListener('click', () => {
                if (selectedCardIds.length >= MAX_CARDS || cardEl.classList.contains('selected')) return;
                
                // Add select effect
                cardEl.classList.add('selected');
                selectedCardIds.push(i); // We just use index as a temporary ID
                
                drawInstructionDetail.innerText = `(已抽取 ${selectedCardIds.length} / 3 張)`;

                if (selectedCardIds.length === MAX_CARDS) {
                    btnAnalyze.classList.remove('hidden');
                }
            });
            
            cardsContainer.appendChild(cardEl);
        }
    };

    // Step 2: Go to Analyze
    btnAnalyze.addEventListener('click', () => {
        showStep(stepResult);
        displayQuestion.innerText = `「${userQuestion}」`;
        startAnalysis();
    });

    // Step 3: Analysis Logic
    const startAnalysis = async () => {
        // Shuffle and pick 3 actual cards from the deck
        let shuffled = [...tarotDeck].sort(() => 0.5 - Math.random());
        let drawnCards = shuffled.slice(0, MAX_CARDS);
        
        // Render cards initially hidden/animating
        cardsResultContainer.innerHTML = '';
        drawnCards.forEach((card, idx) => {
            const wrap = document.createElement('div');
            wrap.className = 'result-card-wrap';
            
            const positionEl = document.createElement('div');
            positionEl.className = 'result-card-position';
            positionEl.innerText = positions[idx];

            const cardEl = document.createElement('div');
            cardEl.className = 'result-card';
            cardEl.style.animationDelay = `${idx * 0.4}s`;
            
            cardEl.innerHTML = `
                <div class="result-card-roman">${card.roman}</div>
                <div class="result-card-name" style="z-index:2;">${card.name.split(' ')[0]}</div>
                <div style="font-size: 0.7rem; color:#fff; z-index:2; opacity:0.8">${card.keywords.slice(0,2).join(', ')}</div>
            `;

            wrap.appendChild(positionEl);
            wrap.appendChild(cardEl);
            cardsResultContainer.appendChild(wrap);
        });

        // Start Text Analysis Simulator
        typingContent.innerHTML = '';
        btnRestart.classList.add('hidden');
        loadingSpinner.classList.remove('hidden');

        // Simulate thinking delay
        await new Promise(r => setTimeout(r, 2000));
        loadingSpinner.classList.add('hidden');

        // Generate response string
        const responseText = generateReading(drawnCards, userQuestion);
        
        // Typewriter effect
        let index = 0;
        const typeChar = () => {
            if (index < responseText.length) {
                // Handle basic markdown/lines
                if (responseText[index] === '\n') {
                    typingContent.innerHTML += '<br>';
                } else if(responseText[index] === '#' && responseText[index+1] === '#') {
                    // Skip markdown hashes for simple formatting
                    index += 2; 
                    return typeChar();
                } else {
                    typingContent.innerHTML += responseText[index];
                }
                index++;
                // Randomize typing speed for realism
                setTimeout(typeChar, Math.random() * 30 + 10);
            } else {
                btnRestart.classList.remove('hidden');
            }
        };
        typeChar();
    };

    const generateReading = (cards, question) => {
        let text = `感受到您的問題：「${question}」。\n星辰為您牽引出了三張牌，讓我們逐步解析宇宙的暗示...\n\n`;

        text += `【第一張牌：${cards[0].name}】—— 代表您的「過去」或事物的「起因」\n`;
        text += `這張牌的核心意義是：${cards[0].keywords.join('、')}。\n${cards[0].meaning}\n\n`;

        text += `【第二張牌：${cards[1].name}】—— 代表您的「現在」或當下的「挑戰」\n`;
        text += `這張牌的核心意義是：${cards[1].keywords.join('、')}。\n${cards[1].meaning}\n\n`;

        text += `【第三張牌：${cards[2].name}】—— 代表您的「未來」或潛在的「結果」\n`;
        text += `這張牌的核心意義是：${cards[2].keywords.join('、')}。\n${cards[2].meaning}\n\n`;

        text += `🔮 【綜合解讀與建議】\n`;
        text += `從過去的『${cards[0].name.split(' ')[0]}』走到現在的『${cards[1].name.split(' ')[0]}』，您正處於一個關鍵的轉折期。面對您的問題，您需要注意當下方位與心境的調整。未來的『${cards[2].name.split(' ')[0]}』暗示著，只要您願意接納目前的狀態並做出相應的改變，事情的發展方向是充滿可能性的。請相信自己的選擇，並保持內心的平靜。`;

        return text;
    };

    // Restart
    btnRestart.addEventListener('click', () => {
        userQuestionInput.value = '';
        showStep(stepQuestion);
    });
});
