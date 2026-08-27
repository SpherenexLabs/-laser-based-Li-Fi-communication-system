# LaserLink text transmitter

A responsive browser interface for the text channel of the KS5705 laser-based Li-Fi communication system. It includes four predefined messages, a 64-character custom input, a receiver OLED preview, a transmission log, and optional Web Serial output at 9600 baud.

## Run

Open `index.html` directly for demo mode, or serve the folder locally for Web Serial support:

```powershell
npx serve .
```

Open the shown `http://localhost` address in Chrome or Edge, click **Demo mode**, select the controller's serial port, and transmit. Each message is UTF-8 encoded and terminated with a newline.
