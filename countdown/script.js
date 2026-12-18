
const modal = document.getElementById("modal");
const form = document.getElementById("countdownForm");
const eventsGrid = document.getElementById("eventsGrid");

let events = JSON.parse(localStorage.getItem("countdownEvents")) || [];

function openModal() {
    modal.classList.add("active");
}

function closeModal() {
    modal.classList.remove("active");
}

function saveEvents() {
    localStorage.setItem("countdownEvents", JSON.stringify(events));
}

form.addEventListener("submit", function(e) {
    e.preventDefault();

    const name = document.getElementById("eventName").value.trim();
    const date = document.getElementById("eventDate").value;
    const emoji = document.getElementById("eventEmoji").value;

    const timestamp = new Date(date).getTime();

    if (!name || !date || !Number.isFinite(timestamp) || timestamp <= Date.now()) {
        alert("Inserisci un evento con una data futura!");
        return;
    }

    const newEvent = {
        id: Date.now(),
        name: name,
        date: timestamp,
        emoji: emoji
    };

    events.push(newEvent);

    saveEvents();
    renderEvents();

    form.reset();
    closeModal();
});

function deleteEvent(id) {
    events = events.filter(event => event.id !== id);

    saveEvents();
    renderEvents();
}

function renderEvents() {
    eventsGrid.innerHTML = "";

    document.getElementById("eventCount").textContent =
        `${events.length} EVENTI`;

    if (events.length === 0) {
        eventsGrid.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">◷</div>
                <h3>Ancora nessun countdown</h3>
                <p>Il tuo prossimo momento speciale inizia qui.</p>
                <button onclick="openModal()">+ Crea il primo</button>
            </div>
        `;
        return;
    }

    events.forEach(event => {
        const card = document.createElement("article");
        card.className = "event-card";

        card.innerHTML = `
            <div class="event-emoji">${event.emoji}</div>
            <h3></h3>
            <p class="event-date"></p>

            <div class="timer">
                <div class="timer-unit">
                    <strong id="days-${event.id}">0</strong>
                    <span>GIORNI</span>
                </div>
                <div class="timer-unit">
                    <strong id="hours-${event.id}">00</strong>
                    <span>ORE</span>
                </div>
                <div class="timer-unit">
                    <strong id="minutes-${event.id}">00</strong>
                    <span>MIN</span>
                </div>
                <div class="timer-unit">
                    <strong id="seconds-${event.id}">00</strong>
                    <span>SEC</span>
                </div>
            </div>

            <button class="delete-button"
                onclick="deleteEvent(${event.id})">
                Elimina countdown ×
            </button>
        `;

        card.querySelector("h3").textContent = event.name;
        card.querySelector(".event-date").textContent =
            new Date(event.date).toLocaleString("it-IT");

        eventsGrid.appendChild(card);
    });

    updateTimers();
}

function updateTimers() {
    const now = Date.now();

    events.forEach(event => {
        const difference = event.date - now;
        const remaining = Math.max(0, difference);

        const days = Math.floor(remaining / 86400000);
        const hours = Math.floor((remaining % 86400000) / 3600000);
        const minutes = Math.floor((remaining % 3600000) / 60000);
        const seconds = Math.floor((remaining % 60000) / 1000);

        const values = {
            days: days,
            hours: hours,
            minutes: minutes,
            seconds: seconds
        };

        Object.entries(values).forEach(([unit, value]) => {
            const element = document.getElementById(
                `${unit}-${event.id}`
            );

            if (element) {
                element.textContent =
                    unit === "days" ? value : String(value).padStart(2, "0");
            }
        });

        if (difference <= 0) {
            const daysElement = document.getElementById(`days-${event.id}`);
            if (daysElement) {
                daysElement.textContent = "0";
            }
        }
    });
}

modal.addEventListener("click", function(e) {
    if (e.target === modal) {
        closeModal();
    }
});

renderEvents();

setInterval(updateTimers, 1000);
