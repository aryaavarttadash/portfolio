import os
from flask import Flask, request, jsonify, send_from_directory
from groq import Groq
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__, static_folder='.')

# Initialize Groq Client
# Using the key provided by user directly if not in env, but better to put in env.
# For this setup, we will use the key directly or from env.
api_key = os.getenv("GROQ_API_KEY") or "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"
client = Groq(api_key=api_key)

# Load context
try:
    with open('cv_context.txt', 'r', encoding='utf-8') as f:
        CV_CONTEXT = f.read()
except FileNotFoundError:
    CV_CONTEXT = "Context file not found. Please ask general questions."

@app.route('/')
def home():
    return send_from_directory('.', 'index.html')

@app.route('/<path:path>')
def serve_static(path):
    return send_from_directory('.', path)

@app.route('/chat', methods=['POST'])
def chat():
    data = request.json
    user_message = data.get('message', '')

    if not user_message:
        return jsonify({"error": "No message provided"}), 400

    system_prompt = f"""You are an AI assistant for Aryaavartta Dash's portfolio website. 
    Your goal is to answer questions about Aryaavartta based on the following context.
    Keep answers concise, professional, and friendly.
    
    CONTEXT:
    {CV_CONTEXT}
    """

    try:
        completion = client.chat.completions.create(
            model="llama3-8b-8192",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_message}
            ],
            temperature=0.7,
            max_tokens=200,
            top_p=1,
            stream=False,
            stop=None,
        )
        
        response_content = completion.choices[0].message.content
        return jsonify({"response": response_content})

    except Exception as e:
        print(f"Error: {e}")
        return jsonify({"error": "Failed to generate response"}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)
