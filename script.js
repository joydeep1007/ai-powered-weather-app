// Weather App JavaScript
class WeatherApp {
    constructor() {
        // Load API configuration from environment variables
        this.weatherConfig = null;
        this.initializeApp();
    }

    async initializeApp() {
        // Wait for config to load
        await this.loadConfig();
        this.bindEvents();
        this.getCurrentLocationWeather();
    }

    async loadConfig() {
        // Wait for config to be ready
        if (typeof config !== 'undefined') {
            await config.loadEnvironmentVariables();
            this.weatherConfig = config.getWeatherConfig();
            
            // Validate configuration
            if (!config.validateConfig()) {
                this.showError('Configuration error: Please check your API keys.');
                return;
            }
            
            console.log('✅ Weather app configuration loaded successfully');
        } else {
            this.showError('Configuration not available. Please check config.js file.');
        }
    }

    bindEvents() {
        const refreshBtn = document.getElementById('refreshBtn');
        const retryBtn = document.getElementById('retryBtn');
        
        refreshBtn.addEventListener('click', () => this.getCurrentLocationWeather());
        retryBtn.addEventListener('click', () => this.getCurrentLocationWeather());
    }

    async getCurrentLocationWeather() {
        this.showLoading();
        
        try {
            const position = await this.getCurrentPosition();
            const { latitude, longitude } = position.coords;
            await this.getWeatherData(latitude, longitude);
        } catch (error) {
            console.error('Error getting location or weather:', error);
            this.showError('Unable to get your location. Please enable location services and try again.');
        }
    }

    getCurrentPosition() {
        return new Promise((resolve, reject) => {
            if (!navigator.geolocation) {
                reject(new Error('Geolocation is not supported by this browser.'));
                return;
            }

            navigator.geolocation.getCurrentPosition(
                resolve,
                reject,
                {
                    enableHighAccuracy: true,
                    timeout: 10000,
                    maximumAge: 300000 // 5 minutes
                }
            );
        });
    }

    async getWeatherData(lat, lon) {
        try {
            // Check if config is loaded
            if (!this.weatherConfig || !this.weatherConfig.apiKey) {
                throw new Error('API configuration not available');
            }

            // Use OpenWeatherMap API (free tier - current weather data)
            const apiUrl = `${this.weatherConfig.baseUrl}/weather?lat=${lat}&lon=${lon}&appid=${this.weatherConfig.apiKey}&units=metric`;
            const response = await fetch(apiUrl);
            
            if (!response.ok) {
                throw new Error(`Weather API error: ${response.status} ${response.statusText}`);
            }
            
            const weatherData = await response.json();
            this.displayWeatherData(weatherData);
            
        } catch (error) {
            console.error('Error fetching weather data:', error);
            if (error.message.includes('API configuration')) {
                this.showError('Configuration error: Please check your API settings.');
            } else if (error.message.includes('Weather API error')) {
                this.showError('Failed to fetch weather data. Please check your API key and try again.');
            } else {
                this.showError('Failed to fetch weather data. Please check your internet connection and try again.');
            }
        }
    }

