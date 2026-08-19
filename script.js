// ==========================================
// PLACEMENT ACCOUNTABILITY
// ==========================================


// ==========================================
// SUPABASE
// ==========================================

const SUPABASE_URL =
    "https://dwjtkxehmnqgbiklntdf.supabase.co";


const SUPABASE_PUBLISHABLE_KEY =
    "sb_publishable_RZbn7MBA5es3quB56YIMqg_En1jgp4n";


const supabaseClient =
    window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_PUBLISHABLE_KEY
    );


// ==========================================
// DATE
// ==========================================

let today =
    new Date();


let todayKey =
    getDateKey(today);


let currentDateKey =
    todayKey;


// ==========================================
// DOM
// ==========================================

const todayDate =
    document.getElementById(
        "todayDate"
    );


const personSelect =
    document.getElementById(
        "personSelect"
    );


const taskInput =
    document.getElementById(
        "taskInput"
    );


const addTaskBtn =
    document.getElementById(
        "addTaskBtn"
    );


// ==========================================
// SPIDEY
// ==========================================

const myTaskList =
    document.getElementById(
        "myTaskList"
    );


const myCompletedList =
    document.getElementById(
        "myCompletedList"
    );


const myPercentage =
    document.getElementById(
        "myPercentage"
    );


const myProgress =
    document.getElementById(
        "myProgress"
    );


const myProgressText =
    document.getElementById(
        "myProgressText"
    );


const myCompletedCount =
    document.getElementById(
        "myCompletedCount"
    );


// ==========================================
// BATMAN
// ==========================================

const friendTaskList =
    document.getElementById(
        "friendTaskList"
    );


const friendCompletedList =
    document.getElementById(
        "friendCompletedList"
    );


const friendPercentage =
    document.getElementById(
        "friendPercentage"
    );


const friendProgress =
    document.getElementById(
        "friendProgress"
    );


const friendProgressText =
    document.getElementById(
        "friendProgressText"
    );


const friendCompletedCount =
    document.getElementById(
        "friendCompletedCount"
    );


// ==========================================
// OVERALL
// ==========================================

const overallPercentage =
    document.getElementById(
        "overallPercentage"
    );


const overallProgress =
    document.getElementById(
        "overallProgress"
    );


const overallText =
    document.getElementById(
        "overallText"
    );


// ==========================================
// COMPLETED BUTTONS
// ==========================================

const myCompletedBtn =
    document.getElementById(
        "myCompletedBtn"
    );


const friendCompletedBtn =
    document.getElementById(
        "friendCompletedBtn"
    );


// ==========================================
// HISTORY
// ==========================================

const historyBtn =
    document.getElementById(
        "historyBtn"
    );


const historyContainer =
    document.getElementById(
        "historyContainer"
    );


let historyOpen =
    false;


// ==========================================
// COMPLETED PANEL STATE
// ==========================================

let myCompletedOpen =
    false;


let friendCompletedOpen =
    false;


// ==========================================
// DATE DISPLAY
// ==========================================

updateDateDisplay();


// ==========================================
// ADD TASK
// ==========================================

addTaskBtn.addEventListener(
    "click",
    addTask
);


taskInput.addEventListener(
    "keydown",
    function (event) {

        if (
            event.key === "Enter"
        ) {

            addTask();

        }

    }
);


async function addTask() {

    const taskText =
        taskInput.value.trim();


    if (
        taskText === ""
    ) {

        alert(
            "Please enter a task."
        );

        taskInput.focus();

        return;

    }


    addTaskBtn.disabled =
        true;


    addTaskBtn.textContent =
        "Adding...";


    const { error } =
        await supabaseClient
            .from("tasks")
            .insert({

                person:
                    personSelect.value,

                task:
                    taskText,

                task_date:
                    todayKey,

                completed:
                    false,

                status:
                    "pending",

                completed_at:
                    null

            });


    addTaskBtn.disabled =
        false;


    addTaskBtn.textContent =
        "Add Task";


    if (error) {

        console.error(
            "Add task error:",
            error
        );

        alert(
            "Unable to add task.\n\n" +
            error.message
        );

        return;

    }


    taskInput.value =
        "";


    taskInput.focus();


    await loadTasks();

}


// ==========================================
// LOAD TODAY
// ==========================================

