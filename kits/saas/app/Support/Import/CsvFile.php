<?php

namespace App\Support\Import;

use App\Models\ProjectImport;
use Illuminate\Http\UploadedFile;
use Illuminate\Validation\ValidationException;

/**
 * Reads an uploaded CSV file into a header and rows of plain strings. Commas, semicolons and tabs all work, and
 * files saved by Excel in Windows-1252 are turned into UTF-8.
 */
final class CsvFile
{
    /**
     * @return array{header: list<string>, rows: list<list<string>>}
     */
    public static function read(UploadedFile $file): array
    {
        $text = (string) $file->getContent();
        $text = preg_replace('/^\xEF\xBB\xBF/', '', $text) ?? $text;

        if (! mb_check_encoding($text, 'UTF-8')) {
            $text = mb_convert_encoding($text, 'UTF-8', 'Windows-1252');
        }

        $handle = fopen('php://temp', 'r+');

        if ($handle === false) {
            throw ValidationException::withMessages(['file' => 'The file could not be read. Try again.']);
        }

        fwrite($handle, $text);
        rewind($handle);
        $delimiter = self::delimiter($text);
        $lines = [];

        while (($cells = fgetcsv($handle, null, $delimiter, '"', '')) !== false) {
            $cells = array_map(fn (?string $cell): string => trim((string) $cell), $cells);

            // Blank lines, and lines of empty cells a spreadsheet leaves at the end, are passed over.
            if (implode('', $cells) !== '') {
                $lines[] = $cells;
            }
        }

        fclose($handle);

        $header = array_shift($lines);

        if ($header === null || $lines === []) {
            throw ValidationException::withMessages(['file' => 'The file has no rows under its first one. The first row names the columns.']);
        }

        if (count($lines) > ProjectImport::MAX_ROWS) {
            throw ValidationException::withMessages(['file' => 'The file has '.number_format(count($lines)).' rows. Import up to '.number_format(ProjectImport::MAX_ROWS).' at a time.']);
        }

        if (count($header) > ProjectImport::MAX_COLUMNS) {
            throw ValidationException::withMessages(['file' => 'The file has '.count($header).' columns. Keep it to '.ProjectImport::MAX_COLUMNS.' or fewer.']);
        }

        // Every row gets a cell for each column, so a short row reads as empty cells.
        $width = count($header);
        $header = array_map(fn (string $name, int $index): string => $name !== '' ? $name : 'Column '.($index + 1), $header, array_keys($header));
        $rows = array_map(fn (array $cells): array => array_slice(array_pad($cells, $width, ''), 0, $width), $lines);

        return [
            'header' => $header,
            'rows'   => $rows,
        ];
    }

    /**
     * The character that splits the first line into the most cells.
     */
    private static function delimiter(string $text): string
    {
        $first = strtok($text, "\n") ?: '';
        $counts = array_map(fn (string $delimiter): int => count(str_getcsv($first, $delimiter, '"', '')), [',', ';', "\t"]);

        return [',', ';', "\t"][array_search(max($counts), $counts, true)];
    }
}
