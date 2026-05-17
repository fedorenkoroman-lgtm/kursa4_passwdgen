// Configuration
const DEFAULT_SETTINGS = {
    length: 16,
    uppercase: true,
    lowercase: true,
    numbers: true,
    symbols: true,
    excludeSimilar: false,
    isMasked: false
};

// Character Sets
const CHARS = {
    uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    lowercase: 'abcdefghijklmnopqrstuvwxyz',
    numbers: '0123456789',
    symbols: '!@#$%^&*()_+~`|}{[]:;?><,./-=',
    similar: 'il1Lo0O'
};

// State
let settings = { ...DEFAULT_SETTINGS };
let currentPassword = '';
let sessionHistory = []; // In-memory only as per FR-09 & BRQ-03

// DOM Elements
const els = {
    output: document.getElementById('password-output'),
    copyBtn: document.getElementById('copy-button'),
    toggleVisBtn: document.getElementById('toggle-visibility'),
    iconEyeOpen: document.getElementById('icon-eye-open'),
    iconEyeClosed: document.getElementById('icon-eye-closed'),
    lengthSlider: document.getElementById('length-slider'),
    lengthValue: document.getElementById('length-value'),
    optUppercase: document.getElementById('opt-uppercase'),
    optLowercase: document.getElementById('opt-lowercase'),
    optNumbers: document.getElementById('opt-numbers'),
    optSymbols: document.getElementById('opt-symbols'),
    optExcludeSimilar: document.getElementById('opt-exclude-similar'),
    generateBtn: document.getElementById('generate-button'),
    strengthFill: document.getElementById('strength-fill'),
    strengthText: document.getElementById('strength-text'),
    historyList: document.getElementById('history-list'),
    resetBtn: document.getElementById('reset-settings'),
    toast: document.getElementById('toast')
};

// --- Initialization ---
function init() {
    loadSettings();
    attachEventListeners();
    generatePassword(); // Initial generation
}

