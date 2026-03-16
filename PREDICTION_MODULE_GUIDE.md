# Plantation Risk Prediction Module

## Overview
AI-powered prediction system to identify plantations facing high animal trespassing and attacks using historical detection data, time-series analysis, and machine learning.

---

## 🎯 Features

### 1. Risk Assessment
- **Real-time Risk Scoring** (0-100 scale)
- **Threat Level Classification** (Low, Medium, High, Critical)
- **Trend Analysis** (Increasing, Stable, Decreasing)
- **Predictive Alerts** (Next 7/14/30 days forecast)

### 2. Analytics
- **Detection Frequency Analysis**
- **Animal Type Distribution**
- **Time Pattern Recognition** (Peak hours, days, seasons)
- **Weather Correlation**
- **Moon Phase Impact**

### 3. Recommendations
- **Optimal Deterrent Placement**
- **Camera Coverage Suggestions**
- **Patrol Schedule Optimization**
- **Resource Allocation Advice**

---

## 📊 Backend: Prediction Service

### Create Prediction Service (backend/services/predictionService.js)


```javascript
const Detection = require('../models/detection');
const Property = require('../models/property');

class PredictionService {
  
  // Calculate risk score for a plantation
  async calculateRiskScore(propertyId, days = 30) {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    
    // Get all detections for this property
    const detections = await Detection.find({
      propertyId,
      timestamp: { $gte: startDate, $lte: endDate }
    }).sort({ timestamp: -1 });
    
    if (detections.length === 0) {
      return {
        riskScore: 0,
        threatLevel: 'low',
        trend: 'stable',
        confidence: 0
      };
    }
    
    // Calculate various risk factors
    const factors = {
      frequency: this.calculateFrequencyScore(detections, days),
      severity: this.calculateSeverityScore(detections),
      recency: this.calculateRecencyScore(detections),
      diversity: this.calculateDiversityScore(detections),
      timePattern: this.calculateTimePatternScore(detections),
      trend: this.calculateTrendScore(detections, days)
    };
    
    // Weighted risk score calculation
    const weights = {
      frequency: 0.30,  // 30% weight
      severity: 0.25,   // 25% weight
      recency: 0.20,    // 20% weight
      diversity: 0.10,  // 10% weight
      timePattern: 0.10, // 10% weight
      trend: 0.05       // 5% weight
    };
    
    const riskScore = Object.keys(factors).reduce((total, key) => {
      return total + (factors[key] * weights[key]);
    }, 0);
    
    // Determine threat level
    const threatLevel = this.getThreatLevel(riskScore);
    
    // Calculate confidence based on data availability
    const confidence = Math.min(100, (detections.length / days) * 10);
    
    return {
      riskScore: Math.round(riskScore),
      threatLevel,
      trend: factors.trend > 50 ? 'increasing' : factors.trend < 30 ? 'decreasing' : 'stable',
      confidence: Math.round(confidence),
      factors,
      detectionCount: detections.length,
      daysAnalyzed: days
    };
  }
  
  // Calculate frequency score (detections per day)
  calculateFrequencyScore(detections, days) {
    const detectionsPerDay = detections.length / days;
    
    // Score based on frequency
    if (detectionsPerDay >= 5) return 100;
    if (detectionsPerDay >= 3) return 80;
    if (detectionsPerDay >= 2) return 60;
    if (detectionsPerDay >= 1) return 40;
    if (detectionsPerDay >= 0.5) return 20;
    return 10;
  }
  
  // Calculate severity score based on animal types
  calculateSeverityScore(detections) {
    const severityWeights = {
      'elephant': 100,
      'tiger': 95,
      'leopard': 90,
      'bear': 85,
      'wild boar': 70,
      'wild buffalo': 75,
      'monkey': 50,
      'deer': 30,
      'peacock': 10
    };
    
    const avgSeverity = detections.reduce((sum, det) => {
      const weight = severityWeights[det.animalType.toLowerCase()] || 50;
      return sum + weight;
    }, 0) / detections.length;
    
    return avgSeverity;
  }
  
  // Calculate recency score (recent detections are more critical)
  calculateRecencyScore(detections) {
    const now = Date.now();
    const recentDetections = detections.filter(det => {
      const hoursSince = (now - new Date(det.timestamp).getTime()) / (1000 * 60 * 60);
      return hoursSince <= 24; // Last 24 hours
    });
    
    const last3Days = detections.filter(det => {
      const daysSince = (now - new Date(det.timestamp).getTime()) / (1000 * 60 * 60 * 24);
      return daysSince <= 3;
    });
    
    // Score based on recent activity
    if (recentDetections.length >= 5) return 100;
    if (recentDetections.length >= 3) return 80;
    if (last3Days.length >= 5) return 60;
    if (last3Days.length >= 3) return 40;
    return 20;
  }
  
  // Calculate diversity score (multiple animal types = higher risk)
  calculateDiversityScore(detections) {
    const uniqueAnimals = new Set(detections.map(d => d.animalType.toLowerCase()));
    const diversityCount = uniqueAnimals.size;
    
    if (diversityCount >= 5) return 100;
    if (diversityCount >= 4) return 80;
    if (diversityCount >= 3) return 60;
    if (diversityCount >= 2) return 40;
    return 20;
  }
  
  // Calculate time pattern score (consistent patterns = higher risk)
  calculateTimePatternScore(detections) {
    const hourCounts = new Array(24).fill(0);
    
    detections.forEach(det => {
      const hour = new Date(det.timestamp).getHours();
      hourCounts[hour]++;
    });
    
    // Find peak hours
    const maxCount = Math.max(...hourCounts);
    const peakHours = hourCounts.filter(count => count >= maxCount * 0.7).length;
    
    // More concentrated patterns = higher risk
    if (peakHours <= 3) return 100; // Very concentrated
    if (peakHours <= 6) return 70;  // Somewhat concentrated
    return 40; // Spread out
  }
  
  // Calculate trend score (increasing trend = higher risk)
  calculateTrendScore(detections, days) {
    const midPoint = days / 2;
    const midDate = new Date();
    midDate.setDate(midDate.getDate() - midPoint);
    
    const firstHalf = detections.filter(d => new Date(d.timestamp) < midDate);
    const secondHalf = detections.filter(d => new Date(d.timestamp) >= midDate);
    
    const firstHalfRate = firstHalf.length / midPoint;
    const secondHalfRate = secondHalf.length / midPoint;
    
    if (secondHalfRate > firstHalfRate * 1.5) return 100; // Rapidly increasing
    if (secondHalfRate > firstHalfRate * 1.2) return 70;  // Increasing
    if (secondHalfRate > firstHalfRate * 0.8) return 50;  // Stable
    return 30; // Decreasing
  }
  
  // Get threat level from risk score
  getThreatLevel(score) {
    if (score >= 80) return 'critical';
    if (score >= 60) return 'high';
    if (score >= 40) return 'medium';
    return 'low';
  }
  
  // Get all plantations with risk scores
  async getAllPlantationRisks(days = 30) {
    const properties = await Property.find({ isActive: true });
    
    const risks = await Promise.all(
      properties.map(async (property) => {
        const risk = await this.calculateRiskScore(property._id, days);
        
        return {
          propertyId: property._id,
          propertyName: property.name,
          location: property.address,
          manager: property.managerId,
          ...risk
        };
      })
    );
    
    // Sort by risk score (highest first)
    return risks.sort((a, b) => b.riskScore - a.riskScore);
  }
  
  // Predict future detections using time series analysis
  async predictFutureDetections(propertyId, forecastDays = 7) {
    const historicalDays = 30;
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - historicalDays);
    
    const detections = await Detection.find({
      propertyId,
      timestamp: { $gte: startDate, $lte: endDate }
    });
    
    // Group by day
    const dailyCounts = {};
    detections.forEach(det => {
      const date = new Date(det.timestamp).toISOString().split('T')[0];
      dailyCounts[date] = (dailyCounts[date] || 0) + 1;
    });
    
    // Calculate moving average
    const values = Object.values(dailyCounts);
    const avg = values.reduce((a, b) => a + b, 0) / values.length || 0;
    
    // Simple linear trend
    const trend = this.calculateLinearTrend(values);
    
    // Generate forecast
    const forecast = [];
    for (let i = 1; i <= forecastDays; i++) {
      const predictedValue = Math.max(0, Math.round(avg + (trend * i)));
      const date = new Date();
      date.setDate(date.getDate() + i);
      
      forecast.push({
        date: date.toISOString().split('T')[0],
        predictedDetections: predictedValue,
        confidence: Math.max(20, 100 - (i * 10)) // Confidence decreases with time
      });
    }
    
    return {
      historical: dailyCounts,
      forecast,
      averageDaily: Math.round(avg),
      trend: trend > 0 ? 'increasing' : trend < 0 ? 'decreasing' : 'stable'
    };
  }
  
  // Calculate linear trend
  calculateLinearTrend(values) {
    if (values.length < 2) return 0;
    
    const n = values.length;
    const sumX = (n * (n - 1)) / 2;
    const sumY = values.reduce((a, b) => a + b, 0);
    const sumXY = values.reduce((sum, y, x) => sum + (x * y), 0);
    const sumX2 = (n * (n - 1) * (2 * n - 1)) / 6;
    
    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    return slope;
  }
  
  // Get detection patterns (peak hours, days, etc.)
  async getDetectionPatterns(propertyId, days = 30) {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    
    const detections = await Detection.find({
      propertyId,
      timestamp: { $gte: startDate, $lte: endDate }
    });
    
    // Analyze by hour
    const hourlyPattern = new Array(24).fill(0);
    const dayPattern = new Array(7).fill(0);
    const animalCounts = {};
    
    detections.forEach(det => {
      const date = new Date(det.timestamp);
      hourlyPattern[date.getHours()]++;
      dayPattern[date.getDay()]++;
      
      const animal = det.animalType.toLowerCase();
      animalCounts[animal] = (animalCounts[animal] || 0) + 1;
    });
    
    // Find peak hours
    const peakHour = hourlyPattern.indexOf(Math.max(...hourlyPattern));
    const peakDay = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][
      dayPattern.indexOf(Math.max(...dayPattern))
    ];
    
    // Most common animal
    const mostCommonAnimal = Object.entries(animalCounts)
      .sort((a, b) => b[1] - a[1])[0];
    
    return {
      hourlyPattern,
      dayPattern,
      peakHour,
      peakDay,
      mostCommonAnimal: mostCommonAnimal ? {
        type: mostCommonAnimal[0],
        count: mostCommonAnimal[1],
        percentage: Math.round((mostCommonAnimal[1] / detections.length) * 100)
      } : null,
      animalDistribution: animalCounts
    };
  }
  
  // Generate recommendations
  async generateRecommendations(propertyId) {
    const risk = await this.calculateRiskScore(propertyId);
    const patterns = await this.getDetectionPatterns(propertyId);
    const forecast = await this.predictFutureDetections(propertyId);
    
    const recommendations = [];
    
    // Based on risk level
    if (risk.threatLevel === 'critical' || risk.threatLevel === 'high') {
      recommendations.push({
        priority: 'high',
        category: 'immediate_action',
        title: 'Increase Deterrent Coverage',
        description: 'Deploy additional deterrent devices immediately to high-risk areas.',
        impact: 'high'
      });
      
      recommendations.push({
        priority: 'high',
        category: 'monitoring',
        title: 'Enhanced Surveillance',
        description: 'Add more cameras or increase monitoring frequency during peak hours.',
        impact: 'high'
      });
    }
    
    // Based on patterns
    if (patterns.peakHour !== null) {
      recommendations.push({
        priority: 'medium',
        category: 'scheduling',
        title: `Focus on ${patterns.peakHour}:00 - ${patterns.peakHour + 2}:00`,
        description: `Peak detection time is around ${patterns.peakHour}:00. Schedule patrols and activate deterrents during this period.`,
        impact: 'medium'
      });
    }
    
    // Based on animal type
    if (patterns.mostCommonAnimal) {
      const animal = patterns.mostCommonAnimal.type;
      recommendations.push({
        priority: 'medium',
        category: 'deterrent_type',
        title: `${animal.charAt(0).toUpperCase() + animal.slice(1)}-Specific Deterrents`,
        description: `${patterns.mostCommonAnimal.percentage}% of detections are ${animal}. Use species-specific deterrent methods.`,
        impact: 'medium'
      });
    }
    
    // Based on trend
    if (forecast.trend === 'increasing') {
      recommendations.push({
        priority: 'high',
        category: 'preventive',
        title: 'Preventive Measures Required',
        description: 'Detection trend is increasing. Implement preventive measures before situation worsens.',
        impact: 'high'
      });
    }
    
    return recommendations;
  }
}

module.exports = new PredictionService();
```


