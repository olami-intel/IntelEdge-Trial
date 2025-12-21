import streamlit as st
import google.generativeai as genai

# 1. Configure the API key securely
try:
    api_key = st.secrets["GOOGLE_API_KEY"]
    genai.configure(api_key=api_key)
except Exception:
    st.error("⚠️ Key Missing! Please go to 'Settings' -> 'Secrets' in Streamlit and add your GOOGLE_API_KEY.")
    st.stop()

# 2. Set up the App Title
st.title("My Nigerian AI Assistant 🇳🇬")
st.write("Ask me anything!")

# 3. Create the Model
model = genai.GenerativeModel('gemini-1.5-flash')

# 4. Input Box
user_input = st.text_input("Type your question here...")

# 5. Generate Answer
if user_input:
    with st.spinner("Thinking..."):
        try:
            response = model.generate_content(user_input)
            st.write(response.text)
        except Exception as e:
            st.error(f"Error: {e}")
