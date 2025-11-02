// Camera Watch Application
class CameraWatch {
    constructor() {
        this.videoElement = document.getElementById('videoElement');
        this.permissionOverlay = document.getElementById('permissionOverlay');
        this.errorOverlay = document.getElementById('errorOverlay');
        this.errorMessage = document.getElementById('errorMessage');
        this.statusDot = document.getElementById('statusDot');
        this.statusText = document.getElementById('statusText');
        this.recordingTime = document.getElementById('recordingTime');
        this.cameraInfo = document.getElementById('cameraInfo');
        this.resolutionInfo = document.getElementById('resolutionInfo');
        this.frameRateInfo = document.getElementById('frameRateInfo');
        
        this.requestPermissionBtn = document.getElementById('requestPermissionBtn');
        this.stopBtn = document.getElementById('stopBtn');
        this.startBtn = document.getElementById('startBtn');
        this.switchCameraBtn = document.getElementById('switchCameraBtn');
        this.retryBtn = document.getElementById('retryBtn');
        
        this.stream = null;
        this.currentFacingMode = 'user';
        this.cameras = [];
        this.currentCameraIndex = 0;
        this.startTime = null;
        this.timerInterval = null;
        
        this.init();
    }
    
    init() {
        this.requestPermissionBtn.addEventListener('click', () => this.requestCameraAccess());
        this.stopBtn.addEventListener('click', () => this.stopCamera());
        this.startBtn.addEventListener('click', () => this.requestCameraAccess());
        this.switchCameraBtn.addEventListener('click', () => this.switchCamera());
        this.retryBtn.addEventListener('click', () => this.retryAccess());
        
        // Check if camera permission was previously granted
        this.checkPermissionStatus();
        
        // Enumerate cameras
        this.enumerateCameras();
    }
    
    async checkPermissionStatus() {
        try {
            if (navigator.permissions && navigator.permissions.query) {
                const result = await navigator.permissions.query({ name: 'camera' });
                if (result.state === 'granted') {
                    this.requestCameraAccess();
                }
            }
        } catch (error) {
            console.log('Permission API not supported:', error);
        }
    }
    
    async enumerateCameras() {
        try {
            const devices = await navigator.mediaDevices.enumerateDevices();
            this.cameras = devices.filter(device => device.kind === 'videoinput');
            
            if (this.cameras.length > 1) {
                this.switchCameraBtn.classList.remove('hidden');
            }
        } catch (error) {
            console.error('Error enumerating cameras:', error);
        }
    }
    
    async requestCameraAccess() {
        try {
            this.updateStatus('connecting', 'Requesting camera access...');
            
            const constraints = {
                video: {
                    width: { ideal: 1920 },
                    height: { ideal: 1080 },
                    facingMode: this.currentFacingMode
                },
                audio: false
            };
            
            this.stream = await navigator.mediaDevices.getUserMedia(constraints);
            this.videoElement.srcObject = this.stream;
            
            // Hide permission overlay
            this.permissionOverlay.classList.add('hidden');
            this.errorOverlay.classList.add('hidden');
            
            // Show controls
            this.stopBtn.classList.remove('hidden');
            this.startBtn.classList.add('hidden');
            
            // Update status
            this.updateStatus('active', 'Camera Active');
            
            // Start timer
            this.startTimer();
            
            // Update camera info
            this.updateCameraInfo();
            
            // Re-enumerate cameras after permission granted
            await this.enumerateCameras();
            
        } catch (error) {
            this.handleError(error);
        }
    }
    
    stopCamera() {
        if (this.stream) {
            this.stream.getTracks().forEach(track => track.stop());
            this.videoElement.srcObject = null;
            this.stream = null;
        }
        
        // Update UI
        this.stopBtn.classList.add('hidden');
        this.startBtn.classList.remove('hidden');
        this.updateStatus('inactive', 'Camera Stopped');
        this.stopTimer();
        
        // Reset info
        this.cameraInfo.textContent = 'No camera active';
        this.resolutionInfo.textContent = '-';
        this.frameRateInfo.textContent = '-';
    }
    
    async switchCamera() {
        if (this.cameras.length <= 1) return;
        
        this.currentCameraIndex = (this.currentCameraIndex + 1) % this.cameras.length;
        
        // Stop current stream
        if (this.stream) {
            this.stream.getTracks().forEach(track => track.stop());
        }
        
        try {
            const constraints = {
                video: {
                    deviceId: { exact: this.cameras[this.currentCameraIndex].deviceId },
                    width: { ideal: 1920 },
                    height: { ideal: 1080 }
                },
                audio: false
            };
            
            this.stream = await navigator.mediaDevices.getUserMedia(constraints);
            this.videoElement.srcObject = this.stream;
            this.updateCameraInfo();
            
        } catch (error) {
            this.handleError(error);
        }
    }
    
    retryAccess() {
        this.errorOverlay.classList.add('hidden');
        this.permissionOverlay.classList.remove('hidden');
    }
    
    handleError(error) {
        console.error('Camera error:', error);
        
        let message = 'Unable to access camera. ';
        
        if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
            message += 'Camera permission was denied. Please allow camera access in your browser settings.';
        } else if (error.name === 'NotFoundError' || error.name === 'DevicesNotFoundError') {
            message += 'No camera device found. Please connect a camera and try again.';
        } else if (error.name === 'NotReadableError' || error.name === 'TrackStartError') {
            message += 'Camera is already in use by another application.';
        } else if (error.name === 'OverconstrainedError') {
            message += 'Camera does not support the requested settings.';
        } else if (error.name === 'SecurityError') {
            message += 'Camera access is only available on secure connections (HTTPS).';
        } else {
            message += error.message || 'An unknown error occurred.';
        }
        
        this.errorMessage.textContent = message;
        this.permissionOverlay.classList.add('hidden');
        this.errorOverlay.classList.remove('hidden');
        this.updateStatus('error', 'Error');
    }
    
    updateStatus(state, text) {
        this.statusText.textContent = text;
        this.statusDot.className = 'status-dot';
        
        if (state === 'active') {
            this.statusDot.classList.add('active');
        } else if (state === 'error') {
            this.statusDot.classList.add('error');
        } else if (state === 'connecting') {
            this.statusDot.classList.add('connecting');
        }
    }
    
    startTimer() {
        this.startTime = Date.now();
        this.recordingTime.classList.remove('hidden');
        
        this.timerInterval = setInterval(() => {
            const elapsed = Date.now() - this.startTime;
            const hours = Math.floor(elapsed / 3600000);
            const minutes = Math.floor((elapsed % 3600000) / 60000);
            const seconds = Math.floor((elapsed % 60000) / 1000);
            
            this.recordingTime.textContent = 
                `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
        }, 1000);
    }
    
    stopTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
        this.recordingTime.classList.add('hidden');
        this.recordingTime.textContent = '00:00:00';
    }
    
    updateCameraInfo() {
        if (!this.stream) return;
        
        const videoTrack = this.stream.getVideoTracks()[0];
        if (!videoTrack) return;
        
        const settings = videoTrack.getSettings();
        
        // Camera label
        const label = videoTrack.label || 'Unknown Camera';
        this.cameraInfo.textContent = label;
        
        // Resolution
        if (settings.width && settings.height) {
            this.resolutionInfo.textContent = `${settings.width} × ${settings.height}`;
        }
        
        // Frame rate
        if (settings.frameRate) {
            this.frameRateInfo.textContent = `${Math.round(settings.frameRate)} fps`;
        }
    }
}

// Initialize the application when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        new CameraWatch();
    });
} else {
    new CameraWatch();
}
