
const fs = require('fs');
const path = require('path');

const talksData = [
    {
        title: "Introduction to AI in Software Engineering",
        speakers: ["Dr. Jane Doe"],
        categories: ["AI", "Software Engineering"],
        duration: 60,
        description: "An overview of how Artificial Intelligence is transforming various aspects of software development, from automated code generation to intelligent testing."
    },
    {
        title: "Modern JavaScript Frameworks: A Deep Dive",
        speakers: ["John Smith", "Alice Johnson"],
        categories: ["JavaScript", "Web Development", "Frameworks"],
        duration: 60,
        description: "Exploring the latest trends and features in popular JavaScript frameworks like React, Vue, and Angular, and how to choose the right one for your project."
    },
    {
        title: "Cloud-Native Architectures with Kubernetes",
        speakers: ["Dr. Emily White"],
        categories: ["Cloud", "DevOps", "Kubernetes"],
        duration: 60,
        description: "Best practices for designing and deploying scalable, resilient applications using Kubernetes in a cloud-native environment."
    },
    {
        title: "Secure Coding Practices for Web Applications",
        speakers: ["Robert Brown"],
        categories: ["Security", "Web Development"],
        duration: 60,
        description: "Learn essential secure coding techniques to protect your web applications from common vulnerabilities and attacks."
    },
    {
        title: "Data Science Workflow: From Data to Deployment",
        speakers: ["Sarah Davis"],
        categories: ["Data Science", "Machine Learning"],
        duration: 60,
        description: "A practical guide to the end-to-end data science workflow, covering data collection, analysis, model building, and deployment."
    },
    {
        title: "Effective API Design and Management",
        speakers: ["Michael Green"],
        categories: ["API", "Backend", "Architecture"],
        duration: 60,
        description: "Principles and strategies for designing robust, scalable, and developer-friendly APIs, along with tools for API management."
    }
];

function generateSchedule(talks) {
    let currentTime = new Date();
    currentTime.setHours(10, 0, 0, 0); // Event starts at 10:00 AM

    const schedule = [];
    const lunchBreakDuration = 60; // minutes
    const transitionDuration = 10; // minutes
    let talkCounter = 0;

    for (let i = 0; i < talks.length; i++) {
        const talk = talks[i];
        
        // Add talk
        const startTime = new Date(currentTime);
        currentTime.setMinutes(currentTime.getMinutes() + talk.duration);
        const endTime = new Date(currentTime);
        
        schedule.push({
            type: 'talk',
            ...talk,
            startTime: formatTime(startTime),
            endTime: formatTime(endTime)
        });

        talkCounter++;

        // Add transition or lunch
        if (talkCounter === 3) { // After 3rd talk, add lunch
            currentTime.setMinutes(currentTime.getMinutes() + transitionDuration); // Transition to lunch
            const lunchStartTime = new Date(currentTime);
            currentTime.setMinutes(currentTime.getMinutes() + lunchBreakDuration);
            const lunchEndTime = new Date(currentTime);
            schedule.push({
                type: 'break',
                title: 'Lunch Break',
                startTime: formatTime(lunchStartTime),
                endTime: formatTime(lunchEndTime),
                duration: lunchBreakDuration
            });
        } else if (talkCounter < talks.length) { // Add transition between talks (not after last one)
            const transitionStartTime = new Date(currentTime);
            currentTime.setMinutes(currentTime.getMinutes() + transitionDuration);
            const transitionEndTime = new Date(currentTime);
            schedule.push({
                type: 'transition',
                title: 'Transition',
                startTime: formatTime(transitionStartTime),
                endTime: formatTime(transitionEndTime),
                duration: transitionDuration
            });
        }
    }
    return schedule;
}

function formatTime(date) {
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
}