async function loadTasks() {

    const { data, error } =
        await supabaseClient
            .from("tasks")
            .select("*")
            .eq(
                "task_date",
                todayKey
            )
            .order(
                "id",
                {
                    ascending: true
                }
            );


    if (error) {

        console.error(
            "Load tasks error:",
            error
        );

        alert(
            "Unable to load tasks.\n\n" +
            error.message
        );

        return;

    }


    renderTasks(
        data || []
    );

}


// ==========================================
// RENDER TODAY
// ==========================================

function renderTasks(
    tasks
) {

    const spideyTasks =
        tasks.filter(
            function (task) {

                return (
                    task.person ===
                    "Spidey"
                );

            }
        );


    const batmanTasks =
        tasks.filter(
            function (task) {

                return (
                    task.person ===
                    "Batman"
                );

            }
        );


    renderPendingTasks(
        spideyTasks,
        myTaskList
    );


    renderPendingTasks(
        batmanTasks,
        friendTaskList
    );


    renderCompletedTasks(
        spideyTasks,
        myCompletedList
    );


    renderCompletedTasks(
        batmanTasks,
        friendCompletedList
    );


    updateProgress(
        spideyTasks,
        myPercentage,
        myProgress,
        myProgressText
    );


    updateProgress(
        batmanTasks,
        friendPercentage,
        friendProgress,
        friendProgressText
    );


    updateCompletedCount(
        spideyTasks,
        myCompletedCount
    );


    updateCompletedCount(
        batmanTasks,
        friendCompletedCount
    );


    updateOverallProgress(
        tasks
    );

}


// ==========================================
// PENDING
// ==========================================

function renderPendingTasks(
    taskArray,
    container
) {

    container.innerHTML =
        "";


    const pendingTasks =
        taskArray.filter(
            function (task) {

                return (
                    task.status ===
                    "pending"
                );

            }
        );


    if (
        pendingTasks.length === 0
    ) {

        container.innerHTML = `
            <div class="empty-message">
                No pending tasks.
            </div>
        `;

        return;

    }


    pendingTasks.forEach(
        function (task) {

            container.appendChild(
                createTaskElement(task)
            );

        }
    );

}


// ==========================================
// COMPLETED
// ==========================================

function renderCompletedTasks(
    taskArray,
    container
) {

    container.innerHTML =
        "";


    const completedTasks =
        taskArray.filter(
            function (task) {

                return (
                    task.status ===
                    "completed"
                );

            }
        );


    if (
        completedTasks.length === 0
    ) {

        container.innerHTML = `
            <div class="completed-empty">
                No completed tasks yet.
            </div>
        `;

        return;

    }


    completedTasks.forEach(
        function (task) {

            container.appendChild(
                createTaskElement(task)
            );

        }
    );

}


// ==========================================
// CREATE TASK
// ==========================================

function createTaskElement(
    task
) {

    const taskElement =
        document.createElement(
            "div"
        );


    taskElement.className =
        "task-item";


    if (
        task.status ===
        "completed"
    ) {

        taskElement.classList.add(
            "completed"
        );

    }


    let timeText =
        "";


    if (
        task.status ===
        "completed"
    ) {

        if (
            task.completed_at
        ) {

            timeText =
                "Completed at " +
                formatTime(
                    task.completed_at
                );

        } else {

            timeText =
                "Completed earlier";

        }

    } else {

        if (
            task.added_at
        ) {

            timeText =
                "Added at " +
                formatTime(
                    task.added_at
                );

        }

    }


    taskElement.innerHTML = `

        <input
            type="checkbox"
            ${
                task.status ===
                "completed"
                    ? "checked"
                    : ""
            }
            onchange="toggleTask(${task.id})"
        >


        <div class="task-content">

            <span class="task-text">
                ${escapeHTML(
                    task.task
                )}
            </span>


            <span
                class="task-time ${
                    task.status ===
                    "completed"
                        ? "completed-time"
                        : ""
                }"
            >
                ${timeText}
            </span>

        </div>


        <button
            class="delete-btn"
            onclick="deleteTask(${task.id})"
        >
            ✕
        </button>

    `;


    return taskElement;

}


// ==========================================
// COMPLETED TOGGLE
// ==========================================

