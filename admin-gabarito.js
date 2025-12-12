// Funções para configurar gabarito na página admin

// Atualizar formulário de gabarito
function updateGabaritoForm() {
    const form = document.getElementById('gabarito-form');
    if (!form) return;
    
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
            
            // Salvar temporariamente
            if (roomId && roomId.startsWith('local-')) {
                const roomData = JSON.parse(localStorage.getItem(`room_${roomId}`) || '{}');
                roomData.gabarito = gabarito;
                localStorage.setItem(`room_${roomId}`, JSON.stringify(roomData));
            } else if (typeof database !== 'undefined' && database) {
                database.ref(`rooms/${roomId}/gabarito`).set(gabarito);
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
    if (roomId && roomId.startsWith('local-')) {
        const roomData = JSON.parse(localStorage.getItem(`room_${roomId}`) || '{}');
        roomData.gabarito = gabarito;
        roomData.gabaritoLocked = true;
        localStorage.setItem(`room_${roomId}`, JSON.stringify(roomData));
        
        // Atualizar UI
        gabaritoLocked = true;
        document.getElementById('gabarito-config-section').style.display = 'none';
        document.getElementById('gabarito-display-section').style.display = 'block';
        displayGabarito();
        displayResponses();
        displayRanking();
        alert('Gabarito salvo com sucesso! Agora você pode ver os resultados e o ranking!');
    } else if (typeof database !== 'undefined' && database) {
        database.ref(`rooms/${roomId}`).update({
            gabarito: gabarito,
            gabaritoLocked: true
        }).then(() => {
            gabaritoLocked = true;
            document.getElementById('gabarito-config-section').style.display = 'none';
            document.getElementById('gabarito-display-section').style.display = 'block';
            displayGabarito();
            displayResponses();
            displayRanking();
            alert('Gabarito salvo com sucesso! Agora você pode ver os resultados e o ranking!');
        }).catch(error => {
            alert('Erro ao salvar gabarito: ' + error.message);
        });
    } else {
        alert('Erro: Sistema não configurado!');
    }
}

