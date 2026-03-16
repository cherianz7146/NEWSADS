# 🎥 ESP32-CAM Arduino Code for SADS Project

Complete Arduino code for the ESP32-CAM IoT device used in the Smart Animal Deterrent System.

---

## 📦 Available Versions

Your project includes **2 versions** of the ESP32-CAM code:

### 1. **Basic Streaming Version** (Recommended for beginners)
**File**: `esp32_sads_integration/esp32_sads_integration.ino`

**Features**:
- ✅ Simple MJPEG streaming
- ✅ Single HTTP server (port 80)
- ✅ CORS support for browser access
- ✅ Optimized for low latency
- ✅ Easy to configure

**Best for**: Live camera viewing in browser

### 2. **Dual-Port Multi-Client Version** (Advanced)
**File**: `esp32_sads_integration/esp32_multi_client.ino`

**Features**:
- ✅ Dual HTTP servers (ports 80 & 81)
- ✅ Port 80: Live MJPEG streaming
- ✅ Port 81: Single frame capture for detection
- ✅ Static IP configuration
- ✅ PSRAM support for higher resolution
- ✅ Multiple simultaneous clients

**Best for**: Production use with detection system

---

## 🚀 Version 1: Basic Streaming (Simple)

### Complete Code

```cpp
#include "esp_camera.h"
#include <WiFi.h>
#include "esp_http_server.h"

// ===================
// AI Thinker Pin Map
// ===================
#define PWDN_GPIO_NUM     32
#define RESET_GPIO_NUM    -1
#define XCLK_GPIO_NUM      0
#define SIOD_GPIO_NUM     26
#define SIOC_GPIO_NUM     27

#define Y9_GPIO_NUM       35
#define Y8_GPIO_NUM       34
#define Y7_GPIO_NUM       39
#define Y6_GPIO_NUM       36
#define Y5_GPIO_NUM       21
#define Y4_GPIO_NUM       19
#define Y3_GPIO_NUM       18
#define Y2_GPIO_NUM        5
#define VSYNC_GPIO_NUM    25
#define HREF_GPIO_NUM     23
#define PCLK_GPIO_NUM     22

// ===================
// WiFi Credentials
// ===================
const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";

httpd_handle_t stream_httpd = NULL;

// ===================
// Stream Handler
// ===================
static esp_err_t stream_handler(httpd_req_t *req) {
  camera_fb_t * fb = NULL;
  esp_err_t res = ESP_OK;
  char part_buf[64];

  // Enable CORS for browser access
  httpd_resp_set_hdr(req, "Access-Control-Allow-Origin", "*");
  httpd_resp_set_hdr(req, "Access-Control-Allow-Methods", "GET, OPTIONS");
  httpd_resp_set_hdr(req, "Access-Control-Allow-Headers", "*");
  
  httpd_resp_set_type(req, "multipart/x-mixed-replace;boundary=frame");

  while (true) {
    fb = esp_camera_fb_get();
    if (!fb) return ESP_FAIL;

    size_t hlen = snprintf(part_buf, 64,
      "--frame\r\nContent-Type: image/jpeg\r\nContent-Length: %u\r\n\r\n",
      fb->len);

    res = httpd_resp_send_chunk(req, part_buf, hlen);
    if (res == ESP_OK)
      res = httpd_resp_send_chunk(req, (const char *)fb->buf, fb->len);
    if (res == ESP_OK)
      res = httpd_resp_send_chunk(req, "\r\n", 2);

    esp_camera_fb_return(fb);
    if (res != ESP_OK) break;
  }
  return res;
}

// ===================
// Start Web Server
// ===================
void startCameraServer() {
  httpd_config_t config = HTTPD_DEFAULT_CONFIG();
  config.server_port = 80;
  config.ctrl_port += 1;

  httpd_uri_t stream_uri = {
    .uri       = "/stream",
    .method    = HTTP_GET,
    .handler   = stream_handler,
    .user_ctx  = NULL
  };

  // OPTIONS handler for CORS preflight
  static esp_err_t options_handler(httpd_req_t *req) {
    httpd_resp_set_hdr(req, "Access-Control-Allow-Origin", "*");
    httpd_resp_set_hdr(req, "Access-Control-Allow-Methods", "GET, OPTIONS");
    httpd_resp_set_hdr(req, "Access-Control-Allow-Headers", "*");
    httpd_resp_send(req, NULL, 0);
    return ESP_OK;
  }

  httpd_uri_t options_uri = {
    .uri       = "/stream",
    .method    = HTTP_OPTIONS,
    .handler   = options_handler,
    .user_ctx  = NULL
  };

  if (httpd_start(&stream_httpd, &config) == ESP_OK) {
    httpd_register_uri_handler(stream_httpd, &stream_uri);
    httpd_register_uri_handler(stream_httpd, &options_uri);
    Serial.println("Camera server started with CORS support");
  } else {
    Serial.println("Camera server start failed");
  }
}

// ===================
// Setup
// ===================
void setup() {
  Serial.begin(115200);

  camera_config_t config;
  config.ledc_channel = LEDC_CHANNEL_0;
  config.ledc_timer   = LEDC_TIMER_0;
  config.pin_d0 = Y2_GPIO_NUM;
  config.pin_d1 = Y3_GPIO_NUM;
  config.pin_d2 = Y4_GPIO_NUM;
  config.pin_d3 = Y5_GPIO_NUM;
  config.pin_d4 = Y6_GPIO_NUM;
  config.pin_d5 = Y7_GPIO_NUM;
  config.pin_d6 = Y8_GPIO_NUM;
  config.pin_d7 = Y9_GPIO_NUM;
  config.pin_xclk = XCLK_GPIO_NUM;
  config.pin_pclk = PCLK_GPIO_NUM;
  config.pin_vsync = VSYNC_GPIO_NUM;
  config.pin_href = HREF_GPIO_NUM;
  config.pin_sccb_sda = SIOD_GPIO_NUM;
  config.pin_sccb_scl = SIOC_GPIO_NUM;
  config.pin_pwdn = PWDN_GPIO_NUM;
  config.pin_reset = RESET_GPIO_NUM;

  // 🔥 OPTIMIZED SETTINGS
  config.xclk_freq_hz = 24000000;     // Faster clock
  config.pixel_format = PIXFORMAT_JPEG;
  config.frame_size   = FRAMESIZE_QVGA; // 320x240 (best latency)
  config.jpeg_quality = 8;              // Better quality (lower = better)
  config.fb_count     = 1;              // SINGLE buffer = low latency

  if (esp_camera_init(&config) != ESP_OK) {
    Serial.println("Camera init failed");
    return;
  }

  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) delay(300);

  Serial.print("Stream URL: http://");
  Serial.print(WiFi.localIP());
  Serial.println("/stream");

  startCameraServer();
}

void loop() {}
```

