<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Card\MoveCardRequest;
use App\Http\Requests\Card\StoreCardRequest;
use App\Http\Requests\Card\UpdateCardRequest;
use App\Http\Resources\CardResource;
use App\Models\Card;
use App\Models\Column;
use App\Services\CardOrderService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Validation\ValidationException;

class CardController extends Controller
{
    public function __construct(
        private readonly CardOrderService $cardOrderService
    ) {}

    public function store(StoreCardRequest $request, string $id): JsonResponse
    {
        $column = Column::ownedBy($request->user())->findOrFail($id);
        $validated = $request->validated();

        $card = $this->cardOrderService->create(
            $column,
            $validated['title'],
            $validated['description'] ?? null
        );

        return (new CardResource($card))
            ->response()
            ->setStatusCode(201);
    }

    public function update(UpdateCardRequest $request, string $id): CardResource
    {
        $card = Card::ownedBy($request->user())->findOrFail($id);
        $card->update($request->validated());

        return new CardResource($card);
    }

    public function destroy(Request $request, string $id): Response
    {
        $card = Card::ownedBy($request->user())->findOrFail($id);
        $this->cardOrderService->delete($card);

        return response()->noContent();
    }

    public function move(MoveCardRequest $request, string $id): CardResource
    {
        $card = Card::ownedBy($request->user())->with('column')->findOrFail($id);
        $targetColumn = Column::ownedBy($request->user())->findOrFail($request->integer('column_id'));

        if ($targetColumn->board_id !== $card->column->board_id) {
            throw ValidationException::withMessages([
                'column_id' => ['Target column must belong to the same board.'],
            ]);
        }

        $moved = $this->cardOrderService->move(
            $card,
            $targetColumn,
            $request->integer('position')
        );

        return new CardResource($moved);
    }
}
