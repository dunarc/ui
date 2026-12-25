<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use App\Models\MaintenanceSubscriber;
use App\Http\Requests\SubscribeToMaintenanceRequest;

/**
 * "Email me when it's back" on the maintenance page. The route stays open during maintenance,
 * and the page sends it without leaving, so it answers with JSON.
 */
class MaintenanceSubscriberController extends Controller
{
    public function store(SubscribeToMaintenanceRequest $request): JsonResponse
    {
        $email = strtolower($request->string('email')->value());

        MaintenanceSubscriber::query()->firstOrCreate(['email' => $email]);

        return response()->json(['email' => $email], 201);
    }
}
