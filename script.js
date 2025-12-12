// Estado da aplicação
let participants = [];
let gabarito = {};
let guesses = [];
let gabaritoLocked = false;

// Carregar dados do localStorage ao iniciar
function loadFromStorage() {
    const savedParticipants = localStorage.getItem('participants');
    const savedGabarito = localStorage.getItem('gabarito');
    const savedGuesses = localStorage.getItem('guesses');
    const savedLocked = localStorage.getItem('gabaritoLocked');

    if (savedParticipants) {
        participants = JSON.parse(savedParticipants);
        updateParticipantsList();
    }

    if (savedGabarito) {
        gabarito = JSON.parse(savedGabarito);
        gabaritoLocked = savedLocked === 'true';
        if (gabaritoLocked && Object.keys(gabarito).length > 0) {
            showGabaritoSection();
            if (gabaritoLocked) {
                lockGabarito();
            }
        }
    }

    if (savedGuesses) {
        guesses = JSON.parse(savedGuesses);
        updateGuessesList();
    }

    updateUI();
}

// Salvar no localStorage
function saveToStorage() {
    localStorage.setItem('participants', JSON.stringify(participants));
    localStorage.setItem('gabarito', JSON.stringify(gabarito));
    localStorage.setItem('guesses', JSON.stringify(guesses));
    localStorage.setItem('gabaritoLocked', gabaritoLocked.toString());
}

// Adicionar participante
function addParticipant() {
    const input = document.getElementById('participant-name');
    const name = input.value.trim();

    if (!name) {
        alert('Por favor, digite um nome!');
        return;
    }

    if (participants.includes(name)) {
        alert('Este nome já foi adicionado!');
        input.value = '';
        return;
    }

    participants.push(name);
    input.value = '';
    updateParticipantsList();
    saveToStorage();
    updateUI();
}

// Remover participante
function removeParticipant(name) {
    if (gabaritoLocked) {
        alert('Não é possível remover participantes após o gabarito ter sido salvo!');
        return;
    }

    participants = participants.filter(p => p !== name);
    
    // Remover do gabarito se existir
    if (gabarito[name]) {
        delete gabarito[name];
    }
    
    // Remover como opção de destino no gabarito
    Object.keys(gabarito).forEach(key => {
        if (gabarito[key] === name) {
            delete gabarito[key];
        }
    });

    updateParticipantsList();
    saveToStorage();
    updateUI();
}

// Atualizar lista de participantes
function updateParticipantsList() {
    const list = document.getElementById('participants-list');
    list.innerHTML = '';

    participants.forEach(name => {
        const tag = document.createElement('div');
        tag.className = 'participant-tag';
        tag.innerHTML = `
            <span>${name}</span>
            ${!gabaritoLocked ? `<button class="remove" onclick="removeParticipant('${name}')" title="Remover">×</button>` : ''}
        `;
        list.appendChild(tag);
    });
}

// Atualizar UI baseado no estado
function updateUI() {
    if (participants.length >= 2) {
        document.getElementById('gabarito-section').style.display = 'block';
        if (!gabaritoLocked) {
            updateGabaritoForm();
        }
    } else {
        document.getElementById('gabarito-section').style.display = 'none';
    }

    if (gabaritoLocked && Object.keys(gabarito).length > 0) {
        document.getElementById('guesses-section').style.display = 'block';
        updateGuessesForm();
    } else {
        document.getElementById('guesses-section').style.display = 'none';
    }

    if (guesses.length > 0 && gabaritoLocked) {
        document.getElementById('results-section').style.display = 'block';
        showResults();
    } else {
        document.getElementById('results-section').style.display = 'none';
    }
}

// Mostrar seção de gabarito
function showGabaritoSection() {
    document.getElementById('gabarito-section').style.display = 'block';
}

// Atualizar formulário de gabarito
function updateGabaritoForm() {
    const form = document.getElementById('gabarito-form');
    form.innerHTML = '';

    participants.forEach(person => {
        const item = document.createElement('div');
        item.className = 'gabarito-item';
        
        const select = document.createElement('select');
        select.id = `gabarito-${person}`;
        select.innerHTML = '<option value="">Selecione...</option>';
        
        // Adicionar opções (pode tirar qualquer um, exceto ele mesmo)
        participants.forEach(target => {
            if (target !== person) {
                const option = document.createElement('option');
                option.value = target;
                option.textContent = target;
                if (gabarito[person] === target) {
                    option.selected = true;
                }
                select.appendChild(option);
            }
        });

        // Adicionar event listener para atualizar outros selects quando houver mudança
        select.addEventListener('change', function() {
            updateGabaritoOptions();
            // Salvar no gabarito temporário
            if (select.value) {
                gabarito[person] = select.value;
            } else {
                delete gabarito[person];
            }
            saveToStorage();
        });

        item.innerHTML = `
            <strong>${person}</strong>
            <span class="arrow">→</span>
        `;
        item.appendChild(select);
        form.appendChild(item);
    });

    // Atualizar opções baseado nas seleções atuais
    updateGabaritoOptions();
}

