<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Thank You - Berilio</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            line-height: 1.6;
            color: #333;
            background-color: #f5f5f5;
            padding: 20px;
        }
        .container {
            max-width: 600px;
            margin: 0 auto;
            background: #ffffff;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        }
        .header {
            background: linear-gradient(135deg, #017F7A 0%, #016360 100%);
            color: white;
            padding: 40px 20px;
            text-align: center;
        }
        .header h1 {
            font-size: 28px;
            font-weight: 600;
            margin: 0 0 10px 0;
        }
        .header p {
            font-size: 16px;
            opacity: 0.95;
            margin: 0;
        }
        .content {
            padding: 40px 30px;
            background: #ffffff;
        }
        .greeting {
            font-size: 18px;
            font-weight: 600;
            color: #017F7A;
            margin-bottom: 20px;
        }
        .message {
            font-size: 16px;
            line-height: 1.8;
            color: #555;
            margin-bottom: 20px;
        }
        .highlight-box {
            background: #f0f9f9;
            border-left: 4px solid #017F7A;
            padding: 20px;
            margin: 25px 0;
            border-radius: 4px;
        }
        .highlight-box p {
            margin: 0;
            font-size: 15px;
            color: #333;
        }
        .highlight-box strong {
            color: #017F7A;
        }
        .info-grid {
            display: table;
            width: 100%;
            margin: 25px 0;
        }
        .info-row {
            display: table-row;
        }
        .info-label {
            display: table-cell;
            padding: 8px 15px 8px 0;
            font-weight: 600;
            color: #017F7A;
            font-size: 14px;
            white-space: nowrap;
        }
        .info-value {
            display: table-cell;
            padding: 8px 0;
            color: #555;
            font-size: 14px;
        }
        .contact-info {
            background: #fafafa;
            padding: 20px;
            border-radius: 6px;
            margin: 25px 0;
            text-align: center;
        }
        .contact-info p {
            margin: 8px 0;
            font-size: 15px;
            color: #666;
        }
        .contact-info a {
            color: #017F7A;
            text-decoration: none;
            font-weight: 600;
        }
        .contact-info a:hover {
            text-decoration: underline;
        }
        .signature {
            margin-top: 35px;
            padding-top: 25px;
            border-top: 1px solid #e5e5e5;
        }
        .signature p {
            margin: 5px 0;
            font-size: 15px;
        }
        .signature strong {
            color: #017F7A;
        }
        .footer {
            background: #050505;
            color: #ffffff;
            padding: 30px 20px;
            text-align: center;
            font-size: 14px;
        }
        .footer p {
            margin: 8px 0;
            opacity: 0.8;
        }
        .footer a {
            color: #017F7A;
            text-decoration: none;
        }
        .social-links {
            margin-top: 15px;
        }
        .social-links a {
            display: inline-block;
            margin: 0 10px;
            color: #017F7A;
            text-decoration: none;
            font-weight: 600;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>✓ Thank You for Reaching Out</h1>
            <p>We've received your inquiry</p>
        </div>

        <div class="content">
            <div class="greeting">
                Dear {{ $inquiry->name }},
            </div>

            <div class="message">
                Thank you for contacting <strong>Berilio Production Ltd.</strong> We truly appreciate your interest in our services and are excited about the possibility of working together.
            </div>

            <div class="highlight-box">
                <p>
                    <strong>Your inquiry has been received!</strong><br>
                    We've received your message regarding <strong>{{ $inquiry->interest_type }}</strong> and our team will review it carefully.
                </p>
            </div>

            <div class="message">
                <strong>What happens next?</strong>
            </div>

            <div class="message">
                • Our team will review your inquiry within the next 24-48 hours during business days<br>
                • We'll assess how we can best meet your needs<br>
                • You'll receive a personalized response from one of our team members<br>
                • We'll discuss next steps and answer any questions you may have
            </div>

            @if($inquiry->event_date)
            <div class="highlight-box">
                <p>
                    We noted your event is scheduled for <strong>{{ \Carbon\Carbon::parse($inquiry->event_date)->format('F j, Y') }}</strong>.
                    We'll prioritize our response to ensure we have plenty of time to discuss your requirements.
                </p>
            </div>
            @endif

            <div class="message">
                <strong>Quick Reference - Your Inquiry Details:</strong>
            </div>

            <div class="info-grid">
                <div class="info-row">
                    <div class="info-label">Interest:</div>
                    <div class="info-value">{{ $inquiry->interest_type }}</div>
                </div>
                @if($inquiry->project_type)
                <div class="info-row">
                    <div class="info-label">Project Type:</div>
                    <div class="info-value">{{ $inquiry->project_type }}</div>
                </div>
                @endif
                @if($inquiry->event_date)
                <div class="info-row">
                    <div class="info-label">Event Date:</div>
                    <div class="info-value">{{ \Carbon\Carbon::parse($inquiry->event_date)->format('F j, Y') }}</div>
                </div>
                @endif
                <div class="info-row">
                    <div class="info-label">Submitted:</div>
                    <div class="info-value">{{ $inquiry->created_at->format('F j, Y \a\t g:i A') }}</div>
                </div>
            </div>

            <div class="contact-info">
                <p><strong>Need to reach us urgently?</strong></p>
                <p>
                    Email: <a href="mailto:hello@berilio.au">hello@berilio.au</a>
                </p>
                <p>
                    We typically respond within 24-48 hours, but feel free to reach out if you have any immediate questions.
                </p>
            </div>

            <div class="signature">
                <p>We look forward to speaking with you soon!</p>
                <p style="margin-top: 15px;">
                    Best regards,<br>
                    <strong>The Berilio Team</strong><br>
                    Berilio Production Ltd.
                </p>
            </div>
        </div>

        <div class="footer">
            <p><strong>BERILIO PRODUCTION LTD.</strong></p>
            <p>Live Events • Music Production • Creative Services</p>
            <p style="margin-top: 15px;">
                <a href="https://berilio.au">berilio.au</a>
            </p>
            <div class="social-links">
                <!-- Add your social media links here -->
                <!-- <a href="#">Instagram</a> | <a href="#">Facebook</a> | <a href="#">LinkedIn</a> -->
            </div>
            <p style="margin-top: 20px; font-size: 12px; opacity: 0.6;">
                This email was sent because you submitted an inquiry through our website.
            </p>
        </div>
    </div>
</body>
</html>
