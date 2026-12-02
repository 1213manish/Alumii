<?php

namespace App\Services;

use App\Models\Donation;
use App\Models\DonationCampaign;
use Illuminate\Validation\ValidationException;

class DonationService
{
    public function getCampaigns()
    {
        return DonationCampaign::where('status', 'active')->latest()->get();
    }

    public function getCampaign(string $id): DonationCampaign
    {
        return DonationCampaign::findOrFail($id);
    }

    public function donate(string $userId, array $data): Donation
    {
        $campaign = DonationCampaign::where('_id', $data['campaign_id'])
            ->where('status', 'active')
            ->firstOrFail();

        $donation = Donation::create([
            'campaign_id' => $campaign->_id,
            'donor_id'    => $userId,
            'amount'      => (float) $data['amount'],
            'currency'    => 'INR',
            'payment_id'  => $data['payment_id'],
            'status'      => 'pending',
            'anonymous'   => $data['anonymous'] ?? false,
            'message'     => $data['message'] ?? null,
        ]);

        return $donation;
    }

    public function verifyAndCompleteDonation(string $donationId, array $paymentData): Donation
    {
        $donation = Donation::findOrFail($donationId);

        if ($donation->status !== 'pending') {
            throw ValidationException::withMessages(['donation' => 'Donation already processed']);
        }

        $providedPaymentId = (string) ($paymentData['payment_id'] ?? '');
        if ($providedPaymentId === '' || !hash_equals((string) $donation->payment_id, $providedPaymentId)) {
            throw ValidationException::withMessages(['payment' => 'Payment ID mismatch']);
        }

        if (!isset($paymentData['amount']) || abs((float) $paymentData['amount'] - (float) $donation->amount) > 0.0001) {
            throw ValidationException::withMessages(['payment' => 'Payment amount mismatch']);
        }

        $status = strtolower((string) ($paymentData['status'] ?? 'captured'));
        if (!in_array($status, ['captured', 'success', 'paid'], true)) {
            throw ValidationException::withMessages(['payment' => 'Payment not completed']);
        }

        $donation->update(['status' => 'completed']);

        DonationCampaign::where('_id', $donation->campaign_id)
            ->increment('raised_amount', $donation->amount);

        return $donation;
    }

    public function myDonations(string $userId)
    {
        return Donation::where('donor_id', $userId)->with('campaign')->latest()->get();
    }

    public function generateReceipt(string $id, string $userId): array
    {
        $donation = Donation::where('_id', $id)->where('donor_id', $userId)->firstOrFail();
        $campaign = DonationCampaign::find($donation->campaign_id);

        return [
            'receipt_number' => 'LPU-' . strtoupper(substr($donation->id, -8)),
            'date'           => $donation->created_at->format('d M Y'),
            'amount'         => $donation->amount,
            'currency'       => $donation->currency,
            'campaign'       => $campaign?->title,
            'payment_id'     => $donation->payment_id,
            'status'         => $donation->status,
        ];
    }
}
