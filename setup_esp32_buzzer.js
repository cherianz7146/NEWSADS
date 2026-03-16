const axios = require('axios');

// Configuration
const BACKEND_URL = 'http://localhost:5000';
const ESP32_IP = '10.82.225.149'; // Replace with your ESP32's IP address

// Test data
const testDetection = {
  label: 'tiger',
  probability: 0.85, // 85% confidence - should trigger buzzer
  source: 'test-script',
  location: 'Test Field',
  propertyId: null // Will use user's default property
};

const testBuzzerDirect = {
  confidence: 85,
  animal: 'tiger',
  serialNumber: 'ESP32-CAM-001' // Replace with your device's serial number
};

async function testSystemCameraBuzzerIntegration() {
  console.log('🧪 Testing System Camera → ESP32 Buzzer Integration\n');
  
  // Test 1: Direct ESP32 buzzer activation
  console.log('Test 1: Direct ESP32 Buzzer Activation');
  console.log('=====================================');
  
  try {
    const directResponse = await axios.post(`http://${ESP32_IP}/buzzer`, {
      confidence: testBuzzerDirect.confidence,
      animal: testBuzzerDirect.animal
    }, {
      timeout: 5000,
      headers: { 'Content-Type': 'application/json' }
    });
    
    console.log('✅ Direct ESP32 buzzer test successful');
    console.log('Response:', directResponse.data);
  } catch (error) {
    console.log('❌ Direct ESP32 buzzer test failed:', error.message);
    console.log('Make sure your ESP32 is connected and the IP address is correct');
  }
  
  console.log('\n' + '='.repeat(50) + '\n');
  
  // Test 2: Different confidence levels
  console.log('Test 2: Different Confidence Levels');
  console.log('===================================');
  
  const confidenceLevels = [
    { level: 75, expected: 'Single long beep' },
    { level: 85, expected: '3 medium beeps' },
    { level: 95, expected: '5 rapid beeps' }
  ];
  
  for (const test of confidenceLevels) {
    try {
      console.log(`Testing ${test.level}% confidence (${test.expected})...`);
      await axios.post(`http://${ESP32_IP}/buzzer`, {
        confidence: test.level,
        animal: 'tiger'
      }, { timeout: 3000 });
      console.log(`✅ ${test.level}% test successful`);
      
      // Wait 2 seconds between tests
      await new Promise(resolve => setTimeout(resolve, 2000));
    } catch (error) {
      console.log(`❌ ${test.level}% test failed:`, error.message);
    }
  }
  
  console.log('\n' + '='.repeat(50) + '\n');
  
  // Test 3: System Camera Integration Instructions
  console.log('Test 3: System Camera Integration');
  console.log('=================================');
  console.log('To test the full system camera → buzzer integration:');
  console.log('');
  console.log('1. 🌐 Open your browser and go to the Camera Detection page');
  console.log('2. 🔧 In the ESP32 Buzzer Control section:');
  console.log(`   - Set IP Address: ${ESP32_IP}`);
  console.log('   - Enable "Auto Buzzer Activation"');
  console.log('3. 📷 Click "Start Camera" to access your system camera');
  console.log('4. ▶️  Click "Start Detection" to begin AI analysis');
  console.log('5. 🐅 Point your camera at the tiger image you showed me');
  console.log('6. 🚨 When confidence ≥70%, the buzzer should activate automatically');
  console.log('');
  console.log('Expected behavior:');
  console.log('- Tiger detection at 74.8% → Single long beep (1.5s)');
  console.log('- Tiger detection at 76.3% → Single long beep (1.5s)');
  console.log('- Tiger detection at 73.0% → Single long beep (1.5s)');
  console.log('- 10-second cooldown between buzzer activations');
  console.log('- Visual "🚨 ALERT" indicator on camera feed');
  console.log('- Status message showing buzzer activation');
  
  console.log('\n' + '='.repeat(50) + '\n');
  
  // Test 4: Troubleshooting Guide
  console.log('Test 4: Troubleshooting Guide');
  console.log('=============================');
  console.log('If buzzer doesn\'t activate:');
  console.log('');
  console.log('🔌 Hardware Check:');
  console.log('   - ESP32 powered on and WiFi connected');
  console.log('   - Buzzer wiring: D4(+) and GND(-)');
  console.log('   - Updated Arduino code uploaded');
  console.log('');
  console.log('🌐 Network Check:');
  console.log('   - ESP32 IP address correct');
  console.log('   - No firewall blocking HTTP requests');
  console.log('   - Same WiFi network as your computer');
  console.log('');
  console.log('💻 Software Check:');
  console.log('   - Camera permissions granted');
  console.log('   - "Auto Buzzer Activation" enabled');
  console.log('   - Detection confidence ≥70%');
  console.log('   - Not in 10-second cooldown period');
  
  console.log('\n' + '='.repeat(50) + '\n');
  
  // Test 5: Expected Detection Flow
  console.log('Test 5: Expected Detection Flow');
  console.log('===============================');
  console.log('1. 📷 System camera captures frame every 2 seconds');
  console.log('2. 🤖 AI analyzes frame for animals');
  console.log('3. 📊 If confidence ≥70%:');
  console.log('   a. 💾 Save detection to database');
  console.log('   b. 📧 Send email notification');
  console.log('   c. 📱 Send SMS/WhatsApp alert');
  console.log('   d. 🚨 Activate ESP32 buzzer');
  console.log('4. ⏰ 10-second cooldown before next buzzer activation');
  console.log('5. 🔄 Repeat process');
}

// Instructions
console.log('� System Camera → ESP32 Buzzer Integration Test');
console.log('===============================================');
console.log('This test verifies the integration between your system camera');
console.log('detection and ESP32 buzzer activation.\n');
console.log('Prerequisites:');
console.log('1. ESP32 powered on with updated Arduino code');
console.log('2. ESP32 connected to same WiFi network');
console.log('3. Buzzer wired correctly (D4 to +, GND to -)');
console.log('4. Update ESP32_IP variable above with actual IP\n');

// Run the test
testSystemCameraBuzzerIntegration().catch(console.error);