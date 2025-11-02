# Camera Watch - Live Monitoring System

A modern, responsive web application for accessing and monitoring camera feeds with proper permission handling.

## Features

- **Camera Permission Management**: Requests and handles camera permissions properly
- **Live Video Feed**: Continuous camera monitoring with real-time display
- **Multiple Camera Support**: Switch between multiple cameras if available
- **Camera Controls**: Start/stop camera with intuitive controls
- **Real-time Information**: Display camera info, resolution, and frame rate
- **Session Timer**: Track how long the camera has been active
- **Error Handling**: Comprehensive error messages for various camera access issues
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices
- **Modern UI**: Clean, professional interface with smooth animations

## Usage

1. Open `index.html` in a modern web browser (Chrome, Firefox, Safari, Edge)
2. Click "Enable Camera" to grant camera permissions
3. The camera feed will start automatically once permission is granted
4. Use the control buttons to:
   - Stop the camera
   - Restart the camera
   - Switch between cameras (if multiple are available)

## Browser Requirements

- Modern browser with WebRTC support
- HTTPS connection (required for camera access in production)
- Camera device connected to the system

## Security Notes

- Camera access requires explicit user permission
- The application only accesses the camera locally
- No video data is transmitted or stored
- Works on localhost for development
- Requires HTTPS for production deployment

## File Structure

```
/vercel/sandbox/
├── index.html      # Main HTML structure
├── styles.css      # Styling and responsive design
├── app.js          # Camera access logic and controls
└── README.md       # Documentation
```

## Technical Details

- Uses `navigator.mediaDevices.getUserMedia()` API
- Implements proper error handling for all camera access scenarios
- Supports camera enumeration for multi-camera systems
- Responsive design with mobile-first approach
- No external dependencies required

## Common Issues

**Camera Permission Denied**: Check browser settings and allow camera access for the site.

**Camera Not Found**: Ensure a camera device is connected and not in use by another application.

**HTTPS Required**: For production, deploy on HTTPS. Localhost works without HTTPS for development.

**Camera Already in Use**: Close other applications using the camera.

## License

© 2025 Camera Watch. All rights reserved.
