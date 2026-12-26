
const siwesStartDate = "2026-11-16";
const DELETE_LIMIT = 24 * 60 * 60 * 1000;

const currentStudent = getLoggedInStudent();

const savedAttendance = JSON.parse(
    localStorage.getItem("siwesAttendance") || "[]"
);

let attendanceRecords = [];

if (currentStudent && !Array.isArray(savedAttendance)) {
    attendanceRecords =
        savedAttendance[currentStudent.matric] || [];
}

const savedActivities = JSON.parse(
    localStorage.getItem("siwesActivities") || "[]"
);

let activities = [];

if (currentStudent && !Array.isArray(savedActivities)) {
    activities = savedActivities[currentStudent.matric] || [];
}

displayRecentActivity();


const savedWeeklyReportsData = JSON.parse(
    localStorage.getItem("siwesWeeklyReports") || "[]"
);

let weeklyReports = [];

if (currentStudent && !Array.isArray(savedWeeklyReportsData)) {
    weeklyReports = savedWeeklyReportsData[currentStudent.matric] || [];
}

// WEEKLY LOGBOOK STORAGE

const savedWeeklyLogbooks = JSON.parse(
    localStorage.getItem("siwesWeeklyLogbooks") || "{}"
);

let weeklyLogbooks = {};

if (currentStudent && !Array.isArray(savedWeeklyLogbooks)) {
    weeklyLogbooks =
        savedWeeklyLogbooks[currentStudent.matric] || {};
}

// 3. HTML ELEMENTS
const attendanceForm = document.getElementById("attendanceForm");
const attendanceList = document.getElementById("attendanceList");
const attendanceCounter = document.getElementById("attendanceCounter");

const logbookForm = document.getElementById("logbookForm");
const activityList = document.getElementById("activitylist");
const activityCounter = document.getElementById("activityCounter");

const weeklyReportList = document.getElementById("weeklyReportList");
const savedWeeklyReports = document.getElementById("savedWeeklyReports");
const reportCounter = document.getElementById("reportCounter");

const generateFinalReport = document.getElementById("generateFinalReport");
const finalReportContent = document.getElementById("finalReportContent");


// WEEKLY LOGBOOK NAVIGATION

let selectedWeekStart = getWeekStart(formatDate(new Date()));

if (!selectedWeekStart) {
    selectedWeekStart = siwesStartDate;
}

const previousWeekButton =
    document.getElementById("previousWeek");

const nextWeekButton =
    document.getElementById("nextWeek");


function displaySelectedWeek() {

    if (!document.getElementById("weekTitle")) return;

    const weekNumber = getWeekNumber(selectedWeekStart);

    const weekEnd = addDays(selectedWeekStart, 6);

    document.getElementById("weekTitle").textContent =
        "Week " + weekNumber;

    document.getElementById("weekDates").textContent =
        selectedWeekStart + " to " + addDays(selectedWeekStart, 4);

    const today = formatDate(new Date());

    const status = document.getElementById("weekStatus");

    if (today >= selectedWeekStart && today <= weekEnd) {
        status.textContent = "Current Week";
    } else if (weekEnd < today) {
        status.textContent = "Previous Week";
    } else {
        status.textContent = "Upcoming Week";
    }

    previousWeekButton.disabled =
        selectedWeekStart === siwesStartDate;

    const nextWeekStart = addDays(selectedWeekStart, 7);

    nextWeekButton.disabled = nextWeekStart > getWeekStart(today);
}

if (previousWeekButton) {

    previousWeekButton.addEventListener("click", function() {

        selectedWeekStart = addDays(selectedWeekStart, -7);

        displaySelectedWeek();

    });

}

if (nextWeekButton) {

    nextWeekButton.addEventListener("click", function() {

        const nextWeek = addDays(selectedWeekStart, 7);

        if (nextWeek <= getWeekStart(formatDate(new Date()))) {

            selectedWeekStart = nextWeek;

            displaySelectedWeek();

        }

    });

}

// 4. DATE FUNCTIONS
function formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return year + "-" + month + "-" + day;
}


function addDays(dateString, days) {
    const date = new Date(dateString + "T00:00:00");

    date.setDate(date.getDate() + days);

    return formatDate(date);
}


function getWeekStart(dateString) {
    if (dateString < siwesStartDate) {
        return null;
    }

    const start = new Date(siwesStartDate + "T00:00:00");
    const current = new Date(dateString + "T00:00:00");

    const difference = Math.floor(
        (current - start) / (7 * 24 * 60 * 60 * 1000)
    );

    return addDays(siwesStartDate, difference * 7);
}


function getWeekNumber(weekStart) {
    const start = new Date(siwesStartDate + "T00:00:00");
    const current = new Date(weekStart + "T00:00:00");

    const difference = Math.floor(
        (current - start) / (7 * 24 * 60 * 60 * 1000)
    );

    return difference + 1;
}


function displayAttendance() {
    if (!attendanceList) return;

    attendanceList.innerHTML = "";

    if (attendanceRecords.length === 0) {
        attendanceList.textContent = "No attendance records yet.";
    }

    attendanceRecords.forEach(function(record) {
        const item = document.createElement("div");
        item.className = "activity-item";

        const date = document.createElement("p");
        date.textContent = "Attendance Date: " + record.date;

        item.appendChild(date);

        if (Date.now() - record.createdAt < DELETE_LIMIT) {
            const deleteButton = document.createElement("button");

            deleteButton.textContent = "Delete";

            deleteButton.addEventListener("click", function() {

    const confirmDelete = confirm(
        "Are you sure you want to delete this attendance record?"
    );

    if (!confirmDelete) return;

    attendanceRecords = attendanceRecords.filter(function(r) {
        return r.id !== record.id;
    });

    saveAttendance();

});

            item.appendChild(deleteButton);
        }

        attendanceList.appendChild(item);
    });

    if (attendanceCounter) {
        attendanceCounter.textContent =
            attendanceRecords.length + " days";
    }
}