### Configuration

**Change these lines:**
```cpp
const char* ssid = "YOUR_WIFI_SSID";        // Your WiFi name
const char* password = "YOUR_WIFI_PASSWORD"; // Your WiFi password
```

### Access URLs

After uploading, check Serial Monitor for:
```
Stream URL: http://192.168.1.100/stream
```

Use this URL in your browser or SADS application.

---

## 🎯 Version 2: Dual-Port Multi-Client (Advanced)

### Complete Code

```cpp
#include "esp_camera.h"
#include <WiFi.h>
#include "esp_http_server.h"

// ===================
// WIFI SETTINGS
// ===================
const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";

// Static IP Configuration (Optional)
IPAddress local_IP(192, 168, 1, 100);
IPAddress gateway(192, 168, 1, 1);
IPAddress subnet(255, 255, 255, 0);

// ===================
// AI THINKER ESP32-CAM PINS
// ===================
#define PWDN_GPIO_NUM     32
#define RESET_GPIO_NUM    -1
#define XCLK_GPIO_NUM      0
#define SIOD_GPIO_NUM     26
#define SIOC_GPIO_NUM     27

#define Y9_GPIO_NUM       35
#define Y8_GPIO_NUM       34
#define Y7_GPIO_NUM       39
#define Y6_GPIO_NUM       36
#define Y5_GPIO_NUM       21
#define Y4_GPIO_NUM       19
#define Y3_GPIO_NUM       18
#define Y2_GPIO_NUM        5
#define VSYNC_GPIO_NUM    25
#define HREF_GPIO_NUM     23
#define PCLK_GPIO_NUM     22

httpd_handle_t stream_httpd = NULL;
httpd_handle_t capture_httpd = NULL;

// ===================
// MJPEG Stream Handler (for live viewing) - Port 80
// ===================
static esp_err_t stream_handler(httpd_req_t *req) {
  camera_fb_t *fb = NULL;
  esp_err_t res = ESP_OK;
  char part_buf[64];

  httpd_resp_set_hdr(req, "Access-Control-Allow-Origin", "*");
  httpd_resp_set_type(req, "multipart/x-mixed-replace;boundary=frame");

  while (true) {
    fb = esp_camera_fb_get();
    if (!fb) {
      Serial.println("Stream: Camera capture failed");
      res = ESP_FAIL;
      break;
    }

    size_t hlen = snprintf(part_buf, 64,
      "--frame\r\nContent-Type: image/jpeg\r\nContent-Length: %u\r\n\r\n",
      fb->len);

    res = httpd_resp_send_chunk(req, part_buf, hlen);
    if (res == ESP_OK)
      res = httpd_resp_send_chunk(req, (const char *)fb->buf, fb->len);
    if (res == ESP_OK)
      res = httpd_resp_send_chunk(req, "\r\n", 2);

    esp_camera_fb_return(fb);
    
    if (res != ESP_OK) break;
    
    delay(30); // ~30 FPS max
  }
  return res;
}

// ===================
// Single Frame Capture Handler (for detection) - Port 81
// ===================
static esp_err_t capture_handler(httpd_req_t *req) {
  camera_fb_t *fb = NULL;

  Serial.println("Capture request received on port 81");

  // CORS headers
  httpd_resp_set_hdr(req, "Access-Control-Allow-Origin", "*");
  httpd_resp_set_hdr(req, "Access-Control-Allow-Methods", "GET, OPTIONS");
  httpd_resp_set_hdr(req, "Access-Control-Allow-Headers", "*");

  fb = esp_camera_fb_get();
  if (!fb) {
    Serial.println("Capture: Camera capture failed");
    httpd_resp_send_500(req);
    return ESP_FAIL;
  }

  Serial.printf("Capture: Got frame %u bytes\n", fb->len);

  httpd_resp_set_type(req, "image/jpeg");
  httpd_resp_set_hdr(req, "Content-Disposition", "inline; filename=capture.jpg");

  esp_err_t res = httpd_resp_send(req, (const char *)fb->buf, fb->len);
  
  esp_camera_fb_return(fb);

  if (res == ESP_OK) {
    Serial.println("Capture: Sent successfully");
  } else {
    Serial.printf("Capture: Send failed with error %d\n", res);
  }
  
  return res;
}

// ===================
// Start Camera Servers (Stream on 80, Capture on 81)
// ===================
void startCameraServer() {
  // Stream server on port 80
  httpd_config_t stream_config = HTTPD_DEFAULT_CONFIG();
  stream_config.server_port = 80;
  stream_config.ctrl_port = 32768;
  stream_config.max_open_sockets = 2;

  httpd_uri_t stream_uri = {
    .uri       = "/",
    .method    = HTTP_GET,
    .handler   = stream_handler,
    .user_ctx  = NULL
  };

  if (httpd_start(&stream_httpd, &stream_config) == ESP_OK) {
    httpd_register_uri_handler(stream_httpd, &stream_uri);
    Serial.println("Stream server started on port 80");
  } else {
    Serial.println("Stream server failed to start");
  }

  // Capture server on port 81 (separate server!)
  httpd_config_t capture_config = HTTPD_DEFAULT_CONFIG();
  capture_config.server_port = 81;
  capture_config.ctrl_port = 32769;
  capture_config.max_open_sockets = 2;

  httpd_uri_t capture_uri = {
    .uri       = "/capture",
    .method    = HTTP_GET,
    .handler   = capture_handler,
    .user_ctx  = NULL
  };
  
  // Also allow /capture on root for convenience
  httpd_uri_t capture_root_uri = {
    .uri       = "/",
    .method    = HTTP_GET,
    .handler   = capture_handler,
    .user_ctx  = NULL
  };

  if (httpd_start(&capture_httpd, &capture_config) == ESP_OK) {
    httpd_register_uri_handler(capture_httpd, &capture_uri);
    httpd_register_uri_handler(capture_httpd, &capture_root_uri);
    Serial.println("Capture server started on port 81");
  } else {
    Serial.println("Capture server failed to start");
  }
}

// ===================
// Setup
// ===================
void setup() {
  Serial.begin(115200);
  Serial.println("\n\nESP32-CAM Dual-Port Server");

  // Configure camera
  camera_config_t config;
  config.ledc_channel = LEDC_CHANNEL_0;
  config.ledc_timer = LEDC_TIMER_0;
  config.pin_d0 = Y2_GPIO_NUM;
  config.pin_d1 = Y3_GPIO_NUM;
  config.pin_d2 = Y4_GPIO_NUM;
  config.pin_d3 = Y5_GPIO_NUM;
  config.pin_d4 = Y6_GPIO_NUM;
  config.pin_d5 = Y7_GPIO_NUM;
  config.pin_d6 = Y8_GPIO_NUM;
  config.pin_d7 = Y9_GPIO_NUM;
  config.pin_xclk = XCLK_GPIO_NUM;
  config.pin_pclk = PCLK_GPIO_NUM;
  config.pin_vsync = VSYNC_GPIO_NUM;
  config.pin_href = HREF_GPIO_NUM;
  config.pin_sccb_sda = SIOD_GPIO_NUM;
  config.pin_sccb_scl = SIOC_GPIO_NUM;
  config.pin_pwdn = PWDN_GPIO_NUM;
  config.pin_reset = RESET_GPIO_NUM;

  config.xclk_freq_hz = 20000000;
  config.pixel_format = PIXFORMAT_JPEG;

  if (psramFound()) {
    config.frame_size = FRAMESIZE_VGA;  // 640x480
    config.jpeg_quality = 10;
    config.fb_count = 2;
    Serial.println("PSRAM found - using VGA resolution");
  } else {
    config.frame_size = FRAMESIZE_QVGA;  // 320x240
    config.jpeg_quality = 12;
    config.fb_count = 1;
    Serial.println("No PSRAM - using QVGA resolution");
  }

  // Initialize camera
  esp_err_t err = esp_camera_init(&config);
  if (err != ESP_OK) {
    Serial.printf("Camera init failed with error 0x%x\n", err);
    return;
  }
  Serial.println("Camera initialized");

  // Configure static IP (optional)
  if (!WiFi.config(local_IP, gateway, subnet)) {
    Serial.println("Static IP configuration failed");
  }

  // Connect to WiFi
  WiFi.begin(ssid, password);
  Serial.print("Connecting to WiFi");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }

  Serial.println("\n\nWiFi connected!");
  Serial.print("IP Address: ");
  Serial.println(WiFi.localIP());
  Serial.println();

  // Start camera servers
  startCameraServer();

  Serial.println("\n=== ESP32-CAM Ready ===");
  Serial.printf("Stream URL:  http://%s/        (port 80)\n", WiFi.localIP().toString().c_str());
  Serial.printf("Capture URL: http://%s:81/capture (port 81)\n", WiFi.localIP().toString().c_str());
  Serial.println("\nBrowser views stream on port 80");
  Serial.println("Detection captures on port 81");
}

void loop() {
  delay(10000);
}
```

