<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Services\DonationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DonationController extends Controller
{
    public function __construct(private readonly DonationService $donationService) {}

    public function campaigns(): JsonResponse
    {
        $campaigns = $this->donationService->getCampaigns();
        return response()->json(['success' => true, 'data' => $campaigns]);
    }

    public function campaign(string $id): JsonResponse
    {
        $campaign = $this->donationService->getCampaign($id);
        return response()->json(['success' => true, 'data' => $campaign]);
    }

    public function donate(Request $request): JsonResponse
    {
        $request->validate([
            'campaign_id' => 'required|string',
            'amount'      => 'required|numeric|min:1',
            'payment_id'  => 'required|string',
            'anonymous'   => 'boolean',
            'message'     => 'nullable|string|max:500',
        ]);
        $donation = $this->donationService->donate(auth()->id(), $request->all());
        return response()->json(['success' => true, 'data' => $donation, 'message' => 'Donation recorded. Thank you!'], 201);
    }

    public function myDonations(): JsonResponse
    {
        $donations = $this->donationService->myDonations(auth()->id());
        return response()->json(['success' => true, 'data' => $donations]);
    }

    public function receipt(string $id): JsonResponse
    {
        $receipt = $this->donationService->generateReceipt($id, auth()->id());
        return response()->json(['success' => true, 'data' => $receipt]);
    }
}
