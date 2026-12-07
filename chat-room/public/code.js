(function(){
    const app = document.querySelector(".app");
    const socket = io();

    let uname;

    // Load messages from local storage on page load
    loadMessages();

    // clear chat
    app.querySelector(".chat-screen #clear-chat").addEventListener("click", function () {
        // Clear messages from the UI
        const messageContainer = app.querySelector(".chat-screen .messages");
        messageContainer.innerHTML = "";

        // Clear messages from local storage
        localStorage.removeItem("chatMessages");

        // Optionally, notify the user
        renderMessage("update", "Chat has been cleared.");
    });

    // claer chat end

    app.querySelector(".join-screen #join-user").addEventListener("click",function(){
        let username = app.querySelector(".join-screen #username").value;
        if(username.length == 0){
            return;
        }
        socket.emit("newuser",username);
        uname = username;
        app.querySelector(".join-screen").classList.remove("active");
        app.querySelector(".chat-screen").classList.add("active");
    });

    app.querySelector(".chat-screen #send-message").addEventListener("click",function(){
        let message = app.querySelector(".chat-screen #message-input").value;
        if(message.length == 0){
            return;
        }
        renderMessage("my",{
            username:uname,
            text:message
        });
        socket.emit("chat",{
            username:uname,
            text:message
        });
        saveMessage("my", { username: uname, text: message }); // Save message to local storage
        app.querySelector(".chat-screen #message-input").value = "";
    });

    app.querySelector(".chat-screen #exit-chat").addEventListener("click",function(){
        socket.emit("exituser",uname);
        window.location.href = window.location.href;
    });

    socket.on("update",function(update){
        renderMessage("update",update);
        saveMessage("update", update); // Save update to local storage
    });

    socket.on("chat",function(message){
        renderMessage("other",message);
        saveMessage("other", message); // Save message to local storage
    });

    function renderMessage(type,message){
        let messageContainer = app.querySelector(".chat-screen .messages");
        if(type == "my"){
            let el = document.createElement("div");
            el.setAttribute("class","message my-message");
            el.innerHTML = `
                <div>
                    <div class="name">You</div>
                    <div class="text">${message.text}</div>
                </div>
            `;
            messageContainer.appendChild(el);
        }else if(type == "other"){
            let el = document.createElement("div");
            el.setAttribute("class","message other-message");
            el.innerHTML = `
                <div>
                    <div class="name">${message.username}</div>
                    <div class="text">${message.text}</div>
                </div>
            `;
            messageContainer.appendChild(el);
        }else if(type == "update"){
            let el = document.createElement("div");
            el.setAttribute("class","update");
            el.innerText = message;
            messageContainer.appendChild(el);
        }
        // scroll chat to end
        messageContainer.scrollTop = messageContainer.scrollHeight - messageContainer.clientHeight;
    }

    // Save messages to local storage
    function saveMessage(type, message) {
        let messages = JSON.parse(localStorage.getItem("chatMessages")) || [];
        messages.push({ type, message });
        localStorage.setItem("chatMessages", JSON.stringify(messages));
    }

    // Load messages from local storage
    function loadMessages() {
        let messages = JSON.parse(localStorage.getItem("chatMessages")) || [];
        messages.forEach(({ type, message }) => {
            renderMessage(type, message);
        });
    }
})();