### Configuration

**Change these lines:**
```cpp
const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";

// Optional: Set static IP
IPAddress local_IP(192, 168, 1, 100);    // Your desired IP
IPAddress gateway(192, 168, 1, 1);       // Your router IP
IPAddress subnet(255, 255, 255, 0);      // Usually this
```

### Access URLs

After uploading, check Serial Monitor for:
```
Stream URL:  http://192.168.1.100/        (port 80)
Capture URL: http://192.168.1.100:81/capture (port 81)
```

---

## 📋 Hardware Requirements

### ESP32-CAM Module
- **Model**: AI Thinker ESP32-CAM
- **Chip**: ESP32-S
- **Camera**: OV2640
- **RAM**: 520KB SRAM + 4MB PSRAM (optional)
- **Flash**: 4MB

### Additional Components
- **FTDI Programmer** or **USB-to-Serial adapter** (for uploading code)
- **5V Power Supply** (at least 500mA)
- **Jumper wires**

---

## 🔧 Arduino IDE Setup

### 1. Install ESP32 Board Support

1. Open Arduino IDE
2. Go to **File → Preferences**
3. Add to **Additional Board Manager URLs**:
   ```
   https://raw.githubusercontent.com/espressif/arduino-esp32/gh-pages/package_esp32_index.json
   ```