    displayWeatherData(data) {
        // Validate data structure
        if (!data || !data.weather || !data.weather[0] || !data.main) {
            this.showError('Invalid weather data received. Please try again.');
            return;
        }

        // Update weather icon
        const weatherIcon = this.getWeatherIcon(data.weather[0].main, data.weather[0].description);
        document.getElementById('weatherIcon').textContent = weatherIcon;

        // Update temperature
        document.getElementById('temperature').textContent = `${Math.round(data.main.temp)}°C`;

        // Update description
        document.getElementById('weatherDescription').textContent = data.weather[0].description;

        // Update location with fallback
        const locationName = data.name || 'Unknown Location';
        const countryCode = data.sys?.country || '--';
        document.getElementById('location').textContent = `📍 ${locationName}, ${countryCode}`;

        // Update weather details with fallbacks
        document.getElementById('feelsLike').textContent = `${Math.round(data.main.feels_like || data.main.temp)}°C`;
        document.getElementById('humidity').textContent = `${data.main.humidity || '--'}%`;
        
        // Wind speed: API returns m/s, convert to km/h
        const windSpeed = data.wind?.speed ? Math.round(data.wind.speed * 3.6) : '--';
        document.getElementById('windSpeed').textContent = `${windSpeed} km/h`;
        
        // Visibility: API returns meters, convert to km
        const visibility = data.visibility ? Math.round(data.visibility / 1000) : '--';
        document.getElementById('visibility').textContent = `${visibility} km`;
        
        document.getElementById('pressure').textContent = `${data.main.pressure || '--'} hPa`;
        document.getElementById('cloudiness').textContent = `${data.clouds?.all || '--'}%`;

        this.showWeatherContent();
    }

    getWeatherIcon(main, description) {
        // Enhanced weather icon mapping for OpenWeatherMap conditions
        const iconMap = {
            'Clear': '☀️',
            'Clouds': this.getCloudIcon(description),
            'Rain': this.getRainIcon(description),
            'Drizzle': '🌦️',
            'Thunderstorm': '⛈️',
            'Snow': '❄️',
            'Mist': '🌫️',
            'Smoke': '🌫️',
            'Haze': '🌫️',
            'Dust': '🌫️',
            'Fog': '🌫️',
            'Sand': '🌫️',
            'Ash': '🌫️',
            'Squall': '💨',
            'Tornado': '🌪️'
        };

        return iconMap[main] || '🌤️';
    }

    getCloudIcon(description) {
        if (description.includes('few') || description.includes('scattered')) {
            return '⛅';
        } else if (description.includes('broken') || description.includes('overcast')) {
            return '☁️';
        }
        return '☁️';
    }

    getRainIcon(description) {
        if (description.includes('heavy') || description.includes('extreme')) {
            return '🌧️';
        } else if (description.includes('light')) {
            return '🌦️';
        } else if (description.includes('shower')) {
            return '🌦️';
        }
        return '🌧️';
    }

    showLoading() {
        document.getElementById('loading').style.display = 'block';
        document.getElementById('weatherContent').style.display = 'none';
        document.getElementById('errorMessage').style.display = 'none';
    }

    showWeatherContent() {
        document.getElementById('loading').style.display = 'none';
        document.getElementById('weatherContent').style.display = 'block';
        document.getElementById('errorMessage').style.display = 'none';
    }

    showError(message) {
        document.getElementById('loading').style.display = 'none';
        document.getElementById('weatherContent').style.display = 'none';
        document.getElementById('errorMessage').style.display = 'block';
        document.getElementById('errorText').textContent = message;
    }
}

// Initialize the weather app when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const weatherApp = new WeatherApp();
    const chatbot = new WeatherChatbot();
    
    // Connect chatbot with weather app for context
    chatbot.setWeatherApp(weatherApp);
});

// Service Worker Registration for PWA capabilities (optional)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then((registration) => {
                console.log('SW registered: ', registration);
            })
            .catch((registrationError) => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}

// Handle online/offline status
window.addEventListener('online', () => {
    console.log('App is online');
    document.body.classList.remove('offline');
});

window.addEventListener('offline', () => {
    console.log('App is offline');
    document.body.classList.add('offline');
});

// Add some utility functions
const utils = {
    // Convert temperature units
    celsiusToFahrenheit: (celsius) => {
        return (celsius * 9/5) + 32;
    },

    fahrenheitToCelsius: (fahrenheit) => {
        return (fahrenheit - 32) * 5/9;
    },

    // Format time
    formatTime: (timestamp) => {
        const date = new Date(timestamp * 1000);
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    },

    // Get wind direction
    getWindDirection: (degrees) => {
        const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
        const index = Math.round(degrees / 22.5) % 16;
        return directions[index];
    },

    // Determine if it's day or night
    isDayTime: (current, sunrise, sunset) => {
        return current >= sunrise && current < sunset;
    }
};

