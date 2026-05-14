<?php

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

require_once __DIR__ . '/PHPMailer/Exception.php';
require_once __DIR__ . '/PHPMailer/PHPMailer.php';
require_once __DIR__ . '/PHPMailer/SMTP.php';

/**
 * Helper function to send brand-aligned HTML emails using Brevo SMTP via PHPMailer
 */
function sendBrandEmail(string $toEmail, string $toName, string $subject, string $htmlBody): bool {

    $template = "
    <html>
    <head>
        <style>
            body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; background-color: #fafaf9; margin: 0; padding: 0; }
            .container { max-width: 600px; margin: 40px auto; background-color: #ffffff; border-radius: 24px; overflow: hidden; box-shadow: 0 10px 25px rgba(0,0,0,0.05); border: 1px solid #e7e5e4; }
            .header { background: linear-gradient(135deg, #ec4899, #f59e0b); padding: 40px 20px; text-align: center; }
            .header h1 { color: #ffffff; margin: 0; font-size: 28px; font-weight: 900; letter-spacing: -0.5px; }
            .content { padding: 40px 30px; color: #44403c; line-height: 1.6; font-size: 16px; }
            .footer { background-color: #f5f5f4; padding: 20px; text-align: center; color: #78716c; font-size: 12px; }
            .button { display: inline-block; padding: 14px 28px; background-color: #d97706; color: #ffffff; text-decoration: none; border-radius: 999px; font-weight: bold; margin-top: 20px; }
            .table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            .table th, .table td { padding: 12px; text-align: left; border-bottom: 1px solid #e7e5e4; }
            .table th { color: #78716c; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; }
        </style>
    </head>
    <body>
        <div class='container'>
            <div class='header'>
                <h1>Every Girl's Dream</h1>
            </div>
            <div class='content'>
                <p>Hi " . htmlspecialchars($toName) . ",</p>
                $htmlBody
            </div>
            <div class='footer'>
                <p>&copy; " . date('Y') . " Every Girl's Dream. All rights reserved.</p>
                <p>This is an automated message. Please do not reply directly to this email.</p>
            </div>
        </div>
    </body>
    </html>
    ";

    $mail = new PHPMailer(true);
    try {
        // Server settings
        $mail->isSMTP();
        $mail->Host       = 'smtp-relay.brevo.com'; // Brevo SMTP server
        $mail->SMTPAuth   = true;
        $mail->Username   = 'a9fba5001@smtp-brevo.com'; // Your Brevo Login
        $mail->Password   = 'YOUR_BREVO_SMTP_KEY'; // Brevo SMTP Key
        $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
        $mail->Port       = 587;

        // Recipients
        $mail->setFrom('hello@everygirlsdream.store', 'Every Girls Dream');
        $mail->addAddress($toEmail, $toName);

        // Content
        $mail->isHTML(true);
        $mail->Subject = $subject;
        $mail->Body    = $template;
        $mail->AltBody = strip_tags($template);

        $mail->send();
        return true;
    } catch (Exception $e) {
        error_log("Message could not be sent. Mailer Error: {$mail->ErrorInfo}");
        return false;
    }
}