// Atualizar opções dos selects do gabarito removendo pessoas já selecionadas
function updateGabaritoOptions() {
    // Obter todas as pessoas já selecionadas
    const selectedPeople = new Set();
    participants.forEach(person => {
        const select = document.getElementById(`gabarito-${person}`);
        if (select && select.value) {
            selectedPeople.add(select.value);
        }
    });

    // Atualizar cada select
    participants.forEach(person => {
        const select = document.getElementById(`gabarito-${person}`);
        if (!select) return;

        const currentValue = select.value;
        
        // Limpar e recriar opções
        select.innerHTML = '<option value="">Selecione...</option>';
        
        participants.forEach(target => {
            if (target !== person) {
                // Se a pessoa já foi selecionada por outro, não mostrar (exceto se for a seleção atual deste campo)
                const isSelectedByOthers = selectedPeople.has(target) && target !== currentValue;
                
                if (!isSelectedByOthers) {
                    const option = document.createElement('option');
                    option.value = target;
                    option.textContent = target;
                    if (currentValue === target) {
                        option.selected = true;
                    }
                    select.appendChild(option);
                }
            }
        });
    });
}

// Salvar gabarito
function saveGabarito() {
    const newGabarito = {};
    let isValid = true;

    participants.forEach(person => {
        const select = document.getElementById(`gabarito-${person}`);
        const selected = select.value;

        if (!selected) {
            isValid = false;
            alert(`Por favor, selecione quem ${person} tirou!`);
            return;
        }

        newGabarito[person] = selected;
    });

    if (!isValid) {
        return;
    }

    // Verificar se todos os participantes foram sorteados
    const allTargets = Object.values(newGabarito);
    const uniqueTargets = [...new Set(allTargets)];

    if (uniqueTargets.length !== participants.length) {
        alert('Erro: Alguns participantes não foram sorteados ou há duplicatas!');
        return;
    }

    gabarito = newGabarito;
    gabaritoLocked = true;
    lockGabarito();
    saveToStorage();
    updateUI();
    alert('Gabarito salvo com sucesso! Agora não é mais possível alterá-lo.');
}

// Bloquear gabarito
function lockGabarito() {
    const form = document.getElementById('gabarito-form');
    form.classList.add('locked');
    
    // Mostrar gabarito de forma somente leitura
    form.innerHTML = '';
    participants.forEach(person => {
        const item = document.createElement('div');
        item.className = 'gabarito-item';
        item.innerHTML = `
            <strong>${person}</strong>
            <span class="arrow">→</span>
            <strong>${gabarito[person]}</strong>
        `;
        form.appendChild(item);
    });

    document.getElementById('save-gabarito-btn').style.display = 'none';
}

// Atualizar formulário de tentativas
function updateGuessesForm() {
    const form = document.getElementById('guesses-form');
    form.innerHTML = '';

    participants.forEach(person => {
        const item = document.createElement('div');
        item.className = 'guess-item';
        
        const select = document.createElement('select');
        select.id = `guess-${person}`;
        select.innerHTML = '<option value="">Selecione...</option>';
        
        participants.forEach(target => {
            if (target !== person) {
                const option = document.createElement('option');
                option.value = target;
                option.textContent = target;
                select.appendChild(option);
            }
        });

        item.innerHTML = `
            <strong>${person}</strong>
            <span class="arrow">→</span>
        `;
        item.appendChild(select);
        form.appendChild(item);
    });
}

