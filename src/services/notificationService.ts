import nodemailer from "nodemailer";
import twilio from "twilio";

// Lazy instances
let transporter: any = null;
let twilioClient: any = null;

// ✅ EMAIL TRANSPORTER
export const getEmailTransporter = () => {
  if (!transporter) {
    const user = process.env.GMAIL_USER;
    const pass = process.env.GMAIL_PASS; // 🔥 FIXED NAME

    if (user && pass) {
      transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: user,
          pass: pass,
        },
      });
    } else {
      console.warn("❌ Gmail credentials missing in .env");
    }
  }
  return transporter;
};

// ✅ TWILIO CLIENT
export const getTwilioClient = () => {
  if (!twilioClient) {
    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;

    if (accountSid && authToken) {
      twilioClient = twilio(accountSid, authToken);
    } else {
      console.warn("❌ Twilio credentials missing in .env");
    }
  }
  return twilioClient;
};

// ✅ SEND EMAIL OTP
export async function sendEmailOTP(email: string, otp: string) {
  try {
    const transporter = getEmailTransporter();

    if (!transporter) {
      console.warn(`⚠️ Using simulated OTP for ${email}: ${otp}`);
      return false;
    }

    await transporter.sendMail({
      from: `"SecureVote" <${process.env.GMAIL_USER}>`,
      to: email,
      subject: "Your Secure Voting OTP",
      text: `Your OTP is ${otp}`,
      html: `
        <div style="font-family:sans-serif;padding:20px;border:1px solid #ddd;border-radius:10px;">
          <h2 style="color:#4f46e5;">SecureVote OTP</h2>
          <p>Your verification code:</p>
          <h1 style="letter-spacing:5px;">${otp}</h1>
          <p style="font-size:12px;color:gray;">Valid for 5 minutes</p>
        </div>
      `,
    });

    console.log(`✅ Email OTP sent to ${email}`);
    return true;
  } catch (error: any) {
    console.error("❌ Email Error:", error.message);

    if (error.code === "EAUTH") {
      console.error("👉 Fix: Use Gmail App Password (not normal password)");
    }

    return false;
  }
}

// ✅ SEND SMS OTP
export async function sendSMSOTP(phone: string, otp: string) {
  try {
    const client = getTwilioClient();
    const from = process.env.TWILIO_PHONE_NUMBER;

    if (!client || !from) {
      console.warn(`⚠️ SMS not configured. OTP: ${otp}`);
      return false;
    }

    await client.messages.create({
      body: `Your SecureVote OTP is ${otp}`,
      from: from,
      to: phone,
    });

    console.log(`✅ SMS sent to ${phone}`);
    return true;
  } catch (error: any) {
    console.error("❌ SMS Error:", error.message);
    return false;
  }
}