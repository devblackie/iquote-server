// import nodemailer from 'nodemailer';
// import dotenv from 'dotenv';

// dotenv.config();

// const transporter = nodemailer.createTransport({
//   host: process.env.EMAIL_HOST,
//   port: Number(process.env.EMAIL_PORT),
//   secure: process.env.EMAIL_SECURE === 'true', // false for 587 (STARTTLS)
//   auth: {
//     user: process.env.EMAIL_USER,
//     pass: process.env.EMAIL_PASS,
//   },
// });

// // Verify transporter configuration on startup
// transporter.verify((error, success) => {
//   if (error) {
//     console.error('Nodemailer configuration error:', error);
//   } else {
//     console.log('Nodemailer configured successfully');
//   }
// });

// export const sendInsurerInfo = async (
//   to: string,
//   coverType: string,
//   insurers: { name: string }[],
//   coverLimit?: string
// ): Promise<void> => {
//   try {
//     const insurerList = insurers.map((i) => i.name).join(', ');
//     const mailOptions = {
//       from: `"Iquote" <${process.env.EMAIL_USER}>`,
//       to,
//       subject: `Iquote: Information for ${coverType}`,
//       text: `You requested information for ${coverType}${
//         coverLimit ? ` with limit ${coverLimit}` : ''
//       }. Available insurers: ${insurerList}.`,
//       html: `
//         <h2 style="color: #0891b2;">Iquote: ${coverType} Information</h2>
//         <p>You requested information for ${coverType}${
//           coverLimit ? ` with limit ${coverLimit}` : ''
//         }.</p>
//         <p><strong>Available Insurers:</strong> ${insurerList}</p>
//         <p>Contact us at <a href="mailto:support@iquote.com">support@iquote.com</a> for more details!</p>
//       `,
//     };

//     const info = await transporter.sendMail(mailOptions);
//     console.log(`Email sent to ${to}: ${info.messageId}`);
//   } catch (error: any) {
//     console.error(`Failed to send email to ${to}:`, error);
//     throw new Error(`Email sending failed: ${error.message}`);
//   }
// };

import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: Number(process.env.EMAIL_PORT),
  secure: process.env.EMAIL_SECURE === 'true',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

transporter.verify((error, success) => {
  if (error) {
    console.error('Nodemailer configuration error:', error);
  } else {
    console.log('Nodemailer configured successfully');
  }
});

export const sendInsurerInfo = async (
  to: string,
  coverType: string,
  insurers: { name: string }[],
  coverLimit?: string
): Promise<void> => {
  try {
    const insurerList = insurers.map((i) => i.name).join(', ');
    const mailOptions = {
      from: `"Iquote" <${process.env.EMAIL_USER}>`,
      to,
      subject: `Iquote: Information for ${coverType}`,
      text: `You requested information for ${coverType}${coverLimit ? ` with limit ${coverLimit}` : ''}. Available insurers: ${insurerList}.`,
      html: `
        <h2 style="color: #0891b2;">Iquote: ${coverType} Information</h2>
        <p>You requested information for ${coverType}${coverLimit ? ` with limit ${coverLimit}` : ''}.</p>
        <p><strong>Available Insurers:</strong> ${insurerList}</p>
        <p>Contact us at <a href="mailto:support@iquote.com">support@iquote.com</a> for more details!</p>
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`Email sent to ${to}: ${info.messageId}`);
  } catch (error: any) {
    console.error(`Failed to send email to ${to}:`, error);
    throw new Error(`Email sending failed: ${error.message}`);
  }
};