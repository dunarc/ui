# Formatting

- PHP always uses 4 spaces, whatever the rest of the project uses, as PSR-12 and Pint require.
- After editing PHP, run `vendor/bin/pint --dirty --format agent`. `pint.json` decides the import order and alignment, so write code in that shape from the start. Pint never splits a long array over several lines, so [arrays.md](arrays.md) says how to write them.
- PHP uses curly braces on every control structure, constructor promotion and explicit return types, with PHPDoc for array shapes.
<!-- phpstan -->
- After PHP changes that touch types, run `vendor/bin/phpstan analyse` on the files you changed.
<!-- /phpstan -->
