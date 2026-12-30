<?php

namespace App\Services;

use App\Models\Card;
use App\Models\Column;
use Illuminate\Support\Facades\DB;

class CardOrderService
{
    public function create(Column $column, string $title, ?string $description): Card
    {
        return DB::transaction(function () use ($column, $title, $description): Card {
            $maxPosition = $column->cards()->lockForUpdate()->max('position');

            return $column->cards()->create([
                'title' => $title,
                'description' => $description,
                'position' => is_null($maxPosition) ? 0 : $maxPosition + 1,
            ]);
        });
    }

    public function move(Card $card, Column $targetColumn, int $position): Card
    {
        return DB::transaction(function () use ($card, $targetColumn, $position): Card {
            $sourceColumnId = $card->column_id;
            $targetColumnId = $targetColumn->id;

            if ($sourceColumnId === $targetColumnId) {
                $cards = Card::where('column_id', $sourceColumnId)
                    ->orderBy('position')
                    ->lockForUpdate()
                    ->get()
                    ->reject(fn (Card $item): bool => $item->id === $card->id)
                    ->values();

                $targetPosition = max(0, min($position, $cards->count()));
                $reordered = $cards->all();
                array_splice($reordered, $targetPosition, 0, [$card]);

                $this->reindex($reordered, $targetColumnId);

                return $card->fresh();
            }

            // Lock columns in deterministic order to avoid deadlocks under concurrency.
            $firstId = min($sourceColumnId, $targetColumnId);
            $secondId = max($sourceColumnId, $targetColumnId);

            Card::where('column_id', $firstId)->orderBy('position')->lockForUpdate()->get();
            Card::where('column_id', $secondId)->orderBy('position')->lockForUpdate()->get();

            $sourceCards = Card::where('column_id', $sourceColumnId)
                ->orderBy('position')
                ->get()
                ->reject(fn (Card $item): bool => $item->id === $card->id)
                ->values()
                ->all();

            $targetCards = Card::where('column_id', $targetColumnId)
                ->orderBy('position')
                ->get()
                ->values();

            $targetPosition = max(0, min($position, $targetCards->count()));
            $reorderedTarget = $targetCards->all();
            array_splice($reorderedTarget, $targetPosition, 0, [$card]);

            $this->reindex($sourceCards, $sourceColumnId);
            $this->reindex($reorderedTarget, $targetColumnId);

            return $card->fresh();
        });
    }

    public function delete(Card $card): void
    {
        DB::transaction(function () use ($card): void {
            $columnId = $card->column_id;

            Card::where('column_id', $columnId)
                ->orderBy('position')
                ->lockForUpdate()
                ->get();

            $card->delete();

            $remaining = Card::where('column_id', $columnId)
                ->orderBy('position')
                ->get()
                ->all();

            $this->reindex($remaining, $columnId);
        });
    }

    /**
     * @param  array<int, Card>  $cards
     */
    private function reindex(array $cards, int $columnId): void
    {
        foreach ($cards as $index => $item) {
            $updates = [];
            if ($item->column_id !== $columnId) {
                $updates['column_id'] = $columnId;
            }
            if ($item->position !== $index) {
                $updates['position'] = $index;
            }
            if ($updates !== []) {
                $item->update($updates);
            }
        }
    }
}
