require("dotenv").config();

const { sendTestEmail } = require("./services/emailService");

const test = async () => {
  const recipient = process.env.TEST_EMAIL;

  if (!recipient) {
    console.error("TEST_EMAIL is missing in .env");
    process.exitCode = 1;
    return;
  }

  const success = await sendTestEmail(recipient);

  if (success) {
    console.log("FRUITZ Test Email Sent Successfully!");
  } else {
    process.exitCode = 1;
  }
};

test();