function toggleCompleted(
    person
) {

    if (
        person === "my"
    ) {

        myCompletedOpen =
            !myCompletedOpen;


        myCompletedList.style.display =
            myCompletedOpen
                ? "flex"
                : "none";


        myCompletedBtn.classList.toggle(
            "open",
            myCompletedOpen
        );

    }


    if (
        person === "friend"
    ) {

        friendCompletedOpen =
            !friendCompletedOpen;


        friendCompletedList.style.display =
            friendCompletedOpen
                ? "flex"
                : "none";


        friendCompletedBtn.classList.toggle(
            "open",
            friendCompletedOpen
        );

    }

}


// ==========================================
// COMPLETED COUNT
// ==========================================

function updateCompletedCount(
    taskArray,
    element
) {

    const completed =
        taskArray.filter(
            function (task) {

                return (
                    task.status ===
                    "completed"
                );

            }
        ).length;


    element.textContent =
        completed;

}


// ==========================================
// TOGGLE TASK
// ==========================================

async function toggleTask(
    id
) {

    const {
        data: task,
        error: fetchError
    } =
        await supabaseClient
            .from("tasks")
            .select("*")
            .eq(
                "id",
                id
            )
            .single();


    if (fetchError) {

        console.error(
            fetchError
        );

        alert(
            "Unable to update task."
        );

        return;

    }


    // COMPLETE

    if (
        task.status ===
        "pending"
    ) {

        const { error } =
            await supabaseClient
                .from("tasks")
                .update({

                    completed:
                        true,

                    status:
                        "completed",

                    completed_at:
                        new Date()
                            .toISOString()

                })
                .eq(
                    "id",
                    id
                );


        if (error) {

            console.error(
                error
            );

            alert(
                "Unable to complete task.\n\n" +
                error.message
            );

            return;

        }

    }


    // REOPEN

    else if (
        task.status ===
        "completed"
    ) {

        const { error } =
            await supabaseClient
                .from("tasks")
                .update({

                    completed:
                        false,

                    status:
                        "pending",

                    completed_at:
                        null

                })
                .eq(
                    "id",
                    id
                );


        if (error) {

            console.error(
                error
            );

            alert(
                "Unable to reopen task.\n\n" +
                error.message
            );

            return;

        }

    }


    await loadTasks();

}


// ==========================================
// DELETE TASK
// ==========================================

async function deleteTask(
    id
) {

    const confirmed =
        confirm(
            "Are you sure you want to delete this task?"
        );


    if (!confirmed) {

        return;

    }


    const { error } =
        await supabaseClient
            .from("tasks")
            .delete()
            .eq(
                "id",
                id
            );


    if (error) {

        console.error(
            error
        );

        alert(
            "Unable to delete task.\n\n" +
            error.message
        );

        return;

    }


    await loadTasks();

}


// ==========================================
// PERSON PROGRESS
// ==========================================

function updateProgress(
    taskArray,
    percentageElement,
    progressElement,
    progressTextElement
) {

    const total =
        taskArray.length;


    const completed =
        taskArray.filter(
            function (task) {

                return (
                    task.status ===
                    "completed"
                );

            }
        ).length;


    const percentage =
        total === 0
            ? 0
            : Math.round(
                (
                    completed /
                    total
                ) * 100
            );


    percentageElement.textContent =
        percentage + "%";


    progressElement.style.width =
        percentage + "%";


    progressTextElement.textContent =
        `${completed} of ${total} completed`;

}


// ==========================================
// OVERALL PROGRESS
// ==========================================

function updateOverallProgress(
    taskArray
) {

    const total =
        taskArray.length;


    const completed =
        taskArray.filter(
            function (task) {

                return (
                    task.status ===
                    "completed"
                );

            }
        ).length;


    const percentage =
        total === 0
            ? 0
            : Math.round(
                (
                    completed /
                    total
                ) * 100
            );


    overallPercentage.textContent =
        percentage + "%";


    overallProgress.style.width =
        percentage + "%";


    overallText.textContent =
        `${completed} of ${total} tasks completed`;

}


// ==========================================
// MIDNIGHT
// ==========================================

