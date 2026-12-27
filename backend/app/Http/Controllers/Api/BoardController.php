<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Board\StoreBoardRequest;
use App\Http\Requests\Board\UpdateBoardRequest;
use App\Http\Resources\BoardResource;
use App\Models\Board;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

class BoardController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $boards = Board::ownedBy($request->user())
            ->withCount(['columns', 'cards'])
            ->orderBy('id')
            ->get();

        return BoardResource::collection($boards);
    }

    public function store(StoreBoardRequest $request): JsonResponse
    {
        $board = $request->user()->boards()->create($request->validated());

        return (new BoardResource($board))
            ->response()
            ->setStatusCode(201);
    }

    public function show(Request $request, string $id): BoardResource
    {
        $board = Board::ownedBy($request->user())
            ->with(['columns.cards'])
            ->findOrFail($id);

        return new BoardResource($board);
    }

    public function update(UpdateBoardRequest $request, string $id): BoardResource
    {
        $board = Board::ownedBy($request->user())->findOrFail($id);
        $board->update($request->validated());

        return new BoardResource($board);
    }

    public function destroy(Request $request, string $id): Response
    {
        $board = Board::ownedBy($request->user())->findOrFail($id);
        $board->delete();

        return response()->noContent();
    }
}