// --- Persistence ---
function loadSettings() {
    try {
        const saved = localStorage.getItem('pg_settings');
        if (saved) {
            settings = { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
            updateUIFromSettings();
        }
    } catch (e) {
        console.error("Could not load settings", e);
    }
}

function saveSettings() {
    try {
        localStorage.setItem('pg_settings', JSON.stringify(settings));
    } catch (e) {
        console.error("Could not save settings", e);
    }
}

function updateUIFromSettings() {
    els.lengthSlider.value = settings.length;
    els.lengthValue.textContent = settings.length;
    els.optUppercase.checked = settings.uppercase;
    els.optLowercase.checked = settings.lowercase;
    els.optNumbers.checked = settings.numbers;
    els.optSymbols.checked = settings.symbols;
    els.optExcludeSimilar.checked = settings.excludeSimilar;
    updateVisibilityIcon();
}

// --- Event Listeners ---
function attachEventListeners() {
    // Slider
    els.lengthSlider.addEventListener('input', (e) => {
        settings.length = parseInt(e.target.value, 10);
        els.lengthValue.textContent = settings.length;
        saveSettings();
        generatePassword();
    });

    // Checkboxes
    const options = ['uppercase', 'lowercase', 'numbers', 'symbols', 'excludeSimilar'];
    options.forEach(opt => {
        const el = document.getElementById(`opt-${opt.replace(/([A-Z])/g, '-$1').toLowerCase()}`);
        el.addEventListener('change', (e) => {
            // Prevent unchecking the last character set
            if (opt !== 'excludeSimilar' && !e.target.checked) {
                const activeSets = ['uppercase', 'lowercase', 'numbers', 'symbols'].filter(k => settings[k]);
                if (activeSets.length === 1 && activeSets[0] === opt) {
                    e.target.checked = true; // Force check
                    showToast('Необхідно вибрати хоча б один тип символів');
                    return;
                }
            }
            settings[opt] = e.target.checked;
            saveSettings();
            generatePassword();
        });
    });

    // Generate Button
    els.generateBtn.addEventListener('click', generatePassword);

    // Output Field (Click to generate: FR-07)
    els.output.addEventListener('click', () => {
        generatePassword();
    });

    // Copy Button
    els.copyBtn.addEventListener('click', () => copyToClipboard(currentPassword));

    // Toggle Visibility
    els.toggleVisBtn.addEventListener('click', () => {
        settings.isMasked = !settings.isMasked;
        updateVisibilityIcon();
        renderPassword();
    });

    // Reset Button
    els.resetBtn.addEventListener('click', () => {
        settings = { ...DEFAULT_SETTINGS };
        saveSettings();
        updateUIFromSettings();
        sessionHistory = [];
        renderHistory();
        generatePassword();
        showToast('Налаштування скинуто');
    });
}

// --- Logic ---
function generatePassword() {
    let charset = '';

    if (settings.uppercase) charset += CHARS.uppercase;
    if (settings.lowercase) charset += CHARS.lowercase;
    if (settings.numbers) charset += CHARS.numbers;
    if (settings.symbols) charset += CHARS.symbols;

    if (settings.excludeSimilar) {
        charset = charset.split('').filter(char => !CHARS.similar.includes(char)).join('');
    }

    if (charset === '') {
        charset = CHARS.lowercase; // Fallback
    }

    let result = '';
    const array = new Uint32Array(settings.length);
    window.crypto.getRandomValues(array);

    for (let i = 0; i < settings.length; i++) {
        result += charset[array[i] % charset.length];
    }

    // Ensure at least one character from each selected set is present (if length allows)
    // For true randomness and simplicity, we accept the slight chance of missing a type,
    // but in a production app with strict requirements we would guarantee it.
    // Given the scope, pure random is fine and more secure than biased insertion.

    currentPassword = result;
    addToHistory(result);
    renderPassword();
    calculateStrength(charset.length, settings.length);
}

function calculateStrength(poolSize, length) {
    // Entropy formula: E = L * log2(R)
    // R = pool size, L = length
    const entropy = length * Math.log2(poolSize || 1);

    let level = 1;
    let text = 'Дуже слабкий';

    if (entropy >= 80) {
        level = 5;
        text = 'Дуже надійний';
    } else if (entropy >= 60) {
        level = 4;
        text = 'Надійний';
    } else if (entropy >= 40) {
        level = 3;
        text = 'Середній';
    } else if (entropy >= 25) {
        level = 2;
        text = 'Слабкий';
    }

    els.strengthFill.setAttribute('data-level', level);
    els.strengthText.textContent = text;
}

function addToHistory(pwd) {
    // Keep max 5 items
    sessionHistory.unshift(pwd);
    if (sessionHistory.length > 5) {
        sessionHistory.pop();
    }
    renderHistory();
}

// --- UI Updates ---
function renderPassword() {
    if (settings.isMasked) {
        els.output.value = '•'.repeat(currentPassword.length);
    } else {
        els.output.value = currentPassword;
    }
}

function updateVisibilityIcon() {
    if (settings.isMasked) {
        els.iconEyeOpen.style.display = 'none';
        els.iconEyeClosed.style.display = 'block';
    } else {
        els.iconEyeOpen.style.display = 'block';
        els.iconEyeClosed.style.display = 'none';
    }
}

function renderHistory() {
    els.historyList.innerHTML = '';

    if (sessionHistory.length === 0) {
        els.historyList.innerHTML = '<li class="history-empty">Ще немає згенерованих паролів</li>';
        return;
    }

    sessionHistory.forEach((pwd, idx) => {
        // Don't show the very first one in history if it's currently displayed, 
        // but actually, user might want to copy past ones.
        // Let's just show all up to 5.
        const li = document.createElement('li');

        const span = document.createElement('span');
        span.textContent = settings.isMasked ? '•'.repeat(pwd.length) : pwd;

        const copyBtn = document.createElement('button');
        copyBtn.className = 'history-item-copy';
        copyBtn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>';
        copyBtn.title = "Копіювати";
        copyBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            copyToClipboard(pwd);
        });

        li.appendChild(span);
        li.appendChild(copyBtn);
        els.historyList.appendChild(li);
    });
}

async function copyToClipboard(text) {
    if (!text) return;

    try {
        await navigator.clipboard.writeText(text);
        showToast('Скопійовано!');
    } catch (err) {
        console.error('Failed to copy text: ', err);
        // Fallback for older browsers
        const textArea = document.createElement("textarea");
        textArea.value = text;
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        try {
            document.execCommand('copy');
            showToast('Скопійовано!');
        } catch (err) {
            console.error('Fallback copy failed', err);
            showToast('Помилка копіювання');
        }
        document.body.removeChild(textArea);
    }
}

let toastTimeout;
function showToast(message) {
    els.toast.textContent = message;
    els.toast.classList.add('show');

    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
        els.toast.classList.remove('show');
    }, 2000);
}

// Run
document.addEventListener('DOMContentLoaded', init);
