// ===== STORAGE KEY =====
const STORAGE_KEY = 'protocolGraveyard_graves';

// ===== SEED DATA =====
const SEED_GRAVES = [
    {
        id: '1',
        protocolName: 'Luna Classic',
        entryPrice: 119.00,
        exitPrice: 0.0001,
        dateOfDeath: '2022-05-13',
        causeOfDeath: 'Death Spiral',
        epitaph: 'Do Kwon said it was algorithmic. It was just a death spiral with extra steps.',
        timestamp: Date.now() - 90000000
    },
    {
        id: '2',
        protocolName: 'FTX',
        entryPrice: 25.00,
        exitPrice: 0.00,
        dateOfDeath: '2022-11-11',
        causeOfDeath: 'General Incompetence',
        epitaph: 'SBF really thought he could use customer funds to play League of Legends.',
        timestamp: Date.now() - 80000000
    },
    {
        id: '3',
        protocolName: 'Celsius',
        entryPrice: 8.02,
        exitPrice: 0.00,
        dateOfDeath: '2022-07-13',
        causeOfDeath: 'Ponzinomics Collapse',
        epitaph: 'Unbank yourself, they said. Be your own bank, they said.',
        timestamp: Date.now() - 70000000
    },
    {
        id: '4',
        protocolName: 'Three Arrows Capital',
        entryPrice: 1000.00,
        exitPrice: 0.00,
        dateOfDeath: '2022-06-29',
        causeOfDeath: 'Bank Run',
        epitaph: 'Su Zhu and Kyle Davies: the Icarus twins of crypto.',
        timestamp: Date.now() - 60000000
    }
];

// ===== STATE =====
let graves = [];

// ===== DOM ELEMENTS =====
const toggleFormBtn = document.getElementById('toggleFormBtn');
const formContainer = document.getElementById('formContainer');
const graveForm = document.getElementById('graveForm');
const gravesGrid = document.getElementById('gravesGrid');
const shareModal = document.getElementById('shareModal');
const closeModal = document.getElementById('closeModal');
const downloadBtn = document.getElementById('downloadBtn');

// ===== INITIALIZE =====
function init() {
    loadGraves();
    renderGraves();
    updateStats();
    attachEventListeners();
}

// ===== STORAGE FUNCTIONS =====
function loadGraves() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
        graves = JSON.parse(stored);
    } else {
        // First time - load seed data
        graves = SEED_GRAVES;
        saveGraves();
    }
}

function saveGraves() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(graves));
}

// ===== EVENT LISTENERS =====
function attachEventListeners() {
    // Toggle form
    toggleFormBtn.addEventListener('click', () => {
        formContainer.classList.toggle('active');
        if (formContainer.classList.contains('active')) {
            toggleFormBtn.textContent = '- CLOSE FORM';
        } else {
            toggleFormBtn.textContent = '+ ADD A GRAVE';
        }
    });

    // Submit form
    graveForm.addEventListener('submit', handleFormSubmit);

    // Close modal
    closeModal.addEventListener('click', () => {
        shareModal.classList.remove('active');
    });

    // Close modal on outside click
    shareModal.addEventListener('click', (e) => {
        if (e.target === shareModal) {
            shareModal.classList.remove('active');
        }
    });

    // Download share card
    downloadBtn.addEventListener('click', downloadShareCard);
}

// ===== FORM HANDLING =====
function handleFormSubmit(e) {
    e.preventDefault();

    const formData = {
        id: Date.now().toString(),
        protocolName: document.getElementById('protocolName').value.trim(),
        entryPrice: parseFloat(document.getElementById('entryPrice').value) || 0,
        exitPrice: parseFloat(document.getElementById('exitPrice').value) || 0,
        dateOfDeath: document.getElementById('dateOfDeath').value,
        causeOfDeath: document.getElementById('causeOfDeath').value,
        epitaph: document.getElementById('epitaph').value.trim(),
        timestamp: Date.now()
    };

    graves.unshift(formData); // Add to beginning
    saveGraves();
    renderGraves();
    updateStats();

    // Reset form and close
    graveForm.reset();
    formContainer.classList.remove('active');
    toggleFormBtn.textContent = '+ ADD A GRAVE';

    // Scroll to top of graves
    document.querySelector('.graveyard').scrollIntoView({ behavior: 'smooth' });
}

