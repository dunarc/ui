<?php

namespace App\Support\Admin;

use Illuminate\Pagination\LengthAwarePaginator;

/**
 * One page of a list as XTable takes it in server mode: the rows, and the part of the paginator it reads.
 */
final class TablePage
{
    /**
     * @template T
     *
     * @param  LengthAwarePaginator<int, T>  $page
     * @return array{data: list<T>, meta: array{current_page: int, last_page: int, per_page: int, total: int}}
     */
    public static function from(LengthAwarePaginator $page): array
    {
        return [
            'data' => array_values($page->items()),
            'meta' => [
                'current_page' => $page->currentPage(),
                'last_page'    => $page->lastPage(),
                'per_page'     => $page->perPage(),
                'total'        => $page->total(),
            ],
        ];
    }
}
