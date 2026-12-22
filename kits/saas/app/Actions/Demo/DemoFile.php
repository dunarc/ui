<?php

namespace App\Actions\Demo;

use App\Models\Project;

/**
 * Makes the contents of a sample file, so the demo's files open like real ones: a logo, a small spreadsheet or a
 * one-page PDF.
 */
final class DemoFile
{
    /**
     * @return array{contents: string, mime: string}
     */
    public static function make(string $name, Project $project): array
    {
        return match (pathinfo($name, PATHINFO_EXTENSION)) {
            'svg'   => [
                'contents' => self::logo($project, str_contains($name, 'mark')),
                'mime'     => 'image/svg+xml',
            ],
            'csv'   => [
                'contents' => self::sheet($name),
                'mime'     => 'text/csv',
            ],
            default => [
                'contents' => self::pdf($project->name, $name),
                'mime'     => 'application/pdf',
            ],
        };
    }

    private static function logo(Project $project, bool $mark): string
    {
        $colour = htmlspecialchars($project->colour ?? '#5B5BD6');
        $word = $mark ?
            '' :
            '<text x="76" y="41" font-family="sans-serif" font-size="26" font-weight="600" fill="#121211">Halcyon</text>';
        $width = $mark ? 64 : 220;

        return <<<SVG
            <svg xmlns="http://www.w3.org/2000/svg" width="{$width}" height="64" viewBox="0 0 {$width} 64">
            <rect x="4" y="4" width="56" height="56" rx="14" fill="{$colour}"/>
            <path d="M22 18v28M42 18v28M22 32h20" stroke="#fff" stroke-width="6" stroke-linecap="round"/>
            {$word}
            </svg>

            SVG;
    }

    private static function sheet(string $name): string
    {
        $rows = match ($name) {
            'palette.csv'       => [['name', 'hex', 'contrast on white'], ['Ink', '#121211', '19.1'], ['Green', '#13704A', '6.2'], ['Amber', '#875100', '6.4'], ['Paper', '#F5F5F2', '1.1']],
            'press-list.csv'    => [['outlet', 'contact', 'phone'], ['Lagos Business Daily', 'Newsdesk', '+2348012345678'], ['Tech Cabal', 'Events', '+2348012345678'], ['Radio Lagos', 'Morning show', '+2348012345678']],
            'hiring-budget.csv' => [['role', 'start', 'monthly cost (NGN)'], ['Product designer', '2027-02-01', '1500000'], ['Backend engineer', '2027-03-01', '1800000'], ['Support lead', 'waiting', '900000']],
            default             => [['item', 'note'], ['Sample', 'Demo data']],
        };

        return implode("\n", array_map(fn (array $row): string => implode(',', array_map(
            fn (string $cell): string => str_contains($cell, ',') ? '"'.$cell.'"' : $cell,
            $row,
        )), $rows))."\n";
    }

    /**
     * A one-page PDF with a title and a line of text.
     */
    private static function pdf(string $project, string $name): string
    {
        $escape = fn (string $text): string => str_replace(['\\', '(', ')'], ['\\\\', '\\(', '\\)'], $text);
        $stream = sprintf(
            'BT /F1 22 Tf 72 740 Td (%s) Tj /F1 12 Tf 0 -28 Td (%s) Tj 0 -18 Td (Sample file from the demo data.) Tj ET',
            $escape($project),
            $escape($name),
        );

        $objects = [
            '<< /Type /Catalog /Pages 2 0 R >>',
            '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
            '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
            '<< /Length '.strlen($stream)." >>\nstream\n{$stream}\nendstream",
            '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
        ];

        $pdf = "%PDF-1.4\n";
        $offsets = [];

        foreach ($objects as $number => $object) {
            $offsets[] = strlen($pdf);
            $pdf .= ($number + 1)." 0 obj\n{$object}\nendobj\n";
        }

        $xref = strlen($pdf);
        $pdf .= 'xref'."\n0 ".(count($objects) + 1)."\n0000000000 65535 f \n";

        foreach ($offsets as $offset) {
            $pdf .= sprintf("%010d 00000 n \n", $offset);
        }

        return $pdf.'trailer'."\n<< /Size ".(count($objects) + 1)." /Root 1 0 R >>\nstartxref\n{$xref}\n%%EOF\n";
    }
}
