# 🔐 Environment Configuration Guide

This guide explains how to set up and manage API keys and environment variables for the Weather App.

## 📁 Configuration Files

### 1. `.env` File (Recommended for Server-side)
Contains environment variables in KEY=VALUE format:
```env
OPENWEATHER_API_KEY=your_openweather_api_key_here
GEMINI_API_KEY=your_gemini_api_key_here
```

### 2. `config.json` File (Client-side Configuration)
JSON format configuration file:
```json
{
  "OPENWEATHER_API_KEY": "your_openweather_api_key_here",
  "GEMINI_API_KEY": "your_gemini_api_key_here"
}
```

### 3. `config.js` File (Configuration Manager)
Handles loading and managing configuration from various sources.

## 🚀 Setup Instructions

### Step 1: Get API Keys

#### OpenWeatherMap API Key (Required)
1. Visit [OpenWeatherMap](https://openweathermap.org/api)
2. Sign up for a free account
3. Navigate to API Keys section
4. Copy your API key

#### Google Gemini API Key (Optional - for AI chat)
1. Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with Google account
3. Create a new API key
4. Copy your API key

### Step 2: Configure Your Keys

#### Option A: Using config.json (Recommended for this app)
1. Open `config.json`
2. Replace the placeholder values:
```json
{
  "OPENWEATHER_API_KEY": "your_actual_openweather_key_here",
  "GEMINI_API_KEY": "your_actual_gemini_key_here"
}
```

#### Option B: Using .env file
1. Open `.env`
2. Replace the placeholder values:
```env
OPENWEATHER_API_KEY=your_actual_openweather_key_here
GEMINI_API_KEY=your_actual_gemini_key_here
```

#### Option C: Direct code modification (Not recommended)
1. Open `config.js`
2. Update the values in the `setDefaultConfig()` method

### Step 3: Verify Configuration
1. Open the app in your browser
2. Check the browser console for configuration messages:
   - ✅ "Configuration loaded successfully" = Good!
   - ❌ "Missing required environment variables" = Check your keys

## 🔒 Security Best Practices

### 1. Never Commit Secrets
- The `.gitignore` file excludes sensitive files
- Never commit API keys to version control
- Use environment variables in production

### 2. Key Rotation
- Regularly rotate your API keys
- Monitor API usage in provider dashboards
- Disable unused keys

### 3. Access Control
- Keep API keys private
- Don't share keys in public channels
- Use different keys for development/production

## 🛠️ Configuration Management

### Environment Variables Priority
1. config.json file (if available)
2. Embedded defaults in config.js
3. Fallback to error state

### Debugging Configuration
Enable debug mode in config.json:
```json
{
  "DEBUG_MODE": true
}
```

This will show detailed configuration logging in the console.

### Updating Configuration
You can update configuration at runtime:
```javascript
config.set('OPENWEATHER_API_KEY', 'new_key_here');
```

## 📊 API Usage and Limits

### OpenWeatherMap Free Tier
- 1,000 API calls per day
- Current weather data included
- Rate limit: 60 calls per minute

### Google Gemini API
- Generous free tier available
- Used for AI chat responses
- Rate limits apply based on your plan

## 🔧 Troubleshooting

### Common Issues

#### "Configuration error: Please check your API keys"
- Verify your API keys are correct
- Check that config.json exists and is valid JSON
- Ensure no trailing spaces in keys

#### "Failed to fetch weather data"
- Check internet connection
- Verify OpenWeatherMap API key is active
- Check API usage limits

#### "Gemini API not configured"
- This is normal if you haven't set up Gemini
- The app will use dummy AI responses instead
- Add Gemini API key to enable real AI chat

### Getting Help
1. Check browser console for error messages
2. Verify API keys in provider dashboards
3. Test API keys directly in provider documentation
4. Ensure proper JSON formatting in config files

## 🌐 Production Deployment

For production deployment:
1. Use environment variables instead of config files
2. Set up proper CORS headers
3. Use HTTPS for all API calls
4. Implement proper error handling
5. Monitor API usage and costs

---

🔐 Remember: Keep your API keys secure and never expose them in client-side code in production!
