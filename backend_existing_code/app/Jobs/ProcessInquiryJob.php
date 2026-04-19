<?php

namespace App\Jobs;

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
            // TODO: Configure mail settings and create notification class
            // Mail::to(config('mail.admin_email'))->send(new InquiryNotification($this->inquiry));

            // Send confirmation email to client
            // Mail::to($this->inquiry->email)->send(new InquiryConfirmation($this->inquiry));

            Log::info('Inquiry processed', [
                'inquiry_id' => $this->inquiry->id,
                'email' => $this->inquiry->email,
            ]);
        } catch (\Exception $e) {
            Log::error('Failed to process inquiry', [
                'inquiry_id' => $this->inquiry->id,
                'error' => $e->getMessage(),
            ]);

            // Re-throw to mark job as failed
            throw $e;
        }
    }
}

