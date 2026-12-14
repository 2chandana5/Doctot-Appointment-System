
const appointmentsTable = document.getElementById("appointmentsTable");
const appointmentCount = document.getElementById("appointmentCount");

async function loadAppointments() {
    try {
        const response = await fetch("/api/appointments");

        if (!response.ok) {
            throw new Error("Failed to retrieve appointments");
        }

        const data = await response.json();

        console.log("API Response:", data);

        const appointments = data.appointments;

        appointmentCount.innerHTML =
            `<h3>Total Appointments: ${appointments.length}</h3>`;

        if (appointments.length === 0) {
            appointmentsTable.innerHTML = `
                <tr>
                    <td colspan="6">No appointments found.</td>
                </tr>
            `;
            return;
        }

        appointmentsTable.innerHTML = appointments.map(appointment => `
            <tr>
                <td>${appointment.appointmentId}</td>
                <td>${appointment.patientName}</td>
                <td>${appointment.phone}</td>
                <td>${appointment.doctorName}</td>
                <td>${appointment.appointmentDate}</td>
                <td>${appointment.appointmentTime}</td>
            </tr>
        `).join("");

    } catch (error) {
        console.error("Dashboard Error:", error);

        appointmentsTable.innerHTML = `
            <tr>
                <td colspan="6">Error: ${error.message}</td>
            </tr>
        `;
    }
}

loadAppointments();