// Submeter tentativa
function submitGuess() {
    const guess = {};
    let isValid = true;

    participants.forEach(person => {
        const select = document.getElementById(`guess-${person}`);
        const selected = select.value;

        if (!selected) {
            isValid = false;
            alert(`Por favor, selecione quem você acha que ${person} tirou!`);
            return;
        }

        guess[person] = selected;
    });

    if (!isValid) {
        return;
    }

    // Verificar se todos os participantes foram sorteados
    const allTargets = Object.values(guess);
    const uniqueTargets = [...new Set(allTargets)];

    if (uniqueTargets.length !== participants.length) {
        alert('Erro: Alguns participantes não foram sorteados ou há duplicatas na sua tentativa!');
        return;
    }

    // Adicionar timestamp para identificar tentativas
    const guessWithId = {
        id: Date.now(),
        guess: guess,
        timestamp: new Date().toLocaleString('pt-BR')
    };

    guesses.push(guessWithId);
    saveToStorage();
    updateGuessesList();
    showResults();
    
    // Limpar formulário
    participants.forEach(person => {
        const select = document.getElementById(`guess-${person}`);
        select.value = '';
    });

    alert('Tentativa enviada! Veja os resultados abaixo.');
}

// Atualizar lista de tentativas
function updateGuessesList() {
    const list = document.getElementById('guesses-list');
    if (guesses.length === 0) {
        list.innerHTML = '<p style="text-align: center; color: #666;">Nenhuma tentativa ainda. Seja o primeiro a tentar!</p>';
        return;
    }

    list.innerHTML = '';
    guesses.forEach((guessData, index) => {
        const card = document.createElement('div');
        card.className = 'guess-card';
        
        const score = calculateScore(guessData.guess);
        const total = participants.length;
        
        card.innerHTML = `
            <h3>Tentativa ${index + 1} - ${guessData.timestamp}</h3>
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

// Mostrar resultados
function showResults() {
    if (!gabaritoLocked || guesses.length === 0) {
        return;
    }

    const resultsContent = document.getElementById('results-content');
    resultsContent.innerHTML = '';

    // Resumo geral
    const summary = document.createElement('div');
    summary.className = 'result-card';
    summary.innerHTML = `
        <h3>📊 Resumo Geral</h3>
        <p><strong>Total de tentativas:</strong> ${guesses.length}</p>
        <p><strong>Participantes:</strong> ${participants.length}</p>
    `;
    resultsContent.appendChild(summary);

    // Melhor tentativa
    let bestScore = 0;
    let bestGuess = null;
    guesses.forEach(guessData => {
        const score = calculateScore(guessData.guess);
        if (score > bestScore) {
            bestScore = score;
            bestGuess = guessData;
        }
    });

    if (bestGuess) {
        const bestCard = document.createElement('div');
        bestCard.className = 'result-card';
        bestCard.innerHTML = `
            <h3>🏆 Melhor Tentativa</h3>
            <div class="score">${bestScore}/${participants.length} acertos</div>
            <div class="pairs-list">
                ${participants.map(person => {
                    const guessed = bestGuess.guess[person];
                    const correct = gabarito[person];
                    const isCorrect = guessed === correct;
                    
                    return `
                        <div class="pair-item ${isCorrect ? 'correct' : 'incorrect'}">
                            <span><strong>${person}</strong> → ${guessed}</span>
                            <span>${isCorrect ? '✓' : `✗ (Correto: ${correct})`}</span>
                        </div>
                    `;
                }).join('')}
            </div>
        `;
        resultsContent.appendChild(bestCard);
    }

    // Gabarito final
    const gabaritoCard = document.createElement('div');
    gabaritoCard.className = 'result-card';
    gabaritoCard.innerHTML = `
        <h3>✅ Gabarito Final</h3>
        <div class="pairs-list">
            ${participants.map(person => `
                <div class="pair-item correct">
                    <span><strong>${person}</strong> → ${gabarito[person]}</span>
                </div>
            `).join('')}
        </div>
    `;
    resultsContent.appendChild(gabaritoCard);

    document.getElementById('results-section').style.display = 'block';
}

// Resetar aplicação
function resetApp() {
    if (confirm('Tem certeza que deseja resetar tudo? Todos os dados serão perdidos!')) {
        participants = [];
        gabarito = {};
        guesses = [];
        gabaritoLocked = false;
        
        localStorage.clear();
        
        document.getElementById('participants-list').innerHTML = '';
        document.getElementById('gabarito-section').style.display = 'none';
        document.getElementById('guesses-section').style.display = 'none';
        document.getElementById('results-section').style.display = 'none';
        
        updateUI();
    }
}

// Permitir Enter para adicionar participante
document.addEventListener('DOMContentLoaded', function() {
    const input = document.getElementById('participant-name');
    if (input) {
        input.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                addParticipant();
            }
        });
    }
    
    loadFromStorage();
});

