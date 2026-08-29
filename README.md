# LaserLink text transmitter

A responsive browser interface for the text channel of the KS5705 laser-based Li-Fi communication system. It includes four predefined messages, a 64-character custom input, a receiver OLED preview, a transmission log, and optional Web Serial output at 9600 baud.

## Run

Serve the folder locally so the Firebase ES modules and Web Serial features load correctly:

```powershell
npx serve .
```

Open the shown `http://localhost` address in Chrome or Edge. The top status changes to **Firebase live** when data is connected. Click that status control only if you also want to select a serial controller and transmit; each outgoing message is UTF-8 encoded and terminated with a newline.

The receiver dashboard listens to the Firebase Realtime Database path `/LiFi` and updates automatically whenever `Complete`, `Laser`, `PartialText`, or `Text` changes.