4. Go to **Tools → Board → Boards Manager**
5. Search for "ESP32"
6. Install **"ESP32 by Espressif Systems"**

### 2. Select Board

1. Go to **Tools → Board → ESP32 Arduino**
2. Select **"AI Thinker ESP32-CAM"**

### 3. Configure Settings

```
Board: "AI Thinker ESP32-CAM"
Upload Speed: "115200"
Flash Frequency: "80MHz"
Flash Mode: "QIO"
Partition Scheme: "Huge APP (3MB No OTA/1MB SPIFFS)"
Core Debug Level: "None"
Port: (Select your COM port)
```

---

## 📤 Uploading Code

### Wiring for Upload

Connect FTDI to ESP32-CAM:

| FTDI | ESP32-CAM |
|------|-----------|
| 5V   | 5V        |
| GND  | GND       |
| TX   | U0R (RX)  |
| RX   | U0T (TX)  |

**Important**: Connect **GPIO 0 to GND** to enter programming mode

### Upload Steps

1. **Connect** FTDI to computer
2. **Connect GPIO 0 to GND** on ESP32-CAM
3. **Press Reset** button on ESP32-CAM
4. **Click Upload** in Arduino IDE
5. Wait for "Connecting..." message
6. Upload will start automatically
7. After upload completes:
   - **Disconnect GPIO 0 from GND**
   - **Press Reset** button
