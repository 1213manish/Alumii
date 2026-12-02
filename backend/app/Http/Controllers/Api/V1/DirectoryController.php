<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Repositories\AlumniRepository;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DirectoryController extends Controller
{
    public function __construct(private readonly AlumniRepository $alumniRepo) {}

    public function index(Request $request): JsonResponse
    {
        $alumni = $this->alumniRepo->paginate($request->all(), 20);
        return response()->json(['success' => true, 'data' => $alumni]);
    }
}