---

## 🔌 Backend: Prediction Controller

### Create Controller (backend/controllers/predictionController.js)

```javascript
const predictionService = require('../services/predictionService');

// Get risk assessment for all plantations
exports.getAllPlantationRisks = async (req, res) => {
  try {
    const { days = 30 } = req.query;
    const risks = await predictionService.getAllPlantationRisks(parseInt(days));
    
    res.json({
      success: true,
      data: risks,
      summary: {
        total: risks.length,
        critical: risks.filter(r => r.threatLevel === 'critical').length,
        high: risks.filter(r => r.threatLevel === 'high').length,
        medium: risks.filter(r => r.threatLevel === 'medium').length,
        low: risks.filter(r => r.threatLevel === 'low').length
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get risk assessment for specific plantation
exports.getPlantationRisk = async (req, res) => {
  try {
    const { propertyId } = req.params;
    const { days = 30 } = req.query;
    
    const risk = await predictionService.calculateRiskScore(propertyId, parseInt(days));
    
    res.json({ success: true, data: risk });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get detection forecast
exports.getForecast = async (req, res) => {
  try {
    const { propertyId } = req.params;
    const { days = 7 } = req.query;
    
    const forecast = await predictionService.predictFutureDetections(
      propertyId,
      parseInt(days)
    );
    
    res.json({ success: true, data: forecast });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get detection patterns
exports.getPatterns = async (req, res) => {
  try {
    const { propertyId } = req.params;
    const { days = 30 } = req.query;
    
    const patterns = await predictionService.getDetectionPatterns(
      propertyId,
      parseInt(days)
    );
    
    res.json({ success: true, data: patterns });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get recommendations
exports.getRecommendations = async (req, res) => {
  try {
    const { propertyId } = req.params;
    
    const recommendations = await predictionService.generateRecommendations(propertyId);
    
    res.json({ success: true, data: recommendations });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get comprehensive analysis
exports.getComprehensiveAnalysis = async (req, res) => {
  try {
    const { propertyId } = req.params;
    const { days = 30, forecastDays = 7 } = req.query;
    
    const [risk, patterns, forecast, recommendations] = await Promise.all([
      predictionService.calculateRiskScore(propertyId, parseInt(days)),
      predictionService.getDetectionPatterns(propertyId, parseInt(days)),
      predictionService.predictFutureDetections(propertyId, parseInt(forecastDays)),
      predictionService.generateRecommendations(propertyId)
    ]);
    
    res.json({
      success: true,
      data: {
        risk,
        patterns,
        forecast,
        recommendations
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
```

---

## 🛣️ Backend: Routes

### Add Routes (backend/routes/predictionRoutes.js)

```javascript
const express = require('express');
const router = express.Router();
const predictionController = require('../controllers/predictionController');
const { protect, authorize } = require('../middleware/auth');

// All routes require admin authentication
router.use(protect);
router.use(authorize('admin'));

// Get all plantation risks
router.get('/risks', predictionController.getAllPlantationRisks);

// Get specific plantation analysis
router.get('/property/:propertyId/risk', predictionController.getPlantationRisk);
router.get('/property/:propertyId/forecast', predictionController.getForecast);
router.get('/property/:propertyId/patterns', predictionController.getPatterns);
router.get('/property/:propertyId/recommendations', predictionController.getRecommendations);
router.get('/property/:propertyId/analysis', predictionController.getComprehensiveAnalysis);

module.exports = router;
```

### Register Routes (backend/server.js)

```javascript
const predictionRoutes = require('./routes/predictionRoutes');

// Add this line with other routes
app.use('/api/predictions', predictionRoutes);
```


---

## 🎨 Frontend: Prediction Dashboard Page

### Create Prediction Page (frontend/src/pages/AdminPredictionPage.tsx)