function saveAttendance() {
    const student = getLoggedInStudent();

    if (!student) return;

    let allAttendance = JSON.parse(
        localStorage.getItem("siwesAttendance") || "[]"
    );

    if (Array.isArray(allAttendance)) {
        allAttendance = { _legacy: allAttendance };
    }

    allAttendance[student.matric] = attendanceRecords;

    localStorage.setItem(
        "siwesAttendance",
        JSON.stringify(allAttendance)
    );

    displayAttendance();
}
if (attendanceForm) {
    attendanceForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const dateInput = document.getElementById("attendanceDate");

        if (!dateInput || !dateInput.value) {
            alert("Please select an attendance date.");
            return;
        }

        const date = dateInput.value;

        if (date < siwesStartDate) {
            alert("Attendance cannot be recorded before your SIWES start date.");
            return;
        }

        const alreadyExists = attendanceRecords.some(function(record) {
            return record.date === date;
        });

        if (alreadyExists) {
            alert("Attendance has already been recorded for this date.");
            return;
        }

        attendanceRecords.push({
            id: Date.now().toString(),
            date: date,
            createdAt: Date.now()
        });

        saveAttendance();

        attendanceForm.reset();
    });
}



function displayActivities() {
    if (!activityList) return;

    activityList.innerHTML = "";

    if (activities.length === 0) {
        activityList.textContent = "No activities recorded yet.";
        return;
    }

    activities.forEach(function(activity) {
        const item = document.createElement("div");
        item.className = "activity-item";

        const date = document.createElement("p");
        date.textContent = "Date: " + activity.date;

        const description = document.createElement("p");
        description.textContent = activity.description;

        item.appendChild(date);
        item.appendChild(description);

        if (Date.now() - activity.createdAt < DELETE_LIMIT) {
            const deleteButton = document.createElement("button");

            deleteButton.textContent = "Delete";

            deleteButton.addEventListener("click", function() {
                const confirmDelete = confirm(
                    "Are you sure you want to delete this activity?"
                );

                if (!confirmDelete) return;

                activities = activities.filter(function(a) {
                    return a.id !== activity.id;
                });

                saveActivities();
            });

            item.appendChild(deleteButton);
        }

        activityList.appendChild(item);
    });

    if (activityCounter) {
        activityCounter.textContent =
            activities.length + " Activities";
    }
}

function saveActivities() {
    const student = getLoggedInStudent();

    if (!student) return;

    let allActivities = JSON.parse(
        localStorage.getItem("siwesActivities") || "[]"
    );

    // Preserve old shared activities
    if (Array.isArray(allActivities)) {
        allActivities = {
            _legacy: allActivities
        };
    }

    allActivities[student.matric] = activities;

    localStorage.setItem(
        "siwesActivities",
        JSON.stringify(allActivities)
    );

    displayActivities();
    displaySelectedWeek();
    refreshReports();
    displayRecentActivity();
}


function displayRecentActivity() {

    const recentActivity = document.getElementById("recentActivity");

    if (!recentActivity) return;

    if (activities.length === 0) {
        recentActivity.textContent = "No activities recorded yet.";
        return;
    }

    const latestActivity = activities.reduce(function(latest, current) {
        return current.createdAt > latest.createdAt ? current : latest;
    });

    recentActivity.textContent = latestActivity.description;
}

if (logbookForm) {
    logbookForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const dateInput = document.getElementById("date");
        const descriptionInput = document.getElementById("description");

        if (
            !dateInput ||
            !descriptionInput ||
            !dateInput.value ||
            !descriptionInput.value.trim()
        ) {
            alert("Please complete all fields.");
            return;
        }

        if (dateInput.value < siwesStartDate) {
            alert("Activity date cannot be before your SIWES start date.");
            return;
        }

        activities.push({
            id: Date.now().toString(),
            date: dateInput.value,
            description: descriptionInput.value.trim(),
            createdAt: Date.now()
        });

        saveActivities();

        logbookForm.reset();
    });
}


// SAVE WEEKLY LOGBOOK

function saveWeeklyLogbook() {

    const student = getLoggedInStudent();

    if (!student) return;

    const days = {
        monday: document.getElementById("monday").value.trim(),
        tuesday: document.getElementById("tuesday").value.trim(),
        wednesday: document.getElementById("wednesday").value.trim(),
        thursday: document.getElementById("thursday").value.trim(),
        friday: document.getElementById("friday").value.trim()
    };

    const sketchInput = document.getElementById("weeklySketch");

    const sketchFile = sketchInput.files[0];

    const existingWeek = weeklyLogbooks[selectedWeekStart] || {};

    if (Object.values(days).filter(Boolean).length < 3) {
        alert("You must record activities for at least 3 days.");
        return;
    }

    if (!sketchFile && !existingWeek.sketch) {
        alert("Weekly diagram is compulsory. Please upload your diagram.");
        return;
    }

    if (sketchFile && !["image/jpeg", "image/png"].includes(sketchFile.type)) {
        alert("Please upload a JPG or PNG diagram.");
        return;
    }

    if (sketchFile && sketchFile.size > 2 * 1024 * 1024) {
        alert("Please upload a diagram smaller than 2MB.");
        return;
    }

    function saveRecord(sketchData) {

        weeklyLogbooks[selectedWeekStart] = {
            days: days,
            sketch: sketchData || existingWeek.sketch || "",
            savedAt: Date.now()
        };

        let allLogbooks = JSON.parse(
            localStorage.getItem("siwesWeeklyLogbooks") || "{}"
        );

        allLogbooks[student.matric] = weeklyLogbooks;

        localStorage.setItem(
            "siwesWeeklyLogbooks",
            JSON.stringify(allLogbooks)
        );

        alert("Weekly logbook saved successfully!");
    }

    if (sketchFile) {

        const reader = new FileReader();

        reader.onload = function(event) {
            saveRecord(event.target.result);
        };

        reader.readAsDataURL(sketchFile);

    } else {
        saveRecord("");
    }
}
// 7. GROUP ACTIVITIES BY WEEK