async function handleNewDay() {

    console.log(
        "New day detected."
    );


    const yesterday =
        getPreviousDateKey();


    // --------------------------------------
    // Mark unfinished tasks
    // --------------------------------------

    const { error } =
        await supabaseClient
            .from("tasks")
            .update({

                status:
                    "not_completed"

            })
            .eq(
                "task_date",
                yesterday
            )
            .eq(
                "status",
                "pending"
            );


    if (error) {

        console.error(
            "Midnight update error:",
            error
        );

    }


    // --------------------------------------
    // New day
    // --------------------------------------

    today =
        new Date();


    todayKey =
        getDateKey(
            today
        );


    currentDateKey =
        todayKey;


    updateDateDisplay();


    // Close completed panels

    myCompletedOpen =
        false;


    friendCompletedOpen =
        false;


    myCompletedList.style.display =
        "none";


    friendCompletedList.style.display =
        "none";


    myCompletedBtn.classList.remove(
        "open"
    );


    friendCompletedBtn.classList.remove(
        "open"
    );


    // Load new day

    await loadTasks();

}


// ==========================================
// MIDNIGHT CHECK
// ==========================================

setInterval(
    async function () {

        const newDateKey =
            getDateKey(
                new Date()
            );


        if (
            newDateKey !==
            currentDateKey
        ) {

            await handleNewDay();

        }

    },
    30000
);


// ==========================================
// HISTORY BUTTON
// ==========================================

historyBtn.addEventListener(
    "click",
    toggleHistory
);


async function toggleHistory() {

    historyOpen =
        !historyOpen;


    if (!historyOpen) {

        historyContainer.style.display =
            "none";

        historyBtn.textContent =
            "📅 View Previous Days";

        return;

    }


    historyContainer.style.display =
        "block";


    historyBtn.textContent =
        "📅 Hide Previous Days";


    await loadHistory();

}


// ==========================================
// LOAD HISTORY
// ==========================================

async function loadHistory() {

    historyContainer.innerHTML = `
        <div class="history-empty">
            Loading previous days...
        </div>
    `;


    const { data, error } =
        await supabaseClient
            .from("tasks")
            .select("*")
            .lt(
                "task_date",
                todayKey
            )
            .order(
                "task_date",
                {
                    ascending: false
                }
            )
            .order(
                "id",
                {
                    ascending: true
                }
            );


    if (error) {

        console.error(
            "History error:",
            error
        );


        historyContainer.innerHTML = `
            <div class="history-empty">
                Unable to load history.
                <br><br>
                ${escapeHTML(
                    error.message
                )}
            </div>
        `;

        return;

    }


    if (
        !data ||
        data.length === 0
    ) {

        historyContainer.innerHTML = `
            <div class="history-empty">
                No previous days yet.
            </div>
        `;

        return;

    }


    renderHistory(
        data
    );

}


// ==========================================
// RENDER HISTORY
// ==========================================

function renderHistory(
    tasks
) {

    historyContainer.innerHTML =
        "";


    // Group by date

    const grouped =
        {};


    tasks.forEach(
        function (task) {

            if (
                !grouped[
                    task.task_date
                ]
            ) {

                grouped[
                    task.task_date
                ] = [];

            }


            grouped[
                task.task_date
            ].push(task);

        }
    );


    const dates =
        Object.keys(
            grouped
        );


    dates.forEach(
        function (dateKey) {

            const dayTasks =
                grouped[dateKey];


            const dayElement =
                document.createElement(
                    "div"
                );


            dayElement.className =
                "history-day";


            const spideyTasks =
                dayTasks.filter(
                    function (task) {

                        return (
                            task.person ===
                            "Spidey"
                        );

                    }
                );


            const batmanTasks =
                dayTasks.filter(
                    function (task) {

                        return (
                            task.person ===
                            "Batman"
                        );

                    }
                );


            const completedCount =
                dayTasks.filter(
                    function (task) {

                        return (
                            task.status ===
                            "completed"
                        );

                    }
                ).length;


            const totalCount =
                dayTasks.length;


            dayElement.innerHTML = `

                <div
                    class="history-day-header"
                    onclick="toggleHistoryDay('${dateKey}')"
                >

                    <h3>
                        📅 ${formatDate(
                            dateKey
                        )}
                    </h3>

                    <span class="history-summary">
                        ${completedCount}/${totalCount}
                        completed
                    </span>

                </div>


                <div
                    class="history-day-content"
                    id="history-${dateKey}"
                >

                    ${renderHistoryPerson(
                        "Spidey",
                        spideyTasks
                    )}

                    ${renderHistoryPerson(
                        "Batman",
                        batmanTasks
                    )}

                </div>

            `;


            historyContainer.appendChild(
                dayElement
            );

        }
    );

}


