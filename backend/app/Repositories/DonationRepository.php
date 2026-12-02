<?php

namespace App\Repositories;

use App\Models\Donation;

class DonationRepository
{
    public function findByUser(string $userId)
    {
        return Donation::where('donor_id', $userId)->latest()->get();
    }
}
