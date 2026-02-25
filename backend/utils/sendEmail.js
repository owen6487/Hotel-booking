const dotenv = require("dotenv");
dotenv.config();
const nodemailer = require("nodemailer");

 const transporter = nodemailer.createTransport({
    service:"gmail",
    auth:{
        user:process.env.EMAIL_USER,
        pass:process.env.EMAIL_PASSWORD
    }
 });
const sendEmail = async(to,subject,text)=>{
 const mailoption ={
    from:process.env.EMAIL_USER,
    to:to,
    subject:subject,
    text:text
 };
    try {
        await transporter.sendMail(mailoption);
        console.log(`Email sent successfully to ${to}`);
    } catch (error) {
        console.error("Email sending failed:", error);
    }
 };

 module.exports=sendEmail;
