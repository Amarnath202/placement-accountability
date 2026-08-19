// ==========================================
// PLACEMENT ACCOUNTABILITY
// ==========================================


// ==========================================
// SUPABASE CONFIGURATION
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

const today = new Date();

const todayKey = getDateKey(today);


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


    // Empty task check

    if (taskText === "") {

        alert("Please enter a task.");

        taskInput.focus();

        return;

    }


    // Disable button while saving

    addTaskBtn.disabled = true;

    addTaskBtn.textContent = "Adding...";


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

                completed_at:
                    null

            });


    // Enable button

    addTaskBtn.disabled = false;

    addTaskBtn.textContent = "Add Task";


    // Error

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


    // Clear input

    taskInput.value = "";

    taskInput.focus();


    // Reload tasks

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
// RENDER ALL TASKS
// ==========================================

function renderTasks(tasks) {


    // --------------------------------------
    // Separate people
    // --------------------------------------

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


    // --------------------------------------
    // Pending tasks
    // --------------------------------------

    renderPendingTasks(
        spideyTasks,
        myTaskList
    );


    renderPendingTasks(
        batmanTasks,
        friendTaskList
    );


    // --------------------------------------
    // Completed tasks
    // --------------------------------------

    renderCompletedTasks(
        spideyTasks,
        myCompletedList
    );


    renderCompletedTasks(
        batmanTasks,
        friendCompletedList
    );


    // --------------------------------------
    // Progress
    // --------------------------------------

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


    // --------------------------------------
    // Completed counts
    // --------------------------------------

    updateCompletedCount(
        spideyTasks,
        myCompletedCount
    );


    updateCompletedCount(
        batmanTasks,
        friendCompletedCount
    );


    // --------------------------------------
    // Overall progress
    // --------------------------------------

    updateOverallProgress(
        tasks
    );

}


// ==========================================
// RENDER PENDING TASKS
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
                    task.completed === false
                );

            }
        );


    // No pending tasks

    if (pendingTasks.length === 0) {

        container.innerHTML = `
            <div class="empty-message">
                No pending tasks.
            </div>
        `;

        return;

    }


    // Create task elements

    pendingTasks.forEach(
        function (task) {

            const element =
                createTaskElement(task);

            container.appendChild(
                element
            );

        }
    );

}


// ==========================================
// RENDER COMPLETED TASKS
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
                    task.completed === true
                );

            }
        );


    // No completed tasks

    if (completedTasks.length === 0) {

        container.innerHTML = `
            <div class="completed-empty">
                No completed tasks yet.
            </div>
        `;

        return;

    }


    // Create completed task elements

    completedTasks.forEach(
        function (task) {

            const element =
                createTaskElement(task);

            container.appendChild(
                element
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


    // Add completed class

    if (task.completed) {

        taskElement.classList.add(
            "completed"
        );

    }


    // --------------------------------------
    // Time text
    // --------------------------------------

    let timeText = "";


    if (task.completed) {

        if (task.completed_at) {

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

        if (task.added_at) {

            timeText =
                "Added at " +
                formatTime(
                    task.added_at
                );

        }

    }


    // --------------------------------------
    // HTML
    // --------------------------------------

    taskElement.innerHTML = `

        <input
            type="checkbox"
            ${task.completed ? "checked" : ""}
            onchange="toggleTask(${task.id})"
        >

        <div class="task-content">

            <span class="task-text">
                ${escapeHTML(task.task)}
            </span>

            <span
                class="task-time ${
                    task.completed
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
            title="Delete task"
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


    // --------------------------------------
    // Spidey
    // --------------------------------------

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


    // --------------------------------------
    // Batman
    // --------------------------------------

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
                    task.completed === true
                );

            }
        ).length;


    element.textContent =
        completed;

}


// ==========================================
// COMPLETE / UNCOMPLETE TASK
// ==========================================

async function toggleTask(id) {


    // --------------------------------------
    // Get current task
    // --------------------------------------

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
            "Fetch task error:",
            fetchError
        );

        alert(
            "Unable to update task.\n\n" +
            fetchError.message
        );

        return;

    }


    // --------------------------------------
    // Complete task
    // --------------------------------------

    if (!task.completed) {

        const { error } =
            await supabaseClient
                .from("tasks")
                .update({

                    completed:
                        true,

                    completed_at:
                        new Date().toISOString()

                })
                .eq(
                    "id",
                    id
                );


        if (error) {

            console.error(
                "Complete task error:",
                error
            );

            alert(
                "Unable to complete task.\n\n" +
                error.message
            );

            return;

        }

    }


    // --------------------------------------
    // Uncomplete task
    // --------------------------------------

    else {

        const { error } =
            await supabaseClient
                .from("tasks")
                .update({

                    completed:
                        false,

                    completed_at:
                        null

                })
                .eq(
                    "id",
                    id
                );


        if (error) {

            console.error(
                "Uncomplete task error:",
                error
            );

            alert(
                "Unable to reopen task.\n\n" +
                error.message
            );

            return;

        }

    }


    // Reload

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

        console.error(
            "Delete task error:",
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
// UPDATE PERSON PROGRESS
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
                    task.completed === true
                );

            }
        ).length;


    let percentage = 0;


    if (total > 0) {

        percentage =
            Math.round(
                (completed / total) * 100
            );

    }


    // Percentage text

    percentageElement.textContent =
        percentage + "%";


    // Progress bar

    progressElement.style.width =
        percentage + "%";


    // Text

    progressTextElement.textContent =
        `${completed} of ${total} completed`;

}


// ==========================================
// UPDATE OVERALL PROGRESS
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
                    task.completed === true
                );

            }
        ).length;


    let percentage = 0;


    if (total > 0) {

        percentage =
            Math.round(
                (completed / total) * 100
            );

    }


    overallPercentage.textContent =
        percentage + "%";


    overallProgress.style.width =
        percentage + "%";


    overallText.textContent =
        `${completed} of ${total} tasks completed`;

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
            hour: "numeric",
            minute: "2-digit",
            hour12: true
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
// INITIALIZE APP
// ==========================================

async function initializeApp() {


    // Hide completed panels initially

    myCompletedList.style.display =
        "none";


    friendCompletedList.style.display =
        "none";


    // Load database

    await loadTasks();

}


// ==========================================
// START
// ==========================================

initializeApp();