// ==========================================
// HISTORY PERSON
// ==========================================

function renderHistoryPerson(
    person,
    tasks
) {

    if (
        tasks.length === 0
    ) {

        return "";

    }


    const isSpidey =
        person === "Spidey";


    const titleClass =
        isSpidey
            ? "spidey"
            : "batman";


    const icon =
        isSpidey
            ? "🕷️"
            : "🦇";


    let html = `

        <div class="history-person">

            <div
                class="
                    history-person-title
                    ${titleClass}
                "
            >
                ${icon} ${person}
            </div>

    `;


    tasks.forEach(
        function (task) {

            const completed =
                task.status ===
                "completed";


            const statusText =
                completed
                    ? "✓ Completed"
                    : "✕ Not completed";


            const statusClass =
                completed
                    ? "completed"
                    : "not-completed";


            let timeHTML =
                "";


            if (
                completed &&
                task.completed_at
            ) {

                timeHTML = `
                    <span class="history-time">
                        Completed at
                        ${formatTime(
                            task.completed_at
                        )}
                    </span>
                `;

            } else {

                timeHTML = `
                    <span class="history-time">
                        Task was not completed
                    </span>
                `;

            }


            html += `

                <div class="history-task">

                    <div class="history-task-name">

                        ${escapeHTML(
                            task.task
                        )}

                        ${timeHTML}

                    </div>


                    <span
                        class="
                            history-status
                            ${statusClass}
                        "
                    >
                        ${statusText}
                    </span>

                </div>

            `;

        }
    );


    html += `
        </div>
    `;


    return html;

}


// ==========================================
// TOGGLE HISTORY DAY
// ==========================================

function toggleHistoryDay(
    dateKey
) {

    const element =
        document.getElementById(
            "history-" +
            dateKey
        );


    if (!element) {

        return;

    }


    if (
        element.style.display ===
        "none"
    ) {

        element.style.display =
            "block";

    } else {

        element.style.display =
            "none";

    }

}


// ==========================================
// FORMAT DATE
// ==========================================

function formatDate(
    dateKey
) {

    const parts =
        dateKey.split("-");


    const date =
        new Date(
            Number(parts[0]),
            Number(parts[1]) - 1,
            Number(parts[2])
        );


    return date.toLocaleDateString(
        "en-IN",
        {
            weekday:
                "long",

            day:
                "numeric",

            month:
                "long",

            year:
                "numeric"
        }
    );

}


// ==========================================
// DATE DISPLAY
// ==========================================

function updateDateDisplay() {

    todayDate.textContent =
        today.toLocaleDateString(
            "en-IN",
            {
                weekday:
                    "long",

                day:
                    "numeric",

                month:
                    "long",

                year:
                    "numeric"
            }
        );

}


// ==========================================
// PREVIOUS DATE
// ==========================================

function getPreviousDateKey() {

    const date =
        new Date();


    date.setDate(
        date.getDate() - 1
    );


    return getDateKey(
        date
    );

}


// ==========================================
// FORMAT TIME
// ==========================================

function formatTime(
    timestamp
) {

    return new Date(
        timestamp
    ).toLocaleTimeString(
        "en-IN",
        {
            hour:
                "numeric",

            minute:
                "2-digit",

            hour12:
                true
        }
    );

}


// ==========================================
// DATE KEY
// ==========================================

function getDateKey(
    date
) {

    const year =
        date.getFullYear();


    const month =
        String(
            date.getMonth() + 1
        ).padStart(
            2,
            "0"
        );


    const day =
        String(
            date.getDate()
        ).padStart(
            2,
            "0"
        );


    return (
        year +
        "-" +
        month +
        "-" +
        day
    );

}


// ==========================================
// ESCAPE HTML
// ==========================================

function escapeHTML(
    text
) {

    const div =
        document.createElement(
            "div"
        );


    div.textContent =
        text;


    return div.innerHTML;

}


// ==========================================
// INITIALIZE
// ==========================================

async function initializeApp() {

    myCompletedList.style.display =
        "none";


    friendCompletedList.style.display =
        "none";


    historyContainer.style.display =
        "none";


    await loadTasks();

}


// ==========================================
// START
// ==========================================

initializeApp();