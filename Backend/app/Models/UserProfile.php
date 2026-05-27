<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class UserProfile extends Model
{
    protected $table = 'user_profiles';

    protected $primaryKey = 'user_id';

    public $incrementing = false;

    protected $keyType = 'int';

    protected $fillable = [
        'user_id',
        'total_xp',
        'current_level',
        'coins',
        'gems',
        'active_profile_frame_id',
    ];

    protected $casts = [
        'total_xp' => 'integer',
        'current_level' => 'integer',
        'coins' => 'integer',
        'gems' => 'integer',
        'active_profile_frame_id' => 'integer',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    public function user()
    {
        return $this->belongsTo(User::class, 'user_id', 'id');
    }
}