function getWeeklyGroups() {
    const groups = {};

    activities.forEach(function(item) {
        const weekStart = getWeekStart(item.date);

        if (!weekStart) return;

        if (!groups[weekStart]) {
            groups[weekStart] = [];
        }

        groups[weekStart].push(item);
    });

    return groups;
}

function getAllWeekStarts() {
    const today = formatDate(new Date());

    let lastDate = today;

    activities.forEach(function(item) {
        if (item.date > lastDate) {
            lastDate = item.date;
        }
    });

    const lastWeekStart = getWeekStart(lastDate);

    const weeks = [];

    if (!lastWeekStart) return weeks;

    let currentWeek = siwesStartDate;

    while (currentWeek <= lastWeekStart) {
        weeks.push(currentWeek);
        currentWeek = addDays(currentWeek, 7);
    }

    return weeks;
}

function displayWeeklyReports() {
    if (!weeklyReportList) return;

    weeklyReportList.innerHTML = "";

    const groups = getWeeklyGroups();
    const weekKeys = getAllWeekStarts();

    if (weekKeys.length === 0) {
        weeklyReportList.textContent =
            "No weekly activities recorded yet.";
        return;
    }

    weekKeys.forEach(function(weekKey) {
        const card = document.createElement("div");
        card.className = "activity-item";

        const heading = document.createElement("h3");
        heading.textContent =
            "Week " + getWeekNumber(weekKey);

        const period = document.createElement("p");
        period.textContent =
            weekKey + " to " + addDays(weekKey, 6);

        const weekActivities = groups[weekKey] || [];

        const total = document.createElement("p");
        total.textContent =
            "Activities recorded: " + weekActivities.length;

        const status = document.createElement("p");

        if (weekActivities.length === 0) {
            status.textContent = "No activities recorded yet.";
        } else {
            const alreadySaved = weeklyReports.some(function(report) {
                return report.weekStart === weekKey;
            });

            status.textContent = alreadySaved
                ? "Report saved automatically."
                : "Week in progress.";
        }

        card.appendChild(heading);
        card.appendChild(period);
        card.appendChild(total);
        card.appendChild(status);

        weeklyReportList.appendChild(card);
    });
}


function displaySavedReports() {
    if (!savedWeeklyReports) return;

    savedWeeklyReports.innerHTML = "";

    if (reportCounter) {
        reportCounter.textContent =
            "Saved Reports: " + weeklyReports.length;
    }

    if (weeklyReports.length === 0) {
        savedWeeklyReports.textContent =
            "No completed weekly reports saved yet.";
        return;
    }

    weeklyReports.forEach(function(report) {
        const card = document.createElement("div");
        card.className = "activity-item";

        const heading = document.createElement("h3");
        heading.textContent = "Week " + report.weekNumber;

        const period = document.createElement("p");
        period.textContent =
            report.weekStart + " to " + addDays(report.weekStart, 6);

        const total = document.createElement("p");
        total.textContent =
            "Total Activities: " + report.activities.length;

        card.appendChild(heading);
        card.appendChild(period);
        card.appendChild(total);

        report.activities.forEach(function(activity) {
            const activityTitle = document.createElement("h4");
            activityTitle.textContent = activity.activity;

            const description = document.createElement("p");
            description.textContent = activity.description;

            card.appendChild(activityTitle);
            card.appendChild(description);
        });

        savedWeeklyReports.appendChild(card);
    });
}

// FINAL REPORT PREVIEW
function getLoggedInStudent() {

    const matric = localStorage.getItem("loggedInStudent");

    const students = JSON.parse(
        localStorage.getItem("siwesStudents") || "[]"
    );

    return students.find(function(student) {
        return student.matric === matric;
    });
}


function displayFinalReport() {

    if (!finalReportContent) return;

    const student = getLoggedInStudent();

    if (!student) {
        alert("Please login first.");
        window.location.href = "login.html";
        return;
    }

    // STUDENT PHOTO
    const picture = document.getElementById("finalStudentPicture");

    if (picture) {
        picture.src = student.profilePicture ||
            "https://placehold.co/150x180?text=Student";
    }

    // STUDENT DETAILS
    document.getElementById("finalStudentName").textContent =
        student.fullname || "Not provided";

    document.getElementById("finalStudentMatric").textContent =
        student.matric || "Not provided";

    document.getElementById("finalStudentDepartment").textContent =
        student.department || "Not provided";

    document.getElementById("finalStudentProgramme").textContent =
        student.institution || "Not provided";

    document.getElementById("finalStudentLevel").textContent =
        student.level || "Not provided";

    document.getElementById("finalOrganization").textContent =
        student.organization || "Not provided";

    document.getElementById("finalTrainingPeriod").textContent =
        (student.startDate || "Not provided") +
        " to " +
        (student.endDate || "Not provided");

    // REPORT SUMMARY
    const summary = document.getElementById("finalReportSummary");

    summary.innerHTML = "";

    const attendanceHeading = document.createElement("h3");
    attendanceHeading.textContent = "ATTENDANCE SUMMARY";
    summary.appendChild(attendanceHeading);

    const attendanceText = document.createElement("p");
    attendanceText.textContent =
        "Total Attendance: " + attendanceRecords.length + " days";
    summary.appendChild(attendanceText);

    const activityHeading = document.createElement("h3");
    activityHeading.textContent = "TRAINING ACTIVITIES";
    summary.appendChild(activityHeading);

    const groups = getWeeklyGroups();
    const weekKeys = getAllWeekStarts();

    if (activities.length === 0) {

        const empty = document.createElement("p");
        empty.textContent = "No training activities recorded yet.";
        summary.appendChild(empty);

    } else {

        weekKeys.forEach(function(weekKey) {

            const heading = document.createElement("h4");
            heading.textContent =
                "Week " + getWeekNumber(weekKey);

            summary.appendChild(heading);

            const period = document.createElement("p");
            period.textContent =
                weekKey + " to " + addDays(weekKey, 6);

            summary.appendChild(period);

            (groups[weekKey] || []).forEach(function(activity) {

                const title = document.createElement("h4");
                title.textContent = activity.activity;

                const date = document.createElement("p");
                date.textContent = "Date: " + activity.date;

                const description = document.createElement("p");
                description.textContent = activity.description;

                summary.appendChild(title);
                summary.appendChild(date);
                summary.appendChild(description);
            });
        });
    }
}


