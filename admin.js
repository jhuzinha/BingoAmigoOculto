// Estado
let roomId = null;
let participants = [];
let gabarito = {};
let guesses = [];
let gabaritoLocked = false;

// Carregar dados da sala
function loadRoom() {
    const urlParams = new URLSearchParams(window.location.search);
    roomId = urlParams.get('room');
    
    if (!roomId) {
        showError();
        return;
    }

    // Verificar se é modo local
    if (roomId.startsWith('local-')) {
        loadLocalRoom();
        return;
    }

    database.ref(`rooms/${roomId}`).on('value', (snapshot) => {
        const data = snapshot.val();
        
        if (!data) {
            showError();
            return;
        }

        participants = data.participants || [];
        gabarito = data.gabarito || {};
        gabaritoLocked = data.gabaritoLocked || false;

        if (participants.length < 2) {
            showError('A sala ainda não está configurada completamente.');
            return;
        }

        document.getElementById('loading-section').style.display = 'none';
        document.getElementById('admin-content').style.display = 'block';
        document.getElementById('room-title').textContent = data.name || 'Amigo Oculto';
        
        // Mostrar formulário de gabarito se não estiver configurado
        if (!gabaritoLocked) {
            document.getElementById('gabarito-config-section').style.display = 'block';
            document.getElementById('gabarito-display-section').style.display = 'none';
            updateGabaritoForm();
        } else {
            document.getElementById('gabarito-config-section').style.display = 'none';
            document.getElementById('gabarito-display-section').style.display = 'block';
            displayGabarito();
        }
        
        displayResponses();
    });

    // Escutar novas tentativas
    database.ref(`rooms/${roomId}/guesses`).on('value', (snapshot) => {
        guesses = [];
        snapshot.forEach((childSnapshot) => {
            const guessData = childSnapshot.val();
            guesses.push({
                id: childSnapshot.key,
                ...guessData
            });
        });
        displayResponses();
    });
}

// Carregar sala local
function loadLocalRoom() {
    const roomData = JSON.parse(localStorage.getItem(`room_${roomId}`) || '{}');
    
    if (!roomData || Object.keys(roomData).length === 0) {
        showError();
        return;
    }

    participants = roomData.participants || [];
    gabarito = roomData.gabarito || {};
    gabaritoLocked = roomData.gabaritoLocked || false;

    if (participants.length < 2) {
        showError('A sala ainda não está configurada completamente.');
        return;
    }

    document.getElementById('loading-section').style.display = 'none';
    document.getElementById('admin-content').style.display = 'block';
    document.getElementById('room-title').textContent = roomData.name || 'Amigo Oculto';
    
    // Mostrar formulário de gabarito se não estiver configurado
    if (!gabaritoLocked) {
        document.getElementById('gabarito-config-section').style.display = 'block';
        document.getElementById('gabarito-display-section').style.display = 'none';
        updateGabaritoForm();
    } else {
        document.getElementById('gabarito-config-section').style.display = 'none';
        document.getElementById('gabarito-display-section').style.display = 'block';
        displayGabarito();
    }
    
    // Carregar tentativas locais
    guesses = JSON.parse(localStorage.getItem(`room_${roomId}_guesses`) || '[]');
    displayResponses();
}

// Mostrar erro
function showError(message) {
    document.getElementById('loading-section').style.display = 'none';
    document.getElementById('error-section').style.display = 'block';
    if (message) {
        document.querySelector('#error-section p').textContent = message;
    }
}

// Exibir gabarito
function displayGabarito() {
    const display = document.getElementById('gabarito-display');
    display.innerHTML = '';
    
    participants.forEach(person => {
        const item = document.createElement('div');
        item.className = 'pair-item correct';
        item.innerHTML = `
            <span><strong>${person}</strong> → ${gabarito[person] || 'Não definido'}</span>
        `;
        display.appendChild(item);
    });
}

