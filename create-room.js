// Estado da aplicação
let currentRoomId = null;
let participants = [];
let gabarito = {};
let gabaritoLocked = false;

// Gerar ID único para a sala
function generateRoomId() {
    return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

// Verificar se Firebase está configurado
function isFirebaseConfigured() {
    try {
        return typeof database !== 'undefined' && 
               database !== null &&
               firebaseConfig && 
               firebaseConfig.apiKey !== "SUA_API_KEY" && 
               firebaseConfig.databaseURL !== "https://SEU_PROJETO-default-rtdb.firebaseio.com/";
    } catch (e) {
        return false;
    }
}

// Criar nova sala
function createRoom() {
    const roomName = document.getElementById('room-name').value.trim();
    
    if (!roomName) {
        alert('Por favor, digite um nome para a sala!');
        return;
    }

    // Verificar se Firebase está configurado
    if (!isFirebaseConfigured()) {
        alert('⚠️ Firebase não configurado!\n\nPor favor, configure o Firebase antes de usar:\n\n1. Abra o arquivo FIREBASE_SETUP.md\n2. Siga as instruções para configurar o Firebase\n3. Atualize o arquivo firebase-config.js com suas credenciais\n\nOu use a versão local (sem compartilhamento) clicando em "Usar Modo Local"');
        return;
    }

    currentRoomId = generateRoomId();
    
    // Criar sala no Firebase
    database.ref(`rooms/${currentRoomId}`).set({
        name: roomName,
        participants: [],
        gabarito: {},
        gabaritoLocked: false,
        createdAt: firebase.database.ServerValue.TIMESTAMP
    }).then(() => {
        document.getElementById('create-room-section').style.display = 'none';
        document.getElementById('participants-section').style.display = 'block';
        updateUI();
    }).catch(error => {
        console.error('Erro ao criar sala:', error);
        alert('Erro ao criar sala: ' + error.message + '\n\nVerifique se o Firebase está configurado corretamente.');
    });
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
    
    // Salvar no Firebase ou localStorage
    if (currentRoomId && currentRoomId.startsWith('local-')) {
        // Modo local
        const roomData = JSON.parse(localStorage.getItem(`room_${currentRoomId}`) || '{}');
        roomData.participants = participants;
        localStorage.setItem(`room_${currentRoomId}`, JSON.stringify(roomData));
    } else if (isFirebaseConfigured()) {
        // Firebase
        database.ref(`rooms/${currentRoomId}/participants`).set(participants);
    }
    
    updateParticipantsList();
}

// Remover participante
function removeParticipant(name) {
    if (gabaritoLocked) {
        alert('Não é possível remover participantes após o gabarito ter sido salvo!');
        return;
    }

    participants = participants.filter(p => p !== name);
    
    // Salvar no Firebase ou localStorage
    if (currentRoomId && currentRoomId.startsWith('local-')) {
        const roomData = JSON.parse(localStorage.getItem(`room_${currentRoomId}`) || '{}');
        roomData.participants = participants;
        localStorage.setItem(`room_${currentRoomId}`, JSON.stringify(roomData));
    } else if (isFirebaseConfigured()) {
        database.ref(`rooms/${currentRoomId}/participants`).set(participants);
    }
    
    updateParticipantsList();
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

// Finalizar participantes
function finishParticipants() {
    if (participants.length < 2) {
        alert('Adicione pelo menos 2 participantes!');
        return;
    }

    // Salvar participantes finalizados
    if (currentRoomId && currentRoomId.startsWith('local-')) {
        const roomData = JSON.parse(localStorage.getItem(`room_${currentRoomId}`) || '{}');
        roomData.participants = participants;
        localStorage.setItem(`room_${currentRoomId}`, JSON.stringify(roomData));
    } else if (isFirebaseConfigured()) {
        database.ref(`rooms/${currentRoomId}/participants`).set(participants);
    }

    // Mostrar links de compartilhamento
    showShareSection();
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

        select.addEventListener('change', function() {
            updateGabaritoOptions();
            if (select.value) {
                gabarito[person] = select.value;
            } else {
                delete gabarito[person];
            }
            
            // Salvar no Firebase ou localStorage
            if (currentRoomId && currentRoomId.startsWith('local-')) {
                const roomData = JSON.parse(localStorage.getItem(`room_${currentRoomId}`) || '{}');
                roomData.gabarito = gabarito;
                localStorage.setItem(`room_${currentRoomId}`, JSON.stringify(roomData));
            } else if (isFirebaseConfigured()) {
                database.ref(`rooms/${currentRoomId}/gabarito`).set(gabarito);
            }
        });

        item.innerHTML = `
            <strong>${person}</strong>
            <span class="arrow">→</span>
        `;
        item.appendChild(select);
        form.appendChild(item);
    });

    updateGabaritoOptions();
}

