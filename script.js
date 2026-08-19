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

let today = new Date();

let todayKey = getDateKey(today);

let currentDateKey = todayKey;


// ==========================================
// DOM ELEMENTS
// ==========================================

const todayDate =
    document.getElementById("todayDate");

const personSelect =
    document.getElementById("personSelect");

const taskInput =
    document.getElementById("taskInput");

const addTaskBtn =
    document.getElementById("addTaskBtn");


// Spidey

const myTaskList =
    document.getElementById("myTaskList");

const myCompletedList =
    document.getElementById("myCompletedList");

const myPercentage =
    document.getElementById("myPercentage");

const myProgress =
    document.getElementById("myProgress");

const myProgressText =
    document.getElementById("myProgressText");

const myCompletedCount =
    document.getElementById("myCompletedCount");


// Batman

const friendTaskList =
    document.getElementById("friendTaskList");

const friendCompletedList =
    document.getElementById("friendCompletedList");

const friendPercentage =
    document.getElementById("friendPercentage");

const friendProgress =
    document.getElementById("friendProgress");

const friendProgressText =
    document.getElementById("friendProgressText");

const friendCompletedCount =
    document.getElementById("friendCompletedCount");


// Overall

const overallPercentage =
    document.getElementById("overallPercentage");

const overallProgress =
    document.getElementById("overallProgress");

const overallText =
    document.getElementById("overallText");


// Completed buttons

const myCompletedBtn =
    document.getElementById("myCompletedBtn");

const friendCompletedBtn =
    document.getElementById("friendCompletedBtn");


// ==========================================
// COMPLETED PANEL STATE
// ==========================================

let myCompletedOpen = false;

let friendCompletedOpen = false;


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

        if (event.key === "Enter") {

            addTask();

        }

    }
);


async function addTask() {

    const taskText =
        taskInput.value.trim();


    if (taskText === "") {

        alert("Please enter a task.");

        taskInput.focus();

        return;

    }


    addTaskBtn.disabled = true;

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


    addTaskBtn.disabled = false;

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


    taskInput.value = "";

    taskInput.focus();


    await loadTasks();

}


// ==========================================
// LOAD TODAY'S TASKS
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
// RENDER TASKS
// ==========================================

function renderTasks(tasks) {

    const spideyTasks =
        tasks.filter(
            function (task) {

                return (
                    task.person === "Spidey"
                );

            }
        );


    const batmanTasks =
        tasks.filter(
            function (task) {

                return (
                    task.person === "Batman"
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
// PENDING TASKS
// ==========================================

function renderPendingTasks(
    taskArray,
    container
) {

    container.innerHTML = "";


    const pendingTasks =
        taskArray.filter(
            function (task) {

                return (
                    task.status === "pending"
                );

            }
        );


    if (pendingTasks.length === 0) {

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
// COMPLETED TASKS
// ==========================================

function renderCompletedTasks(
    taskArray,
    container
) {

    container.innerHTML = "";


    const completedTasks =
        taskArray.filter(
            function (task) {

                return (
                    task.status === "completed"
                );

            }
        );


    if (completedTasks.length === 0) {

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
// CREATE TASK ELEMENT
// ==========================================

function createTaskElement(task) {

    const taskElement =
        document.createElement("div");


    taskElement.className =
        "task-item";


    if (
        task.status === "completed"
    ) {

        taskElement.classList.add(
            "completed"
        );

    }


    let timeText = "";


    if (
        task.status === "completed"
    ) {

        timeText =
            task.completed_at
                ? "Completed at " +
                  formatTime(
                      task.completed_at
                  )
                : "Completed earlier";

    } else {

        timeText =
            task.added_at
                ? "Added at " +
                  formatTime(
                      task.added_at
                  )
                : "";

    }


    taskElement.innerHTML = `

        <input
            type="checkbox"
            ${
                task.status === "completed"
                    ? "checked"
                    : ""
            }
            onchange="toggleTask(${task.id})"
        >

        <div class="task-content">

            <span class="task-text">
                ${escapeHTML(task.task)}
            </span>

            <span
                class="task-time ${
                    task.status === "completed"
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
// TOGGLE COMPLETED PANEL
// ==========================================

function toggleCompleted(person) {

    if (person === "my") {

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


    if (person === "friend") {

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
                    task.status === "completed"
                );

            }
        ).length;


    element.textContent =
        completed;

}


// ==========================================
// COMPLETE TASK
// ==========================================

async function toggleTask(id) {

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


    // --------------------------------------
    // Complete
    // --------------------------------------

    if (
        task.status === "pending"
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
                        new Date().toISOString()

                })
                .eq(
                    "id",
                    id
                );


        if (error) {

            console.error(error);

            alert(
                "Unable to complete task.\n\n" +
                error.message
            );

            return;

        }

    }


    // --------------------------------------
    // Reopen
    // --------------------------------------

    else if (
        task.status === "completed"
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

            console.error(error);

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

async function deleteTask(id) {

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

        console.error(error);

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
                    task.status === "completed"
                );

            }
        ).length;


    const percentage =
        total === 0
            ? 0
            : Math.round(
                (completed / total) * 100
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
                    task.status === "completed"
                );

            }
        ).length;


    const percentage =
        total === 0
            ? 0
            : Math.round(
                (completed / total) * 100
            );


    overallPercentage.textContent =
        percentage + "%";


    overallProgress.style.width =
        percentage + "%";


    overallText.textContent =
        `${completed} of ${total} tasks completed`;

}


// ==========================================
// MIDNIGHT PROCESS
// ==========================================

async function handleNewDay() {

    console.log(
        "New day detected."
    );


    // --------------------------------------
    // Mark unfinished tasks
    // from yesterday as not completed
    // --------------------------------------

    const yesterday =
        getPreviousDateKey();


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
    // Update today's date
    // --------------------------------------

    today =
        new Date();


    todayKey =
        getDateKey(today);


    currentDateKey =
        todayKey;


    updateDateDisplay();


    // --------------------------------------
    // Close completed panels
    // --------------------------------------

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


    // --------------------------------------
    // Load new day
    // --------------------------------------

    await loadTasks();

}


// ==========================================
// CHECK FOR NEW DAY
// ==========================================

setInterval(
    async function () {

        const newDateKey =
            getDateKey(
                new Date()
            );


        if (
            newDateKey !== currentDateKey
        ) {

            await handleNewDay();

        }

    },
    30000
);


// ==========================================
// DATE DISPLAY
// ==========================================

function updateDateDisplay() {

    todayDate.textContent =
        today.toLocaleDateString(
            "en-IN",
            {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric"
            }
        );

}


// ==========================================
// GET PREVIOUS DATE
// ==========================================

function getPreviousDateKey() {

    const date =
        new Date();


    date.setDate(
        date.getDate() - 1
    );


    return getDateKey(date);

}


// ==========================================
// FORMAT TIME
// ==========================================

function formatTime(timestamp) {

    return new Date(
        timestamp
    ).toLocaleTimeString(
        "en-IN",
        {
            hour: "numeric",
            minute: "2-digit",
            hour12: true
        }
    );

}


// ==========================================
// DATE KEY
// ==========================================

function getDateKey(date) {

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

function escapeHTML(text) {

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


    await loadTasks();

}


// ==========================================
// START
// ==========================================

initializeApp();