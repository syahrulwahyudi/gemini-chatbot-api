const chatForm = document.getElementById("chat-form");
const userInput = document.getElementById("user-input");
const chatBox = document.getElementById("chat-box");

chatForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const userMessage = userInput.value.trim();
  if (!userMessage) {
    return;
  }

  // Add user message to the chat box
  appendMessage("user", userMessage);
  userInput.value = "";

  // Show a temporary "Thinking..." message
  const thinkingMessage = appendMessage("bot", "Thinking...");

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messages: [{ role: "user", content: userMessage }],
      }),
    });

    if (!response.ok) {
      // Try to get a more specific error message from the server response
      let errorMessage = "Failed to get response from server.";
      try {
        const errorData = await response.json();
        if (errorData && errorData.error) {
          errorMessage = errorData.error;
        }
      } catch (jsonError) {
        // Ignore if the response isn't valid JSON
      }
      throw new Error(errorMessage);
    }

    const data = await response.json();

    if (data.result) {
      // Format and replace "Thinking..." with the AI's reply
      thinkingMessage.innerHTML = formatResponse(data.result);
    } else {
      thinkingMessage.textContent = "Sorry, no response received.";
    }
  } catch (error) {
    // If an error occurs, show an error message
    thinkingMessage.textContent = error.message;
    console.error("Error:", error);
  }
});

function appendMessage(role, content) {
  const messageElement = document.createElement("div");
  // Add classes for styling, e.g., "message user-message"
  messageElement.classList.add("message", `${role}-message`);
  if (role === "user") {
    messageElement.textContent = content;
  } else {
    messageElement.innerHTML = content; // Use innerHTML for bot messages to render thinking animation
  }
  chatBox.appendChild(messageElement);
  // Scroll to the latest message
  chatBox.scrollTop = chatBox.scrollHeight;
  return messageElement;
}

function formatResponse(text) {
  let html = text;

  // Replace **bold** with <strong>
  html = html.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");

  // Replace *italic* with <em>
  html = html.replace(/\*(.*?)\*/g, "<em>$1</em>");

  // Replace newlines with <br>
  html = html.replace(/\\n/g, "<br>");

  // Convert bulleted lists
  html = html.replace(/^\* (.*$)/gm, "<ul><li>$1</li></ul>");
  html = html.replace(/<\/ul><ul>/g, "");

  // Convert numbered lists
  html = html.replace(/^\d+\. (.*$)/gm, "<ol><li>$1</li></ol>");
  html = html.replace(/<\/ol><ol>/g, "");

  return html;
}
