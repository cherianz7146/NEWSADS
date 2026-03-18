require('dotenv').config();
const twilio = require('twilio');

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const from = process.env.TWILIO_PHONE_NUMBER;
const whatsappFrom = process.env.TWILIO_WHATSAPP_NUMBER;
const to = process.env.TWILIO_ALERT_PHONE;

console.log('--- Twilio Config Check ---');
console.log('Account SID:', accountSid ? accountSid.slice(0, 8) + '...' : '❌ MISSING');
console.log('Auth Token:', authToken ? authToken.slice(0, 8) + '...' : '❌ MISSING');
console.log('From (Twilio number):', from || '❌ MISSING');
console.log('WhatsApp From:', whatsappFrom || '❌ MISSING');
console.log('Alert To:', to || '❌ MISSING');
console.log('---------------------------\n');

if (!accountSid || !authToken || !from || !to) {
  console.error('❌ Missing required Twilio credentials. Check your .env file.');
  process.exit(1);
}

const client = twilio(accountSid, authToken);

async function runTests() {
  // Test 1: SMS
  console.log('📱 Sending test SMS...');
  try {
    const sms = await client.messages.create({
      body: '🧪 SADS Test: SMS is working! Animal detection alerts will be sent here.',
      from,
      to
    });
    console.log('✅ SMS sent! SID:', sms.sid);
  } catch (e) {
    console.error('❌ SMS failed:', e.message);
  }

  // Test 2: WhatsApp
  console.log('\n💬 Sending test WhatsApp...');
  try {
    const wa = await client.messages.create({
      body: '*🧪 SADS Test*\n\nWhatsApp alerts are working!\nYou will receive wildlife detection alerts here.',
      from: `whatsapp:${whatsappFrom}`,
      to: `whatsapp:${to}`
    });
    console.log('✅ WhatsApp sent! SID:', wa.sid);
  } catch (e) {
    console.error('❌ WhatsApp failed:', e.message);
  }

  // Test 3: Voice Call
  console.log('\n📞 Making test voice call...');
  try {
    const call = await client.calls.create({
      twiml: '<Response><Say voice="alice">Hello! This is a test call from the Smart Animal Detection System. Your voice alert system is working correctly.</Say></Response>',
      from,
      to
    });
    console.log('✅ Call initiated! SID:', call.sid);
  } catch (e) {
    console.error('❌ Call failed:', e.message);
  }

  console.log('\n✅ Twilio test complete!');
}

runTests();