if (generateFinalReport) {

    generateFinalReport.addEventListener("click", function() {

        displayFinalReport();

    });

}


function refreshReports() {

    if (typeof autoSaveCompletedWeeklyReports === "function") {
        autoSaveCompletedWeeklyReports();
    }

    displayWeeklyReports();
    displaySavedReports();
}


function createSIWESPDF(title) {
    if (!window.jspdf) {
        alert("PDF library not loaded. Please check your internet connection.");
        return null;
    }

    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF();

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(18);
    pdf.text("TMBTECH SIWES", 20, 20);

    pdf.setFontSize(14);
    pdf.text(title, 20, 32);

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(10);

    return pdf;
}


function addPDFText(pdf, text, y) {
    const pageHeight = pdf.internal.pageSize.height;
    const lines = pdf.splitTextToSize(String(text), 170);

    if (y + (lines.length * 6) > pageHeight - 20) {
        pdf.addPage();
        y = 20;
    }

    pdf.text(lines, 20, y);

    return y + (lines.length * 6) + 3;
}


const downloadWeeklyPDF =
    document.getElementById("downloadWeeklyPDF");

if (downloadWeeklyPDF) {
    downloadWeeklyPDF.addEventListener("click", function() {

        const pdf = createSIWESPDF("WEEKLY SIWES REPORTS");

        if (!pdf) return;

        const groups = getWeeklyGroups();
        const weekKeys = getAllWeekStarts();

        let y = 45;

        y = addPDFText(
            pdf,
            "SIWES Start Date: " + siwesStartDate,
            y
        );

        y += 5;

        if (weekKeys.length === 0) {
            addPDFText(pdf, "No weekly activities recorded yet.", y);
        } else {
            weekKeys.forEach(function(weekKey) {

                y = addPDFText(
                    pdf,
                    "WEEK " + getWeekNumber(weekKey),
                    y
                );

                y = addPDFText(
                    pdf,
                    "Period: " + weekKey + " to " + addDays(weekKey, 6),
                    y
                );

                const weekActivities = groups[weekKey] || [];

                if (weekActivities.length === 0) {
                    y = addPDFText(
                        pdf,
                        "No activities recorded this week.",
                        y
                    );
                } else {
                    weekActivities.forEach(function(activity) {

                        y = addPDFText(
                            pdf,
                            "Activity: " + activity.activity,
                            y
                        );

                        y = addPDFText(
                            pdf,
                            "Date: " + activity.date,
                            y
                        );
                        
                        y = addPDFText(
                            pdf,
                            "Description: " + activity.description,
                            y
                        );

                        y += 3;
                    });
                }

                y += 7;
            });
        }

        pdf.save("TMBTECH-Weekly-Reports.pdf");

    });
}

// TMBTECH WEEKLY REPORT - EXCEL EXPORT
const downloadWeeklyExcel =
    document.getElementById("downloadWeeklyExcel");

