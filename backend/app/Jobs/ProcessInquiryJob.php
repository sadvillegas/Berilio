<?php

namespace App\Jobs;

use App\Mail\InquiryConfirmation;
use App\Mail\InquiryNotification;
use App\Models\Inquiry;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Log;

class ProcessInquiryJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    /**
     * Create a new job instance.
     */
    public function __construct(
        public Inquiry $inquiry
    ) {}

    /**
     * Execute the job.
     */
    public function handle(): void
    {
        try {
            // Send notification email to admin
            Mail::to(config('mail.admin_email', env('ADMIN_EMAIL', 'admin@berilio.au')))
                ->send(new InquiryNotification($this->inquiry));

            // Send confirmation email to client
            Mail::to($this->inquiry->email)
                ->send(new InquiryConfirmation($this->inquiry));

            Log::info('Inquiry emails sent successfully', [
                'inquiry_id' => $this->inquiry->id,
                'email' => $this->inquiry->email,
                'interest_type' => $this->inquiry->interest_type,
            ]);
        } catch (\Exception $e) {
            Log::error('Failed to process inquiry', [
                'inquiry_id' => $this->inquiry->id,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);

            // Re-throw to mark job as failed and allow retry
            throw $e;
        }
    }
}