// ===== RENDER FUNCTIONS =====
function renderGraves() {
    if (graves.length === 0) {
        gravesGrid.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 60px 20px; color: var(--ghost-white); opacity: 0.5;">
                <p style="font-size: 1.5rem;">💀 No graves yet...</p>
                <p style="margin-top: 10px;">Be the first to immortalize your L</p>
            </div>
        `;
        return;
    }

    gravesGrid.innerHTML = graves.map(grave => createGraveCard(grave)).join('');

    // Attach share button listeners
    graves.forEach(grave => {
        const shareBtn = document.getElementById(`share-${grave.id}`);
        if (shareBtn) {
            shareBtn.addEventListener('click', () => openShareModal(grave));
        }
    });
}

function createGraveCard(grave) {
    const lossPercentage = calculateLossPercentage(grave.entryPrice, grave.exitPrice);
    const hasPrice = grave.entryPrice > 0 || grave.exitPrice > 0;

    return `
        <div class="grave-card">
            <div class="grave-header">
                <h3 class="protocol-name">${escapeHtml(grave.protocolName)}</h3>
                <p class="death-date">⚰️ ${formatDate(grave.dateOfDeath)}</p>
            </div>
            <div class="grave-body">
                ${hasPrice ? `
                    <div class="price-info">
                        <div class="price-box">
                            <span class="price-label">Entry</span>
                            <span class="price-value">$${formatPrice(grave.entryPrice)}</span>
                        </div>
                        <div class="arrow">→</div>
                        <div class="price-box">
                            <span class="price-label">Exit</span>
                            <span class="price-value exit">$${formatPrice(grave.exitPrice)}</span>
                        </div>
                    </div>
                    ${lossPercentage !== null ? `
                        <div class="loss-percentage">
                            ${lossPercentage}% LOSS
                        </div>
                    ` : ''}
                ` : ''}
                <div style="text-align: center;">
                    <span class="cause-tag">${grave.causeOfDeath}</span>
                </div>
                ${grave.epitaph ? `
                    <div class="epitaph">"${escapeHtml(grave.epitaph)}"</div>
                ` : ''}
                <button class="share-btn" id="share-${grave.id}">📸 SHARE THIS L</button>
            </div>
        </div>
    `;
}

// ===== STATS =====
function updateStats() {
    const totalGraves = graves.length;
    const totalLoss = graves.reduce((sum, grave) => {
        return sum + Math.max(0, grave.entryPrice - grave.exitPrice);
    }, 0);
    const rugPullCount = graves.filter(g => g.causeOfDeath === 'Rug Pull').length;

    document.getElementById('totalGraves').textContent = totalGraves;
    document.getElementById('totalLoss').textContent = `$${formatPrice(totalLoss)}`;
    document.getElementById('rugPullCount').textContent = rugPullCount;
}

// ===== SHARE MODAL =====
function openShareModal(grave) {
    const lossPercentage = calculateLossPercentage(grave.entryPrice, grave.exitPrice);
    const hasPrice = grave.entryPrice > 0 || grave.exitPrice > 0;

    document.getElementById('shareProtocolName').textContent = grave.protocolName;
    document.getElementById('shareDeathDate').textContent = formatDate(grave.dateOfDeath);
    document.getElementById('shareEntryPrice').textContent = `$${formatPrice(grave.entryPrice)}`;
    document.getElementById('shareExitPrice').textContent = `$${formatPrice(grave.exitPrice)}`;

    const shareLossEl = document.getElementById('shareLoss');
    if (hasPrice && lossPercentage !== null) {
        shareLossEl.textContent = `${lossPercentage}% LOSS`;
        shareLossEl.style.display = 'block';
    } else {
        shareLossEl.style.display = 'none';
    }

    document.getElementById('shareCause').innerHTML = `<span class="cause-tag">${grave.causeOfDeath}</span>`;

    const epitaphEl = document.getElementById('shareEpitaph');
    if (grave.epitaph) {
        epitaphEl.textContent = `"${grave.epitaph}"`;
        epitaphEl.style.display = 'block';
    } else {
        epitaphEl.style.display = 'none';
    }

    shareModal.classList.add('active');

    // Store current grave for download
    shareModal.dataset.graveId = grave.id;
}

function downloadShareCard() {
    const shareCard = document.getElementById('shareCard');

    html2canvas(shareCard, {
        backgroundColor: '#0a0a0a',
        scale: 2,
        logging: false,
        allowTaint: true,
        useCORS: true
    }).then(canvas => {
        const link = document.createElement('a');
        const protocolName = document.getElementById('shareProtocolName').textContent;
        link.download = `${protocolName.replace(/\s+/g, '-')}-graveyard.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
    }).catch(err => {
        console.error('Error generating image:', err);
        alert('Error generating image. Please try again.');
    });
}

// ===== UTILITY FUNCTIONS =====
function calculateLossPercentage(entry, exit) {
    if (!entry || entry === 0) return null;
    const loss = ((entry - exit) / entry) * 100;
    return Math.min(100, Math.round(loss * 100) / 100); // Round to 2 decimals, cap at 100%
}

function formatPrice(price) {
    if (price === 0) return '0.00';
    if (price < 0.01) return price.toFixed(6);
    return price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ===== INITIALIZE APP =====
init();