8. **Open Serial Monitor** (115200 baud)

---

## 🔍 Serial Monitor Output

### Version 1 (Basic)
```
Stream URL: http://192.168.1.100/stream
Camera server started with CORS support
```

### Version 2 (Dual-Port)
```
ESP32-CAM Dual-Port Server
PSRAM found - using VGA resolution
Camera initialized
Connecting to WiFi.....
WiFi connected!
IP Address: 192.168.1.100

Stream server started on port 80
Capture server started on port 81

=== ESP32-CAM Ready ===
Stream URL:  http://192.168.1.100/        (port 80)
Capture URL: http://192.168.1.100:81/capture (port 81)

Browser views stream on port 80
Detection captures on port 81
```

---

## 🎯 Usage in SADS Application

### Version 1 (Basic Streaming)

**In Browser**:
```
http://192.168.1.100/stream
```

**In SADS Frontend** (Camera Detection Page):
```javascript
const streamUrl = 'http://192.168.1.100/stream';
```

### Version 2 (Dual-Port)

**For Live Viewing**:
```
http://192.168.1.100/
```

**For Detection** (Backend API):
```javascript
const captureUrl = 'http://192.168.1.100:81/capture';
```

---

## ⚙️ Configuration Options

### Camera Resolution

```cpp
// Low resolution (faster, less bandwidth)
config.frame_size = FRAMESIZE_QQVGA;  // 160x120

// Medium resolution (balanced)
config.frame_size = FRAMESIZE_QVGA;   // 320x240

// High resolution (better quality)
config.frame_size = FRAMESIZE_VGA;    // 640x480
config.frame_size = FRAMESIZE_SVGA;   // 800x600
config.frame_size = FRAMESIZE_XGA;    // 1024x768
```

### JPEG Quality