function generateHtml(schedule) {
    const talkDataJson = JSON.stringify(talksData); // Raw data for JS filtering

    const talksHtml = schedule.map(item => {
        if (item.type === 'talk') {
            return `
                <div class="schedule-item talk" data-categories="${item.categories.map(c => c.toLowerCase()).join(' ')}">
                    <div class="time">${item.startTime} - ${item.endTime}</div>
                    <div class="details">
                        <h3>${item.title}</h3>
                        <p class="speakers">Speakers: ${item.speakers.join(', ')}</p>
                        <p class="categories">Categories: ${item.categories.join(', ')}</p>
                        <p class="description">${item.description}</p>
                    </div>
                </div>
            `;
        } else if (item.type === 'break') {
            return `
                <div class="schedule-item break">
                    <div class="time">${item.startTime} - ${item.endTime}</div>
                    <div class="details">
                        <h3>${item.title}</h3>
                        <p>Enjoy your meal!</p>
                    </div>
                </div>
            `;
        } else if (item.type === 'transition') {
            return `
                <div class="schedule-item transition">
                    <div class="time">${item.startTime} - ${item.endTime}</div>
                    <div class="details">
                        <p>${item.title} (${item.duration} min)</p>
                    </div>
                </div>
            `;
        }
        return '';
    }).join('');

    // Stringify the schedule array for embedding in the client-side JavaScript.
    // This needs to be done carefully to ensure inner template literals are properly escaped
    // for Node.js to interpret correctly and for the browser to receive valid JS string.
    const clientSideScheduleJson = JSON.stringify(schedule)
        // Correctly escape backticks for the outer template literal
        .replace(/`/g, '\\\\`')
        // Correctly escape interpolation markers for the outer template literal
        .replace(/\${/g, '\\\\${'); 

    const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Technical Talks Event</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            line-height: 1.6;
            margin: 0;
            padding: 20px;
            background-color: #f4f4f4;
            color: #333;
        }
        .container {
            max-width: 900px;
            margin: auto;
            background: #fff;
            padding: 30px;
            border-radius: 8px;
            box-shadow: 0 0 10px rgba(0,0,0,0.1);
        }
        h1, h2 {
            color: #0056b3;
            text-align: center;
        }
        .search-container {
            margin-bottom: 20px;
            text-align: center;
        }
        .search-container input[type="text"] {
            padding: 10px;
            width: 70%;
            max-width: 400px;
            border: 1px solid #ddd;
            border-radius: 4px;
            font-size: 16px;
        }
        .schedule-item {
            display: flex;
            margin-bottom: 15px;
            padding: 15px;
            border: 1px solid #eee;
            border-radius: 5px;
            background-color: #f9f9f9;
        }
        .schedule-item.talk {
            border-left: 5px solid #007bff;
        }
        .schedule-item.break {
            background-color: #e9ecef;
            border-left: 5px solid #6c757d;
        }
        .schedule-item.transition {
            background-color: #e2e3e5;
            border-left: 5px solid #ffc107;
            font-style: italic;
            color: #6c757d;
        }
        .schedule-item .time {
            flex: 0 0 120px;
            font-weight: bold;
            color: #0056b3;
        }
        .schedule-item .details {
            flex-grow: 1;
        }
        .schedule-item h3 {
            margin-top: 0;
            color: #007bff;
        }
        .schedule-item.break h3 {
            color: #6c757d;
        }
        .schedule-item .speakers, .schedule-item .categories {
            font-size: 0.9em;
            color: #555;
            margin-bottom: 5px;
        }
        .schedule-item .description {
            font-size: 0.95em;
        }
        @media (max-width: 600px) {
            .schedule-item {
                flex-direction: column;
            }
            .schedule-item .time {
                margin-bottom: 5px;
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>Technical Talks Event</h1>
        <p style="text-align: center;">Join us for a day of insightful technical discussions!</p>

        <div class="search-container">
            <input type="text" id="categorySearch" placeholder="Search by category (e.g., AI, JavaScript, Cloud)">
        </div>

        <div id="schedule">
            ${talksHtml}
        </div>
    </div>

    <script>
        const allTalks = ${talkDataJson}; // Raw talk data for filtering
        const scheduleContainer = document.getElementById('schedule');
        const categorySearchInput = document.getElementById('categorySearch');

        function renderSchedule(filteredTalks = allTalks) {
            const currentSchedule = ${clientSideScheduleJson}; // Use the generated schedule structure
            
            let filteredScheduleHtml = '';
            currentSchedule.forEach(item => {
                if (item.type === 'talk') {
                    const isFiltered = filteredTalks.some(talk => talk.title === item.title);
                    if (!isFiltered) {
                        return; // Skip rendering if not in filtered list
                    }
                    filteredScheduleHtml +=
                        '<div class="schedule-item talk" data-categories="' + item.categories.map(c => c.toLowerCase()).join(' ') + '">' +
                            '<div class="time">' + item.startTime + ' - ' + item.endTime + '</div>' +
                            '<div class="details">' +
                                '<h3>' + item.title + '</h3>' +
                                '<p class="speakers">Speakers: ' + item.speakers.join(', ') + '</p>' +
                                '<p class="categories">Categories: ' + item.categories.join(', ') + '</p>' +
                                '<p class="description">' + item.description + '</p>' +
                            '</div>' +
                        '</div>';
                } else {
                    // Always render breaks and transitions
                    let extraClass = '';
                    let detailsContent = '';
                    if (item.type === 'break') {
                        extraClass = 'break';
                        detailsContent = '<p>Enjoy your meal!</p>';
                    } else if (item.type === 'transition') {
                        extraClass = 'transition';
                        detailsContent = '<p>' + item.title + ' (' + item.duration + ' min)</p>';
                    }
                    filteredScheduleHtml +=
                        '<div class="schedule-item ' + extraClass + '">' +
                            '<div class="time">' + item.startTime + ' - ' + item.endTime + '</div>' +
                            '<div class="details">' +
                                '<h3>' + item.title + '</h3>' +
                                detailsContent +
                            '</div>' +
                        '</div>';
                }
            });

            scheduleContainer.innerHTML = filteredScheduleHtml;
        }

        categorySearchInput.addEventListener('keyup', (event) => {
            const searchTerm = event.target.value.toLowerCase().trim();
            if (searchTerm === '') {
                renderSchedule(allTalks); // Show all talks if search term is empty
                return;
            }

            const filteredTalks = allTalks.filter(talk => {
                return talk.categories.some(category => category.toLowerCase().includes(searchTerm));
            });
            renderSchedule(filteredTalks);
        });

        // Initial render
        renderSchedule();
    </script>
</body>
</html>
    