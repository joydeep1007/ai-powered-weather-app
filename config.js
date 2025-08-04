// Configuration manager for environment variables
class Config {
    constructor() {
        this.envVars = {};
        this.loadEnvironmentVariables();
    }

    // Load environment variables from .env file
    async loadEnvironmentVariables() {
        try {
            // For client-side applications, we'll use a different approach
            // Since browsers can't directly read .env files, we'll define them here
            // In production, these would be injected during build time
            
            this.envVars = {
                OPENWEATHER_API_KEY: 'your_openweather_api_key_here', // Replace with actual key
                GEMINI_API_KEY: 'your_gemini_api_key_here', // Replace with actual Gemini API key
                OPENWEATHER_BASE_URL: 'https://api.openweathermap.org/data/2.5',
                GEMINI_BASE_URL: 'https://generativelanguage.googleapis.com/v1beta',
                APP_NAME: 'Weather Assistant',
                APP_VERSION: '1.0.0',
                DEBUG_MODE: false
            };

            // Alternatively, try to load from a config.json file if available
            await this.loadFromConfigFile();
            
        } catch (error) {
            console.warn('Could not load environment variables from file, using defaults');
            this.setDefaultConfig();
        }
    }

    // Try to load from a JSON config file
    async loadFromConfigFile() {
        try {
            const response = await fetch('./config.json');
            if (response.ok) {
                const config = await response.json();
                this.envVars = { ...this.envVars, ...config };
                console.log('✅ Configuration loaded from config.json');
            }
        } catch (error) {
            // Fallback to default values if config.json doesn't exist
            console.log('ℹ️ No config.json found, using embedded configuration');
        }
    }

    // Set default configuration
    setDefaultConfig() {
        this.envVars = {
            OPENWEATHER_API_KEY: 'your_openweather_api_key_here',
            GEMINI_API_KEY: 'your_gemini_api_key_here',
            OPENWEATHER_BASE_URL: 'https://api.openweathermap.org/data/2.5',
            GEMINI_BASE_URL: 'https://generativelanguage.googleapis.com/v1beta',
            APP_NAME: 'Weather Assistant',
            APP_VERSION: '1.0.0',
            DEBUG_MODE: false
        };
    }

    // Get environment variable
    get(key) {
        const value = this.envVars[key];
        if (!value && this.envVars.DEBUG_MODE) {
            console.warn(`⚠️ Environment variable ${key} is not set`);
        }
        return value;
    }

    // Check if all required variables are set
    validateConfig() {
        const required = ['OPENWEATHER_API_KEY'];
        const missing = required.filter(key => !this.get(key) || this.get(key) === 'your_openweather_api_key_here' || this.get(key) === 'your_gemini_api_key_here');
        
        if (missing.length > 0) {
            console.error('❌ Missing required environment variables:', missing);
            return false;
        }
        
        console.log('✅ All required environment variables are set');
        return true;
    }

    // Get API configuration for weather service
    getWeatherConfig() {
        return {
            apiKey: this.get('OPENWEATHER_API_KEY'),
            baseUrl: this.get('OPENWEATHER_BASE_URL')
        };
    }

    // Get API configuration for Gemini service
    getGeminiConfig() {
        return {
            apiKey: this.get('GEMINI_API_KEY'),
            baseUrl: this.get('GEMINI_BASE_URL')
        };
    }

    // Get app configuration
    getAppConfig() {
        return {
            name: this.get('APP_NAME'),
            version: this.get('APP_VERSION'),
            debug: this.get('DEBUG_MODE')
        };
    }

    // Update configuration (for development/testing)
    set(key, value) {
        this.envVars[key] = value;
        if (this.envVars.DEBUG_MODE) {
            console.log(`🔧 Updated ${key} configuration`);
        }
    }

    // Get all configuration (for debugging)
    getAll() {
        if (this.envVars.DEBUG_MODE) {
            return this.envVars;
        } else {
            // Don't expose sensitive data in production
            const safe = { ...this.envVars };
            Object.keys(safe).forEach(key => {
                if (key.includes('API_KEY')) {
                    safe[key] = safe[key] ? '***hidden***' : 'not_set';
                }
            });
            return safe;
        }
    }
}

// Create global configuration instance
const config = new Config();

// Export for use in modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = config;
}
