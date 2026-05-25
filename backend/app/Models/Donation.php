<?php

namespace App\Models;

use MongoDB\Laravel\Eloquent\Model;

class DonationCampaign extends Model
{
    protected $connection = 'mongodb';
    protected $collection = 'donation_campaigns';

    protected $fillable = [
        'title',
        'description',
        'goal_amount',
        'raised_amount',
        'currency',
        'banner_url',
        'end_date',
        'status',
        'created_by',
        'category',
    ];

    protected $casts = [
        'goal_amount'   => 'float',
        'raised_amount' => 'float',
        'end_date'      => 'datetime',
    ];
}

class Donation extends Model
{
    protected $connection = 'mongodb';
    protected $collection = 'donations';

    protected $fillable = [
        'campaign_id',
        'donor_id',
        'amount',
        'currency',
        'payment_id',
        'status',
        'receipt_url',
        'anonymous',
        'message',
    ];

    protected $casts = [
        'amount'    => 'float',
        'anonymous' => 'boolean',
    ];

    public function campaign()
    {
        return $this->belongsTo(DonationCampaign::class, 'campaign_id');
    }

    public function donor()
    {
        return $this->belongsTo(User::class, 'donor_id');
    }
}
