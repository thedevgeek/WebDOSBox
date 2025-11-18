// WebDOSbox Application
// Main application logic for running DOS programs in the browser

(function() {
    'use strict';

    // Global variables
    let dosInstance = null;
    let isRunning = false;
    let isPaused = false;
    let isMuted = false;

    // DOM Elements
    const elements = {
        dosContainer: document.getElementById('jsdos'),
        statusMessage: document.getElementById('status-message'),
        btnStart: document.getElementById('btn-start'),
        btnStop: document.getElementById('btn-stop'),
        btnPause: document.getElementById('btn-pause'),
        btnFullscreen: document.getElementById('btn-fullscreen'),
        btnMute: document.getElementById('btn-mute'),
        fileUpload: document.getElementById('file-upload'),
        uploadForm: document.getElementById('upload-form'),
        dosboxWrapper: document.querySelector('.dosbox-wrapper')
    };

    // Initialize the application
    function init() {
        console.log('Initializing WebDOSbox...');
        setupEventListeners();
        showStatus('Ready to load a DOS program', 'info');
        
        // Initialize Bootstrap.386 effects
        if (typeof _386 !== 'undefined') {
            _386.fastLoad();
        }
    }

    // Setup event listeners
    function setupEventListeners() {
        // Control buttons
        elements.btnStart.addEventListener('click', startEmulator);
        elements.btnStop.addEventListener('click', stopEmulator);
        elements.btnPause.addEventListener('click', togglePause);
        elements.btnFullscreen.addEventListener('click', toggleFullscreen);
        elements.btnMute.addEventListener('click', toggleMute);

        // Game loading buttons
        document.querySelectorAll('.load-game').forEach(button => {
            button.addEventListener('click', function(e) {
                e.preventDefault();
                const gameUrl = this.getAttribute('data-url');
                const gameName = this.parentElement.querySelector('h4').textContent;
                loadGame(gameUrl, gameName);
            });
        });

        // File upload
        elements.uploadForm.addEventListener('submit', handleFileUpload);

        // Keyboard shortcuts
        document.addEventListener('keydown', function(e) {
            // F11 for fullscreen
            if (e.key === 'F11' && isRunning) {
                e.preventDefault();
                toggleFullscreen();
            }
        });

        // Fullscreen change event
        document.addEventListener('fullscreenchange', handleFullscreenChange);
        document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
        document.addEventListener('mozfullscreenchange', handleFullscreenChange);
    }

    // Load a game from URL
    function loadGame(url, gameName) {
        showStatus(`Loading ${gameName}...`, 'warning');
        showLoadingSpinner();

        // Check if file exists (in production, you'd want proper error handling)
        fetch(url, { method: 'HEAD' })
            .then(response => {
                if (!response.ok) {
                    throw new Error(`Game file not found: ${url}`);
                }
                return initializeDOS(url, gameName);
            })
            .catch(error => {
                console.error('Error loading game:', error);
                hideLoadingSpinner();
                showStatus(`Error: ${error.message}. Please ensure the game file exists in the games directory.`, 'danger');
            });
    }

    // Initialize js-dos with a bundle
    function initializeDOS(bundleUrl, gameName) {
        // Clean up existing instance
        if (dosInstance) {
            stopEmulator();
        }

        // Clear the container
        elements.dosContainer.innerHTML = '';
        showStatus(`Loading ${gameName}...`, 'info');

        // Create canvas
        const canvas = document.createElement('canvas');
        elements.dosContainer.appendChild(canvas);

        // Simple js-dos 6.22 initialization
        Dos(canvas).ready((fs, main) => {
            fs.extract(bundleUrl).then(() => {
                main(['-c', 'DOOM.EXE']).then((ci) => {
                    dosInstance = ci;
                    isRunning = true;
                    hideLoadingSpinner();
                    updateControlButtons();
                    showStatus(`${gameName} is running!`, 'success');
                });
            }).catch((err) => {
                console.error('Error:', err);
                hideLoadingSpinner();
                showStatus(`Error: ${err}`, 'danger');
            });
        });
    }

    // Handle file upload
    function handleFileUpload(e) {
        e.preventDefault();
        
        const file = elements.fileUpload.files[0];
        if (!file) {
            showStatus('Please select a file first', 'warning');
            return;
        }

        if (!file.name.endsWith('.zip') && !file.name.endsWith('.jsdos')) {
            showStatus('Please upload a .zip or .jsdos file', 'danger');
            return;
        }

        showStatus(`Loading ${file.name}...`, 'warning');
        showLoadingSpinner();

        const reader = new FileReader();
        reader.onload = function(event) {
            const arrayBuffer = event.target.result;
            loadFromArrayBuffer(arrayBuffer, file.name);
        };
        reader.onerror = function() {
            showStatus('Error reading file', 'danger');
            hideLoadingSpinner();
        };
        reader.readAsArrayBuffer(file);
    }

    // Load DOS bundle from ArrayBuffer
    function loadFromArrayBuffer(arrayBuffer, fileName) {
        if (dosInstance) {
            stopEmulator();
        }

        elements.dosContainer.innerHTML = '';

        Dos(elements.dosContainer, {
            wdosboxUrl: "https://unpkg.com/js-dos@6.22.59/dist/wdosbox.wasm.js",
        }).then(runtime => {
            dosInstance = runtime;
            
            // Create a Uint8Array from the ArrayBuffer
            const uint8Array = new Uint8Array(arrayBuffer);
            
            return runtime.fs.extract(uint8Array).then(() => {
                showStatus(`${fileName} loaded successfully! Click Start to play.`, 'success');
                hideLoadingSpinner();
                enableControls();
                
                // Auto-start
                return startEmulator();
            });
        }).catch(error => {
            console.error('Error loading from file:', error);
            hideLoadingSpinner();
            showStatus(`Error loading file: ${error.message}`, 'danger');
        });
    }

    // Start the emulator
    function startEmulator() {
        if (!dosInstance) {
            showStatus('Please load a game first', 'warning');
            return;
        }

        if (isRunning) {
            showStatus('Emulator is already running', 'info');
            return;
        }

        showStatus('Game is running...', 'success');
    }

    // Stop the emulator
    function stopEmulator() {
        if (!dosInstance) {
            return;
        }

        if (dosInstance.exit) {
            dosInstance.exit();
        }
        
        dosInstance = null;
        isRunning = false;
        isPaused = false;
        disableControls();
        showStatus('Emulator stopped', 'info');
        elements.dosContainer.innerHTML = '';
    }

    // Toggle pause
    function togglePause() {
        if (!dosInstance || !isRunning) {
            return;
        }

        isPaused = !isPaused;
        
        if (isPaused) {
            // Note: js-dos 6.x doesn't have a built-in pause feature
            // This is a placeholder for future implementation
            showStatus('Pause functionality coming soon', 'warning');
            isPaused = false;
        } else {
            showStatus('Resumed', 'success');
        }
        
        updateControlButtons();
    }

    // Toggle fullscreen
    function toggleFullscreen() {
        if (!elements.dosboxWrapper) {
            return;
        }

        if (!document.fullscreenElement && !document.webkitFullscreenElement && 
            !document.mozFullScreenElement) {
            // Enter fullscreen
            if (elements.dosboxWrapper.requestFullscreen) {
                elements.dosboxWrapper.requestFullscreen();
            } else if (elements.dosboxWrapper.webkitRequestFullscreen) {
                elements.dosboxWrapper.webkitRequestFullscreen();
            } else if (elements.dosboxWrapper.mozRequestFullScreen) {
                elements.dosboxWrapper.mozRequestFullScreen();
            }
        } else {
            // Exit fullscreen
            if (document.exitFullscreen) {
                document.exitFullscreen();
            } else if (document.webkitExitFullscreen) {
                document.webkitExitFullscreen();
            } else if (document.mozCancelFullScreen) {
                document.mozCancelFullScreen();
            }
        }
    }

    // Handle fullscreen change
    function handleFullscreenChange() {
        const isFullscreen = !!(document.fullscreenElement || document.webkitFullscreenElement || 
                               document.mozFullScreenElement);
        
        if (isFullscreen) {
            elements.dosboxWrapper.classList.add('dosbox-fullscreen');
            elements.btnFullscreen.innerHTML = '<span class="glyphicon glyphicon-resize-small"></span> Exit Fullscreen';
        } else {
            elements.dosboxWrapper.classList.remove('dosbox-fullscreen');
            elements.btnFullscreen.innerHTML = '<span class="glyphicon glyphicon-fullscreen"></span> Fullscreen';
        }
    }

    // Toggle mute
    function toggleMute() {
        if (!dosInstance || !isRunning) {
            return;
        }

        isMuted = !isMuted;
        
        // Note: js-dos 6.x audio muting would require direct interaction with the audio context
        // This is a placeholder for future implementation
        if (isMuted) {
            elements.btnMute.innerHTML = '<span class="glyphicon glyphicon-volume-off"></span> Unmute';
            showStatus('Audio muted', 'info');
        } else {
            elements.btnMute.innerHTML = '<span class="glyphicon glyphicon-volume-up"></span> Mute';
            showStatus('Audio unmuted', 'info');
        }
    }

    // Show status message
    function showStatus(message, type) {
        const alertClass = `alert alert-${type}`;
        const iconMap = {
            'success': 'ok',
            'info': 'info-sign',
            'warning': 'warning-sign',
            'danger': 'exclamation-sign'
        };
        
        elements.statusMessage.className = alertClass;
        elements.statusMessage.innerHTML = `
            <span class="glyphicon glyphicon-${iconMap[type] || 'info-sign'}"></span>
            <strong>${type.charAt(0).toUpperCase() + type.slice(1)}:</strong> ${message}
        `;
    }

    // Show loading spinner
    function showLoadingSpinner() {
        const spinner = document.createElement('div');
        spinner.className = 'loading-spinner';
        spinner.id = 'loading-spinner';
        spinner.innerHTML = `
            <div class="spinner-icon"></div>
            <div>Loading DOS program...</div>
        `;
        elements.dosContainer.appendChild(spinner);
    }

    // Hide loading spinner
    function hideLoadingSpinner() {
        const spinner = document.getElementById('loading-spinner');
        if (spinner) {
            spinner.remove();
        }
    }

    // Enable control buttons
    function enableControls() {
        elements.btnStart.disabled = false;
        elements.btnStop.disabled = false;
        elements.btnPause.disabled = false;
        elements.btnFullscreen.disabled = false;
        elements.btnMute.disabled = false;
    }

    // Disable control buttons
    function disableControls() {
        elements.btnStart.disabled = true;
        elements.btnStop.disabled = false;
        elements.btnPause.disabled = true;
        elements.btnFullscreen.disabled = true;
        elements.btnMute.disabled = true;
    }

    // Update control buttons state
    function updateControlButtons() {
        if (isRunning) {
            elements.btnStart.disabled = true;
            elements.btnStop.disabled = false;
            elements.btnPause.disabled = false;
            elements.btnFullscreen.disabled = false;
            elements.btnMute.disabled = false;
        } else {
            elements.btnStart.disabled = false;
            elements.btnStop.disabled = true;
            elements.btnPause.disabled = true;
            elements.btnFullscreen.disabled = true;
            elements.btnMute.disabled = true;
        }
    }

    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    // Cleanup on page unload
    window.addEventListener('beforeunload', function() {
        if (dosInstance) {
            stopEmulator();
        }
    });

})();