// Atualizar opções dos selects do gabarito
function updateGabaritoOptions() {
    const selectedPeople = new Set();
    participants.forEach(person => {
        const select = document.getElementById(`gabarito-${person}`);
        if (select && select.value) {
            selectedPeople.add(select.value);
        }
    });

    participants.forEach(person => {
        const select = document.getElementById(`gabarito-${person}`);
        if (!select) return;

        const currentValue = select.value;
        select.innerHTML = '<option value="">Selecione...</option>';
        
        participants.forEach(target => {
            if (target !== person) {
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

    const allTargets = Object.values(newGabarito);
    const uniqueTargets = [...new Set(allTargets)];

    if (uniqueTargets.length !== participants.length) {
        alert('Erro: Alguns participantes não foram sorteados ou há duplicatas!');
        return;
    }

    gabarito = newGabarito;
    gabaritoLocked = true;
    
    // Salvar no Firebase ou localStorage
    if (currentRoomId && currentRoomId.startsWith('local-')) {
        // Modo local
        const roomData = JSON.parse(localStorage.getItem(`room_${currentRoomId}`) || '{}');
        roomData.gabarito = gabarito;
        roomData.gabaritoLocked = true;
        localStorage.setItem(`room_${currentRoomId}`, JSON.stringify(roomData));
        
        lockGabarito();
        alert('Gabarito salvo com sucesso! (Modo Local - dados salvos apenas no seu navegador)');
        // No modo local, não há compartilhamento
        document.getElementById('share-section').style.display = 'none';
    } else if (isFirebaseConfigured()) {
        // Firebase
        database.ref(`rooms/${currentRoomId}`).update({
            gabarito: gabarito,
            gabaritoLocked: true
        }).then(() => {
            lockGabarito();
            showShareSection();
            alert('Gabarito salvo com sucesso! Agora você pode compartilhar os links.');
        }).catch(error => {
            alert('Erro ao salvar gabarito: ' + error.message);
        });
    } else {
        alert('Erro: Firebase não configurado!');
    }
}

// Bloquear gabarito
function lockGabarito() {
    const form = document.getElementById('gabarito-form');
    form.classList.add('locked');
    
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

// Mostrar seção de compartilhamento
function showShareSection() {
    const baseUrl = window.location.origin + window.location.pathname.replace('index.html', '');
    const participantUrl = `${baseUrl}participant.html?room=${currentRoomId}`;
    const adminUrl = `${baseUrl}admin.html?room=${currentRoomId}`;
    
    document.getElementById('participant-link').value = participantUrl;
    document.getElementById('admin-link').value = adminUrl;
    document.getElementById('share-section').style.display = 'block';
    document.getElementById('participants-section').style.display = 'block';
}

// Copiar link
function copyLink(inputId) {
    const input = document.getElementById(inputId);
    input.select();
    document.execCommand('copy');
    alert('Link copiado para a área de transferência!');
}

// Ir para página de admin
function goToAdmin() {
    window.location.href = `admin.html?room=${currentRoomId}`;
}

// Atualizar UI
function updateUI() {
    // UI já é atualizada pelas funções específicas
}

// Carregar dados do Firebase quando houver roomId na URL
function loadRoomData() {
    const urlParams = new URLSearchParams(window.location.search);
    const roomId = urlParams.get('room');
    
    if (roomId) {
        currentRoomId = roomId;
        
        // Verificar se é modo local
        if (roomId.startsWith('local-')) {
            const roomData = JSON.parse(localStorage.getItem(`room_${roomId}`) || '{}');
            if (roomData && Object.keys(roomData).length > 0) {
                participants = roomData.participants || [];
                gabarito = roomData.gabarito || {};
                gabaritoLocked = roomData.gabaritoLocked || false;
                
                updateParticipantsList();
                
                if (participants.length >= 2) {
                    document.getElementById('participants-section').style.display = 'block';
                    document.getElementById('create-room-section').style.display = 'none';
                    
                    if (gabaritoLocked) {
                        document.getElementById('gabarito-section').style.display = 'block';
                        lockGabarito();
                    } else if (Object.keys(gabarito).length > 0) {
                        document.getElementById('gabarito-section').style.display = 'block';
                        updateGabaritoForm();
                    }
                }
            }
        } else if (isFirebaseConfigured()) {
            // Firebase
            database.ref(`rooms/${roomId}`).on('value', (snapshot) => {
                const data = snapshot.val();
                if (data) {
                    participants = data.participants || [];
                    gabarito = data.gabarito || {};
                    gabaritoLocked = data.gabaritoLocked || false;
                    
                    updateParticipantsList();
                    
                    if (participants.length >= 2) {
                        document.getElementById('participants-section').style.display = 'block';
                        document.getElementById('create-room-section').style.display = 'none';
                        
                        if (gabaritoLocked) {
                            document.getElementById('gabarito-section').style.display = 'block';
                            lockGabarito();
                            showShareSection();
                        } else if (Object.keys(gabarito).length > 0) {
                            document.getElementById('gabarito-section').style.display = 'block';
                            updateGabaritoForm();
                        }
                    }
                }
            });
        }
    }
}

// Modo local (sem Firebase)
function useLocalMode() {
    if (confirm('Modo Local: Os dados serão salvos apenas no seu navegador. Não será possível compartilhar com outras pessoas. Deseja continuar?')) {
        // Salvar flag de modo local
        localStorage.setItem('localMode', 'true');
        currentRoomId = 'local-' + Date.now();
        
        // Criar sala local
        const roomName = document.getElementById('room-name').value.trim() || 'Amigo Oculto Local';
        localStorage.setItem(`room_${currentRoomId}`, JSON.stringify({
            name: roomName,
            participants: [],
            gabarito: {},
            gabaritoLocked: false
        }));
        
        document.getElementById('create-room-section').style.display = 'none';
        document.getElementById('participants-section').style.display = 'block';
        updateUI();
    }
}

// Verificar Firebase ao carregar
function checkFirebaseConfig() {
    if (!isFirebaseConfigured()) {
        document.getElementById('firebase-warning').style.display = 'block';
    }
}

// Inicializar
document.addEventListener('DOMContentLoaded', function() {
    const input = document.getElementById('participant-name');
    if (input) {
        input.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                addParticipant();
            }
        });
    }
    
    checkFirebaseConfig();
    loadRoomData();
});

