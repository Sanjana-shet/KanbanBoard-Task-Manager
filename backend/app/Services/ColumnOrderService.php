<?php

namespace App\Services;

use App\Models\Board;
use App\Models\Column;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class ColumnOrderService
{
    public function create(Board $board, string $name): Column
    {
        return DB::transaction(function () use ($board, $name): Column {
            $maxPosition = $board->columns()->lockForUpdate()->max('position');

            return $board->columns()->create([
                'name' => $name,
                'position' => is_null($maxPosition) ? 0 : $maxPosition + 1,
            ]);
        });
    }

    public function update(Column $column, ?string $name, ?int $position): Column
    {
        return DB::transaction(function () use ($column, $name, $position): Column {
            if ($name !== null) {
                $column->name = $name;
                $column->save();
            }

            if ($position !== null) {
                /** @var Collection<int, Column> $columns */
                $columns = Column::where('board_id', $column->board_id)
                    ->orderBy('position')
                    ->lockForUpdate()
                    ->get()
                    ->values();

                $remaining = $columns->reject(fn (Column $item): bool => $item->id === $column->id)->values();
                $targetPosition = max(0, min($position, $remaining->count()));

                $reordered = $remaining->all();
                array_splice($reordered, $targetPosition, 0, [$column]);

                $this->reindex($reordered);
            }

            return $column->fresh();
        });
    }

    public function delete(Column $column): void
    {
        DB::transaction(function () use ($column): void {
            $boardId = $column->board_id;

            Column::where('board_id', $boardId)
                ->orderBy('position')
                ->lockForUpdate()
                ->get();

            $column->delete();

            $remaining = Column::where('board_id', $boardId)
                ->orderBy('position')
                ->get()
                ->all();

            $this->reindex($remaining);
        });
    }

    /**
     * @param  array<int, Column>  $columns
     */
    private function reindex(array $columns): void
    {
        foreach ($columns as $index => $item) {
            if ($item->position !== $index) {
                $item->update(['position' => $index]);
            }
        }
    }
}