if (downloadWeeklyExcel) {

    downloadWeeklyExcel.addEventListener("click", async function() {

        alert("Excel button is connected!");

        const student = getLoggedInStudent();

        if (!student) {
            alert("Please login first.");
            return;
        }

       alert(
    "ExcelJS: " + typeof window.ExcelJS +
    "\nQRCode: " + typeof window.QRCode
);

        try {

            const workbook = new ExcelJS.Workbook();

            workbook.creator = "STUDENT";
            workbook.subject = "Weekly SIWES Report";

            const worksheet = workbook.addWorksheet("Weekly Reports");

            // STUDENT INFORMATION
            worksheet.mergeCells("A1:D1");
            worksheet.getCell("A1").value = "STUDENT - WEEKLY SIWES REPORT";
            worksheet.getCell("A1").font = {
                bold: true,
                size: 16,
                color: { argb: "FFFFFFFF" }
            };
            worksheet.getCell("A1").fill = {
                type: "pattern",
                pattern: "solid",
                fgColor: { argb: "FF14213D" }
            };

            worksheet.addRow([]);
            worksheet.addRow(["Full Name", student.fullname || ""]);
            worksheet.addRow(["Matric Number", student.matric || ""]);
            worksheet.addRow(["Institution", student.institution || ""]);
            worksheet.addRow(["Faculty", student.faculty || ""]);
            worksheet.addRow(["Department", student.department || ""]);
            worksheet.addRow(["Level", student.level || ""]);
            worksheet.addRow(["Organization", student.organization || ""]);
            worksheet.addRow(["SIWES Start Date", siwesStartDate]);

            // QR CODE INFORMATION
            const qrInformation = {
                name: student.fullname || "",
                matric: student.matric || "",
                institution: student.institution || "",
                faculty: student.faculty || "",
                department: student.department || "",
                level: student.level || "",
                organization: student.organization || ""
            };

           const qrContainer = document.createElement("div");

new QRCode(qrContainer, {
    text: JSON.stringify(qrInformation),
    width: 200,
    height: 200,
    correctLevel: QRCode.CorrectLevel.H
});

const qrCanvas = qrContainer.querySelector("canvas");

if (!qrCanvas) {
    throw new Error("QR code could not be generated.");
}

const qrData = qrCanvas.toDataURL("image/png");

            const qrImage = workbook.addImage({
                base64: qrData,
                extension: "png"
            });

            worksheet.addImage(qrImage, {
                tl: { col: 5, row: 1 },
                br: { col: 7, row: 7 }
            });

            // WEEKLY ACTIVITIES
            worksheet.addRow([]);
            worksheet.addRow([
                "WEEK",
                "REPORTING PERIOD",
                "DATE",
                "ACTIVITY",
                "DESCRIPTION"
            ]);

            const headerRow = worksheet.lastRow;

            headerRow.eachCell(function(cell) {
                cell.font = {
                    bold: true,
                    color: { argb: "FFFFFFFF" }
                };

                cell.fill = {
                    type: "pattern",
                    pattern: "solid",
                    fgColor: { argb: "FF14213D" }
                };
            });

            const groups = getWeeklyGroups();
            const weekKeys = getAllWeekStarts();

            if (weekKeys.length === 0) {

                worksheet.addRow([
                    "",
                    "",
                    "",
                    "No weekly activities recorded yet.",
                    ""
                ]);

            } else {

                weekKeys.forEach(function(weekKey) {

                    const weekActivities = groups[weekKey] || [];

                    if (weekActivities.length === 0) {

                        worksheet.addRow([
                            "WEEK " + getWeekNumber(weekKey),
                            weekKey + " to " + addDays(weekKey, 6),
                            "",
                            "No activities recorded this week.",
                            ""
                        ]);

                    } else {

                        weekActivities.forEach(function(activity) {

                            worksheet.addRow([
                                "WEEK " + getWeekNumber(weekKey),
                                weekKey + " to " + addDays(weekKey, 6),
                                activity.date || "",
                                activity.activity || "",
                                activity.description || ""
                            ]);

                        });
                    }
                });
            }

            // COLUMN WIDTHS
            worksheet.columns = [
                { width: 18 },
                { width: 25 },
                { width: 16 },
                { width: 30 },
                { width: 55 }
            ];

            // GENERAL FORMATTING
            worksheet.eachRow(function(row) {
                row.eachCell(function(cell) {
                    cell.alignment = {
                        vertical: "middle",
                        wrapText: true
                    };

                    cell.border = {
                        bottom: {
                            style: "thin",
                            color: { argb: "FFDDDDDD" }
                        }
                    };
                });
            });

            worksheet.views = [
                { state: "frozen", ySplit: 12 }
            ];

            // DOWNLOAD EXCEL FILE
            const buffer = await workbook.xlsx.writeBuffer();

            const blob = new Blob(
                [buffer],
                {
                    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                }
            );

            const url = URL.createObjectURL(blob);

            const link = document.createElement("a");
            link.href = url;
            link.download = "TMBTECH-Weekly-Reports.xlsx";

            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            URL.revokeObjectURL(url);

            alert("Weekly Excel report generated successfully!");

        } catch (error) {

            console.error("Excel generation error:", error);
            alert("Unable to generate Excel report. Please check the console.");

        }

    });
}
// FINAL SIWES REPORT PDF GENERATION
const downloadFinalPDF =
    document.getElementById("downloadFinalPDF");

