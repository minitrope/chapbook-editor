const search = document.getElementById("search");
const items = () => document.querySelectorAll("#accordion details");
const clearBtn = document.getElementById("clearSearch");
const accordion = document.getElementById("accordion");
const addSectionBtn = document.getElementById("addSection");
// const playButton = document.getElementById("play");

search.addEventListener("input", () => {
    const value = search.value.toLowerCase();

    items().forEach(item => {
        const title = item.querySelector(".title").textContent.toLowerCase();
        const match = title.includes(value);

        item.classList.toggle("hidden", !match);

        if (!match) {
            item.removeAttribute("open");
        }
    });
});

clearBtn.addEventListener("click", () => {
    search.value = "";
    search.dispatchEvent(new Event("input"));
    search.focus();
});

function bindSection(section) {
    const titleEl = section.querySelector(".title");
    const contentEl = section.querySelector("textarea");
    section.querySelector(".edit-title").addEventListener("click", e => {onEditTitle(e, titleEl)});
    section.querySelector(".delete").addEventListener("click", e => onDelete(e, section));
    contentEl.addEventListener("input", onContentChange);
}

function onEditTitle(event, titleEl) {
    event.preventDefault();
    event.stopPropagation();

    const newTitle = prompt("Edit section title:", titleEl.textContent);

    if (newTitle && newTitle.trim()) {
        titleEl.textContent = newTitle;
    }
}

function onDelete(event, sectionEl) {
    event.preventDefault();
    event.stopPropagation();

    const title = sectionEl.querySelector(".title").textContent;
    const message = `Are you sure you want to delete "${title}"?`

    if (confirm(message)) {
        sectionEl.remove();
        debouncedSaveContent();
    }
}

function onContentChange(event) {
    event.preventDefault();
    event.stopPropagation();

    debouncedSaveContent();
}

function getDebouncedCallback(delay, onTimeout) {
    let timer = null;

    return function trigger(...args) {
        if (timer) {
            clearTimeout(timer);
        }

        timer = setTimeout(() => {
            timer = null;
            onTimeout(...args);
        }, delay);
    };
}

function saveContent() {
    const saveState = {rooms: []};
    const sections = document.querySelectorAll("#accordion details");
    sections.forEach(section => {
        const titleEl = section.querySelector(".title");
        const contentEl = section.querySelector("textarea");

        saveState.rooms.push({
            title: titleEl.textContent,
            content: contentEl.value
        })
    });

    localStorage.setItem("saveState", JSON.stringify(saveState));
    console.log("Saved state to local storage: ", saveState);
}
let debouncedSaveContent = getDebouncedCallback(500, saveContent);

function createSection(title, content, open = false) {
    const section = document.createElement("details");
    // section.dataset.title = title;

    section.innerHTML = `
    <summary>
      <span class="title">${title}</span>
      <button type="button" class="edit-title">✎</button>
      <button type="button" class="delete">✖</button>
    </summary>
    <div class="content">
      <textarea placeholder="Write here..."></textarea>
    </div>
  `;

    if (content) {
        section.querySelector("textarea").value = content;
    }

    if (open) {
        section.open = true;
    }
    bindSection(section);

    return section;
}

addSectionBtn.addEventListener("click", () => {
    const title = prompt("Section title:");

    if (!title || !title.trim()) {
        return;
    }

    const section = createSection(title, null, true);
    accordion.insertBefore(section, addSectionBtn);

    debouncedSaveContent();
});

const saveState = JSON.parse(localStorage.getItem("saveState"));
if (saveState) {
    saveState.rooms.forEach(room => {
        const section = createSection(room.title, room.content);
        accordion.insertBefore(section, addSectionBtn);
    })
}