// Chatbot Class
class WeatherChatbot {
    constructor() {
        this.isOpen = false;
        this.geminiConfig = null;
        this.weatherApp = null;
        this.currentWeatherData = null;
        this.initializeChatbot();
        this.setupEventListeners();
        this.loadConfig();
    }

    async loadConfig() {
        // Load Gemini configuration
        if (typeof config !== 'undefined') {
            await config.loadEnvironmentVariables();
            this.geminiConfig = config.getGeminiConfig();
            
            if (this.geminiConfig.apiKey && this.geminiConfig.apiKey !== 'your_gemini_api_key_here') {
                console.log('✅ Gemini API configuration loaded - Real AI responses enabled');
                
                // Update bot status to show AI is active
                const botStatus = document.querySelector('.bot-status');
                if (botStatus) {
                    botStatus.innerHTML = '🤖 AI Online';
                }
                
                // Test API connection
                this.testGeminiConnection();
            } else {
                console.log('ℹ️ Using dummy AI responses (Gemini API key not configured)');
                
                // Update bot status
                const botStatus = document.querySelector('.bot-status');
                if (botStatus) {
                    botStatus.innerHTML = '🔧 Demo Mode';
                }
            }
        }
    }

    async testGeminiConnection() {
        try {
            const testUrl = `${this.geminiConfig.baseUrl}/models/gemini-2.0-flash:generateContent?key=${this.geminiConfig.apiKey}`;
            const testBody = {
                contents: [{
                    parts: [{ text: "Hello" }]
                }]
            };

            const response = await fetch(testUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(testBody)
            });

            if (response.ok) {
                console.log('✅ Gemini API connection test successful');
            } else {
                throw new Error(`API test failed: ${response.status}`);
            }
        } catch (error) {
            console.warn('⚠️ Gemini API connection test failed:', error.message);
            console.log('🔄 Will fallback to dummy responses if needed');
        }
    }

    // Set reference to weather app to access current weather data
    setWeatherApp(weatherApp) {
        this.weatherApp = weatherApp;
    }

    // Get current weather data for context
    getCurrentWeatherContext() {
        // Try to get weather data from the DOM
        const temperature = document.getElementById('temperature')?.textContent || '--°C';
        const description = document.getElementById('weatherDescription')?.textContent || 'Loading...';
        const location = document.getElementById('location')?.textContent || 'Unknown location';
        const humidity = document.getElementById('humidity')?.textContent || '--%';
        const windSpeed = document.getElementById('windSpeed')?.textContent || '-- km/h';
        const pressure = document.getElementById('pressure')?.textContent || '-- hPa';
        
        return {
            temperature,
            description,
            location,
            humidity,
            windSpeed,
            pressure,
            timestamp: new Date().toLocaleString()
        };
    }

    initializeChatbot() {
        this.chatButton = document.getElementById('chatButton');
        this.chatbotContainer = document.getElementById('chatbotContainer');
        this.closeChat = document.getElementById('closeChat');
        this.chatInput = document.getElementById('chatInput');
        this.sendButton = document.getElementById('sendButton');
        this.messagesContainer = document.getElementById('chatbotMessages');
        this.quickActions = document.querySelectorAll('.quick-action');
    }

    setupEventListeners() {
        this.chatButton.addEventListener('click', () => this.toggleChat());
        this.closeChat.addEventListener('click', () => this.closeChat());
        this.sendButton.addEventListener('click', () => this.sendMessage());
        this.chatInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.sendMessage();
        });

        // Quick action buttons
        this.quickActions.forEach(button => {
            button.addEventListener('click', () => {
                const message = button.getAttribute('data-message');
                this.sendMessage(message);
            });
        });

        // Auto-resize input
        this.chatInput.addEventListener('input', () => {
            const maxLength = this.chatInput.getAttribute('maxlength');
            const currentLength = this.chatInput.value.length;
            if (currentLength >= maxLength * 0.9) {
                this.chatInput.style.borderColor = '#f59e0b';
            } else {
                this.chatInput.style.borderColor = '';
            }
        });
    }

    toggleChat() {
        if (this.isOpen) {
            this.closeChatbot();
        } else {
            this.openChatbot();
        }
    }

    openChatbot() {
        this.chatbotContainer.classList.add('show');
        this.isOpen = true;
        this.chatInput.focus();
        
        // Update chat button
        this.chatButton.querySelector('.chat-text').textContent = 'Close';
        this.chatButton.querySelector('.chat-icon').textContent = '✕';
    }

    closeChatbot() {
        this.chatbotContainer.classList.remove('show');
        this.isOpen = false;
        
        // Update chat button
        this.chatButton.querySelector('.chat-text').textContent = 'Chat';
        this.chatButton.querySelector('.chat-icon').textContent = '💬';
    }

    async sendMessage(message = null) {
        const text = message || this.chatInput.value.trim();
        if (!text) return;

        // Add user message
        this.addMessage(text, 'user');
        
        // Clear input
        if (!message) {
            this.chatInput.value = '';
        }

        // Show typing indicator
        this.showTypingIndicator();

        try {
            // Check if Gemini API is configured
            if (this.geminiConfig && this.geminiConfig.apiKey && this.geminiConfig.apiKey !== 'your_gemini_api_key_here') {
                // Use real Gemini API
                const response = await this.callGeminiAPI(text);
                this.hideTypingIndicator();
                this.addMessage(response, 'bot');
            } else {
                // Fallback to dummy responses
                setTimeout(() => {
                    this.hideTypingIndicator();
                    const response = this.generateAIResponse(text);
                    this.addMessage(response, 'bot');
                }, 1000 + Math.random() * 1500);
            }
        } catch (error) {
            console.error('Error getting AI response:', error);
            this.hideTypingIndicator();
            this.addMessage('🔧 Sorry, I\'m having trouble connecting to my AI brain right now. Please try again in a moment!', 'bot');
        }
    }

    async callGeminiAPI(userMessage) {
        try {
            // Get current weather context
            const weatherContext = this.getCurrentWeatherContext();
            
            // Create a contextual prompt
            const contextualPrompt = this.createContextualPrompt(userMessage, weatherContext);
            
            // Prepare the API request
            const apiUrl = `${this.geminiConfig.baseUrl}/models/gemini-2.0-flash:generateContent?key=${this.geminiConfig.apiKey}`;
            
            const requestBody = {
                contents: [{
                    parts: [{
                        text: contextualPrompt
                    }]
                }],
                generationConfig: {
                    temperature: 0.7,
                    topK: 40,
                    topP: 0.95,
                    maxOutputTokens: 200,
                    stopSequences: []
                },
                safetySettings: [
                    {
                        category: "HARM_CATEGORY_HARASSMENT",
                        threshold: "BLOCK_MEDIUM_AND_ABOVE"
                    },
                    {
                        category: "HARM_CATEGORY_HATE_SPEECH", 
                        threshold: "BLOCK_MEDIUM_AND_ABOVE"
                    }
                ]
            };

            const response = await fetch(apiUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(requestBody)
            });

            if (!response.ok) {
                throw new Error(`Gemini API error: ${response.status} ${response.statusText}`);
            }

            const data = await response.json();
            
            // Extract the generated text
            if (data.candidates && data.candidates[0] && data.candidates[0].content) {
                const generatedText = data.candidates[0].content.parts[0].text;
                return generatedText.trim();
            } else {
                throw new Error('Invalid response format from Gemini API');
            }

        } catch (error) {
            console.error('Gemini API Error:', error);
            // Fallback to dummy response on API error
            return this.generateAIResponse(userMessage);
        }
    }

    createContextualPrompt(userMessage, weatherContext) {
        const prompt = `You are a helpful Weather Assistant chatbot. You have access to current weather data and should provide friendly, informative responses about weather.

Current Weather Data:
- Location: ${weatherContext.location}
- Temperature: ${weatherContext.temperature} 
- Conditions: ${weatherContext.description}
- Humidity: ${weatherContext.humidity}
- Wind Speed: ${weatherContext.windSpeed}
- Pressure: ${weatherContext.pressure}
- Time: ${weatherContext.timestamp}

User Question: "${userMessage}"

Please provide a helpful, friendly response that:
1. Is conversational and engaging
2. Uses weather emojis when appropriate 
3. References the current weather data when relevant
4. Keeps responses concise (under 200 words)
5. Stays focused on weather-related topics
6. Uses a friendly, casual tone

Response:`;

        return prompt;
    }

    addMessage(text, sender) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}-message`;
        
        const avatar = document.createElement('div');
        avatar.className = 'message-avatar';
        if (sender === 'bot') {
            avatar.textContent = '🤖';
        }

        const content = document.createElement('div');
        content.className = 'message-content';
        
        const paragraph = document.createElement('p');
        paragraph.textContent = text;
        
        const time = document.createElement('span');
        time.className = 'message-time';
        time.textContent = this.getCurrentTime();
        
        content.appendChild(paragraph);
        content.appendChild(time);
        
        messageDiv.appendChild(avatar);
        messageDiv.appendChild(content);
        
        this.messagesContainer.appendChild(messageDiv);
        this.scrollToBottom();
    }

    showTypingIndicator() {
        const typingDiv = document.createElement('div');
        typingDiv.className = 'message bot-message typing-message';
        typingDiv.innerHTML = `
            <div class="message-avatar">🤖</div>
            <div class="typing-indicator">
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
            </div>
        `;
        this.messagesContainer.appendChild(typingDiv);
        this.scrollToBottom();

        // Add realistic typing delay variations
        const typingTexts = [
            'AI is thinking...',
            'Analyzing weather data...',
            'Generating response...',
            'Processing your question...'
        ];
        
        const typingText = typingTexts[Math.floor(Math.random() * typingTexts.length)];
        
        // Update the typing indicator after a short delay
        setTimeout(() => {
            const currentTyping = document.querySelector('.typing-message');
            if (currentTyping) {
                const indicator = currentTyping.querySelector('.typing-indicator');
                if (indicator) {
                    indicator.innerHTML = `
                        <div class="typing-text">${typingText}</div>
                        <div class="typing-dots">
                            <div class="typing-dot"></div>
                            <div class="typing-dot"></div>
                            <div class="typing-dot"></div>
                        </div>
                    `;
                }
            }
        }, 500);
    }

    hideTypingIndicator() {
        const typingMessage = this.messagesContainer.querySelector('.typing-message');
        if (typingMessage) {
            typingMessage.remove();
        }
    }

    generateAIResponse(userMessage) {
        const message = userMessage.toLowerCase();
        
        // Weather-related responses
        if (message.includes('weather') || message.includes('temperature') || message.includes('today')) {
            const responses = [
                "🌤️ I can help you understand weather data! The current weather info is displayed on the main card above. Would you like me to explain any specific weather metric?",
                "☀️ Weather can be quite fascinating! Check out the weather details above, or ask me about humidity, pressure, or wind patterns!",
                "🌡️ The weather app shows real-time data including temperature, humidity, wind speed, and more. What specific weather aspect interests you?",
                "🌦️ Weather conditions can change quickly! Make sure to refresh the data regularly. Is there anything specific about today's weather you'd like to know?",
                "⛅ I see you're interested in weather! The app displays comprehensive weather data. Feel free to ask about any weather phenomena!"
            ];
            return responses[Math.floor(Math.random() * responses.length)];
        }
        
        // App-related responses
        if (message.includes('app') || message.includes('how') || message.includes('use')) {
            const responses = [
                "📱 This weather app uses your location to show current weather conditions. Just allow location access and enjoy real-time weather data!",
                "🔄 You can refresh the weather data anytime using the refresh button. The app automatically detects your location for accurate local weather!",
                "🎯 The app is designed to be simple and intuitive. All weather details are displayed in easy-to-understand cards with helpful icons!",
                "✨ This app shows temperature, humidity, wind speed, visibility, pressure, and cloud coverage - everything you need to know about current weather!"
            ];
            return responses[Math.floor(Math.random() * responses.length)];
        }
        
        // Weather patterns and education
        if (message.includes('pattern') || message.includes('climate') || message.includes('forecast')) {
            const responses = [
                "🌪️ Weather patterns are influenced by atmospheric pressure, temperature differences, and seasonal changes. High pressure usually means clear skies!",
                "📊 Climate patterns develop over long periods, while weather changes daily. Humidity above 80% often feels quite muggy!",
                "🌡️ Temperature patterns vary by season and location. Did you know that 'feels like' temperature considers humidity and wind chill?",
                "💨 Wind patterns are created by pressure differences. Local geography can significantly affect wind speed and direction!",
                "☁️ Cloud formations tell us a lot about upcoming weather! Different cloud types indicate different atmospheric conditions."
            ];
            return responses[Math.floor(Math.random() * responses.length)];
        }
        
        // Greetings and general
        if (message.includes('hello') || message.includes('hi') || message.includes('hey')) {
            const responses = [
                "👋 Hello there! I'm your Weather Assistant. How can I help you understand weather better today?",
                "🌤️ Hi! Great to chat with you! Ask me anything about weather, climate, or how to use this app!",
                "👋 Hey! I'm here to help with all things weather-related. What would you like to know?",
                "🤖 Hello! Ready to explore weather together? I can explain weather data, patterns, or app features!"
            ];
            return responses[Math.floor(Math.random() * responses.length)];
        }
        
        // Help and info
        if (message.includes('help') || message.includes('info') || message.includes('explain')) {
            const responses = [
                "ℹ️ I can help explain weather data, app features, or weather patterns! Try asking about humidity, pressure, wind, or how weather works!",
                "🆘 Need help? I can explain any weather terms, help you understand the data shown above, or discuss weather phenomena!",
                "📚 I'm here to help! Ask me about weather metrics like humidity (moisture in air), pressure (atmospheric weight), or visibility (how far you can see)!",
                "🎓 Let me help you understand weather better! I can explain what different weather measurements mean and how they affect you."
            ];
            return responses[Math.floor(Math.random() * responses.length)];
        }
        
        // Default responses
        const defaultResponses = [
            "🤔 That's an interesting question! I specialize in weather-related topics. Ask me about temperature, humidity, wind, or weather patterns!",
            "💭 I'd love to help! Try asking me about the weather data shown above, or any weather-related questions you might have!",
            "🌟 Great question! I'm most helpful with weather topics. Would you like to know about atmospheric pressure, humidity, or other weather phenomena?",
            "🎯 I'm your Weather Assistant! Ask me about weather conditions, how to read weather data, or interesting weather facts!",
            "☁️ Hmm, let me think about that! I'm best at explaining weather concepts. Try asking about today's weather or how weather systems work!",
            "🌈 That's a good question! I focus on weather-related topics. Would you like to learn about weather patterns, app features, or current conditions?"
        ];
        
        return defaultResponses[Math.floor(Math.random() * defaultResponses.length)];
    }

    getCurrentTime() {
        const now = new Date();
        return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }

    scrollToBottom() {
        this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
    }
}

// Export for potential module use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { WeatherApp, WeatherChatbot, utils };
}
