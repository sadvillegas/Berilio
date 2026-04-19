<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>New Inquiry - Berilio</title>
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
            background: #017F7A;
            color: white;
            padding: 30px 20px;
            text-align: center;
        }
        .header h1 {
            font-size: 24px;
            font-weight: 600;
            margin: 0;
        }
        .content {
            padding: 30px;
            background: #ffffff;
        }
        .field {
            margin-bottom: 20px;
            padding-bottom: 20px;
            border-bottom: 1px solid #e5e5e5;
        }
        .field:last-child {
            border-bottom: none;
        }
        .label {
            font-weight: 600;
            color: #017F7A;
            font-size: 14px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            margin-bottom: 5px;
            display: block;
        }
        .value {
            font-size: 16px;
            color: #333;
            word-wrap: break-word;
        }
        .message-box {
            background: #f9f9f9;
            padding: 15px;
            border-radius: 4px;
            border-left: 4px solid #017F7A;
            margin-top: 8px;
        }
        .button {
            display: inline-block;
            background: #017F7A;
            color: white !important;
            padding: 12px 30px;
            text-decoration: none;
            border-radius: 6px;
            margin-top: 20px;
            font-weight: 600;
            text-align: center;
        }
        .button:hover {
            background: #016360;
        }
        .footer {
            background: #f9f9f9;
            padding: 20px;
            text-align: center;
            font-size: 14px;
            color: #666;
        }
        .footer p {
            margin: 5px 0;
        }
        .badge {
            display: inline-block;
            background: #017F7A;
            color: white;
            padding: 4px 12px;
            border-radius: 12px;
            font-size: 12px;
            font-weight: 600;
            margin-top: 5px;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>📬 New Inquiry Received</h1>
        </div>

        <div class="content">
            <p style="font-size: 16px; margin-bottom: 25px; color: #666;">
                You have received a new inquiry from the Berilio website.
            </p>

            <div class="field">
                <span class="label">Contact Name</span>
                <div class="value">{{ $inquiry->name }}</div>
            </div>

            <div class="field">
                <span class="label">Email Address</span>
                <div class="value">
                    <a href="mailto:{{ $inquiry->email }}" style="color: #017F7A; text-decoration: none;">
                        {{ $inquiry->email }}
                    </a>
                </div>
            </div>

            @if($inquiry->company)
            <div class="field">
                <span class="label">Company</span>
                <div class="value">{{ $inquiry->company }}</div>
            </div>
            @endif

            @if($inquiry->phone)
            <div class="field">
                <span class="label">Phone Number</span>
                <div class="value">
                    <a href="tel:{{ $inquiry->phone }}" style="color: #017F7A; text-decoration: none;">
                        {{ $inquiry->phone }}
                    </a>
                </div>
            </div>
            @endif

            <div class="field">
                <span class="label">Interest Type</span>
                <div class="value">
                    <span class="badge">{{ $inquiry->interest_type }}</span>
                </div>
            </div>

            @if($inquiry->project_type)
            <div class="field">
                <span class="label">Project Type</span>
                <div class="value">{{ $inquiry->project_type }}</div>
            </div>
            @endif

            @if($inquiry->event_date)
            <div class="field">
                <span class="label">Event Date</span>
                <div class="value">{{ \Carbon\Carbon::parse($inquiry->event_date)->format('l, F j, Y') }}</div>
            </div>
            @endif

            @if($inquiry->message)
            <div class="field">
                <span class="label">Message</span>
                <div class="message-box">
                    {{ $inquiry->message }}
                </div>
            </div>
            @endif

            <div class="field">
                <span class="label">Inquiry Source</span>
                <div class="value">{{ $inquiry->source ?? 'Website Form' }}</div>
            </div>

            <div class="field">
                <span class="label">Submitted At</span>
                <div class="value">{{ $inquiry->created_at->format('l, F j, Y \a\t g:i A') }}</div>
            </div>

            <div style="text-align: center; margin-top: 30px;">
                <a href="{{ config('app.url') }}" class="button">
                    View in Admin Panel
                </a>
            </div>
        </div>

        <div class="footer">
            <p><strong>Berilio Production Ltd.</strong></p>
            <p>This is an automated notification from your website.</p>
        </div>
    </div>
</body>
</html>
