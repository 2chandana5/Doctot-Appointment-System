
const appointmentForm = document.getElementById("appointmentForm");
const result = document.getElementById("result");

appointmentForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const appointmentData = {
        patientName: document.getElementById("patientName").value.trim(),
        phone: document.getElementById("phone").value.trim(),
        doctorName: document.getElementById("doctorName").value,
        appointmentDate: document.getElementById("appointmentDate").value,
        appointmentTime: document.getElementById("appointmentTime").value
    };

    try {
        const response = await fetch("/api/appointments", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(appointmentData)
        });

        const data = await response.json();

        if (!response.ok) {
            result.innerHTML = `
                <div class="error">${data.message}</div>
            `;
            return;
        }

        result.innerHTML = `
            <div class="success">
                <h3>Appointment Booked Successfully!</h3>
                <p><strong>Appointment ID:</strong> ${data.appointment.appointmentId}</p>
                <p><strong>Patient:</strong> ${data.appointment.patientName}</p>
                <p><strong>Doctor:</strong> ${data.appointment.doctorName}</p>
                <p><strong>Date:</strong> ${data.appointment.appointmentDate}</p>
                <p><strong>Time:</strong> ${data.appointment.appointmentTime}</p>
            </div>
        `;

        appointmentForm.reset();

    } catch (error) {
        result.innerHTML = `
            <div class="error">Unable to connect to the server.</div>
        `;
    }
});
