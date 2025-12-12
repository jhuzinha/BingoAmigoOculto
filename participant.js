// Estado
let roomId = null;
let participants = [];
let gabarito = {};

// Carregar dados da sala
function loadRoom() {
    const urlParams = new URLSearchParams(window.location.search);
    roomId = urlParams.get('room');
    
    if (!roomId) {
        showError();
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
        const gabaritoLocked = data.gabaritoLocked || false;

        if (participants.length < 2) {
            showError('A sala ainda não está configurada completamente.');
            return;
        }

        // Permitir tentativas mesmo sem gabarito
        document.getElementById('loading-section').style.display = 'none';
        document.getElementById('guess-section').style.display = 'block';
        document.getElementById('room-title').textContent = data.name || 'Amigo Oculto';
        
        if (!gabaritoLocked) {
            // Mostrar aviso que o gabarito ainda não foi configurado
            const guessSection = document.getElementById('guess-section');
            const info = document.createElement('div');
            info.className = 'info';
            info.style.marginBottom = '20px';
            info.innerHTML = '💡 <strong>Faça suas tentativas!</strong> O gabarito será revelado depois que todos responderem.';
            guessSection.insertBefore(info, guessSection.querySelector('h2').nextSibling);
        }
        
        updateGuessesForm();
    });
}

// Mostrar erro
function showError(message) {
    document.getElementById('loading-section').style.display = 'none';
    document.getElementById('error-section').style.display = 'block';
    if (message) {
        document.querySelector('#error-section p').textContent = message;
    }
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
    // Verificar nome
    const playerName = document.getElementById('player-name').value.trim();
    if (!playerName) {
        alert('Por favor, digite seu nome!');
        return;
    }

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

    const allTargets = Object.values(guess);
    const uniqueTargets = [...new Set(allTargets)];

    if (uniqueTargets.length !== participants.length) {
        alert('Erro: Alguns participantes não foram sorteados ou há duplicatas na sua tentativa!');
        return;
    }

    // Verificar se é modo local
    if (roomId && roomId.startsWith('local-')) {
        // Salvar no localStorage
        const guessData = {
            playerName: playerName,
            guess: guess,
            timestamp: Date.now(),
            timestampReadable: new Date().toLocaleString('pt-BR')
        };
        
        const localGuesses = JSON.parse(localStorage.getItem(`room_${roomId}_guesses`) || '[]');
        localGuesses.push(guessData);
        localStorage.setItem(`room_${roomId}_guesses`, JSON.stringify(localGuesses));
        
        // Limpar formulário
        participants.forEach(person => {
            const select = document.getElementById(`guess-${person}`);
            select.value = '';
        });

        // Mostrar mensagem de sucesso
        document.getElementById('success-message').style.display = 'block';
        setTimeout(() => {
            document.getElementById('success-message').style.display = 'none';
        }, 3000);
    } else if (typeof database !== 'undefined' && database) {
        // Salvar tentativa no Firebase
        const guessData = {
            playerName: playerName,
            guess: guess,
            timestamp: firebase.database.ServerValue.TIMESTAMP,
            timestampReadable: new Date().toLocaleString('pt-BR')
        };

        database.ref(`rooms/${roomId}/guesses`).push(guessData).then(() => {
            // Limpar formulário
            participants.forEach(person => {
                const select = document.getElementById(`guess-${person}`);
                select.value = '';
            });

            // Mostrar mensagem de sucesso
            document.getElementById('success-message').style.display = 'block';
            setTimeout(() => {
                document.getElementById('success-message').style.display = 'none';
            }, 3000);
        }).catch(error => {
            console.error('Erro ao salvar tentativa:', error);
            alert('Erro ao enviar tentativa. Tente novamente.');
        });
    } else {
        alert('Erro: Sistema não configurado!');
    }
}

// Inicializar
document.addEventListener('DOMContentLoaded', function() {
    loadRoom();
});

