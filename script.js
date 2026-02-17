document.addEventListener('DOMContentLoaded', () => {
    // Tab Switching Logic
    const navItems = document.querySelectorAll('.nav-item');
    const contentGrids = document.querySelectorAll('.content-grid');

    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();

            // Remove active class from all nav items
            navItems.forEach(nav => nav.classList.remove('active'));
            // Add active class to clicked item
            item.classList.add('active');

            // Hide all content grids
            contentGrids.forEach(grid => grid.classList.add('hidden'));

            // Show target content grid
            const targetId = item.getAttribute('data-tab');
            const targetGrid = document.getElementById(targetId);
            if (targetGrid) {
                targetGrid.classList.remove('hidden');
            }
        });
    });

    // Date Display
    const dateDisplay = document.getElementById('dateDisplay');
    if (dateDisplay) {
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        const today = new Date();
        dateDisplay.textContent = today.toLocaleDateString('en-US', options);
    }

    // Chat Widget Logic
    const chatToggle = document.getElementById('chatToggle');
    const chatWindow = document.getElementById('chatWindow');
    const closeChat = document.getElementById('closeChat');
    const chatInput = document.getElementById('chatInput');
    const sendMessageBtn = document.getElementById('sendMessage');
    const chatBody = document.getElementById('chatBody');

    if (chatToggle && chatWindow && closeChat) {
        // Toggle Chat Window
        chatToggle.addEventListener('click', () => {
            chatWindow.classList.toggle('hidden');
        });

        closeChat.addEventListener('click', () => {
            chatWindow.classList.add('hidden');
        });

        // Send Message Function
        async function handleSendMessage() {
            const message = chatInput.value.trim();
            if (!message) return;

            // Add User Message
            appendMessage(message, 'user-message');
            chatInput.value = '';

            // Show loading placeholder
            const loadingId = appendMessage('...', 'bot-message');

            try {
                const response = await fetch('/chat', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ message }),
                });

                const data = await response.json();

                // Remove loading message
                const loadingElement = document.getElementById(loadingId);
                if (loadingElement) loadingElement.remove();

                if (data.response) {
                    appendMessage(data.response, 'bot-message');
                } else {
                    appendMessage("Sorry, I encountered an error.", 'bot-message');
                }

            } catch (error) {
                console.error('Error:', error);
                const loadingElement = document.getElementById(loadingId);
                if (loadingElement) loadingElement.remove();
                appendMessage("Sorry, I couldn't reach the server. Make sure app.py is running.", 'bot-message');
            }
        }

        // Event Listeners for Send
        sendMessageBtn.addEventListener('click', handleSendMessage);
        chatInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') handleSendMessage();
        });

        function appendMessage(text, className) {
            const msgDiv = document.createElement('div');
            msgDiv.classList.add('message', className);
            msgDiv.textContent = text;

            // Generate ID for loading message removal
            const uniqueId = 'msg-' + Date.now();
            msgDiv.id = uniqueId;

            chatBody.appendChild(msgDiv);
            chatBody.scrollTop = chatBody.scrollHeight;
            return uniqueId;
        }
    }
});
