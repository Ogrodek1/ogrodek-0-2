# ESP32 Wi-Fi setup

The current project is a TanStack Start **web app**, with no native wrapper or Wi-Fi plugin. Bluetooth pairing and the Bluetooth header icon have been removed. The existing internet indicator, charts, Firebase layout, modes and routing are unchanged.

## Web preview and published website
1. Tap **Connect device**, then **Scan Wi-Fi**. Browsers cannot enumerate nearby Wi-Fi networks; the wizard explains this and accepts a manually entered SSID.
2. Enter the target network password (or leave it blank for an open network). The password is hidden by default, can be revealed, and is held only in memory during setup. Choose a 2.4 GHz network.
3. Switch to phone Wi-Fi settings. Join **ESP32_Config** with password **12345678**, and stay connected even without internet. Return to the still-open wizard and confirm the hotspot connection.
4. Tap **Send configuration**. The phone/browser directly sends a JSON POST to **http://192.168.4.1/config** with `ssid` and `password`; it times out after 10 seconds. Credentials are not sent through the app server, Firebase, or a cloud proxy, and redirects are rejected.
5. Return to the original Wi-Fi through system settings and tap **I reconnected — verify device**. The wizard makes fresh Firebase reads every 5 seconds for up to a minute; only an explicit `linked: true` (or legacy `device.connected: true`) confirms completion. A successful HTTP send alone is not proof that the device joined Wi-Fi.

### Important local-network limits
HTTPS websites/previews may block HTTP requests to the ESP32 (mixed content or local-network restrictions). An embedded preview may impose further restrictions. Manual network switching does **not** bypass these restrictions. The firmware must support JSON POST, handle OPTIONS preflight, and allow the app's origin with CORS (`Content-Type` and POST). Browser local-network permission may also be required. Never use `no-cors`: an opaque response cannot confirm success. A server proxy cannot reach the phone's private hotspot and must not receive network credentials.

If the browser blocks the request, use a native implementation or the ESP32's own local HTTP setup page. That firmware page is not created by this app. Real hardware provisioning has not been verified in the sandbox. A full page reload while on the internet-free hotspot can lose this in-memory wizard; keep it open.

## Native implementation still required
Automatic scanning, joining the ESP32 hotspot, reading the original SSID, and reconnecting are **not implemented in this web project**. `WifiAdapter` is a typed integration seam, not a bundled plugin or a claim of native support. A native wrapper must provide it and inject it into `WifiProvisioning`:
- `scan`: return SSID, RSSI and secured status. Results are sorted strongest first.
- `originalNetwork`: remember the original network before joining the hotspot.
- `connect`: join the configured ESP32 hotspot and resolve only when connected; enforce a timeout and use `WifiSetupError` for hotspot-not-found, wrong-password or timeout.
- `send`: direct native HTTP JSON POST using the same endpoint, timeout and cancellation rules.
- `reconnect`: restore the original network or report failure; never claim restoration just because a request was issued.

Android scanning needs platform permissions and user approval; ordinary iOS apps cannot enumerate arbitrary nearby networks. A native implementation must expose unsupported scanning as manual input rather than fabricated scan results. The appropriate plugin and permissions depend on the native wrapper chosen later; none is installed here just to pretend web scanning works.

## Configuration
All firmware defaults are in `src/lib/wifi-config.ts`: hotspot SSID, hotspot password, HTTP endpoint and timeout. Match these to the ESP32 firmware before deployment. Change the default hotspot password for production hardware. HTTP on the local hotspot is not end-to-end encrypted; use only your trusted device and do not log Wi-Fi passwords in firmware.