// Exibir ranking
function displayRanking() {
    if (!gabaritoLocked || guesses.length === 0) {
        document.getElementById('ranking-section').style.display = 'none';
        return;
    }

    // Calcular pontuação por jogador
    const playerScores = {};
    
    guesses.forEach(guessData => {
        const playerName = guessData.playerName || 'Anônimo';
        const score = calculateScore(guessData.guess);
        
        if (!playerScores[playerName]) {
            playerScores[playerName] = {
                name: playerName,
                bestScore: score,
                totalAttempts: 0,
                totalScore: 0
            };
        }
        
        playerScores[playerName].totalAttempts++;
        playerScores[playerName].totalScore += score;
        if (score > playerScores[playerName].bestScore) {
            playerScores[playerName].bestScore = score;
        }
    });

    // Converter para array e ordenar
    const ranking = Object.values(playerScores).sort((a, b) => {
        // Ordenar por melhor pontuação, depois por total de pontos
        if (b.bestScore !== a.bestScore) {
            return b.bestScore - a.bestScore;
        }
        return b.totalScore - a.totalScore;
    });

    const rankingList = document.getElementById('ranking-list');
    rankingList.innerHTML = '';

    if (ranking.length === 0) {
        rankingList.innerHTML = '<p style="text-align: center; color: #666; padding: 20px;">Nenhum ranking disponível.</p>';
        return;
    }

    ranking.forEach((player, index) => {
        const item = document.createElement('div');
        item.className = 'ranking-item';
        
        let medal = '';
        if (index === 0) medal = '🥇';
        else if (index === 1) medal = '🥈';
        else if (index === 2) medal = '🥉';
        
        const isWinner = index === 0 && player.bestScore === participants.length;
        
        item.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 15px; background: ${isWinner ? '#d4edda' : index < 3 ? '#fff3cd' : 'white'}; border-radius: 8px; margin: 8px 0; border: 2px solid ${isWinner ? '#28a745' : index < 3 ? '#ffc107' : '#e9ecef'};">
                <div>
                    <strong style="font-size: 1.2em;">${medal} ${index + 1}º - ${player.name}</strong>
                    ${isWinner ? '<span style="color: #28a745; font-weight: bold; margin-left: 10px;">🎉 BINGO! 🎉</span>' : ''}
                </div>
                <div style="text-align: right;">
                    <div style="font-size: 1.3em; font-weight: bold; color: #667eea;">${player.bestScore}/${participants.length}</div>
                    <div style="font-size: 0.9em; color: #666;">Melhor tentativa</div>
                    ${player.totalAttempts > 1 ? `<div style="font-size: 0.8em; color: #999; margin-top: 5px;">${player.totalAttempts} tentativas</div>` : ''}
                </div>
            </div>
        `;
        
        rankingList.appendChild(item);
    });

    document.getElementById('ranking-section').style.display = 'block';
}

// Exibir respostas
function displayResponses() {
    const list = document.getElementById('responses-list');
    const totalElement = document.getElementById('total-responses');
    const noGabaritoMsg = document.getElementById('no-gabarito-message');
    
    totalElement.textContent = guesses.length;
    
    if (guesses.length === 0) {
        list.innerHTML = '<p style="text-align: center; color: #666; padding: 20px;">Nenhuma tentativa ainda.</p>';
        noGabaritoMsg.style.display = 'none';
        return;
    }

    list.innerHTML = '';
    
    // Ordenar por timestamp (mais recente primeiro)
    guesses.sort((a, b) => {
        const timeA = a.timestamp || (a.id ? parseInt(a.id) : 0);
        const timeB = b.timestamp || (b.id ? parseInt(b.id) : 0);
        return timeB - timeA;
    });

    // Mostrar aviso se gabarito não estiver configurado
    if (!gabaritoLocked) {
        noGabaritoMsg.style.display = 'block';
    } else {
        noGabaritoMsg.style.display = 'none';
        displayRanking(); // Mostrar ranking quando gabarito estiver configurado
    }

    guesses.forEach((guessData, index) => {
        const card = document.createElement('div');
        card.className = 'guess-card';
        
        const playerName = guessData.playerName || 'Anônimo';
        
        if (gabaritoLocked) {
            const score = calculateScore(guessData.guess);
            const total = participants.length;
            
            card.innerHTML = `
                <h3>${playerName} - ${guessData.timestampReadable || 'Data não disponível'}</h3>
                <div class="score">Acertos: ${score}/${total}</div>
                <div class="pairs-list">
                    ${participants.map(person => {
                        const guessed = guessData.guess[person];
                        const correct = gabarito[person];
                        const isCorrect = guessed === correct;
                        
                        return `
                            <div class="pair-item ${isCorrect ? 'correct' : 'incorrect'}">
                                <span><strong>${person}</strong> → ${guessed}</span>
                                <span>${isCorrect ? '✓ Correto' : `✗ Correto: ${correct}`}</span>
                            </div>
                        `;
                    }).join('')}
                </div>
            `;
        } else {
            // Mostrar apenas as tentativas sem pontuação
            card.innerHTML = `
                <h3>${playerName} - ${guessData.timestampReadable || 'Data não disponível'}</h3>
                <div class="pairs-list">
                    ${participants.map(person => {
                        const guessed = guessData.guess[person];
                        return `
                            <div class="pair-item">
                                <span><strong>${person}</strong> → ${guessed}</span>
                            </div>
                        `;
                    }).join('')}
                </div>
            `;
        }
        
        list.appendChild(card);
    });
}

// Calcular pontuação
function calculateScore(guess) {
    let score = 0;
    participants.forEach(person => {
        if (guess[person] === gabarito[person]) {
            score++;
        }
    });
    return score;
}

// Inicializar
document.addEventListener('DOMContentLoaded', function() {
    loadRoom();
});

