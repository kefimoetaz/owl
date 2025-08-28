// Quick test script to verify the setup
const axios = require('axios');

async function testSetup() {
  console.log('🔍 Testing OwlMind Setup...\n');

  // Test 1: Check if server is running
  try {
    const response = await axios.get('http://localhost:5001/api/health');
    console.log('✅ Server is running on port 5001');
    console.log('   Response:', response.data);
  } catch (error) {
    console.log('❌ Server is not running on port 5001');
    console.log('   Error:', error.message);
    console.log('   💡 Try running: npm run server');
    return;
  }

  // Test 2: Check MongoDB connection
  try {
    const mongoose = require('mongoose');
    await mongoose.connect('mongodb://localhost:27017/owlmind');
    console.log('✅ MongoDB connection successful');
    await mongoose.disconnect();
  } catch (error) {
    console.log('❌ MongoDB connection failed');
    console.log('   Error:', error.message);
    console.log('   💡 Make sure MongoDB is running');
  }

  // Test 3: Test AI Service
  try {
    const AIService = require('./server/services/aiService');
    const aiService = new AIService();
    const testSummary = await aiService.generateSummary('This is a test document about artificial intelligence and machine learning. It covers basic concepts and applications.');
    console.log('✅ AI Service is working');
    console.log('   Sample summary length:', testSummary.length, 'characters');
  } catch (error) {
    console.log('❌ AI Service failed');
    console.log('   Error:', error.message);
  }

  console.log('\n🎉 Setup test completed!');
}

testSetup().catch(console.error);