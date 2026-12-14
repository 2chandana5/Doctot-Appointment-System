
const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 8000;

// Middleware to read JSON data from requests
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// Path of the appointments file
const appointmentsFile = path.join(__dirname, "appointments.json");

// Create appointments.json if it does not exist
if (!fs.existsSync(appointmentsFile)) {
    fs.writeFileSync(appointmentsFile, JSON.stringify([], null, 2));
}

// Read appointments from JSON file
function getAppointments() {
    return JSON.parse(fs.readFileSync(appointmentsFile, "utf8"));
}

// Save appointments to JSON file
function saveAppointments(appointments) {
    fs.writeFileSync(
        appointmentsFile,
        JSON.stringify(appointments, null, 2)
    );
}

// Home route
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

// POST API - Book an appointment
app.post("/api/appointments", (req, res) => {

    const {
        patientName,
        phone,
        doctorName,
        appointmentDate,
        appointmentTime
    } = req.body;

    // 1. Validate required fields
    if (
        !patientName ||
        !phone ||
        !doctorName ||
        !appointmentDate ||
        !appointmentTime
    ) {
        return res.status(400).json({
            message: "All fields are required"
        });
    }

    // 2. Validate patient name
    if (typeof patientName !== "string" || patientName.trim() === "") {
        return res.status(400).json({
            message: "Invalid patient name"
        });
    }

    // 3. Validate phone number
    if (typeof phone !== "string" || !/^[0-9]{10}$/.test(phone)) {
        return res.status(400).json({
            message: "Invalid phone number. Enter a valid 10-digit number."
        });
    }

    // 4. Read existing appointments
    const appointments = getAppointments();

    // 5. Check whether the doctor's time slot is already booked
    const slotAlreadyBooked = appointments.some(appointment =>
        appointment.doctorName === doctorName &&
        appointment.appointmentDate === appointmentDate &&
        appointment.appointmentTime === appointmentTime
    );

    if (slotAlreadyBooked) {
        return res.status(409).json({
            message: "This doctor's time slot is already booked. Please choose another slot."
        });
    }

    // 6. Generate a unique appointment ID
    const nextAppointmentId = appointments.reduce((max, appointment) => {
        const number = Number(appointment.appointmentId.replace("APT", ""));
        return Math.max(max, number);
    }, 1000) + 1;

    const appointmentId = "APT" + nextAppointmentId;

    // 7. Create a new appointment
    const newAppointment = {
        appointmentId,
        patientName: patientName.trim(),
        phone,
        doctorName,
        appointmentDate,
        appointmentTime
    };

    // 8. Save appointment permanently
    appointments.push(newAppointment);
    saveAppointments(appointments);

    // 9. Send successful response
    return res.status(201).json({
        message: "Appointment booked successfully!",
        appointment: newAppointment
    });
});

// GET API - View all appointments
app.get("/api/appointments", (req, res) => {
    const appointments = getAppointments();

    res.status(200).json({
        message: "Appointments retrieved successfully",
        appointments
    });
});

// GET API - View appointment by ID
app.get("/api/appointments/:appointmentId", (req, res) => {
    const appointments = getAppointments();

    const appointment = appointments.find(
        item => item.appointmentId === req.params.appointmentId
    );

    if (!appointment) {
        return res.status(404).json({
            message: "Appointment not found"
        });
    }

    res.status(200).json({
        appointment
    });
});

// Start the server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
