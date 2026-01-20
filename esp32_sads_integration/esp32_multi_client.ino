#include "esp_camera.h"
#include <WiFi.h>
#include "esp_http_server.h"

// ===================
// WIFI SETTINGS
// ===================
const char* ssid = "SSD";
const char* password = "123456789";

// Static IP Configuration
IPAddress local_IP(10, 82, 225, 150);
IPAddress gateway(10, 82, 225, 1);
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

  // Configure static IP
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
