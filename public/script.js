// script.js - Complete frontend script for chatbot web app

// DOM elements
const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');
const themeToggle = document.getElementById('theme-toggle');

// Conversation history: array of {role: 'user'|'model', text: string}
let conversation = [];

// Dark mode state
let isDarkMode = false;

// Function to clean markdown symbols from text
function cleanMarkdown(text) {
    return text.replace(/\*\*/g, '').replace(/\*/g, '');
}

// Event listener for form submission
form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const userText = input.value.trim();
    if (!userText) return; // Ignore empty messages
    
    // Clear input
    input.value = '';
    
    // Add user message to chat box and conversation history
    addMessage('user', userText);
    conversation.push({ role: 'user', text: userText });
    
    // Add temporary loading animation bot message
    const loadingEl = addMessage('bot', '', 'loading');
    
    try {
        // Send POST request to /api/chat
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ conversation })
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        // Update loading message with cleaned AI response or error
        if (data.result && typeof data.result === 'string') {
            loadingEl.textContent = cleanMarkdown(data.result);
            loadingEl.classList.remove('loading');
            conversation.push({ role: 'model', text: data.result });
        } else {
            loadingEl.textContent = 'Sorry, no response received.';
            loadingEl.classList.remove('loading');
        }
        
    } catch (error) {
        // Handle network errors or server issues
        loadingEl.textContent = 'Failed to get response from server.';
        loadingEl.classList.remove('loading');
        console.error('Error sending message:', error);
    }
});

// Event listener for theme toggle
themeToggle.addEventListener('click', () => {
    isDarkMode = !isDarkMode;
    document.body.classList.toggle('dark-mode', isDarkMode);
    themeToggle.textContent = isDarkMode ? '☀️' : '🌙';
});

// Function to add a message to the chat box
function addMessage(role, text, extraClass = '') {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${role}`;
    if (extraClass) messageDiv.classList.add(extraClass);
    messageDiv.textContent = text;
    chatBox.appendChild(messageDiv);
    
    // Auto-scroll to bottom
    chatBox.scrollTop = chatBox.scrollHeight;
    
    return messageDiv; // Return element for potential updates
}