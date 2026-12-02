const sendEmail = async ({ to, subject, html }) => {
    console.log(`📧 Attempting to send email to: ${to} | Subject: "${subject}"`);

    if (!process.env.BREVO_API_KEY || !process.env.BREVO_SENDER_EMAIL) {
        console.warn('⚠️ Email Skipped: BREVO_API_KEY or BREVO_SENDER_EMAIL is missing in server/.env');
        return;
    }

    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
            'accept': 'application/json',
            'api-key': process.env.BREVO_API_KEY.trim(),
            'content-type': 'application/json',
        },
        body: JSON.stringify({
            sender: {
                name: 'ATP Prayanam',
                email: process.env.BREVO_SENDER_EMAIL.trim(),
            },
            to: [{ email: to.trim() }],
            subject,
            htmlContent: html,
        }),
    });

    const responseText = await response.text();

    if (!response.ok) {
        console.error(`❌ Brevo API Failed (${response.status}):`, responseText);
        throw new Error(`Brevo API error (${response.status}): ${responseText}`);
    }

    console.log(`✅ Brevo Email Sent to ${to}:`, responseText);
};

module.exports = sendEmail;