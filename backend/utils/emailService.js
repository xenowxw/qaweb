import nodemailer from 'nodemailer';

// Create reusable transporter
const createTransporter = () => {
  // For Gmail, you need to use App Password (not regular password)
  // Enable 2FA on your Google account, then generate App Password
  // Set EMAIL_USER and EMAIL_PASSWORD in .env file
  const emailUser = process.env.EMAIL_USER;
  const emailPassword = process.env.EMAIL_PASSWORD;
  
  if (!emailUser || !emailPassword) {
    console.error('❌ EMAIL_USER and EMAIL_PASSWORD must be set in .env file');
    return null;
  }
  
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: emailUser,
      pass: emailPassword
    }
  });
};

export const sendVerificationCode = async (email, code) => {
  try {
    const transporter = createTransporter();
    
    if (!transporter) {
      return { success: false, error: 'Email servisi yapılandırılmamış. EMAIL_USER ve EMAIL_PASSWORD .env dosyasında ayarlanmalı.' };
    }
    
    const emailUser = process.env.EMAIL_USER;
    
    const mailOptions = {
      from: emailUser,
      to: email,
      subject: 'Log Silme Doğrulama Kodu',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h2 style="color: #9333ea;">Log Silme Doğrulama Kodu</h2>
          <p style="color: #374151;">Logları silmek için aşağıdaki doğrulama kodunu kullanın:</p>
          <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; text-align: center; margin: 20px 0;">
            <h1 style="color: #9333ea; font-size: 32px; letter-spacing: 8px; margin: 0;">${code}</h1>
          </div>
          <p style="color: #6b7280; font-size: 14px;">Bu kod 10 dakika geçerlidir.</p>
          <p style="color: #6b7280; font-size: 14px;">Eğer bu işlemi siz yapmadıysanız, bu e-postayı görmezden gelebilirsiniz.</p>
        </div>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Verification code email sent to', email, 'Message ID:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Error sending email:', error);
    return { success: false, error: error.message };
  }
};

