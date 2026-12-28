<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Column\StoreColumnRequest;
use App\Http\Requests\Column\UpdateColumnRequest;
use App\Http\Resources\ColumnResource;
use App\Models\Board;
use App\Models\Column;
use App\Services\ColumnOrderService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class ColumnController extends Controller
{
    public function __construct(
        private readonly ColumnOrderService $columnOrderService
    ) {}

    public function store(StoreColumnRequest $request, string $id): JsonResponse
    {
        $board = Board::ownedBy($request->user())->findOrFail($id);
        $column = $this->columnOrderService->create($board, $request->validated('name'));

        return (new ColumnResource($column))
            ->response()
            ->setStatusCode(201);
    }

    public function update(UpdateColumnRequest $request, string $id): ColumnResource
    {
        $column = Column::ownedBy($request->user())->findOrFail($id);
        $validated = $request->validated();

        $updated = $this->columnOrderService->update(
            $column,
            $validated['name'] ?? null,
            array_key_exists('position', $validated) ? (int) $validated['position'] : null
        );

        return new ColumnResource($updated);
    }

    public function destroy(Request $request, string $id): Response
    {
        $column = Column::ownedBy($request->user())->findOrFail($id);
        $this->columnOrderService->delete($column);

        return response()->noContent();
    }
}
