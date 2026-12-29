const modal = document.getElementById("notificationModal");
const message = document.getElementById("notificationMessage");

export function showNotification(text) {
    message.textContent = text;
    modal.hidden = false;
}

export function initNotification() {
    document.getElementById("notificationClose")
        .addEventListener("click", () => {
            modal.hidden = true;
        });
}