if (downloadFinalPDF) {

    downloadFinalPDF.addEventListener("click", function () {

        const student = getLoggedInStudent();

        if (!student) {
            alert("Please login first.");
            return;
        }

        if (!window.jspdf) {
            alert("PDF library not loaded. Check your internet connection.");
            return;
        }

        const { jsPDF } = window.jspdf;

        const pdf = new jsPDF("p", "mm", "a4");

        const pageWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = pdf.internal.pageSize.getHeight();

        const left = 18;
        const right = pageWidth - 18;
        const contentWidth = right - left;

        let y = 18;

         // TEXT AND PAGE CONTROL
         function checkPage(height = 10) {

            if (y + height > pageHeight - 18) {
                pdf.addPage();
                y = 20;
            }
        }

        function writeText(text, options = {}) {

            const fontSize = options.fontSize || 10;
            const bold = options.bold || false;
            const spacing = options.spacing ?? 3;
            const indent = options.indent || 0;

            pdf.setFont(
                "helvetica",
                bold ? "bold" : "normal"
            );

            pdf.setFontSize(fontSize);

            const lines = pdf.splitTextToSize(
                String(text || ""),
                contentWidth - indent
            );

            const lineHeight = fontSize * 0.42 + 2;

            checkPage(lines.length * lineHeight);

            pdf.text(lines, left + indent, y);

            y += lines.length * lineHeight + spacing;
        }

        function writeHeading(text) {

            y += 3;

            checkPage(12);

            pdf.setFillColor(237, 243, 255);
            pdf.rect(left, y - 5, contentWidth, 9, "F");

            pdf.setFont("helvetica", "bold");
            pdf.setFontSize(11);
            pdf.setTextColor(20, 33, 61);

            pdf.text(text, left + 2, y + 1);

            y += 9;
        }

        function writeLine() {

            checkPage(8);

            pdf.setDrawColor(180, 180, 180);
            pdf.line(left, y, right, y);

            y += 8;
        }

         // LOAD LOGO BEFORE CREATING PDF
         function generatePDF(logoData) {

            // HEADER

            pdf.setTextColor(20, 33, 61);

            if (logoData) {
                try {
                    pdf.addImage(
                        logoData,
                        "PNG",
                        left,
                        y - 4,
                    15,
                        15
                    );
                } catch (error) {
                    console.log("Logo could not be added:", error);
                }
            }

            pdf.setFont("helvetica", "bold");
            pdf.setFontSize(21);

            pdf.text(
                "TMBTECH",
                pageWidth / 2,
                y + 4,
                { align: "center" }
            );

            pdf.setFontSize(10);

            pdf.text(
                "SIWES MANAGEMENT SYSTEM",
                pageWidth / 2,
                y + 11,
                { align: "center" }
            );

            pdf.setFontSize(12);

            pdf.text(
                "STUDENT FINAL INDUSTRIAL TRAINING REPORT",
                pageWidth / 2,
                y + 19,
                { align: "center" }
            );

            y += 30;

            writeLine();

            // STUDENT PHOTOGRAPH
            const photoX = right - 32;
            const photoY = y;
            const photoWidth = 30;
            const photoHeight = 36;

            if (
                student.profilePicture &&
                student.profilePicture.startsWith("data:image/")
            ) {

                try {

                    const imageFormat =
                        student.profilePicture.includes("image/png")
                            ? "PNG"
                            : "JPEG";

                    pdf.addImage(
                        student.profilePicture,
                        imageFormat,
                        photoX,
                        photoY,
                        photoWidth,
                        photoHeight
                    );

                } catch (error) {
                    console.log("Student photograph could not be added:", error);
                }
            }

            y += 3;

            // STUDENT INFORMATION
            writeHeading("STUDENT INFORMATION");

            const studentDetails = [
                ["Full Name", student.fullname],
                ["Matric Number", student.matric],
                ["Institution", student.institution],
                ["Faculty", student.faculty],
                ["Department", student.department],
                ["Academic Level", student.level],
                ["Email Address", student.email],
                ["SIWES Organization", student.organization],
                ["Industrial Supervisor", student.supervisor],
                ["Training Start Date", student.startDate],
                ["Training End Date", student.endDate]
            ];

            studentDetails.forEach(function (detail) {

                writeText(
                    detail[0] + ": " + (detail[1] || "Not provided"),
                    { fontSize: 9, spacing: 2 }
                );

            });

            // ATTENDANCE SUMMARY
            writeHeading("ATTENDANCE SUMMARY");

            writeText(
                "Total Attendance: " + attendanceRecords.length + " days"
            );

            // TRAINING ACTIVITIES
            writeHeading("SUMMARY OF TRAINING ACTIVITIES");

            const groups = getWeeklyGroups();
            const weekKeys = getAllWeekStarts();

            if (activities.length === 0) {

                writeText("No training activities recorded yet.");

            } else {

                weekKeys.forEach(function (weekKey) {

                    writeHeading(
                        "WEEK " + getWeekNumber(weekKey)
                    );

                    writeText(
                        "Period: " + weekKey + " to " +
                        addDays(weekKey, 6),
                        { fontSize: 9 }
                    );

                    const weekActivities = groups[weekKey] || [];

                    if (weekActivities.length === 0) {
                        writeText("No activities recorded for this week.");
                    }

                    weekActivities.forEach(function (activity) {

                        writeText(
                            "Activity: " + activity.activity,
                            { bold: true, fontSize: 9 }
                        );

                        writeText(
                            "Date: " + activity.date,
                            { fontSize: 9 }
                        );

                        writeText(
                            "Description: " + activity.description,
                            { fontSize: 9 }
                        );

                    });

                });

            }
     
            // APPROVAL AND SIGNATURES
            y += 8;

            checkPage(65);

            writeHeading("APPROVAL AND SIGNATURES");

            const columnGap = 12;
            const columnWidth = (contentWidth - columnGap) / 2;

            const leftColumn = left;
            const rightColumn = left + columnWidth + columnGap;

            const signatureTop = y + 12;

            pdf.setDrawColor(80, 80, 80);

                pdf.line(
                leftColumn,
                signatureTop,
                leftColumn + columnWidth,
                signatureTop
            );

            pdf.setFont("helvetica", "bold");
            pdf.setFontSize(9);
            pdf.setTextColor(20, 33, 61);

            pdf.text(
                "INDUSTRIAL SUPERVISOR",
                leftColumn,
                signatureTop + 7,
                { maxWidth: columnWidth }
            );

            pdf.setFont("helvetica", "normal");
            pdf.setFontSize(8);
            pdf.setTextColor(0, 0, 0);

            pdf.text("Signature: _______________", leftColumn, signatureTop + 24);
            pdf.text("Date: ___________________", leftColumn, signatureTop + 32);

            pdf.line(
                rightColumn,
                signatureTop,
                rightColumn + columnWidth,
                signatureTop
            );

            pdf.setFont("helvetica", "bold");
            pdf.setFontSize(8);

            pdf.text(
                "SIWES ORGANIZATION REPRESENTATIVE",
                rightColumn,
                signatureTop + 7,
                { maxWidth: columnWidth }
            );

            pdf.setFont("helvetica", "normal");
            pdf.setFontSize(8);

            pdf.text("Signature: _______________", rightColumn, signatureTop + 24);
            pdf.text("Date: ___________________", rightColumn, signatureTop + 32);

            y = signatureTop + 42;


            // REPORT FOOTER
            checkPage(12);

            writeLine();

            pdf.setFont("helvetica", "italic");
            pdf.setFontSize(8);
            pdf.setTextColor(100, 100, 100);

            pdf.text(
                "Generated through TMBTECH SIWES Management System",
                pageWidth / 2,
                y,
                { align: "center" }
            );


            // DOWNLOAD PDF
            const matric = String(
                student.matric || "Student"
            ).replace(/[^a-zA-Z0-9_-]/g, "_");

            pdf.save(
                "TMBTECH-Final-SIWES-Report-" + matric + ".pdf"
            );

        }
        // LOAD LOGO IMAGE
        const logo = new Image();

        logo.onload = function () {

            generatePDF(logo);

        };

        logo.onerror = function () {

            console.log("Logo not found. Generating PDF without logo.");

            generatePDF(null);

        };

        logo.src = "logo.png";

    });

}


const registrationForm = document.getElementById("registration");

