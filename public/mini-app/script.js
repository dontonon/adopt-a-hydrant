// Mini Web App - Task Counter
// Interactive counter with statistics tracking

class TaskCounter {
    constructor() {
        // Initialize counter state
        this.count = 0;
        this.totalClicks = 0;
        this.startTime = Date.now();

        // Get DOM elements
        this.counterValue = document.getElementById('counterValue');
        this.totalClicksElement = document.getElementById('totalClicks');
        this.sessionTimeElement = document.getElementById('sessionTime');
        this.incrementBtn = document.getElementById('incrementBtn');
        this.decrementBtn = document.getElementById('decrementBtn');
        this.resetBtn = document.getElementById('resetBtn');

        // Load saved state from localStorage
        this.loadState();

        // Set up event listeners
        this.setupEventListeners();

        // Start session timer
        this.startSessionTimer();

        // Initial render
        this.render();
    }

    setupEventListeners() {
        this.incrementBtn.addEventListener('click', () => this.increment());
        this.decrementBtn.addEventListener('click', () => this.decrement());
        this.resetBtn.addEventListener('click', () => this.reset());

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === '+' || e.key === '=') {
                this.increment();
            } else if (e.key === '-' || e.key === '_') {
                this.decrement();
            } else if (e.key === 'r' || e.key === 'R') {
                this.reset();
            }
        });
    }

    increment() {
        this.count++;
        this.totalClicks++;
        this.animateCounter();
        this.render();
        this.saveState();
    }

    decrement() {
        if (this.count > 0) {
            this.count--;
            this.totalClicks++;
            this.animateCounter();
            this.render();
            this.saveState();
        }
    }

    reset() {
        if (confirm('Are you sure you want to reset the counter?')) {
            this.count = 0;
            this.totalClicks = 0;
            this.startTime = Date.now();
            this.animateCounter();
            this.render();
            this.saveState();
        }
    }

    animateCounter() {
        this.counterValue.classList.add('pulse');
        setTimeout(() => {
            this.counterValue.classList.remove('pulse');
        }, 300);
    }

    render() {
        this.counterValue.textContent = this.count;
        this.totalClicksElement.textContent = this.totalClicks;
    }

    startSessionTimer() {
        setInterval(() => {
            const elapsedSeconds = Math.floor((Date.now() - this.startTime) / 1000);
            this.sessionTimeElement.textContent = this.formatTime(elapsedSeconds);
        }, 1000);
    }

    formatTime(seconds) {
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        const secs = seconds % 60;

        if (hours > 0) {
            return `${hours}h ${minutes}m ${secs}s`;
        } else if (minutes > 0) {
            return `${minutes}m ${secs}s`;
        } else {
            return `${secs}s`;
        }
    }

    saveState() {
        const state = {
            count: this.count,
            totalClicks: this.totalClicks,
            startTime: this.startTime
        };
        localStorage.setItem('taskCounterState', JSON.stringify(state));
    }

    loadState() {
        const savedState = localStorage.getItem('taskCounterState');
        if (savedState) {
            try {
                const state = JSON.parse(savedState);
                this.count = state.count || 0;
                this.totalClicks = state.totalClicks || 0;
                this.startTime = state.startTime || Date.now();
            } catch (error) {
                console.error('Error loading saved state:', error);
            }
        }
    }
}

// Initialize the app when DOM is fully loaded
document.addEventListener('DOMContentLoaded', () => {
    const app = new TaskCounter();
    console.log('Task Counter Mini App initialized!');
    console.log('Keyboard shortcuts: + (increment), - (decrement), R (reset)');
});

// Add visual feedback for button clicks
document.addEventListener('DOMContentLoaded', () => {
    const buttons = document.querySelectorAll('.btn');
    buttons.forEach(button => {
        button.addEventListener('click', function() {
            this.style.transform = 'scale(0.95)';
            setTimeout(() => {
                this.style.transform = '';
            }, 100);
        });
    });
});
