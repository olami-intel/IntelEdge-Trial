import streamlit as st
from google import genai

# 1. Setup Title
st.title("My Nigerian AI Assistant 🇳🇬")
st.write("Built with the new Google GenAI SDK!")

# 2. Configure the Client (The New Way)
try:
    # It still uses the same API Key from your secrets
    client = genai.Client(api_key=st.secrets["GOOGLE_API_KEY"])
except Exception:
    st.error("⚠️ Key Missing! Check your Streamlit Secrets.")
    st.stop()

# 3. Input Box
user_input = st.text_input("Ask me anything:")

# 4. Generate Answer
if user_input:
    with st.spinner("Thinking..."):
        try:
            # The new command to generate content
            response = client.models.generate_content(
                model="gemini-1.5-flash", 
                contents=user_input
            )
            
            # The new way to get the text
            st.write(response.text)
            
        except Exception as e:
            st.error(f"An error occurred: {e}")