if (registrationForm) {

    registrationForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const student = {
            fullname: document.getElementById("fullname").value.trim(),
            matric: document.getElementById("matric").value.trim(),
            institution: document.getElementById("institution").value,
            faculty: document.getElementById("faculty").value.trim(),
            department: document.getElementById("department").value.trim(),
            level: document.getElementById("level").value,
            email: document.getElementById("email").value.trim(),
            organization: document.getElementById("organization").value.trim(),
            supervisor: document.getElementById("supervisor").value.trim(),
            startDate: document.getElementById("startDate").value,
            endDate: document.getElementById("endDate").value,
            password: document.getElementById("password").value
        };

        if (student.endDate < student.startDate) {
            alert("End date cannot be before start date.");
            return;
        }

        let students = JSON.parse(
            localStorage.getItem("siwesStudents") || "[]"
        );

        const existingStudent = students.some(function(item) {
            return item.matric.toLowerCase() === student.matric.toLowerCase()
                || item.email.toLowerCase() === student.email.toLowerCase();
        });

        if (existingStudent) {
            alert("This matric number or email is already registered.");
            return;
        }

        students.push(student);

        localStorage.setItem(
            "siwesStudents",
            JSON.stringify(students)
        );

        alert("Registration successful! You can now log in.");

        registrationForm.reset();

        window.location.href = "login.html";

    });

}

// 19. STUDENT LOGIN
const loginForm = document.getElementById("loginForm");

if (loginForm) {

    loginForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const matric = document.getElementById("matric").value.trim();
        const password = document.getElementById("password").value;

        const students = JSON.parse(
            localStorage.getItem("siwesStudents") || "[]"
        );

        const student = students.find(function(item) {
            return item.matric.toLowerCase() === matric.toLowerCase()
                && item.password === password;
        });

        if (!student) {
            alert("Invalid matric number or password.");
            return;
        }

        localStorage.setItem("loggedInStudent", student.matric);

        alert("Login successful! Welcome " + student.fullname);

        window.location.href = "student-welcome.html";

    });

}

// SHOW AND HIDE PASSWORD
const passwordInput = document.getElementById("password");
const showPasswordCheckbox = document.getElementById("showPassword");

if (passwordInput && showPasswordCheckbox) {

    showPasswordCheckbox.addEventListener("change", function () {

        passwordInput.type = this.checked ? "text" : "password";

    });

}



// STUDENT PROFILE AND PROFILE PICTURE
const studentInformation =
    document.getElementById("studentInformation");

if (studentInformation) {

    const matric = localStorage.getItem("loggedInStudent");

    let students = JSON.parse(
        localStorage.getItem("siwesStudents") || "[]"
    );

    const studentIndex = students.findIndex(function(item) {
        return item.matric === matric;
    });

    if (studentIndex === -1) {

        alert("Please login first.");
        window.location.href = "login.html";

    } else {

        const student = students[studentIndex];

        // DISPLAY STUDENT INFORMATION
        document.getElementById("fullname").textContent = student.fullname;
        document.getElementById("matric").textContent = student.matric;
        document.getElementById("institution").textContent = student.institution;
        document.getElementById("faculty").textContent = student.faculty;
        document.getElementById("department").textContent = student.department;
        document.getElementById("level").textContent = student.level;
        document.getElementById("email").textContent = student.email;
        document.getElementById("organization").textContent = student.organization;
        document.getElementById("supervisor").textContent = student.supervisor;
        document.getElementById("startDate").textContent = student.startDate;
        document.getElementById("endDate").textContent = student.endDate;

        
        const profilePicture = document.getElementById("profilePicture");
        const pictureInput = document.getElementById("profilePictureInput");
        const uploadButton = document.getElementById("uploadPictureButton");
        const requestButton = document.getElementById("requestPictureChange");
        const pictureStatus = document.getElementById("pictureStatus");

        if (profilePicture && pictureInput && uploadButton &&
            requestButton && pictureStatus) {

            function updatePictureControls() {

                profilePicture.src = student.profilePicture ||
                    "https://placehold.co/150x150?text=Student";

                const hasPicture = Boolean(student.profilePicture);
                const status = student.pictureChangeStatus || "locked";

                pictureInput.disabled = hasPicture && status !== "approved";
                uploadButton.disabled = hasPicture && status !== "approved";

                requestButton.style.display =
                    hasPicture && status === "locked" ? "inline-block" : "none";

                if (!hasPicture) {
                    pictureStatus.textContent = "Upload your profile picture.";
                } else if (status === "pending") {
                    pictureStatus.textContent =
                        "Your picture change request is awaiting administrator approval.";
                } else if (status === "approved") {
                    pictureStatus.textContent =
                        "Your request was approved. You can upload a new picture.";
                } else {
                    pictureStatus.textContent =
                        "Your profile picture is locked.";
                }
            }

            // UPLOAD PROFILE PICTURE
            uploadButton.addEventListener("click", function() {

                const file = pictureInput.files[0];

                if (!file) {
                    alert("Please select a picture first.");
                    return;
                }

                if (!file.type.startsWith("image/")) {
                    alert("Please select a valid image.");
                    return;
                }

                if (file.size > 2 * 1024 * 1024) {
                    alert("Please select an image smaller than 2MB.");
                    return;
                }

                const reader = new FileReader();

                reader.onload = function(event) {

                    const image = new Image();

                    image.onload = function() {

                        const canvas = document.createElement("canvas");
                        const maxSize = 400;

                        let width = image.width;
                        let height = image.height;

                        if (width > height && width > maxSize) {
                            height = height * maxSize / width;
                            width = maxSize;
                        } else if (height > maxSize) {
                            width = width * maxSize / height;
                            height = maxSize;
                        }

                        canvas.width = width;
                        canvas.height = height;

                        const context = canvas.getContext("2d");
                        context.drawImage(image, 0, 0, width, height);

                        const pictureData =
                            canvas.toDataURL("image/jpeg", 0.7);

                        student.profilePicture = pictureData;
                        student.pictureChangeStatus = "locked";

                        students[studentIndex] = student;

                        try {
                            localStorage.setItem(
                                "siwesStudents",
                                JSON.stringify(students)
                            );

                            pictureInput.value = "";
                            updatePictureControls();

                            alert("Profile picture saved successfully!");

                        } catch (error) {
                            alert("Unable to save picture. Please try a smaller image.");
                        }
                    };

                    image.onerror = function() {
                        alert("Unable to read this picture.");
                    };

                    image.src = event.target.result;
                };

                reader.readAsDataURL(file);
            });

            // REQUEST PERMISSION TO CHANGE PICTURE
            requestButton.addEventListener("click", function() {

                if (!student.profilePicture) return;

                if (student.pictureChangeStatus !== "locked") return;

                const confirmRequest = confirm(
                    "Do you want to request permission to change your profile picture?"
                );

                if (confirmRequest) {

                    student.pictureChangeStatus = "pending";
                    students[studentIndex] = student;

                    localStorage.setItem(
                        "siwesStudents",
                        JSON.stringify(students)
                    );

                    updatePictureControls();

                    alert("Your request has been submitted.");
                }
            });

            updatePictureControls();
        }
    }
}