```cpp
// Lower number = better quality (but larger file size)
config.jpeg_quality = 8;   // High quality
config.jpeg_quality = 10;  // Good quality
config.jpeg_quality = 12;  // Medium quality
config.jpeg_quality = 15;  // Lower quality
```

### Frame Rate

```cpp
// In stream_handler function
delay(30);  // ~30 FPS
delay(50);  // ~20 FPS
delay(100); // ~10 FPS
```

---

## 🐛 Troubleshooting

### Camera Init Failed

**Error**: `Camera init failed with error 0x...`

**Solutions**:
1. Check camera ribbon cable connection
2. Ensure camera is properly seated
3. Try different power supply (at least 500mA)
4. Check pin definitions match your board

### WiFi Connection Failed

**Error**: Stuck on "Connecting to WiFi..."

**Solutions**:
1. Check SSID and password are correct
2. Ensure WiFi is 2.4GHz (ESP32 doesn't support 5GHz)
3. Move closer to router
4. Check WiFi signal strength

### Brown-out Detector

**Error**: `Brownout detector was triggered`

**Solutions**:
1. Use better power supply (at least 500mA)
2. Use shorter USB cable
3. Add capacitor (100µF) between 5V and GND
4. Disable brownout detector (not recommended):
   ```cpp
   #include "soc/soc.h"
   #include "soc/rtc_cntl_reg.h"
   
   void setup() {
     WRITE_PERI_REG(RTC_CNTL_BROWN_OUT_REG, 0); // Disable brownout
     // ... rest of setup
   }
   ```

### Stream Not Loading

**Solutions**:
1. Check IP address in Serial Monitor
2. Ensure ESP32 and computer are on same network
3. Try accessing from different browser
4. Check firewall settings
5. Verify CORS headers are set

---

## 📊 Comparison Table

| Feature | Version 1 (Basic) | Version 2 (Dual-Port) |
|---------|-------------------|----------------------|
| **Complexity** | Simple | Advanced |
| **Ports** | 1 (port 80) | 2 (ports 80 & 81) |
| **Streaming** | ✅ Yes | ✅ Yes |
| **Single Capture** | ❌ No | ✅ Yes |
| **Static IP** | ❌ No | ✅ Yes |
| **PSRAM Support** | ❌ No | ✅ Yes |
| **Multi-Client** | Limited | ✅ Yes |
| **Best For** | Testing, Learning | Production |

---

## 💡 Tips & Best Practices

### Power Supply
- Use **quality 5V power supply** (at least 500mA)
- Avoid powering from USB during operation
- Add **100µF capacitor** for stability

### WiFi
- Use **2.4GHz WiFi** only (ESP32 limitation)
- Keep ESP32 **close to router** for better signal
- Use **static IP** for consistent access

### Camera
- **Clean the lens** regularly
- Avoid **direct sunlight** on camera
- Use **proper mounting** to reduce vibration

### Code
- **Monitor Serial output** for debugging
- **Test incrementally** (WiFi first, then camera)
- **Use appropriate resolution** for your use case

---

## 📚 Additional Resources

### Documentation
- ESP32-CAM Datasheet: [Espressif](https://www.espressif.com/)
- Arduino ESP32 Docs: [arduino-esp32](https://docs.espressif.com/projects/arduino-esp32/)
- SADS Integration Guide: `ESP32_SADS_INTEGRATION_GUIDE.md`

### Libraries Used
- **esp_camera.h** - Camera driver
- **WiFi.h** - WiFi connectivity
- **esp_http_server.h** - HTTP server

---

## 🎉 Quick Start Summary

1. **Install** Arduino IDE and ESP32 board support
2. **Select** AI Thinker ESP32-CAM board
3. **Copy** code (Version 1 or 2)
4. **Configure** WiFi credentials
5. **Wire** FTDI programmer
6. **Upload** code (GPIO 0 to GND)
7. **Reset** ESP32-CAM
8. **Check** Serial Monitor for IP address
9. **Access** stream URL in browser

---

**Project**: SADS - Smart Animal Deterrent System  
**Hardware**: ESP32-CAM (AI Thinker)  
**Last Updated**: February 7, 2026
