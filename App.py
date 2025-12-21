import streamlit as st
import google.generativeai as genai

# 1. Setup the Title
st.title("My Nigerian AI Assistant 🇳🇬")

# 2. Securely get the API Key
# This looks for the key inside Streamlit's "Secrets"
try:
    api_key = st.secrets["GOOGLE_API_KEY"]
    genai.configure(api_key=api_key)
except FileNotFoundError:
    st.error("Please add your GOOGLE_API_KEY to Streamlit Secrets!")
    st.stop()

# 3. Create the Model (The Brain)
model = genai.GenerativeModel('gemini-1.5-flash')

# 4. Create a Text Box for User Input
user_input = st.text_input("Ask me anything:")

# 5. When the user types something...
if user_input:
    # Show a spinner while thinking
    with st.spinner("Thinking..."):
        try:
            # Ask Gemini
            response = model.generate_content(user_input)
            # Display the answer
            st.write(response.text)
        except Exception as e:
            st.error(f"An error occurred: {e}")