// 21. LOGOUT
const logoutButton = document.getElementById("logoutButton");

if (logoutButton) {

    logoutButton.addEventListener("click", function() {

        const confirmLogout = confirm("Are you sure you want to logout?");

        if (confirmLogout) {
            localStorage.removeItem("loggedInStudent");
            window.location.href = "login.html";
        }

    });

}

// 22. STUDENT DASHBOARD
const dashboardStudentName =
    document.getElementById("StudentName");


if (dashboardStudentName || document.getElementById("accountStudentName")) {

    const matric = localStorage.getItem("loggedInStudent");

    const students = JSON.parse(
        localStorage.getItem("siwesStudents") || "[]"
    );

    const student = students.find(function(item) {
        return item.matric === matric;
    });

    if (!student) {

        window.location.href = "login.html";

    } else {

        // PROFILE NAME AND INITIALS
const accountName = document.getElementById("accountStudentName");
const accountInitials = document.getElementById("accountInitials");

if (accountName) {
    accountName.textContent = student.fullname;
}

if (accountInitials) {
    const names = student.fullname.trim().split(/\s+/);

    const initials = names.length > 1
        ? names[0][0] + names[names.length - 1][0]
        : names[0].substring(0, 2);

    accountInitials.textContent = initials.toUpperCase();
}

        // TOP BAR WELCOME NAME
        if (dashboardStudentName) {
    dashboardStudentName.textContent = student.fullname;
}

        // PROFILE CARD NAME
        const profileName =
            document.getElementById("dashboardStudentName");

        if (profileName) {
            profileName.textContent = student.fullname;
        }

        // MATRIC NUMBER
        const profileMatric =
            document.getElementById("dashboardMatric");

        if (profileMatric) {
            profileMatric.textContent = student.matric;
        }

        // DEPARTMENT AND LEVEL
        const programme =
            document.getElementById("dashboardProgramme");

        if (programme) {
            programme.textContent =
                (student.department || "Department") +
                " · " +
                (student.level || "Level");
        }

        // STUDENT PROFILE PICTURE
        const dashboardPicture =
            document.getElementById("dashboardProfilePicture");

        if (dashboardPicture) {

            dashboardPicture.src =
                student.profilePicture ||
                "https://placehold.co/150x150?text=Student";

            dashboardPicture.alt =
                student.fullname + " Profile Picture";
        }

    }
}

// DASHBOARD SIDEBAR OPEN AND CLOSE
const menuToggle = document.getElementById("menuToggle");
const closeSidebar = document.getElementById("closeSidebar");
const sidebar = document.getElementById("sidebar");
const dashboardContent = document.querySelector(".dashboard-content");

if (window.innerWidth <= 650 && sidebar) {
    sidebar.classList.add("closed");

    if (dashboardContent) {
        dashboardContent.classList.add("sidebar-closed");
    }
}

if (menuToggle && sidebar) {
    menuToggle.addEventListener("click", function() {
        sidebar.classList.remove("closed");

        if (dashboardContent) {
            dashboardContent.classList.remove("sidebar-closed");
        }
    });
}

if (closeSidebar && sidebar) {
    closeSidebar.addEventListener("click", function() {
        sidebar.classList.add("closed");

        if (dashboardContent) {
            dashboardContent.classList.add("sidebar-closed");
        }
    });
}

// STUDENT WELCOME PAGE INFORMATION
const welcomeStudentName =
    document.getElementById("welcomeStudentName");

if (welcomeStudentName) {

    const matric = localStorage.getItem("loggedInStudent");

    const students = JSON.parse(
        localStorage.getItem("siwesStudents") || "[]"
    );

    const student = students.find(function(item) {
        return item.matric === matric;
    });

    if (!student) {

        window.location.href = "login.html";

    } else {

        // STUDENT FULL NAME
        welcomeStudentName.textContent = student.fullname;

        // STUDENT MATRIC NUMBER
        document.getElementById("welcomeMatric").textContent =
            student.matric;

        // STUDENT PROGRAMME AND LEVEL
        document.getElementById("welcomeProgramme").textContent =
            (student.programme || student.department || "Programme") +
            " · " +
            (student.level || "Level");

        // STUDENT PROFILE PICTURE
        const welcomePicture =
            document.getElementById("welcomeProfilePicture");

        if (welcomePicture) {
            welcomePicture.src =
                student.profilePicture ||
                "https://placehold.co/150x150?text=Student";

            welcomePicture.alt =
                student.fullname + " Profile Picture";
        }
    }
}

// Profile Dropdown
const accountToggle = document.getElementById("accountToggle");
const accountDropdown = document.getElementById("accountDropdown");

if (accountToggle && accountDropdown) {

    accountToggle.addEventListener("click", function () {
        accountDropdown.classList.toggle("show");
    });

    document.addEventListener("click", function (event) {
        if (!event.target.closest(".account-menu")) {
            accountDropdown.classList.remove("show");
        }
    });

}
displayActivities();